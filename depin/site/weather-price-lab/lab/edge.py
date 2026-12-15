"""미리 적어 둔 가설로 「사고팔 수 있는 우위」 찾기(12/15 운영자 「어떻게든 성공시켜야 한다」).
조건을 바꿔 가며 뒤지면 과거에만 맞는 규칙이 나온다 → 아래 가설 · 합격 기준을 **돌리기 전에** 고정하고, 마지막 겨울은 손대지 않은 채 남겨 둔다.
   python3 lab/edge.py   → report/edge.json

가설(모두 「구간이 열리기 전에 공개된 정보」만 쓴다)
  H1 주간 뒤늦은 반영: 지난 주(금 정산→금 정산) 동안 나온 GFS 예보 수정 합 → 다음 주 수익률
  H2 저장량 주 날씨 놀람: EIA 저장량 보고(목 10:30 ET)가 다루는 주(토~금)의 실제 가스 가중 난방 도일 − 그 주가 시작되기 전날 GFS 예보(리드 1~7)
     → 수요일 정산 → 목요일 정산 수익률(춥게 놀랐으면 인출이 더 커 오를 쪽)
  H3 강한 추위 전망 수준: CPC 6~14일 기대 가스 가중 도일 이상치(수준)가 탐색 기간 상위 20% / 하위 20% → 다음 5거래일 수익률
  H4 현물 신호를 선물에: P2 신호(D−1 예보로 본 인도일 수요 변화) → 선물 다음 거래일 수익률
  H5 두 모델 합의: GFS 와 JMA 의 D−2→D−1 수정이 같은 방향일 때만 그 방향 → 다음 거래일 수익률
나누기
  선물(EIA 공개 2021-11 ~ 2024-03): 탐색 = 2021-22 · 2022-23 겨울, 남겨 둔 시험 = 2023-24 겨울
  현물(2021-11 ~ 2026-12): 탐색 = 2021-22 ~ 2023-24 겨울, 남겨 둔 시험 = 2024-25 · 2025-26 · 2026-27(일부) 겨울
합격(돌리기 전에 정함)
  탐색 · 시험에서 방향이 같고, 시험에서 같은 방향 비율 ≥ 55% · 기울기 HAC t ≥ 2(주 단위는 ≥ 1.5) · 선물은 편도 비용 0.05% 뒤 손익 > 0
  다섯 가설 × 상품 둘을 함께 봤으므로 「합격」은 다음 단계(앞으로 모의 매매)로 넘길 후보일 뿐, 돈을 걸 근거가 아니다.
"""
import os, sys, json, datetime as dt
import numpy as np, pandas as pd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import analyze as A
from config import *

HOLD = {"fut": "2023-11-01", "spot": "2024-11-01"}
ONE = dt.timedelta(days=1)

def windows(inst):
    W = pd.read_csv(os.path.join(PROCESSED, f"windows_{inst}.csv"), parse_dates=["D", "D2"])
    return W[W["season"] == "winter"].reset_index(drop=True)

def split_eval(df, col, kind, weekly=False, cost=0.0005):
    out = {}
    for part, d in (("search", df[df["D"] < HOLD[kind]]), ("holdout", df[df["D"] >= HOLD[kind]])):
        t = A.hac(d[col].values.astype(float), d["ret"].values.astype(float), lags=2 if weekly else 5, min_n=12)      # 남겨 둔 겨울은 표본이 작다 — 12 부터 잰다(검정력 낮음)
        out[part] = t
        if t and kind == "fut" and not weekly: out[part + "_pnl"] = A.pnl(d[col].values.astype(float), d["ret"].values.astype(float), cost)
    s, h = out.get("search"), out.get("holdout")
    tmin = 1.5 if weekly else 2.0
    ok = bool(s and h and np.sign(s["beta"]) == np.sign(h["beta"]) and h["hit"] is not None and h["hit"] >= 0.55 and h["t_hac"] >= tmin
              and (kind != "fut" or weekly or (out.get("holdout_pnl") or {}).get("net_sum", -1) > 0))
    out["pass"] = ok
    return out

def weekly_next(W):
    """H1: 주(금 정산 기준)마다 그 주 GFS 같은 구간 수정 합 → 다음 주 수익률"""
    X = W.assign(week=W["D2"].dt.to_period("W-FRI")).groupby("week").agg(ret=("ret", "sum"), news=("gfs_same", "sum"), n=("ret", "size"), D=("D", "min"))
    X = X[X["n"] >= 3].reset_index()
    X["sig"] = X["news"].shift(1); X.loc[X["week"].diff().apply(lambda d: getattr(d, "n", 1)) != 1, "sig"] = np.nan      # 바로 앞 주만
    return X.dropna(subset=["sig"])

def storage_surprise(W):
    """H2: 목요일 정산 구간(수→목)마다, 보고 대상 주(그 전 토~금)의 실제 도일 − 그 주 시작 전날 낸 GFS 예보 합"""
    rows = []
    for _, r in W[W["D2"].dt.dayofweek == 3].iterrows():
        thu = r["D2"].date(); fri = thu - 6 * ONE; sat = fri - 6 * ONE; issue = sat - ONE
        act = [A.ODD.get(sat + i * ONE) for i in range(7)]; fc = [A.fc(GFS_MODEL, sat + i * ONE, i + 1) for i in range(7)]
        if any(x is None for x in act + fc): continue
        rows.append(dict(D=r["D"], D2=r["D2"], ret=r["ret"], sig=float(sum(act) - sum(fc))))
    return pd.DataFrame(rows)

