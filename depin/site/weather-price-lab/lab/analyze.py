"""v2(12/15 — 금융 · 기상 전문가 관점 검토 반영). 가공 CSV → report/results.json.
정답 = 공항 관측소(GHCN-D). 미리 정한 주 검정 둘(P1 · P2)과 나머지 탐색(다중 비교 보정)을 나눈다. v1 은 analyze_v1.py.

  Q1  날씨 예보는 맞았나 — 모델별 리드 1~7일, 기준 예보 셋(1991~2020 평년 · 같은 방식으로 편향 뺀 평년 · 지속성),
      리드 0(분석 시각) 대비 편향, 방향은 우연 대비(Peirce 점수). CPC 는 RPS 기술 점수(기준: 1991~2020 3분위 · 앞 10년 3분위),
      발표 달 묶음 부트스트랩 구간 · 가장 높게 본 범주 적중(HSS) · 믿음도.
  P1  [미리 정한 주 검정 — 선물] NYMEX 근월물 겨울 하루 수익률 ~ 구간이 열리기 전에 공개된 GFS 가스 가중 도일 예보 수정(D−2 → D−1 발행)
  P2  [미리 정한 주 검정 — 현물] 헨리허브 현물 겨울 하루 변화 ~ D−1 에 낸 「인도일 수요 도일의 변화」 예보(새 인도일 − 지난 인도일)
      현물은 실물 다음 날 인도 가격이라 개인이 그대로 사고팔 수 없다(예측 가능 ≠ 투자 가능).
  탐색 같은 구간 소식(GFS · CPC 고정 창 기대 도일) · 주 단위 · 다른 상품 · 여름 — Benjamini–Hochberg 로 함께 보정
  Q5  모델 비교 — 같은 기간(2024-01 이후)에서 모델마다 P2 적중 · AUC · 걸어가며 검증한 Brier, 그리고 Q1 오차
"""
import os, sys, json, datetime as dt
import numpy as np, pandas as pd
from scipy import stats
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import *

os.makedirs(REPORT, exist_ok=True)
rd = lambda f, **k: pd.read_csv(os.path.join(PROCESSED, f), **k)
def season_of(m): return "winter" if m in WINTER_MONTHS else "summer" if m in SUMMER_MONTHS else None
def wkey(s): return "w_winter" if s == "winter" else "w_summer"
def winter_id(d):
    y = d.year if d.month >= 11 else d.year - 1
    return f"{y}-{str(y + 1)[2:]}"
def demand(t, s): return np.maximum(0, BASE_F - t) if s == "winter" else np.maximum(0, t - BASE_F)
NEED = {s: sum(1 for v in CITIES.values() if v[wkey(s)] > 0) for s in ("winter", "summer")}
COMMON_FROM = "2024-01-01"      # 비교 모델 모두 보관본이 있는 때부터
ONE = dt.timedelta(days=1)

# ── 자료 ──
px = rd("prices.csv", parse_dates=["date"]).set_index("date")
obs = rd("obs.csv", parse_dates=["date"]); obs["season"] = obs["date"].dt.month.map(season_of)
obs = obs[obs["season"].notna()].copy()
obs["w"] = [CITIES[c][wkey(s)] for c, s in zip(obs["city"], obs["season"])]
obs["dd"] = np.where(obs["season"] == "winter", obs["hdd"], obs["cdd"])
obs["dd_n"] = np.where(obs["season"] == "winter", obs["hdd_norm"], obs["cdd_norm"])
_g = obs.assign(x=obs.w * obs.dd, xn=obs.w * obs.dd_n)
_cnt = _g[_g.w > 0].groupby("date")["city"].count()
OBS = _g.groupby("date")[["x", "xn"]].sum().rename(columns={"x": "dd", "xn": "n30"})
OBS["season"] = OBS.index.month.map(season_of)
OBS = OBS[_cnt.reindex(OBS.index).fillna(0).values == OBS["season"].map(NEED).values]
OBS["anom"] = OBS["dd"] - OBS["n30"]
ODD = {d.date(): v for d, v in OBS["dd"].items()}; ON30 = {d.date(): v for d, v in OBS["n30"].items()}

