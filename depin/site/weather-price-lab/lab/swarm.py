"""만 가지 전략 리허설(12/16 — 운영자 「아직」 + 「만 개의 가게」 게시물). 내부 연구 — 투자 권유 아님 · 대외 인용 금지 · 날씨예측 에이전트(제품)와 섞지 않음.
돌리기 전에 정한 것(이 머리말은 결과를 보기 전에 커밋한다)
  질문: 예보 출처 · 보정 창 · 퍼짐 · 시점 · 사는 조건을 바꾼 전략 수십만 개를 한꺼번에 돌리면, 고를 때 보지 않은 기간에도 살아남는 것이 있나.
        많이 돌리면 운으로 좋아 보이는 것이 반드시 나온다 — 그래서 「고르는 기간」과 「판정 기간」을 나누고, 판정은 고른 20개만 한 번 본다.
  두 시장
    폴리마켓: 미국 · 한국 · 홍콩 밖 39개 공항(pmk_*). 가격은 체결 한 값뿐 → 사는 값 = 가격 + 1센트(최대 0.99), 수수료 0. 호가 · 물량 모름.
    칼시: 20개 도시(pm_*). 실제 매도 호가(아니오는 1 − 매수 호가) + 수수료 0.07·p·(1−p)(센트 올림).
  기간 나눔: 고르는 기간 = 폴리 2026-01-15 ~ 08-31 · 칼시 03-31 ~ 09-30 / 판정 기간 = 폴리 09-01 ~ 12-15 · 칼시 10-01 ~ 12-14.
  전략 = 확률 × 사는 규칙
    확률: 출처(모델 하나씩 · 최소분산 섞음 · 평균 · 가운데값) × 보정 창(15 · 30 · 45 · 90일) × 퍼짐 배수(0.8 · 1 · 1.25 · 1.5).
          편향 · 퍼짐은 그때 이미 알던 관측만(대상일 k+1일 전까지 — k = A 2 · B 1). 정규분포 → 정수 구간 확률.
          퍼짐 바닥: 폴리 0.8°C · 칼시 1.5°F(모델 하나의 오차 크기 바닥 0.4°C · 0.8°F) — pmk_analyze · pm_analyze 와 같다.
    규칙: 시점(A · B — 각 시장의 기존 비교 시각) × 쪽(예 · 아니오 · 둘 다) × 가격대(전부 · 5~35센트 · 35~65 · 65~95, 예(YES) 가격 기준)
          × 문턱 θ(우리 확률 − 사는 값 ≥ 3 · 5 · 8 · 12 · 20%p) × 고르기(조건 맞는 구간 전부 · 묶음마다 가장 큰 하나)
          × 대상(전부 · 덜 붐비는 도시 = 고르는 기간 거래량 가운데값 하위 1/3 · [폴리] 도시가 열린 지 60일 안 · [폴리] 정산 재현율 97% 이상 도시(고르는 기간 B 기준)).
    예보 없는 규칙(시장 버릇): 시점 × 쪽 × 가격대 × 대상 — 그 가격대 구간을 전부 산다(θ 없음).
  고르기: 시장마다, 고르는 기간 거래 200개 이상인 전략 중 t 값(평균 ÷ 표준오차, 날짜 묶음 무시) 상위 20개.
  판정: 그 20개만 판정 기간에서 — 거래 100개 이상이고 날짜 묶음 부트스트랩(4,000번) 한쪽 하한(분위 0.25% = 1 − 0.05/20)이 0 보다 크면 「살아남음」.
  함께 낸다(판정 아님): 고르는 기간 성적과 판정 기간 성적의 순위 상관(순위에 정보가 있나) · 판정 기간에서 거꾸로 고른 최고(속임수 예시)
          · 살아남은 폴리 전략은 1센트 더 비싸게 사도(사는 값 = 가격 + 2센트) 남는지.
   python3 lab/swarm.py build   # → .cache/swarm/{poly,kalshi}.pkl (가격 · 정답 · 예보 · 관측 모으기, 몇 분)
   python3 lab/swarm.py run     # → report/swarm.md · swarm.json · swarm_top.csv"""
import os, sys, json, math, pickle, datetime as dt, time
from zoneinfo import ZoneInfo
import numpy as np, pandas as pd
from scipy.special import ndtr
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import CACHE, REPORT

SW = os.path.join(CACHE, "swarm")
WINS = [15, 30, 45, 90]; MINP = {15: 8, 30: 10, 45: 15, 90: 30}
SMULT = [0.8, 1.0, 1.25, 1.5]
THS = np.array([0.03, 0.05, 0.08, 0.12, 0.20])
BAND_EDGES = np.array([0.05, 0.35, 0.65, 0.95])          # 칸 0 <5 · 1 5~35 · 2 35~65 · 3 65~95 · 4 ≥95
BANDSETS = {"전부": [0, 1, 2, 3, 4], "5~35센트": [1], "35~65센트": [2], "65~95센트": [3]}
SIDES = ["예", "아니오", "둘 다"]
VENUE = {
    "poly": dict(name="폴리마켓", hold=dt.date(2026, 9, 1), sdmin=0.4, floor=0.8, filters=["전부", "덜 붐비는 도시", "열린 지 60일 안", "정산 재현 97%+"]),
    "kalshi": dict(name="칼시", hold=dt.date(2026, 10, 1), sdmin=0.8, floor=1.5, filters=["전부", "덜 붐비는 도시"]),
}
TOPK = 20; MIN_DISC = 200; MIN_HOLD = 100; ALPHA_Q = 0.05 / TOPK

