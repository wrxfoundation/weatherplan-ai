"""검증 보강(12/15 「금융 · 날씨 전문가 양쪽이 보기에도 적정한가」) — analyze.py 결과를 더 엄하게 다시 잰다.
   python3 lab/robust.py   → report/robust.json
기상 쪽
  R1 정답을 ERA5 격자값 대신 공항 관측소(NOAA GHCN-D, 기후보고와 같은 하루 최고 · 최저)로
  R2 기준 예보를 셋으로: 1991~2020 평년 · 바로 앞 10년 평년(추세 반영) · 지속성(k일 전 실제값을 그대로)
  R3 CPC 채점을 관측소 3분위(1991~2020 · 앞 10년)로, 겹치는 창을 뺀 표본으로 방향 적중
금융 쪽
  R4 회귀 기울기와 HAC(Newey–West) 표준오차 · 주 단위는 겨울(해) 묶음 부트스트랩 신뢰구간
  R5 여러 칸을 한꺼번에 본 데 따른 보정(Benjamini–Hochberg)
  R6 민감도: 저장량 발표일(목요일 정산 구간) 빼기 · 2022년 겨울(유럽 위기) 빼기"""
import os, sys, json, glob, datetime as dt
import numpy as np, pandas as pd
from scipy import stats
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import *

rd = lambda f, **k: pd.read_csv(os.path.join(PROCESSED, f), **k)
def season_of(m): return "winter" if m in WINTER_MONTHS else "summer" if m in SUMMER_MONTHS else None
def wkey(s): return "w_winter" if s == "winter" else "w_summer"
def winter_id(d):
    y = d.year if d.month >= 11 else d.year - 1
    return f"{y}-{str(y + 1)[2:]}"

# ── 관측소 하루 평균 · 평년 ──
def station_obs():
    rows = []
    for c in CITIES:
        f = os.path.join(CACHE, "ghcn", c + ".csv")
        d = pd.read_csv(f); d["city"] = c; rows.append(d)
    d = pd.concat(rows)
    d["date"] = pd.to_datetime(d["DATE"]); d["t"] = (pd.to_numeric(d["TMAX"], errors="coerce") + pd.to_numeric(d["TMIN"], errors="coerce")) / 2
    d = d.dropna(subset=["t"])[["date", "city", "t"]]
    d["doy"] = np.minimum(d["date"].dt.dayofyear, 365)
    return d

def smooth_normal(g):
    m = g.groupby("doy")["v"].mean().reindex(range(1, 366)).interpolate().bfill().ffill()
    ext = pd.concat([m.iloc[-15:], m, m.iloc[:15]])
    s = ext.rolling(31, center=True).mean().iloc[15:-15]; s.index = range(1, 366)
    return s

def demand(t, s): return np.maximum(0, BASE_F - t) if s == "winter" else np.maximum(0, t - BASE_F)

def build_truth(st):
    """날짜별 가스 가중 수요 도일: 관측소 실제 · 평년(1991~2020) · 앞 10년 평년(그해 기준 바로 앞 10년)"""
    st = st.copy(); st["season"] = st["date"].dt.month.map(season_of)
    out = []
    for c, g in st.groupby("city"):
        g = g.set_index("date").sort_index()
        for s in ("winter", "summer"):
            v = g.assign(v=demand(g["t"], s))
            base = v[(v.index >= NORMAL_FROM) & (v.index <= NORMAL_TO)].reset_index()
            n30 = smooth_normal(base)
            recent = {}
            for y in range(int(START[:4]), int(END[:4]) + 1):
                rb = v[(v.index.year >= y - 10) & (v.index.year <= y - 1)].reset_index()
                recent[y] = smooth_normal(rb)
            cur = v[(v.index >= pd.Timestamp(START) - pd.Timedelta(days=40)) & (v["season"] == s)]
            for d, r in cur.iterrows():
                out.append((d, c, s, CITIES[c][wkey(s)], r["v"], n30.loc[r["doy"]], recent[d.year].loc[r["doy"]]))
    T = pd.DataFrame(out, columns=["date", "city", "season", "w", "dd", "n30", "n10"])
    agg = T.assign(x=T.w * T.dd, a=T.w * T.n30, b=T.w * T.n10).groupby(["date", "season"])[["x", "a", "b"]].sum().reset_index()
    cnt = T[T.w > 0].groupby("date")["city"].count()
    need = {s: sum(1 for v in CITIES.values() if v[wkey(s)] > 0) for s in ("winter", "summer")}
    agg = agg[agg["date"].map(cnt).fillna(0).values == agg["season"].map(need).values]
    return agg.rename(columns={"x": "dd", "a": "n30", "b": "n10"}).set_index("date")