def load_models():
    path = os.path.join(PROCESSED, "models.csv")
    m = rd("models.csv", parse_dates=["date"]) if os.path.exists(path) else rd("gfs.csv", parse_dates=["date"]).assign(model=GFS_MODEL)
    m["season"] = m["date"].dt.month.map(season_of); m = m[m["season"].notna()].copy()
    m["w"] = [CITIES[c][wkey(s)] for c, s in zip(m["city"], m["season"])]
    win = (m["season"] == "winter").values
    m["x"] = m["w"] * np.where(win, demand(m["t"].values, "winter"), demand(m["t"].values, "summer"))
    n = m[m.w > 0].groupby(["model", "date", "lead"])["city"].count().rename("n")
    F = m.groupby(["model", "date", "lead"])["x"].sum().to_frame().join(n)
    F = F[F["n"].values == pd.Series(F.index.get_level_values("date").month).map(season_of).map(NEED).values]
    out = {}
    for (mod, d, k), r in F.iterrows(): out.setdefault(mod, {})[(d.date(), int(k))] = r["x"]
    return out
FC = load_models()
MODELS = [m for m in MODELS_COMPARE if m in FC]
SPARSE = {"gfs_graphcast025"}      # 보관본이 듬성듬성(2024~2026 중 약 160일) — 공통 비교 · 평균에서 빼고 따로 본다
CORE = [m for m in MODELS if m not in SPARSE]
if len(CORE) > 2:      # 다섯 모델 평균(같은 대상일 · 리드에 모두 있을 때만)
    keys = set.intersection(*[set(FC[m]) for m in CORE])
    FC["mean_of_models"] = {k: float(np.mean([FC[m][k] for m in CORE])) for k in keys}
    MODELS.append("mean_of_models"); CORE.append("mean_of_models")

# ── Q1 날씨 ──
def peirce(f_anom, o_anom):
    f, o = np.asarray(f_anom) > 0, np.asarray(o_anom) > 0
    return float((f & o).sum() / max(1, o.sum()) - (f & ~o).sum() / max(1, (~o).sum()))

def q1_model(mod, start=START):
    D = FC[mod]; res = {}
    for s in ("winter", "summer"):
        days = [d.date() for d in OBS[(OBS["season"] == s) & (OBS.index >= start)].index]
        lead0 = [D[(T, 0)] - ODD[T] for T in days if (T, 0) in D]
        rows = []
        for k in range(1, PREV_DAYS + 1):
            ts = [T for T in days if (T, k) in D and (T - k * ONE) in ODD]
            if len(ts) < 30: continue
            idx = pd.to_datetime(ts)
            e = pd.Series([D[(T, k)] - ODD[T] for T in ts], index=idx)
            an = pd.Series([ODD[T] - ON30[T] for T in ts], index=idx)
            deb, ndeb, fa, oa = [], [], [], []
            for T, v in e.items():
                lo, hi = T - pd.Timedelta(days=k + 30), T - pd.Timedelta(days=k)
                past = e[(e.index < hi) & (e.index >= lo)]; pa = an[(an.index < hi) & (an.index >= lo)]
                if len(past) < 10: continue
                deb.append(abs(v - past.mean())); ndeb.append(abs(an[T] - pa.mean()))      # 같은 방식으로 편향 뺀 평년
                fa.append(D[(T.date(), k)] - past.mean() - ON30[T.date()]); oa.append(an[T])
            pers = [abs(ODD[T - k * ONE] - ODD[T]) for T in ts]
            pers_a = [ODD[T - k * ONE] - ON30.get(T - k * ONE, ON30[T]) for T in ts]
            rows.append(dict(lead=k, n=len(ts), n_debiased=len(deb), mae_raw=float(np.mean(np.abs(e))), bias_raw=float(e.mean()),
                             mae_debiased=float(np.mean(deb)), mae_normal=float(np.mean(np.abs(an))), mae_normal_debiased=float(np.mean(ndeb)),
                             mae_persistence=float(np.mean(pers)), skill_vs_best_ref=float(1 - np.mean(deb) / min(np.mean(ndeb), np.mean(pers))),
                             peirce=peirce(fa, oa), peirce_persistence=peirce(pers_a, an.values)))
        res[s] = dict(lead0_offset=float(np.mean(lead0)) if lead0 else None, rows=rows)
    return res