def cpc_level(W, horizon=5):
    """H3: D−1 발표 CPC 의 6~14일 기대 도일 이상치 합(수준) → D 정산부터 5거래일 수익률. 극단(탐색 기간 상·하위 20%)만 매매"""
    lvl = []
    for d in W["D"]:
        I = d.date() - ONE
        v = [A.CPCX.get((I, I + i * ONE)) for i in range(6, 15)]; v = [x for x in v if x is not None]
        lvl.append(sum(v) if len(v) >= 5 else np.nan)
    X = W.assign(level=lvl)
    X["ret"] = X["ret"][::-1].rolling(horizon, min_periods=horizon).sum()[::-1].shift(0)      # D → D+5 거래일
    return X

def agree(W):
    """H5: GFS 와 JMA 의 D−2→D−1 수정이 같은 쪽일 때만 신호(합), 아니면 0"""
    g, j = [], []
    for d in W["D"]:
        a, b = d.date() - 2 * ONE, d.date() - ONE
        g.append(A.revision("gfs_global", a, b)); j.append(A.revision("jma_gsm", a, b) if "jma_gsm" in A.FC else np.nan)
    g, j = np.array(g), np.array(j)
    return W.assign(sig=np.where(np.sign(g) == np.sign(j), g + j, 0.0))

if __name__ == "__main__":
    fut, spot = windows("ng_futures_front"), windows("henry_hub_spot")
    E = {}
    E["H1_futures_weekly"] = split_eval(weekly_next(fut), "sig", "fut", weekly=True)
    E["H1_spot_weekly"] = split_eval(weekly_next(spot), "sig", "spot", weekly=True)
    E["H2_futures_storage"] = split_eval(storage_surprise(fut), "sig", "fut")
    E["H2_spot_storage"] = split_eval(storage_surprise(spot), "sig", "spot")
    for name, W, kind in (("H3_futures_cpc_level", fut, "fut"), ("H3_spot_cpc_level", spot, "spot")):
        X = cpc_level(W).dropna(subset=["level", "ret"])
        s = X[X["D"] < HOLD[kind]]["level"]; lo, hi = s.quantile(0.2), s.quantile(0.8)
        X["sig"] = np.where(X["level"] >= hi, 1.0, np.where(X["level"] <= lo, -1.0, 0.0))
        X = X[X["sig"] != 0].iloc[::5]      # 5거래일 구간이 겹치지 않게
        E[name] = split_eval(X, "sig", kind, weekly=True)
    sp = A.build_windows("spot") if "exante_gfs_global" not in spot else spot
    m = fut.merge(spot[["D2", f"exante_{GFS_MODEL}"]], on="D2", how="left")
    E["H4_futures_from_spot_signal"] = split_eval(m.dropna(subset=[f"exante_{GFS_MODEL}"]), f"exante_{GFS_MODEL}", "fut")
    E["H5_futures_gfs_jma_agree"] = split_eval(agree(fut), "sig", "fut")
    E["H5_spot_gfs_jma_agree"] = split_eval(agree(spot), "sig", "spot")
    # 합격한 가설은 더 엄하게: 신호를 주끼리 섞는 순열 검정(방향 비율 · 손익) — 추세(그 겨울 내내 내림)만 탄 것인지 가린다
    def permutation(X, col):
        X = X.dropna(subset=[col, "ret"]); X = X[(X[col] != 0) & (X["ret"] != 0)]
        out = {}
        for part, d in (("holdout", X[X["D"] >= HOLD["fut"]]), ("all", X)):
            s_, r_ = np.sign(d[col].values), d["ret"].values; rng = np.random.default_rng(1)
            hit, pnl_ = np.mean(s_ == np.sign(r_)), np.sum(s_ * r_)
            ph = np.array([np.mean(rng.permutation(s_) == np.sign(r_)) for _ in range(20000)])
            pp = np.array([np.sum(rng.permutation(s_) * r_) for _ in range(20000)])
            out[part] = dict(n=int(len(d)), hit=float(hit), p_hit=float(np.mean(ph >= hit)), pnl=float(pnl_), p_pnl=float(np.mean(pp >= pnl_)),
                             short_share=float(np.mean(s_ < 0)), mean_ret=float(np.mean(r_)))
        d = X.assign(wid=X["D"].map(A.winter_id))
        out["by_winter"] = {w: dict(n=int(len(g)), hit=float(np.mean(np.sign(g[col]) == np.sign(g["ret"])))) for w, g in d.groupby("wid")}
        return out
    E["H1_futures_weekly"]["permutation"] = permutation(weekly_next(fut), "sig")
    E["_rules"] = dict(holdout_from=HOLD, pass_rule="same sign search/holdout · holdout hit ≥ 55% · HAC t ≥ 2 (weekly ≥ 1.5) · futures net P&L > 0 (cost 0.05%/side)")
    json.dump(E, open(os.path.join(REPORT, "edge.json"), "w"), indent=1, default=lambda o: o.item() if hasattr(o, "item") else str(o))
    for k, v in E.items():
        if k.startswith("_"): continue
        s, h = v.get("search"), v.get("holdout")
        f = lambda t: "—" if not t else f"n {t['n']:3d} hit {t['hit'] * 100:5.1f}% t {t['t_hac']:+.2f}"
        extra = f" | holdout net {v['holdout_pnl']['net_sum'] * 100:+.1f}% sharpe {v['holdout_pnl']['sharpe_net']}" if v.get("holdout_pnl") else ""
        print(f"{k:30s} search[{f(s)}]  holdout[{f(h)}]{extra}  PASS={v['pass']}")