def gfs_dd():
    g = rd("gfs.csv", parse_dates=["date"]); g["season"] = g["date"].dt.month.map(season_of); g = g[g["season"].notna()]
    g["w"] = [CITIES[c][wkey(s)] for c, s in zip(g["city"], g["season"])]
    g["x"] = g["w"] * [demand(t, s) for t, s in zip(g["t"], g["season"])]
    n = g[g.w > 0].groupby(["date", "lead"])["city"].count()
    F = g.groupby(["date", "lead"])["x"].sum()
    need = {s: sum(1 for v in CITIES.values() if v[wkey(s)] > 0) for s in ("winter", "summer")}
    ok = [n.get(i, 0) == need[season_of(i[0].month)] for i in F.index]
    return F[ok]

def r1_r2(truth, F, era):
    res = {}
    for s in ("winter", "summer"):
        tr = truth[truth["season"] == s]; tr = tr[tr.index >= START]
        rows = []
        for k in range(1, PREV_DAYS + 1):
            e, base30, base10, pers, era_e = [], [], [], [], []
            idx = []
            for d, r in tr.iterrows():
                f = F.get((d, k)); p = truth["dd"].get(d - pd.Timedelta(days=k))
                if f is None or p is None: continue
                idx.append(d); e.append(f - r["dd"]); base30.append(r["n30"] - r["dd"]); base10.append(r["n10"] - r["dd"]); pers.append(p - r["dd"])
                ev = era.get(d); era_e.append(np.nan if ev is None else ev - r["dd"])
            e = pd.Series(e, index=idx)
            deb = [abs(v - e[(e.index < d - pd.Timedelta(days=k)) & (e.index >= d - pd.Timedelta(days=k + 30))].mean()) for d, v in e.items()]
            deb = np.array([x for x in deb if not np.isnan(x)])
            mae = lambda a: float(np.nanmean(np.abs(a)))
            rows.append(dict(lead=k, n=len(e), mae_raw=mae(e.values), bias_raw=float(e.mean()), mae_debiased=float(deb.mean()),
                             mae_normal_1991_2020=mae(base30), mae_normal_prev10y=mae(base10), mae_persistence=mae(pers),
                             skill_vs_prev10y=float(1 - deb.mean() / mae(base10)), skill_vs_persistence=float(1 - deb.mean() / mae(pers)),
                             era5_minus_station_bias=float(np.nanmean(era_e))))
        res[s] = rows
    return res