def q1_cpc():
    cpc = rd("cpc.csv", parse_dates=["issued", "start", "end"])
    S = rd("obs.csv", parse_dates=["date"]).set_index(["city", "date"])["t"].sort_index()
    win = {}
    for c in CITIES:
        d = pd.read_csv(os.path.join(CACHE, "ghcn", c + ".csv"))
        ser = pd.Series(((pd.to_numeric(d["TMAX"], errors="coerce") + pd.to_numeric(d["TMIN"], errors="coerce")) / 2).values, index=pd.to_datetime(d["DATE"])).dropna()
        for L in (5, 7):
            w = ser.rolling(L).mean().shift(-(L - 1)).dropna()
            win[(c, L)] = pd.DataFrame({"w": w.values, "doy": np.minimum(w.index.dayofyear, 365), "y": w.index.year})
    cache = {}
    def bounds(c, L, doy, y0, y1):
        k = (c, L, doy, y0, y1)
        if k not in cache:
            x = win[(c, L)]; x = x[((abs(x.doy - doy) <= 7) | (abs(x.doy - doy) >= 358)) & (x.y >= y0) & (x.y <= y1)]["w"]
            cache[k] = (x.quantile(1 / 3), x.quantile(2 / 3))
        return cache[k]
    res = {}
    for kind, L in ((610, 5), (814, 7)):
        sub = cpc[(cpc["kind"] == kind) & (cpc["start"] >= START) & (cpc["end"] <= OBS.index.max())]
        recs = []
        for r in sub.itertuples():
            try: w = S.loc[r.city].loc[r.start:r.end]
            except KeyError: continue
            if len(w) != L: continue
            m = w.mean(); doy = min(365, r.start.dayofyear)
            pa, pb = r.p_above / 100, r.p_below / 100; pn = 1 - pa - pb
            row = dict(issued=r.issued, pa=pa, pb=pb)
            for key, (y0, y1) in (("n30", (1991, 2020)), ("n10", (r.start.year - 10, r.start.year - 1))):
                lo, hi = bounds(r.city, L, doy, y0, y1); oa, ob = float(m > hi), float(m < lo); on = 1 - oa - ob
                row[key] = ((pb - ob) ** 2 + (pb + pn - ob - on) ** 2, (1 / 3 - ob) ** 2 + (2 / 3 - ob - on) ** 2, oa, ob)      # 3범주 RPS · 기준(1/3씩)
            recs.append(row)
        R = pd.DataFrame(recs); out = {"n": len(R)}
        mon = R["issued"].dt.to_period("M").values; ums = np.unique(mon); idx = {u: np.where(mon == u)[0] for u in ums}
        for key in ("n30", "n10"):
            a = np.array([x[0] for x in R[key]]); c = np.array([x[1] for x in R[key]])
            rng = np.random.default_rng(3); bs = []
            for _ in range(1000):
                pick = np.concatenate([idx[u] for u in rng.choice(ums, len(ums))]); bs.append(1 - a[pick].sum() / c[pick].sum())
            out[key] = dict(rpss=float(1 - a.sum() / c.sum()), ci90=[float(np.quantile(bs, .05)), float(np.quantile(bs, .95))],
                            above_share=float(np.mean([x[2] for x in R[key]])), below_share=float(np.mean([x[3] for x in R[key]])))
        fav = R[(R.pa > 0.34) | (R.pb > 0.34)]
        hit = np.mean([(x[2] == 1) if p > q else (x[3] == 1) for p, q, x in zip(fav.pa, fav.pb, fav["n30"])])
        out.update(favored_hit=float(hit), hss=float((hit - 1 / 3) / (2 / 3)), favored_n=int(len(fav)))
        R["pa_bin"] = pd.cut(R.pa, [0, .3, .4, .5, .6, .7, 1.0])
        out["reliability_above"] = [dict(bin=str(b), n=int(len(gg)), p=float(gg.pa.mean()), obs=float(np.mean([x[2] for x in gg["n30"]]))) for b, gg in R.groupby("pa_bin", observed=True)]
        res[str(kind)] = out
    return res

