"""GEFS 앙상블 평균의 15일 가스 가중 난방 도일(GWHDD)과 그 실행별 변화 → 가격. 돌리기 전에 정한 검정(12/15):
  G1 같은 구간: 선물 하루 수익률(D 정산 → D2 정산) ~ 그 사이 공개된 실행으로 바뀐 15일 GWHDD(같은 대상일끼리)
     「시장은 앙상블 실행 변화로 거래한다」가 맞다면 여기가 뚜렷해야 한다(검증용 — 미리 쓸 수는 없다)
  G2 미리: 같은 수익률 ~ D 정산 전에 공개된 마지막 실행 변화(12z D−1 → 12z D). 효율적이면 0 근처
  G3 주간 뒤늦은 반영: 지난 주 실행 변화 합 → 다음 주 수익률. 탐색 2021-22 · 2022-23, 남겨 둔 시험 2023-24(edge.py 와 같은 합격 기준)
  G4 현물(5년): P2 와 같은 「인도일 수요 변화」를 GEFS 로 — 결정론 GFS 와 견준다
실행 공개 시각(가정, UTC): 00z → 05:30, 12z → 17:30. 선물 정산 14:30 ET = 19:30 UTC(겨울 표준시).
   python3 lab/gefs_analyze.py → report/gefs.json"""
import os, sys, json, glob, datetime as dt
import numpy as np, pandas as pd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import *
import analyze as A

AVAIL = {0: dt.timedelta(hours=5, minutes=30), 12: dt.timedelta(hours=17, minutes=30)}
SETTLE = dt.timedelta(hours=19, minutes=30)
ONE = dt.timedelta(days=1)
TZ_OFF = {"America/Chicago": -6, "America/New_York": -5, "America/Detroit": -5}

def load_runs():
    """실행 시각 → {대상 지방 날짜: 가스 가중 난방 도일}(6시간 값 평균으로 하루 평균, 3개 이상일 때만)"""
    out = {}
    for f in sorted(glob.glob(os.path.join(CACHE, "gefs_runs", "*.json"))):
        j = json.load(open(f)); run = dt.datetime.fromisoformat(j["run"])
        by = {}
        for lead, vals in j["leads"].items():
            vt = run + dt.timedelta(hours=int(lead))
            for c, t in vals.items():
                w = CITIES[c]["w_winter"]
                if not w: continue
                ld = (vt + dt.timedelta(hours=TZ_OFF[CITIES[c]["tz"]])).date()
                by.setdefault(ld, {}).setdefault(c, []).append(t)
        dd = {}
        for d, cs in by.items():
            if len(cs) == A.NEED["winter"] and all(len(v) >= 3 for v in cs.values()):
                dd[d] = sum(CITIES[c]["w_winter"] * max(0.0, BASE_F - float(np.mean(v))) for c, v in cs.items())
        out[run] = dd
    return out

RUNS = load_runs()
RT = sorted(RUNS)

def latest_before(t):
    """t(UTC) 이전에 공개가 끝난 가장 최근 실행"""
    best = None
    for r in RT:
        if r + AVAIL[r.hour] <= t: best = r
        else: break
    return best

def gwhdd15(run, first):
    """실행 run 의 대상일 first ~ first+14 GWHDD 합(빠진 날이 있으면 None)"""
    v = [RUNS[run].get(first + i * ONE) for i in range(15)]
    return None if any(x is None for x in v) else sum(v)

def change(r_old, r_new, first, days=14):
    """같은 대상일(first ~ first+days−1)끼리 두 실행의 GWHDD 차이 합"""
    if not r_old or not r_new or r_old == r_new: return 0.0 if r_old == r_new and r_old else np.nan
    a, b = RUNS[r_old], RUNS[r_new]; s = 0.0; n = 0
    for i in range(days):
        d = first + i * ONE
        if d in a and d in b: s += b[d] - a[d]; n += 1
    return s if n >= days - 2 else np.nan

def settle_utc(d): return dt.datetime.combine(d, dt.time()) + SETTLE

def windows(inst):
    W = pd.read_csv(os.path.join(PROCESSED, f"windows_{inst}.csv"), parse_dates=["D", "D2"])
    W = W[W["season"] == "winter"].reset_index(drop=True)
    g1, g2 = [], []
    for D, D2 in zip(W["D"].dt.date, W["D2"].dt.date):
        r0, r1 = latest_before(settle_utc(D)), latest_before(settle_utc(D2))
        g1.append(change(r0, r1, D2 + ONE))
        rp = latest_before(settle_utc(D) - ONE)
        g2.append(change(rp, r0, D2 + ONE))
    return W.assign(gefs_same=g1, gefs_lag=g2)