def r3_cpc(st):
    """CPC 범주 확률을 관측소 3분위로 채점. 3분위: 1991~2020 · 앞 10년(추세 반영). 방향 적중은 겹치지 않는 발표만(14일 간격)"""
    cpc = rd("cpc.csv", parse_dates=["issued", "start", "end"])
    S = st.set_index(["city", "date"])["t"].sort_index()
    terc = {}
    for c, g in st.groupby("city"):
        s = g.set_index("date")["t"].sort_index()
        for L in (5, 7):
            w = s.rolling(L).mean().shift(-(L - 1)).dropna()
            dd = pd.DataFrame({"w": w, "doy": np.minimum(w.index.dayofyear, 365), "y": w.index.year})
            terc[(c, L)] = dd
    def bounds(c, L, doy, y0, y1):
        dd = terc[(c, L)]; near = dd[((abs(dd["doy"] - doy) <= 7) | (abs(dd["doy"] - doy) >= 358)) & (dd["y"] >= y0) & (dd["y"] <= y1)]["w"]
        return near.quantile(1 / 3), near.quantile(2 / 3)
    cache = {}
    res = {}
    for kind, L in ((610, 5), (814, 7)):
        sub = cpc[(cpc["kind"] == kind) & (cpc["start"] >= START) & (cpc["end"] <= pd.Timestamp(END) - pd.Timedelta(days=6))]
        acc = {"n30": [0.0, 0.0, 0], "n10": [0.0, 0.0, 0]}
        for r in sub.itertuples():
            try: w = S.loc[r.city].loc[r.start:r.end]
            except KeyError: continue
            if len(w) != L: continue
            m = w.mean(); doy = min(365, r.start.dayofyear)
            for key, (y0, y1) in (("n30", (1991, 2020)), ("n10", (r.start.year - 10, r.start.year - 1))):
                ck = (r.city, L, doy, y0, y1)
                if ck not in cache: cache[ck] = bounds(r.city, L, doy, y0, y1)
                lo, hi = cache[ck]; oa, ob = float(m > hi), float(m < lo)
                pa, pb = r.p_above / 100, r.p_below / 100
                acc[key][0] += (pa - oa) ** 2 + (pb - ob) ** 2; acc[key][1] += (1 / 3 - oa) ** 2 + (1 / 3 - ob) ** 2; acc[key][2] += 1
        res[str(kind)] = {k: dict(n=v[2], bss=1 - v[0] / v[1]) for k, v in acc.items()}
    return res

# ── 금융 쪽 ──
def nw_beta(x, y, lags=5):
    """y = a + b·x 의 기울기와 Newey–West t 값"""
    m = ~(np.isnan(x) | np.isnan(y)); x, y = x[m], y[m]
    X = np.c_[np.ones_like(x), x]; b = np.linalg.lstsq(X, y, rcond=None)[0]; u = y - X @ b
    XtX = np.linalg.inv(X.T @ X); S = (X * u[:, None]).T @ (X * u[:, None])
    for L in range(1, lags + 1):
        w = 1 - L / (lags + 1); G = (X[L:] * u[L:, None]).T @ (X[:-L] * u[:-L, None]); S += w * (G + G.T)
    V = XtX @ S @ XtX; se = np.sqrt(np.diag(V))
    r2 = 1 - (u @ u) / ((y - y.mean()) @ (y - y.mean()))
    return dict(n=int(len(x)), beta=float(b[1]), t_hac=float(b[1] / se[1]), r2=float(r2))

def weekly(W, col):
    X = W.assign(week=W["D2"].dt.to_period("W-FRI")).groupby("week").agg(ret=("ret", "sum"), gfs=("gfs", "sum"), cpc=("cpc", "sum"), n=("ret", "size"))
    X = X[X["n"] >= 3].copy(); X["combo"] = X["gfs"] / X["gfs"].std() + X["cpc"] / X["cpc"].std()
    X["wid"] = [winter_id(p.end_time) for p in X.index]
    return X

def boot_hit(X, col, B=4000, seed=7):
    """겨울(해)을 통째로 다시 뽑는 부트스트랩 — 한 겨울 안의 주끼리 기대는 것을 그대로 둔다"""
    X = X.dropna(subset=[col]); X = X[(X[col] != 0) & (X["ret"] != 0)]
    groups = [g for _, g in X.groupby("wid") if len(g) >= 10]
    rng = np.random.default_rng(seed); hits, rhos = [], []
    for _ in range(B):
        S = pd.concat([groups[i] for i in rng.integers(0, len(groups), len(groups))])
        hits.append(np.mean(np.sign(S[col]) == np.sign(S["ret"]))); rhos.append(stats.spearmanr(S[col], S["ret"]).statistic)
    base = pd.concat(groups)
    return dict(n=int(len(base)), winters=len(groups), hit=float(np.mean(np.sign(base[col]) == np.sign(base["ret"]))),
                hit_ci90=[float(np.quantile(hits, .05)), float(np.quantile(hits, .95))],
                spearman=float(stats.spearmanr(base[col], base["ret"]).statistic), spearman_ci90=[float(np.quantile(rhos, .05)), float(np.quantile(rhos, .95))])