# ── 가격 구간과 신호 ──
def ret_windows(col):
    if col == "fut":
        s = px[["c1", "fut_ret"]].dropna(); idx = s.index
        return pd.DataFrame({"D": idx[:-1], "D2": idx[1:], "ret": s["fut_ret"].values[1:]})
    s = px[col].dropna()
    return pd.DataFrame({"D": s.index[:-1], "D2": s.index[1:], "ret": np.log(s.values[1:] / s.values[:-1])})

def fc(mod, T, k): return FC[mod].get((T, k))

def revision(mod, a, b):
    """발행일 a → b 사이 가스 가중 도일 예보 변화의 합(같은 대상일끼리). 양수 = 수요 쪽"""
    tot = cnt = 0; T = b + ONE
    while (T - a).days <= PREV_DAYS:
        fn, fo = fc(mod, T, (T - b).days), fc(mod, T, (T - a).days)
        if fn is not None and fo is not None: tot += fn - fo; cnt += 1
        T += ONE
    return tot if cnt else np.nan

def deliv(D, nxt):      # 현물: 거래일 D 의 인도일 = D+1 ~ 다음 거래일(주말 묶음 포함)
    out, T = [], D + ONE
    while T <= nxt: out.append(T); T += ONE
    return out or [D + ONE]

def spot_exante(mod, D, D2, D3):
    """D−1 에 낸 예보로 본 「새 인도일(D2 거래분) − 지난 인도일(D 거래분)」 수요 도일 변화 — 구간이 열리기 전에 아는 값"""
    I = D - ONE
    f = lambda Ts: [fc(mod, T, (T - I).days) for T in Ts]
    a, b = f(deliv(D, D2)), f(deliv(D2, D3))
    if not a or not b or any(x is None for x in a + b): return np.nan
    return float(np.mean(b) - np.mean(a))

def spot_actual(D, D2, D3):
    a = [ODD.get(T) for T in deliv(D, D2)]; b = [ODD.get(T) for T in deliv(D2, D3)]
    if any(x is None for x in a + b): return np.nan
    return float(np.mean(b) - np.mean(a))

# CPC → 대상일마다 기대 수요 도일 이상치. 3범주 확률 → 기대 기온 이상치 ≈ (P위 − P아래) × 1.09σ, σ ≈ (상위 − 하위 3분위 경계)/0.86
terc = rd("terciles.csv")
SIG_T = {(r.city, r.len, r.doy): (r.hi - r.lo) / 0.86 for r in terc.itertuples()}
def cpc_daily():
    cpc = rd("cpc.csv", parse_dates=["issued", "start", "end"])
    X = {}
    for r in cpc.itertuples():
        L = 5 if r.kind == 610 else 7
        e = (r.p_above - r.p_below) / 100 * 1.09 * SIG_T.get((r.city, L, min(365, r.start.dayofyear)), 5.0)
        for T in pd.date_range(r.start, r.end):
            s = season_of(T.month)
            if not s or not CITIES[r.city][wkey(s)]: continue
            key = (r.issued.date(), T.date())
            X.setdefault(key, {}).setdefault(r.kind, 0.0)
            X[key][r.kind] += CITIES[r.city][wkey(s)] * (-e if s == "winter" else e)
    return {k: float(np.mean(list(v.values()))) for k, v in X.items()}
CPCX = cpc_daily()
def cpc_news(a, b):
    """발표 a → b 의 기대 도일 이상치 변화 — 두 발표가 함께 덮는 대상일만(고정 창)"""
    tot = cnt = 0
    for i in range(6, 15):
        T = b + i * ONE
        if (a, T) in CPCX and (b, T) in CPCX: tot += CPCX[(b, T)] - CPCX[(a, T)]; cnt += 1
    return tot if cnt else np.nan