def spot_exante_gefs(W):
    """D 정산 전(오전 현물 거래 전 — 보수적으로 D−1 정산 시각) 공개된 실행으로 본 「새 인도일 − 지난 인도일」 GWHDD 변화"""
    out = []
    D3 = list(W["D2"].iloc[1:]) + [W["D2"].iloc[-1] + pd.Timedelta(days=1)]
    for D, D2, Dn in zip(W["D"].dt.date, W["D2"].dt.date, [x.date() for x in D3]):
        r = latest_before(settle_utc(D - ONE))
        if not r: out.append(np.nan); continue
        a = [RUNS[r].get(T) for T in A.deliv(D, D2)]; b = [RUNS[r].get(T) for T in A.deliv(D2, Dn)]
        out.append(np.nan if any(x is None for x in a + b) else float(np.mean(b) - np.mean(a)))
    return W.assign(exante_gefs=out)

def weekly_next(W, col):
    X = W.assign(week=W["D2"].dt.to_period("W-FRI")).groupby("week").agg(ret=("ret", "sum"), news=(col, "sum"), n=("ret", "size"), D=("D", "min")).reset_index()
    X = X[X["n"] >= 3]
    X["sig"] = X["news"].shift(1)
    X.loc[X["week"].diff().apply(lambda d: getattr(d, "n", 1)) != 1, "sig"] = np.nan
    return X.dropna(subset=["sig"])

if __name__ == "__main__":
    import edge as E
    G = {"runs": len(RT), "first": str(RT[0]) if RT else None, "last": str(RT[-1]) if RT else None}
    fut = windows("ng_futures_front")
    F = lambda W, c: W[c].values.astype(float)
    G["G1_futures_same_window"] = A.hac(F(fut, "gefs_same"), F(fut, "ret"))
    G["G1_compare_gfs_det_same"] = A.hac(F(fut, "gfs_same"), F(fut, "ret"))
    G["G2_futures_exante"] = A.hac(F(fut, "gefs_lag"), F(fut, "ret"))
    G["G2_walk_forward"] = A.walk_forward(fut, "gefs_lag")
    G["G2_pnl"] = A.pnl(F(fut, "gefs_lag"), F(fut, "ret"))
    G["G3_futures_weekly"] = E.split_eval(weekly_next(fut, "gefs_same"), "sig", "fut", weekly=True)
    spot = spot_exante_gefs(windows("henry_hub_spot"))
    G["G4_spot_exante_gefs"] = A.hac(F(spot, "exante_gefs"), F(spot, "ret"))
    G["G4_spot_exante_gfs_same_rows"] = A.hac(F(spot.dropna(subset=["exante_gefs"]), "exante_gfs_global"), F(spot.dropna(subset=["exante_gefs"]), "ret"))
    G["G4_walk_forward_gefs"] = A.walk_forward(spot, "exante_gefs")
    G["G4_walk_forward_gfs_same_rows"] = A.walk_forward(spot.dropna(subset=["exante_gefs"]), "exante_gfs_global")
    fut.to_csv(os.path.join(PROCESSED, "windows_futures_gefs.csv"), index=False, float_format="%.5g")
    json.dump(G, open(os.path.join(REPORT, "gefs.json"), "w"), indent=1, default=lambda o: o.item() if hasattr(o, "item") else str(o))
    def line(k, t):
        if not t: return print(k, "—")
        print(f"{k:34s} n {t['n']:4d} hit {t['hit'] * 100:5.1f}% CI {[round(x * 100) for x in t['hit_ci95']]} t {t['t_hac']:+.2f} ic {t['ic']:+.3f} r2 {t['r2'] * 100:.1f}%")
    for k in ("G1_futures_same_window", "G1_compare_gfs_det_same", "G2_futures_exante", "G4_spot_exante_gefs", "G4_spot_exante_gfs_same_rows"): line(k, G[k])
    for k in ("G2_walk_forward", "G4_walk_forward_gefs", "G4_walk_forward_gfs_same_rows"):
        w = G[k]; print(k, w and f"bss {w['bss'] * 100:+.1f}% ci {[round(x * 100, 1) for x in w['bss_ci90']]} auc {w['auc']:.3f}")
    print("G2_pnl", G["G2_pnl"]); g3 = G["G3_futures_weekly"]
    print("G3", {k: (v and (v.get('n'), round(v.get('hit', 0) * 100, 1), round(v.get('t_hac', 0), 2))) for k, v in g3.items() if k in ("search", "holdout")}, "PASS", g3["pass"])