def bh(p):
    p = np.asarray(p, float); n = len(p); o = np.argsort(p); q = np.empty(n)
    q[o] = np.minimum.accumulate((p[o] * n / np.arange(1, n + 1))[::-1])[::-1]
    return np.minimum(q, 1)

def finance():
    out = {"daily_hac": {}, "weekly_boot": {}, "sensitivity": {}}
    R = json.load(open(os.path.join(REPORT, "results.json")))
    for inst in ("henry_hub_spot", "ng_futures_front", "heating_oil_spot", "propane_spot"):
        W = pd.read_csv(os.path.join(PROCESSED, f"windows_{inst}.csv"), parse_dates=["D", "D2"])
        Wn = W[W["season"] == "winter"]
        out["daily_hac"][inst] = {k: nw_beta(Wn[k].values.astype(float), Wn["ret"].values.astype(float)) for k in ("gfs", "cpc", "gfs_lag", "cpc_lag", "real_delta")}
        X = weekly(Wn, "combo")
        out["weekly_boot"][inst] = {k: boot_hit(X, k) for k in ("combo", "cpc", "gfs")}
        # 민감도: 목요일(저장량 발표일)에 끝나는 하루 구간 빼기 · 2022-23 겨울까지 빼기(유럽 위기 · 설비 사고)
        noth = Wn[Wn["D2"].dt.dayofweek != 3]
        late = Wn[Wn["D2"] >= "2023-11-01"]
        out["sensitivity"][inst] = {
            "daily_cpc_no_thursday": nw_beta(noth["cpc"].values.astype(float), noth["ret"].values.astype(float)),
            "weekly_combo_from_2023_24": boot_hit(weekly(late, "combo"), "combo") if len(late) > 100 else None,
        }
    # 여러 칸 보정: analyze.py 가 낸 모든 p 값을 한꺼번에
    cells = []
    for inst, r in R["q234"].items():
        for s in ("winter", "summer"):
            if s not in r: continue
            for k, e in r[s].items():
                if isinstance(e, dict) and "p_value" in e: cells.append((f"{inst}/{s}/daily/{k}", e["p_value"]))
            for k, e in r[s].get("weekly", {}).items():
                if isinstance(e, dict) and "p_value" in e: cells.append((f"{inst}/{s}/weekly/{k}", e["p_value"]))
    q = bh([p for _, p in cells])
    out["bh"] = sorted([dict(cell=c, p=float(p), q=float(qq)) for (c, p), qq in zip(cells, q)], key=lambda d: d["p"])[:12]
    out["bh_n_cells"] = len(cells)
    return out

if __name__ == "__main__":
    st = station_obs()
    truth = build_truth(st)
    era = json.load(open(os.path.join(REPORT, "results.json")))      # (쓰지 않음 — 결과 묶음 확인용)
    o = rd("obs.csv", parse_dates=["date"]); o["season"] = o["date"].dt.month.map(season_of); o = o[o["season"].notna()]
    o["x"] = [CITIES[c][wkey(s)] * (h if s == "winter" else cd) for c, s, h, cd in zip(o["city"], o["season"], o["hdd"], o["cdd"])]
    ERA = o.groupby("date")["x"].sum()
    F = gfs_dd()
    Fd = {(d, k): v for (d, k), v in F.items()}
    out = {"generated": dt.datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC")}
    out["r1_r2_station_truth"] = r1_r2(truth, Fd, ERA)
    out["r3_cpc_station"] = r3_cpc(st)
    out["finance"] = finance()
    json.dump(out, open(os.path.join(REPORT, "robust.json"), "w"), indent=1, default=float)
    print(json.dumps(out, indent=1, default=float)[:6000])