def build_windows(col):
    W = ret_windows(col); W = W[(W["D"] >= START) & (W["D2"] <= END)].reset_index(drop=True)
    W["season"] = W["D2"].dt.month.map(season_of)
    D3 = list(W["D2"].iloc[1:]) + [W["D2"].iloc[-1] + pd.Timedelta(days=1)]
    d = lambda x: x.date()
    W["gfs_same"] = [revision(GFS_MODEL, d(a) - ONE, d(b) - ONE) for a, b in zip(W.D, W.D2)]
    W["gfs_lag"] = [revision(GFS_MODEL, d(a) - 2 * ONE, d(a) - ONE) for a in W.D]
    W["cpc_same"] = [cpc_news(d(a) - ONE, d(b) - ONE) for a, b in zip(W.D, W.D2)]
    W["cpc_content"] = [cpc_news(d(a), d(b)) for a, b in zip(W.D, W.D2)]      # 하루 당김: 미리 알 수 없음 — 시장이 CPC 보다 먼저 아는지 보는 용도
    W["cpc_lag"] = [cpc_news(d(a) - 2 * ONE, d(a) - ONE) for a in W.D]
    W["real_level"] = [float(np.nansum(OBS["anom"].reindex(pd.date_range(a + pd.Timedelta(days=1), b)).values)) for a, b in zip(W.D, W.D2)]
    if col == "spot":
        for m in MODELS: W[f"exante_{m}"] = [spot_exante(m, d(a), d(b), d(c)) for a, b, c in zip(W.D, W.D2, D3)]
        W["actual_delivery"] = [spot_actual(d(a), d(b), d(c)) for a, b, c in zip(W.D, W.D2, D3)]
    return W

# ── 통계 ──
def hac(x, y, lags=5, min_n=30):
    m = ~(np.isnan(x) | np.isnan(y)); x, y = x[m], y[m]
    if len(x) < min_n or np.std(x) == 0: return None
    X = np.c_[np.ones_like(x), x]; b = np.linalg.lstsq(X, y, rcond=None)[0]; u = y - X @ b
    XtX = np.linalg.inv(X.T @ X); S = (X * u[:, None]).T @ (X * u[:, None])
    for L in range(1, lags + 1):
        G = (X[L:] * u[L:, None]).T @ (X[:-L] * u[:-L, None]); S += (1 - L / (lags + 1)) * (G + G.T)
    se = np.sqrt(np.diag(XtX @ S @ XtX)); r2 = 1 - (u @ u) / ((y - y.mean()) @ (y - y.mean()))
    v = (x != 0) & (y != 0); agree = np.sign(x[v]) == np.sign(y[v]); n = int(v.sum()); k = int(agree.sum())
    ci = stats.binomtest(k, n).proportion_ci(0.95, method="wilson") if n else None
    return dict(n=int(len(x)), beta=float(b[1]), t_hac=float(b[1] / se[1]), p_hac=float(2 * stats.norm.sf(abs(b[1] / se[1]))), r2=float(r2),
                ic=float(stats.spearmanr(x, y).statistic), hit=float(agree.mean()) if n else None, hit_n=n, hit_ci95=[float(ci.low), float(ci.high)] if ci else None)

def logistic_fit(x, y, l2=1.0):
    X = np.c_[np.ones_like(x), x]; b = np.zeros(2)
    for _ in range(50):
        p = 1 / (1 + np.exp(-X @ b)); H = X.T @ (X * (p * (1 - p))[:, None]) + l2 * np.diag([0, 1])
        b = b + np.linalg.solve(H, X.T @ (y - p) - l2 * np.r_[0, b[1]])
    return b

def auc(p, y):
    r = stats.rankdata(p); n1 = y.sum(); n0 = len(y) - n1
    return float((r[y == 1].sum() - n1 * (n1 + 1) / 2) / (n1 * n0)) if n1 and n0 else None