# ───────────────────────── 모으기 ─────────────────────────
def _price_two(tok, ts_list):
    import pmk_analyze as PA
    p = os.path.join(PA.O, "prices", tok[-24:] + ".json")
    if not os.path.exists(p): return [None] * len(ts_list)
    cs = json.load(open(p)); out = []
    for ts in ts_list:
        best = None
        for c in cs:
            r = c.get("resolution_seconds")
            if r and c["timestamp"] + r <= ts: best = c["price"]
        out.append(best)
    return out

def build_poly():
    import pmk_fetch as PF, pmk_analyze as PA
    hold = VENUE["poly"]["hold"]
    ev = [e for e in PF.load_events("H") if e["date"] >= PA.START]
    st = PF.stations("H"); ev = [e for e in ev if e["icao"] in st]
    first = {}
    for e in PF.load_events("H"): first[e["city"]] = min(first.get(e["city"], e["date"]), e["date"])
    fc, ob, tzs = {}, {}, {}
    for icao in sorted({e["icao"] for e in ev}):
        tz = PA.tzname(icao)
        if not tz: continue
        tzs[icao] = tz; ob[icao] = PA.obs(icao, tz); fc[icao] = PA.model_max(icao)
    E, B = [], []
    for e in ev:
        icao = e["icao"]
        if icao not in tzs or not fc[icao]: continue
        z = ZoneInfo(tzs[icao]); D = e["date"]; mk = e["markets"]
        win = [i for i, x in enumerate(mk) if x["yes"] > 0.5]
        if len(win) != 1: continue
        win = win[0]
        tss = [int(dt.datetime.combine(D - dt.timedelta(days=1), dt.time(1), tzinfo=z).timestamp()), int(dt.datetime.combine(D, dt.time(1), tzinfo=z).timestamp())]
        px = [_price_two(x["token"], tss) for x in mk]
        tb = ob[icao].get(D); x = mk[win]
        truth_ok = None if tb is None else ((x["lo"] is None or tb >= x["lo"]) and (x["hi"] is None or tb <= x["hi"]))
        for j, (tag, k) in enumerate((("A", 2), ("B", 1))):
            pj = [p[j] for p in px]
            if any(p is None for p in pj) or sum(pj) <= 0: continue
            eid = len(E)
            E.append(dict(eid=eid, site=icao, city=e["city"], date=D, tag=tag, k=k, volume=float(e["volume"] or 0), age=(D - first[e["city"]]).days, truth_ok=truth_ok))
            for i, (m, p) in enumerate(zip(mk, pj)):
                B.append(dict(eid=eid, lo=m["lo"], hi=m["hi"], y=1.0 if i == win else 0.0, mid=p, buy_y=min(0.99, p + 0.01), buy_n=min(0.99, 1 - p + 0.01)))
    E = pd.DataFrame(E); B = pd.DataFrame(B)
    dsc = E[(E.date < hold) & (E.tag == "B") & E.truth_ok.notna()]
    clean = set(dsc.groupby("city").truth_ok.mean().pipe(lambda s: s[s >= 0.97]).index)
    cv = E[E.date < hold].groupby("city").volume.median(); quiet = set(cv[cv < cv.quantile(1 / 3)].index)
    E["f_덜 붐비는 도시"] = E.city.isin(quiet); E["f_열린 지 60일 안"] = E.age <= 60; E["f_정산 재현 97%+"] = E.city.isin(clean)
    return dict(E=E, B=B, fc=fc, ob=ob, models=PF.FC_MODELS)

def build_kalshi():
    import pm_analyze as KA, pm_fetch as KF
    hold = VENUE["kalshi"]["hold"]
    fc, ob, E, B = {}, {}, [], []
    for s in KF.STATIONS:
        if not os.path.exists(os.path.join(KA.O, f"markets_{s}.json")): continue
        ob[s] = KA.obs(s); fc[s] = KA.model_max(s)
        if not fc[s]: continue
        for ev, lst, tk, cdl in KA.events(s):
            D = KA.tdate(ev); res = {m["ticker"]: (1.0 if m.get("result") == "yes" else 0.0) for m in lst}
            if sum(res.values()) != 1: continue
            br = {m["ticker"]: KA.lo_hi(m) for m in lst}
            vol = sum(float(m.get("volume_fp") or m.get("volume") or 0) for m in lst)
            for tag, k, ts in (("A", 2, dt.datetime.combine(D - dt.timedelta(days=1), dt.time(16), tzinfo=dt.timezone.utc)),
                               ("B", 1, dt.datetime.combine(D, dt.time(6), tzinfo=dt.timezone.utc))):
                q = KA.quotes(s, ev, tk, cdl, int(ts.timestamp()))
                if len(q) != len(lst): continue
                eid = len(E)
                E.append(dict(eid=eid, site=s, city=KF.STATIONS[s][0], date=D, tag=tag, k=k, volume=vol))
                for t in br:
                    bid, ask = q[t]; nb = 1 - bid
                    B.append(dict(eid=eid, lo=br[t][0], hi=br[t][1], y=res[t], mid=(bid + ask) / 2, buy_y=ask + KA.fee(ask), buy_n=nb + KA.fee(nb)))
    E = pd.DataFrame(E); B = pd.DataFrame(B)
    cv = E[E.date < hold].groupby("city").volume.median(); quiet = set(cv[cv < cv.quantile(1 / 3)].index)
    E["f_덜 붐비는 도시"] = E.city.isin(quiet)
    return dict(E=E, B=B, fc=fc, ob=ob, models=[m for m in __import__("pm_fetch").FC_MODELS])