def walk_forward(df, col, min_train=40):
    """겨울마다 앞 겨울들로 P(오름) 로지스틱을 맞추고 다음 겨울을 예측(표준화도 앞 겨울 값). Brier 기술 점수 + 10거래일 묶음 부트스트랩 90% 구간"""
    df = df.dropna(subset=[col, "ret"]); df = df[df["ret"] != 0].copy()
    df["up"] = (df["ret"] > 0).astype(float); df["wid"] = df["D"].map(winter_id)
    preds = []
    for s in sorted(df["wid"].unique())[1:]:
        tr, te = df[df["wid"] < s], df[df["wid"] == s]
        if len(tr) < min_train or not len(te): continue
        sd = tr[col].std() or 1; b = logistic_fit(tr[col].values / sd, tr["up"].values)
        preds.append(te.assign(p=1 / (1 + np.exp(-(b[0] + b[1] * te[col].values / sd))), clim=tr["up"].mean()))
    if not preds: return None
    P = pd.concat(preds).reset_index(drop=True)
    e, c = ((P["p"] - P["up"]) ** 2).values, ((P["clim"] - P["up"]) ** 2).values
    blocks = np.arange(len(P)) // 10; ub = np.unique(blocks); rng = np.random.default_rng(5); bs = []
    for _ in range(2000):
        pick = np.concatenate([np.where(blocks == u)[0] for u in rng.choice(ub, len(ub))]); bs.append(1 - e[pick].sum() / c[pick].sum())
    return dict(n=int(len(P)), seasons=sorted(P["wid"].unique().tolist()), bss=float(1 - e.sum() / c.sum()), bss_ci90=[float(np.quantile(bs, .05)), float(np.quantile(bs, .95))],
                auc=auc(P["p"].values, P["up"].values), hit=float(np.mean((P["p"] > 0.5) == (P["up"] == 1))))

def pnl(x, r, cost=0.0005):
    """부호대로 1단위 롱/숏(신호 0 이면 쉼), 포지션이 바뀔 때마다 편도 비용 cost(0.05% — 가정). 연환산 샤프(√252)"""
    m = ~(np.isnan(x) | np.isnan(r)); x, r = x[m], r[m]
    pos = np.sign(x); gross = pos * r; turn = np.abs(np.diff(np.r_[0, pos])); net = gross - turn * cost
    sr = lambda v: float(np.mean(v) / np.std(v) * np.sqrt(252)) if np.std(v) > 0 else None
    return dict(n=int(len(r)), trades=int((turn > 0).sum()), gross_sum=float(gross.sum()), net_sum=float(net.sum()), sharpe_gross=sr(gross), sharpe_net=sr(net),
                win_rate=float(np.mean(gross[pos != 0] > 0)) if (pos != 0).any() else None)

def bh(p):
    p = np.asarray(p, float); n = len(p); o = np.argsort(p); q = np.empty(n)
    q[o] = np.minimum.accumulate((p[o] * n / np.arange(1, n + 1))[::-1])[::-1]
    return np.minimum(q, 1)

def weekly(X, cols):
    X = X.assign(week=X["D2"].dt.to_period("W-FRI"))
    agg = X.groupby("week").agg(ret=("ret", "sum"), n=("ret", "size"), **{c: (c, "sum") for c in cols})
    return agg[agg["n"] >= 3].reset_index()

if __name__ == "__main__":
    R = {"generated": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M UTC"), "window": [START, END], "truth": "GHCN-D airport stations", "models": MODELS}
    R["q1"] = {m: q1_model(m) for m in MODELS}
    R["q1_common"] = {m: q1_model(m, COMMON_FROM) for m in MODELS}
    R["q1_cpc"] = q1_cpc()
    WS = {}
    for inst, col in (("henry_hub_spot", "spot"), ("ng_futures_front", "fut"), ("heating_oil_spot", "heating_oil"), ("propane_spot", "propane")):
        WS[inst] = build_windows(col); WS[inst].to_csv(os.path.join(PROCESSED, f"windows_{inst}.csv"), index=False, float_format="%.5g")
    win = lambda inst: WS[inst][WS[inst]["season"] == "winter"]
    F = lambda W, c: W[c].values.astype(float)
    fw, sw = win("ng_futures_front"), win("henry_hub_spot")
    R["primary"] = {
        "P1_futures_gfs_lag": dict(test=hac(F(fw, "gfs_lag"), F(fw, "ret")), walk_forward=walk_forward(fw, "gfs_lag"), pnl=pnl(F(fw, "gfs_lag"), F(fw, "ret")),
                                   period=[str(fw["D"].min().date()), str(fw["D2"].max().date())]),
        "P2_spot_exante_gfs": dict(test=hac(F(sw, f"exante_{GFS_MODEL}"), F(sw, "ret")), walk_forward=walk_forward(sw, f"exante_{GFS_MODEL}"),
                                   period=[str(sw["D"].min().date()), str(sw["D2"].max().date())]),
    }
    cells = []
    for inst in WS:
        for s in ("winter", "summer"):
            X = WS[inst][WS[inst]["season"] == s]
            if len(X) < 60: continue
            cols = ["gfs_same", "gfs_lag", "cpc_same", "cpc_lag", "cpc_content", "real_level"] + (["actual_delivery"] + [f"exante_{m}" for m in MODELS] if inst == "henry_hub_spot" else [])
            for c in cols:
                t = hac(F(X, c), F(X, "ret"))
                if t: cells.append(dict(cell=f"{inst}/{s}/daily/{c}", **t))
            Wk = weekly(X, ["gfs_same", "cpc_same", "cpc_content"])
            for c in ("gfs_same", "cpc_same", "cpc_content"):
                t = hac(Wk[c].values.astype(float), Wk["ret"].values.astype(float), lags=2)
                if t: cells.append(dict(cell=f"{inst}/{s}/weekly/{c}", **t))
    q = bh([c["p_hac"] for c in cells])
    for c, qq in zip(cells, q): c["q_bh"] = float(qq)
    R["exploratory"] = sorted(cells, key=lambda c: c["p_hac"])
    sw2 = sw.assign(wid=sw["D"].map(winter_id))
    R["spot_exante_by_winter"] = {k: hac(F(g, f"exante_{GFS_MODEL}"), F(g, "ret")) for k, g in sw2.groupby("wid")}
    nt = fw[fw["D2"].dt.dayofweek != 3]
    R["sens_futures_no_thursday"] = hac(F(nt, "gfs_lag"), F(nt, "ret"))
    common = sw[sw["D"] >= COMMON_FROM].dropna(subset=[f"exante_{m}" for m in CORE])
    R["q5"] = {m: dict(test=hac(F(common, f"exante_{m}"), F(common, "ret")), walk_forward=walk_forward(common, f"exante_{m}", min_train=30)) for m in CORE}
    # 듬성듬성한 모델은 자기 표본에서 GFS 와 나란히
    R["q5_sparse"] = {}
    for m in SPARSE & set(MODELS):
        rows = sw.dropna(subset=[f"exante_{m}", f"exante_{GFS_MODEL}"])
        R["q5_sparse"][m] = dict(n=int(len(rows)), model=hac(F(rows, f"exante_{m}"), F(rows, "ret"), min_n=15), gfs_same_rows=hac(F(rows, f"exante_{GFS_MODEL}"), F(rows, "ret"), min_n=15))
    R["q5_n"] = int(len(common))
    R["q5_period"] = [str(common["D"].min().date()), str(common["D2"].max().date())] if len(common) else None
    R["q5_full_period"] = {m: dict(test=hac(F(sw, f"exante_{m}"), F(sw, "ret")), walk_forward=walk_forward(sw, f"exante_{m}")) for m in ("gfs_global", "jma_gsm") if f"exante_{m}" in sw}
    json.dump(R, open(os.path.join(REPORT, "results.json"), "w"), indent=1, default=lambda o: o.item() if hasattr(o, "item") else str(o))
    print("ok", MODELS)