# ───────────────────────── 확률 갈래 ─────────────────────────
def prob_table(V, venue):
    """사건 줄마다 (출처, 창) 갈래의 평균 · 퍼짐 — 그때 알던 관측만"""
    cfg = VENUE[venue]; E = V["E"]; models = V["models"]
    srcs = models + ["섞음", "평균", "가운데값"]
    keys = [(s, w) for s in srcs for w in WINS]
    MU = np.full((len(E), len(keys)), np.nan); SD = np.full((len(E), len(keys)), np.nan)
    for site, g in E.groupby("site"):
        OB = V["ob"].get(site, {}); FC = V["fc"].get(site, {})
        if not OB or not FC: continue
        dates = [d for d in OB] + [d for m in FC.values() for (d, _) in m]
        idx = pd.date_range(min(dates), max(dates), freq="D")
        O = pd.Series({pd.Timestamp(d): v for d, v in OB.items()}, dtype=float).reindex(idx)
        for k in (1, 2):
            rows = g[g.k == k]
            if rows.empty: continue
            at = pd.DatetimeIndex(pd.to_datetime(rows.date))
            Fm = pd.DataFrame({m: pd.Series({pd.Timestamp(d): v for (d, kk), v in FC[m].items() if kk == k}) for m in models if m in FC}).reindex(idx)
            Fm = Fm.reindex(columns=models).astype(float)
            Err = Fm.sub(O, axis=0)
            for w in WINS:
                mp = MINP[w]
                bias = Err.rolling(w, min_periods=mp).mean().shift(k + 1)
                sdm = Err.rolling(w, min_periods=mp).std().shift(k + 1).clip(lower=cfg["sdmin"])
                C = Fm - bias
                ok = C.notna() & sdm.notna()
                Cv = C.where(ok).to_numpy(); Sv = sdm.where(ok).to_numpy()
                u = 1 / Sv; n = np.sum(~np.isnan(u), axis=1); rho = 0.6
                cc = rho / (1 - rho + np.maximum(n, 1) * rho)
                us = np.nansum(u, axis=1)
                wgt = np.maximum(0, u * (u - (cc * us)[:, None]))
                wgt = np.where(np.isnan(wgt), 0, wgt)
                zero = wgt.sum(axis=1) == 0
                alt = np.where(np.isnan(Sv), 0, 1 / np.where(np.isnan(Sv), 1, Sv) ** 2)
                wgt[zero] = alt[zero]; ws = wgt.sum(axis=1)
                blend = np.where(ws > 0, np.nansum(wgt * np.where(np.isnan(Cv), 0, Cv), axis=1) / np.where(ws > 0, ws, 1), np.nan)
                cand = {m: C[m].where(ok[m]) for m in models}
                cand["섞음"] = pd.Series(blend, index=idx)
                cand["평균"] = C.where(ok).mean(axis=1); cand["가운데값"] = C.where(ok).median(axis=1)
                for s, mu in cand.items():
                    sd = np.sqrt(((mu - O) ** 2).rolling(w, min_periods=mp).mean().shift(k + 1)).clip(lower=cfg["floor"])
                    j = keys.index((s, w))
                    MU[rows.index, j] = mu.reindex(at).to_numpy(); SD[rows.index, j] = sd.reindex(at).to_numpy()
    return keys, MU, SD

# ───────────────────────── 쓸기 ─────────────────────────
class Ctx:
    """시장 하나의 구간 줄 · 사건 줄 · 마스크(미리 계산)"""
    def __init__(self, V, venue):
        self.venue = venue; cfg = VENUE[venue]
        E = V["E"].sort_values("eid").reset_index(drop=True); B = V["B"].sort_values("eid", kind="stable").reset_index(drop=True)
        self.E, self.B = E, B
        self.ev = B.eid.to_numpy()
        self.starts = np.flatnonzero(np.r_[True, self.ev[1:] != self.ev[:-1]])
        self.ev_of_group = self.ev[self.starts]
        self.lo = np.where(B.lo.isna(), -np.inf, B.lo.astype(float) - 0.5); self.hi = np.where(B.hi.isna(), np.inf, B.hi.astype(float) + 0.5)
        self.y = B.y.to_numpy(float); self.buy_y = B.buy_y.to_numpy(float); self.buy_n = B.buy_n.to_numpy(float)
        self.pnl = {"예": self.y - self.buy_y, "아니오": (1 - self.y) - self.buy_n}
        self.cost = {"예": self.buy_y, "아니오": self.buy_n}
        self.band = np.searchsorted(BAND_EDGES, B.mid.to_numpy(float), side="right")
        ed = E.set_index("eid")
        self.date = ed.date.reindex(self.ev).to_numpy()
        self.hold = np.array([d >= cfg["hold"] for d in self.date])
        self.time = (ed.tag.reindex(self.ev).to_numpy() == "B").astype(int)
        self.filt = {"전부": np.ones(len(B), bool)}
        for f in cfg["filters"][1:]: self.filt[f] = ed[f"f_{f}"].reindex(self.ev).to_numpy(bool)
        self.erow = ed.index.get_indexer(self.ev)          # 구간 줄 → 사건 줄(E 순서)

    def probs(self, mu, sd):
        m = mu[self.erow]; s = sd[self.erow]
        return ndtr((self.hi - m) / s) - ndtr((self.lo - m) / s)

def _stats(mask, pnl, split):
    out = []
    for sp in (False, True):
        mm = mask & (split == sp); x = pnl[mm]
        out += [int(mm.sum()), float(x.sum()), float((x * x).sum())]
    return out

def sweep_variant(C, P, emit, meta):
    """확률 P 하나로 규칙 전부 — emit(meta + 규칙, [dn, dsum, dsq, hn, hsum, hsq])"""
    ok = ~np.isnan(P)
    e = {"예": np.where(ok, P - C.buy_y, -np.inf), "아니오": np.where(ok, (1 - P) - C.buy_n, -np.inf)}
    tb = {s: np.searchsorted(THS, e[s], side="right") for s in e}        # tb > j  ⇔  e ≥ THS[j]
    nb = 5; nt = len(THS) + 1
    for fname, fm in C.filt.items():
        # 고르기 = 전부: 칸(시점 × 가격대 × 문턱 칸)별 합을 한 번에
        cell = {}
        for s in ("예", "아니오"):
            cid = (C.time * nb + C.band) * nt + tb[s]
            for sp in (False, True):
                mm = fm & (C.hold == sp) & ok
                w = C.pnl[s][mm]; c = cid[mm]; L = 2 * nb * nt
                cell[(s, sp)] = np.stack([np.bincount(c, minlength=L), np.bincount(c, weights=w, minlength=L), np.bincount(c, weights=w * w, minlength=L)]).reshape(3, 2, nb, nt)
        for t in (0, 1):
            for bname, bs in BANDSETS.items():
                for j, th in enumerate(THS):
                    for side in SIDES:
                        ss = ["예", "아니오"] if side == "둘 다" else [side]
                        v = []
                        for sp in (False, True):
                            a = sum(cell[(s, sp)][:, t, bs, j + 1:].sum(axis=(1, 2)) for s in ss)
                            v += [int(a[0]), float(a[1]), float(a[2])]
                        emit(dict(meta, time="AB"[t], side=side, band=bname, filt=fname, th=float(th), pick="전부"), v)
        # 고르기 = 묶음마다 가장 큰 하나
        for bname, bs in BANDSETS.items():
            allow = fm & np.isin(C.band, bs)
            for side in SIDES:
                if side == "둘 다":
                    use_y = e["예"] >= e["아니오"]; ee = np.where(use_y, e["예"], e["아니오"]); pp = np.where(use_y, C.pnl["예"], C.pnl["아니오"])
                else:
                    ee = e[side]; pp = C.pnl[side]
                em = np.where(allow, ee, -np.inf)
                gmax = np.maximum.reduceat(em, C.starts)
                gid = np.repeat(np.arange(len(C.starts)), np.diff(np.r_[C.starts, len(em)]))
                hit = (em == gmax[gid]) & np.isfinite(em)
                idx = np.flatnonzero(hit); _, keep = np.unique(gid[idx], return_index=True); idx = idx[keep]
                tbi = np.searchsorted(THS, em[idx], side="right")
                for t in (0, 1):
                    for j, th in enumerate(THS):
                        sel = idx[(C.time[idx] == t) & (tbi > j)]
                        v = []
                        for sp in (False, True):
                            x = pp[sel[C.hold[sel] == sp]]
                            v += [int(len(x)), float(x.sum()), float((x * x).sum())]
                        emit(dict(meta, time="AB"[t], side=side, band=bname, filt=fname, th=float(th), pick="가장 큰 하나"), v)

def sweep_baseline(C, emit):
    for fname, fm in C.filt.items():
        for t in (0, 1):
            for bname, bs in BANDSETS.items():
                for side in ("예", "아니오"):
                    m = fm & (C.time == t) & np.isin(C.band, bs)
                    emit(dict(src="예보 없음", W=0, s=0.0, time="AB"[t], side=side, band=bname, filt=fname, th=float("nan"), pick="전부"), _stats(m, C.pnl[side], C.hold))

def materialize(C, keys, MU, SD, r):
    """전략 한 줄 → 거래 표(date · pnl · cost · hold) — 쓸기와 같은 계산"""
    t = "AB".index(r["time"])
    fm = C.filt[r["filt"]]; bs = BANDSETS[r["band"]]
    if r["src"] == "예보 없음":
        m = fm & (C.time == t) & np.isin(C.band, bs)
        return pd.DataFrame(dict(date=C.date[m], pnl=C.pnl[r["side"]][m], cost=C.cost[r["side"]][m], hold=C.hold[m]))
    j = keys.index((r["src"], int(r["W"]))); P = C.probs(MU[:, j], SD[:, j] * r["s"]); ok = ~np.isnan(P)
    e = {"예": np.where(ok, P - C.buy_y, -np.inf), "아니오": np.where(ok, (1 - P) - C.buy_n, -np.inf)}
    rows = []
    if r["pick"] == "전부":
        for s in (["예", "아니오"] if r["side"] == "둘 다" else [r["side"]]):
            m = fm & (C.time == t) & np.isin(C.band, bs) & (e[s] >= r["th"]) & ok
            rows.append(pd.DataFrame(dict(date=C.date[m], pnl=C.pnl[s][m], cost=C.cost[s][m], hold=C.hold[m])))
        return pd.concat(rows, ignore_index=True)
    allow = fm & np.isin(C.band, bs)
    if r["side"] == "둘 다":
        use_y = e["예"] >= e["아니오"]; ee = np.where(use_y, e["예"], e["아니오"]); pp = np.where(use_y, C.pnl["예"], C.pnl["아니오"]); cc = np.where(use_y, C.cost["예"], C.cost["아니오"])
    else:
        ee, pp, cc = e[r["side"]], C.pnl[r["side"]], C.cost[r["side"]]
    em = np.where(allow, ee, -np.inf); gmax = np.maximum.reduceat(em, C.starts)
    gid = np.repeat(np.arange(len(C.starts)), np.diff(np.r_[C.starts, len(em)]))
    idx = np.flatnonzero((em == gmax[gid]) & np.isfinite(em)); _, keep = np.unique(gid[idx], return_index=True); idx = idx[keep]
    idx = idx[(C.time[idx] == t) & (em[idx] >= r["th"])]
    return pd.DataFrame(dict(date=C.date[idx], pnl=pp[idx], cost=cc[idx], hold=C.hold[idx]))

def boot_q(df, qs, B=4000, seed=11):
    """날짜 묶음 부트스트랩 — 계약당 평균의 분위"""
    g = df.groupby("date").pnl.agg(["sum", "count"]); s, n = g["sum"].to_numpy(), g["count"].to_numpy()
    if len(g) < 5: return [None] * len(qs)
    rng = np.random.default_rng(seed); i = rng.integers(0, len(g), size=(B, len(g)))
    m = s[i].sum(axis=1) / n[i].sum(axis=1)
    return [float(np.quantile(m, q)) for q in qs]

def describe(r, venue):
    if r["src"] == "예보 없음":
        return f"{r['time']} · {r['side']} · {r['band']} 전부 사기(예보 없음) · {r['filt']}"
    src = {"gfs_global": "GFS", "ecmwf_ifs025": "ECMWF", "icon_global": "ICON", "gem_global": "GEM", "jma_gsm": "JMA", "ncep_nbm_conus": "NBM", "ncep_hrrr_conus": "HRRR"}.get(r["src"], r["src"])
    return f"{r['time']} · {r['side']} · {r['band']} · θ {r['th'] * 100:.0f}%p · {r['pick']} · {src} · 창 {int(r['W'])}일 · 퍼짐 ×{r['s']:g} · {r['filt']}"

def run_venue(venue):
    V = pickle.load(open(os.path.join(SW, venue + ".pkl"), "rb"))
    C = Ctx(V, venue); keys, MU, SD = prob_table(V, venue)
    out = []
    def emit(meta, v): out.append({**meta, "dn": v[0], "dsum": v[1], "dsq": v[2], "hn": v[3], "hsum": v[4], "hsq": v[5]})
    t0 = time.time()
    for j, (src, w) in enumerate(keys):
        for s in SMULT:
            P = C.probs(MU[:, j], SD[:, j] * s)
            sweep_variant(C, P, emit, dict(src=src, W=w, s=s))
        print(venue, j + 1, "/", len(keys), f"{time.time() - t0:.0f}s", flush=True)
    sweep_baseline(C, emit)
    S = pd.DataFrame(out); S["venue"] = venue
    for p in ("d", "h"):
        n = S[p + "n"].clip(lower=1); m = S[p + "sum"] / n; var = (S[p + "sq"] / n - m * m) * n / (n - 1).clip(lower=1)
        S[p + "mean"] = np.where(S[p + "n"] > 0, m, np.nan); S[p + "tst"] = np.where(S[p + "n"] > 1, m / np.sqrt(var.clip(lower=1e-12) / n), np.nan)
    return C, keys, MU, SD, S

def judge(C, keys, MU, SD, S, venue):
    el = S[S.dn >= MIN_DISC].sort_values("dtst", ascending=False)
    top = el.head(TOPK).copy(); res = []
    for _, r in top.iterrows():
        T = materialize(C, keys, MU, SD, r)
        dsc, hd = T[~T.hold], T[T.hold]
        assert len(dsc) == r.dn and len(hd) == r.hn, (len(dsc), r.dn, len(hd), r.hn)
        q = boot_q(hd, [ALPHA_Q, 0.05, 0.95]) if len(hd) else [None] * 3
        ok = len(hd) >= MIN_HOLD and q[0] is not None and q[0] > 0
        res.append(dict(rule=describe(r, venue), d_n=int(r.dn), d_days=int(dsc.date.nunique()), d_mean=float(r.dmean), d_t=float(r.dtst),
                        h_n=int(r.hn), h_days=int(hd.date.nunique()), h_mean=None if not len(hd) else float(hd.pnl.mean()),
                        h_roi=None if not len(hd) else float(hd.pnl.sum() / hd.cost.sum()), h_ci90=q[1:], h_q_lo=q[0],
                        verdict="살아남음" if ok else ("자료 부족" if len(hd) < MIN_HOLD else "탈락"),
                        h_mean_plus1c=None if not len(hd) or venue != "poly" else float(hd.pnl.mean() - 0.01),
                        h_q_lo_plus1c=None if q[0] is None or venue != "poly" else q[0] - 0.01))
    both = S[(S.dn >= MIN_DISC) & (S.hn >= MIN_HOLD)]
    rho = float(both[["dmean", "hmean"]].rank().corr().iloc[0, 1]) if len(both) > 10 else None
    pos_d = both.dmean > 0
    cheat = both.sort_values("hmean", ascending=False).head(1)
    top1 = both.sort_values("dtst", ascending=False)
    k = max(1, len(top1) // 100)
    summ = dict(venue=VENUE[venue]["name"], n_strategies=int(len(S)), n_eligible=int(len(el)), n_both=int(len(both)),
                period_disc=[str(min(C.date[~C.hold])), str(max(C.date[~C.hold]))], period_hold=[str(min(C.date[C.hold])), str(max(C.date[C.hold]))],
                events_disc=int(C.E[C.E.date < VENUE[venue]["hold"]].eid.nunique()), events_hold=int(C.E[C.E.date >= VENUE[venue]["hold"]].eid.nunique()),
                rank_corr=rho, share_pos_disc=float(pos_d.mean()), share_pos_hold=float((both.hmean > 0).mean()),
                share_pos_hold_given_pos_disc=float((both[pos_d].hmean > 0).mean()) if pos_d.any() else None,
                top1pct_hold_mean=float(top1.head(k).hmean.mean()), all_hold_mean=float(both.hmean.mean()),
                cheat=None if cheat.empty else dict(rule=describe(cheat.iloc[0], venue), h_mean=float(cheat.iloc[0].hmean), h_n=int(cheat.iloc[0].hn), d_mean=float(cheat.iloc[0].dmean), d_n=int(cheat.iloc[0].dn)),
                survivors=int(sum(x["verdict"] == "살아남음" for x in res)), top=res)
    return summ

def write_md(out):
    c = lambda x, n=1: "—" if x is None else f"{x * 100:+.{n}f}"
    L = ["# 만 가지 전략 리허설 — 기온 예측시장에서 살아남는 규칙이 있나", "",
         "> 내부 연구 — 투자 권유 아님 · 대외 인용 금지 · 날씨예측 에이전트(제품)와 섞지 않음. 한국 거주자의 예측시장 이용 · 그에 대한 조언은 법적 문제가 있을 수 있다.", "",
         "만든 법: `lab/swarm.py`(규칙은 머리말 — 결과를 보기 전에 커밋). 고르는 기간에서 t 값 상위 20개를 고르고, 판정 기간에서 한 번만 본다.", "",
         "## 1. 무엇을 돌렸나", "", "| 시장 | 전략 수 | 고르는 기간(묶음) | 판정 기간(묶음) | 고르는 기간 거래 200+ | 둘 다 충분 |", "|---|---|---|---|---|---|"]
    for v in out.values():
        L.append(f"| {v['venue']} | {v['n_strategies']:,} | {v['period_disc'][0]} ~ {v['period_disc'][1]} ({v['events_disc']:,}) | {v['period_hold'][0]} ~ {v['period_hold'][1]} ({v['events_hold']:,}) | {v['n_eligible']:,} | {v['n_both']:,} |")
    L += ["", "전략 수에는 예보 없는 규칙(시장 버릇)도 들어 있다. 묶음 = 도시 × 날 × 시점.", "", "## 2. 판정 — 고른 20개가 보지 않은 기간에도 남았나", ""]
    for v in out.values():
        L += [f"**{v['venue']}** — 살아남음 {v['survivors']} / {len(v['top'])}", "",
              "| # | 규칙 | 고를 때 거래 · 날 | 고를 때 계약당(센트) | t | 판정 때 거래 · 날 | 판정 때 계약당(센트) | 90% 구간 | 한쪽 하한(0.25%) | 투입 대비 | 판정 |", "|---|---|---|---|---|---|---|---|---|---|---|"]
        for i, r in enumerate(v["top"], 1):
            ci = "—" if not r["h_ci90"] or r["h_ci90"][0] is None else f"[{r['h_ci90'][0] * 100:+.1f}, {r['h_ci90'][1] * 100:+.1f}]"
            L.append(f"| {i} | {r['rule']} | {r['d_n']} · {r['d_days']} | {c(r['d_mean'])} | {r['d_t']:.1f} | {r['h_n']} · {r['h_days']} | {c(r['h_mean'])} | {ci} | {c(r['h_q_lo'])} | {c(r['h_roi'])}% | {r['verdict']} |")
        L.append("")
    L += ["## 3. 고를 때 순위에 정보가 있나(판정 아님)", "", "| 시장 | 순위 상관(고를 때 ↔ 판정 때) | 고를 때 플러스인 전략 | 판정 때 플러스 | 고를 때 플러스였던 것 중 판정 때도 플러스 | 상위 1% 의 판정 때 평균 | 전체 판정 때 평균 |", "|---|---|---|---|---|---|---|"]
    for v in out.values():
        rc = "—" if v["rank_corr"] is None else f"{v['rank_corr']:+.2f}"
        pg = "—" if v["share_pos_hold_given_pos_disc"] is None else f"{v['share_pos_hold_given_pos_disc']:.0%}"
        L.append(f"| {v['venue']} | {rc} | {v['share_pos_disc']:.0%} | {v['share_pos_hold']:.0%} | {pg} | {c(v['top1pct_hold_mean'])}센트 | {c(v['all_hold_mean'])}센트 |")
    L += ["", "## 4. 속임수 예시 — 판정 기간을 보고 거꾸로 고르면(판정 아님)", ""]
    for v in out.values():
        ch = v["cheat"]
        if ch: L.append(f"- {v['venue']}: 「{ch['rule']}」 판정 때 계약당 {c(ch['h_mean'])}센트({ch['h_n']}개) — 같은 규칙이 고를 때는 {c(ch['d_mean'])}센트({ch['d_n']}개).")
    L += ["", "수십만 개 중 가장 좋은 것은 언제나 좋아 보인다. 그래서 판정은 미리 고른 20개만 본다.", ""]
    ck = out.get("poly", {}).get("checks")
    if ck:
        L += ["## 5. 살아남은 폴리마켓 규칙 점검(돌린 뒤 — 판정은 바꾸지 않음)", "",
              "세 개는 사실상 한 규칙이다: **전날 현지 01:00, 정산 재현 97% 이상 도시에서, 우리 확률보다 시장이 20%p 넘게 비싸게 매긴 구간에 「아니오」**.", "",
              "| 규칙 | 판정 때 계약당 | +1센트 | +2센트 | +3센트 | +5센트 | 달마다(센트) | 가격 칸 1시간 / 3시간 | 플러스 도시 | 현지 18시까지 예보만 | 예보 없이 같은 조건 |", "|---|---|---|---|---|---|---|---|---|---|---|"]
        for x in ck:
            cs = lambda k: f"{x['cost'][k]['mean'] * 100:+.1f} ({x['cost'][k]['q_lo'] * 100:+.1f})"
            bm = " · ".join(f"{k[5:]}월 {v['mean'] * 100:+.0f}" for k, v in x["by_month"].items())
            br = " / ".join(f"{v['mean'] * 100:+.1f}({v['n']})" for v in x["by_res"].values())
            L.append(f"| {x['rule']} | {cs('+0')} | {cs('+1')} | {cs('+2')} | {cs('+3')} | {cs('+5')} | {bm} | {br} | {x['cities_pos']}/{x['cities']} | {x['hours18']['mean'] * 100:+.1f} ({x['hours18']['q_lo'] * 100:+.1f}) | {x['no_forecast']['mean'] * 100:+.1f}({x['no_forecast']['n']}) |")
        x0 = ck[0]
        L += ["", "괄호 = 한쪽 하한(0.25%). +n센트 = 사는 값을 그만큼 더 비싸게 쳤을 때.", "",
              f"- 이 구간들에 시장은 평균 {x0['p_mkt']:.0%}, 우리는 {x0['p_ours']:.0%} 를 매겼고 실제로 일어난 것은 {x0['p_hit']:.0%} — 시장은 비싸게, 우리는 너무 낮게 봤다. 방향만 우리가 맞았다.",
              "- 묵은 가격(3시간 칸) 탓이 아니다: 1시간 칸 기간에도 비슷하다. 늦게 공개된 예보 탓도 아니다: 현지 18시까지 예보만 써도 같다.",
              "- 예보 없이 같은 조건(전날 · 같은 도시 · 아니오)만으로는 판정 때 +1 ~ +2센트 — 나머지는 예보에서 온다."]
        ls = out["poly"].get("live_spread") or {}
        if ls.get("n"):
            L.append(f"- **실제로 살 수 있는 값은 확인 못 함**: 가격 기록은 한 값뿐이다. {ls['at']} 에 열린 섭씨 묶음 {ls['events']}개 중 가운데 값 30~50센트 구간 {ls['n']}개의 매수 · 매도 차는 가운데 {ls['spread_median'] * 100:.0f}센트 · 넓은 쪽(75%) {ls['spread_p75'] * 100:.0f}센트, 호가 물량 가운데 ${ls['liq_median']:,.0f}. "
                     "반 차만큼 더 비싸게 사면 +1.5 ~ +3센트, 거래 수수료(날씨 시장 받는 쪽 요율 1%)까지 더하면 +2 ~ +3센트 칸이 현실에 가깝다 — 평균은 남지만 엄격한 하한은 0 언저리다. 전날 새벽 1시의 호가는 이보다 얇을 수 있다.")
        L += ["- 그래서 이것은 **「찾았다」가 아니라 「앞으로 실제 호가로 확인할 첫 후보」**다. 확인은 판정 뒤 기간(12/16~)에 실제 매수 · 매도 호가와 물량을 기록하며 같은 규칙을 종이로만 따라가 본다.", ""]
    open(os.path.join(REPORT, "swarm.md"), "w").write("\n".join(L) + "\n")

# ───────────────────────── 살아남은 규칙 점검(돌린 뒤 — 판정은 바꾸지 않는다) ─────────────────────────
def _hours_capped_fc(icao, hmax=18):
    """하루 최고를 현지 0~18시로만 — 이 시각 값의 실행은 A(전날 01:00) 전에 반드시 공개돼 있다"""
    import pmk_analyze as PA, pmk_fetch as PF
    out = {}
    for m in PF.FC_MODELS:
        p = os.path.join(PA.O, "fc", m, icao + ".json")
        if not os.path.exists(p): continue
        j = json.load(open(p))
        if "hourly" not in j: continue
        h = pd.DataFrame(j["hourly"]); t = pd.to_datetime(h["time"]); h["d"] = t.dt.date; h = h[t.dt.hour <= hmax]
        for k in (1, 2):
            c = f"temperature_2m_previous_day{k}"
            if c not in h: continue
            g = h.groupby("d")[c].agg(["max", "count"]); g = g[g["count"] >= 15]
            for d, r in g.iterrows(): out.setdefault(m, {})[(d, k)] = float(r["max"])
    return out

def _live_spread():
    """지금 열린 섭씨 묶음의 매수 · 매도 호가 차(한 번 찍은 값 — 시각에 따라 다르다)"""
    import pmk_fetch as PF, re, statistics as st
    ev, cur = [], None
    for _ in range(6):
        j = PF.get("https://gamma-api.polymarket.com/events/keyset?limit=100&closed=false&tag_slug=weather&order=endDate&ascending=false" + (f"&after_cursor={cur}" if cur else ""))
        ev += j.get("events", []); cur = j.get("next_cursor")
        if not cur: break
    ev = [e for e in ev if "Highest temperature in" in e.get("title", "") and any("°C" in (m.get("groupItemTitle") or "") for m in e["markets"]) and not re.search("Seoul|Incheon|Busan|Hong Kong", e["title"])]
    rows = [((m.get("bestBid") or 0.0), m["bestAsk"], m.get("liquidityClob") or 0, m.get("feeType"), m.get("feeSchedule")) for e in ev for m in e["markets"] if m.get("bestAsk") is not None]
    sel = [r for r in rows if 0.3 <= (r[0] + r[1]) / 2 < 0.5]
    sp = sorted(r[1] - r[0] for r in sel)
    return dict(at=dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M UTC"), events=len(ev), n=len(sel), spread_median=st.median(sp) if sp else None,
                spread_p75=sp[int(0.75 * len(sp))] if sp else None, liq_median=st.median(r[2] for r in sel) if sel else None,
                fee=next((dict(type=r[3], schedule=r[4]) for r in rows if r[3]), None))

def check_poly():
    out = json.load(open(os.path.join(REPORT, "swarm.json")))
    names = [r["rule"] for r in out["poly"]["top"] if r["verdict"] == "살아남음"]
    if not names: return
    V = pickle.load(open(os.path.join(SW, "poly.pkl"), "rb")); C = Ctx(V, "poly"); keys, MU, SD = prob_table(V, "poly")
    V2 = dict(V); V2["fc"] = {i: _hours_capped_fc(i) for i in V["fc"]}; k2, MU2, SD2 = prob_table(V2, "poly")
    St = pd.read_pickle(os.path.join(SW, "poly_strategies.pkl"))
    top = St[St.dn >= MIN_DISC].sort_values("dtst", ascending=False).head(TOPK)
    res = pd.read_csv(os.path.join(REPORT, "pmk_events.csv"))[["icao", "date", "tag", "res_h"]]
    E = C.E.assign(ds=C.E.date.astype(str)).merge(res.rename(columns={"icao": "site", "date": "ds"}), on=["site", "ds", "tag"], how="left").set_index("eid")
    chk = []
    for _, r in top.iterrows():
        if describe(r, "poly") not in names: continue
        T = materialize(C, keys, MU, SD, r); H = T[T.hold]
        # 같은 줄을 다시 골라 도시 · 가격 칸 길이를 붙인다(쓸기와 같은 조건)
        j = keys.index((r["src"], int(r["W"]))); P = C.probs(MU[:, j], SD[:, j] * r["s"]); ok = ~np.isnan(P)
        side = r["side"]; e = np.where(ok, ((1 - P) - C.buy_n) if side == "아니오" else (P - C.buy_y), -np.inf)
        m = C.filt[r["filt"]] & (C.time == "AB".index(r["time"])) & np.isin(C.band, BANDSETS[r["band"]]) & (e >= r["th"]) & ok & C.hold
        X = pd.DataFrame(dict(eid=C.ev[m], pnl=C.pnl[side][m], P=P[m], mid=C.B.mid.to_numpy()[m], y=C.y[m]))
        X = X.join(E[["city", "res_h"]], on="eid")
        assert len(X) == len(H)
        T2 = materialize(C, k2, MU2, SD2, r); H2 = T2[T2.hold]
        base = St[(St.src == "예보 없음") & (St.time == r["time"]) & (St.side == side) & (St.band == r["band"]) & (St.filt == r["filt"])].iloc[0]
        bycity = X.groupby("city").pnl.agg(["size", "mean"])
        chk.append(dict(rule=describe(r, "poly"),
                        cost={f"+{int(c * 100)}": dict(mean=float(H.pnl.mean() - c), q_lo=boot_q(H.assign(pnl=H.pnl - c), [ALPHA_Q])[0]) for c in (0.0, 0.01, 0.02, 0.03, 0.05)},
                        by_month={k: dict(n=int(len(g)), mean=float(g.pnl.mean())) for k, g in H.groupby(H.date.astype(str).str[:7])},
                        by_res={f"{k:g}": dict(n=int(len(g)), mean=float(g.pnl.mean())) for k, g in X.groupby("res_h")},
                        cities=int(len(bycity)), cities_pos=int((bycity["mean"] > 0).sum()),
                        top_city=dict(city=str(bycity["size"].idxmax()), n=int(bycity["size"].max())),
                        p_ours=float(X.P.mean()), p_mkt=float(X.mid.mean()), p_hit=float(X.y.mean()),
                        hours18=dict(n=int(len(H2)), mean=float(H2.pnl.mean()), q_lo=boot_q(H2, [ALPHA_Q])[0]),
                        no_forecast=dict(n=int(base.hn), mean=float(base.hmean))))
    out["poly"]["checks"] = chk
    try: out["poly"]["live_spread"] = _live_spread()
    except Exception as ex: out["poly"]["live_spread"] = dict(error=str(ex)[:120])
    json.dump(out, open(os.path.join(REPORT, "swarm.json"), "w"), indent=1, ensure_ascii=False, default=lambda o: o.item() if hasattr(o, "item") else str(o))
    write_md(out)

if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "run"
    os.makedirs(SW, exist_ok=True)
    if cmd == "build":
        for v, f in (("kalshi", build_kalshi), ("poly", build_poly)):
            t0 = time.time(); V = f(); pickle.dump(V, open(os.path.join(SW, v + ".pkl"), "wb"))
            print(v, "events", len(V["E"]), "brackets", len(V["B"]), f"{time.time() - t0:.0f}s", flush=True)
    elif cmd == "run":
        out, tops = {}, []
        for v in sys.argv[2:] or ("kalshi", "poly"):
            C, keys, MU, SD, S = run_venue(v)
            S.to_pickle(os.path.join(SW, v + "_strategies.pkl"))
            out[v] = judge(C, keys, MU, SD, S, v)
            tops += [dict(venue=out[v]["venue"], **r) for r in out[v]["top"]]
            print(json.dumps({k: x for k, x in out[v].items() if k != "top"}, ensure_ascii=False, default=str), flush=True)
        json.dump(out, open(os.path.join(REPORT, "swarm.json"), "w"), indent=1, ensure_ascii=False, default=lambda o: o.item() if hasattr(o, "item") else str(o))
        pd.DataFrame(tops).to_csv(os.path.join(REPORT, "swarm_top.csv"), index=False)
        write_md(out)
        if "poly" in out: check_poly()
    elif cmd == "check":
        check_poly()
