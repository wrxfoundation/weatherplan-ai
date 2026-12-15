"""[v1 — 남겨 둔 기록. 쓰지 않는다] 12/15 전문가 검토 전의 첫 분석. 지금 분석은 lab/analyze.py(v2).
돌리면 report/results.json 을 v1 꼴로 덮어쓰니 주의."""
"""가공 CSV → 결과(report/results.json · 그림 PNG). 네 가지 질문:
  Q1 날씨 예보 자체는 맞았나      — GFS 1~7일 전 예보(가스 가중 도일) · CPC 6~10 / 8~14일 범주 확률
  Q2 예보가 바뀐 날, 가격도 같은 쪽으로 움직였나(동시) — 「예보 소식」과 같은 구간의 가격 변화
  Q3 예보로 다음 구간 오르내림을 미리 맞힐 수 있었나 — 발표가 끝난 정보만 쓴 확률 모형을 겨울마다 걸어가며 검증
  Q4 사후에 실제 날씨는 가격과 같이 움직였나(참고)
시간 맞춤(미리 보기 방지): 가격 구간 (D → 다음 거래일 D'). CPC 는 미 동부 오후 3시(정산 2:30 뒤) 발표 → 발표일 D 의 전망은 구간 (D → D') 의 소식.
GFS 지난 실행은 하루 단위로만 꺼낼 수 있어 「D 에 낸 예보」 = 대상일 T 의 리드 T−D 열(±반나절 흐림). Q3 은 하루 더 늦춰(D−1 까지 낸 것만) 흐림을 없앤다."""
import os, sys, json, math, datetime as dt
import numpy as np, pandas as pd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import *
from scipy import stats

os.makedirs(REPORT, exist_ok=True)
rd = lambda f, **k: pd.read_csv(os.path.join(PROCESSED, f), **k)

def season_of(m):
    return "winter" if m in WINTER_MONTHS else "summer" if m in SUMMER_MONTHS else None
def wkey(season): return "w_winter" if season == "winter" else "w_summer"
def winter_id(d):      # 2021-11 ~ 2022-03 → "2021-22"
    y = d.year if d.month >= 11 else d.year - 1
    return f"{y}-{str(y + 1)[2:]}"

# ── 자료 ──
px = rd("prices.csv", parse_dates=["date"]).set_index("date")
obs = rd("obs.csv", parse_dates=["date"])
gfs = rd("gfs.csv", parse_dates=["date"])
cpc = rd("cpc.csv", parse_dates=["issued", "start", "end"])
terc = rd("terciles.csv")

# 가스 가중 「수요 도일」: 겨울 = 난방 도일, 여름 = 냉방 도일. 그 밖 달은 비움
def demand_dd(t, season):
    return np.maximum(0, BASE_F - t) if season == "winter" else np.maximum(0, t - BASE_F)

obs["season"] = obs["date"].dt.month.map(season_of)
obs = obs[obs["season"].notna()].copy()
obs["w"] = [CITIES[c][wkey(s)] for c, s in zip(obs["city"], obs["season"])]
obs["dd"] = np.where(obs["season"] == "winter", obs["hdd"], obs["cdd"])
obs["dd_norm"] = np.where(obs["season"] == "winter", obs["hdd_norm"], obs["cdd_norm"])
OBS = obs.assign(x=obs["w"] * obs["dd"], xn=obs["w"] * obs["dd_norm"]).groupby("date")[["x", "xn"]].sum()
OBS.columns = ["dd", "dd_norm"]; OBS["anom"] = OBS["dd"] - OBS["dd_norm"]
OBS["season"] = OBS.index.month.map(season_of)

gfs["season"] = gfs["date"].dt.month.map(season_of)
gfs = gfs[gfs["season"].notna()].copy()
gfs["w"] = [CITIES[c][wkey(s)] for c, s in zip(gfs["city"], gfs["season"])]
gfs["dd"] = [demand_dd(t, s) for t, s in zip(gfs["t"], gfs["season"])]
gfs["x"] = gfs["w"] * gfs["dd"]
ncity = gfs[gfs["w"] > 0].groupby(["date", "lead"])["city"].count()
need = {s: sum(1 for v in CITIES.values() if v[wkey(s)] > 0) for s in ("winter", "summer")}
FC = gfs.groupby(["date", "lead"])["x"].sum()
ok = ncity.reset_index().assign(s=lambda d: d["date"].dt.month.map(season_of))
ok = ok[ok["city"] == ok["s"].map(need)].set_index(["date", "lead"]).index
FC = FC[FC.index.isin(ok)]
FCd = {(d.date(), k): v for (d, k), v in FC.items()}      # (대상일, 리드) → 가스 가중 도일 예보

def fc(T, k): return FCd.get((T, k))

# ── Q1-a: GFS 리드별 오차(가스 가중 도일) ──
def q1_gfs():
    out = {}
    for s in ("winter", "summer"):
        rows = []
        for k in range(1, PREV_DAYS + 1):
            e, c, hit, n = [], [], 0, 0
            for T, r in OBS[OBS["season"] == s].iterrows():
                f = fc(T.date(), k)
                if f is None or pd.isna(r["dd"]) or T < pd.Timestamp(START): continue
                e.append(f - r["dd"]); c.append(r["dd_norm"] - r["dd"])
                if abs(r["anom"]) >= 1:      # 평년과 1 도일 넘게 다른 날만 방향 채점
                    n += 1; hit += np.sign(f - r["dd_norm"]) == np.sign(r["anom"])
            e, c = np.array(e), np.array(c)
            if not len(e): continue
            # 지난 30일(대상일 기준 k일 이상 지난 것만 — 그때 이미 채점된 것)의 평균 오차를 빼고 다시 잰 MAE
            ts = [T for T, r in OBS[OBS["season"] == s].iterrows() if fc(T.date(), k) is not None and not pd.isna(r["dd"]) and T >= pd.Timestamp(START)]
            err = pd.Series(e, index=ts)
            corr = [abs(v - err[(err.index < T - pd.Timedelta(days=k)) & (err.index >= T - pd.Timedelta(days=k + 30))].mean()) for T, v in err.items()]
            corr = [x for x in corr if not np.isnan(x)]
            rows.append(dict(lead=k, n=len(e), mae=float(np.mean(abs(e))), bias=float(np.mean(e)), mae_clim=float(np.mean(abs(c))),
                             mae_debiased=float(np.mean(corr)) if corr else None, skill_debiased=float(1 - np.mean(corr) / np.mean(abs(c))) if corr else None,
                             skill=float(1 - np.mean(abs(e)) / np.mean(abs(c))), dir_hit=float(hit / n) if n else None, dir_n=n))
        out[s] = rows
    return out

# ── Q1-b: CPC 범주 확률 채점(지점별 · 3분위) + 가스 가중 신호 방향 ──
T3 = {(r.city, r.len, r.doy): (r.lo, r.hi) for r in terc.itertuples()}
OBS_T = obs.set_index(["city", "date"])["t"].sort_index()
OBS_T_ALL = rd("obs.csv", parse_dates=["date"]).set_index(["city", "date"])["t"].sort_index()

def q1_cpc():
    res = {}
    for kind, L in (("610", 5), ("814", 7)):
        sub = cpc[cpc["kind"] == int(kind)] if cpc["kind"].dtype != object else cpc[cpc["kind"] == kind]
        bsA = bsB = bsC = 0.0; n = 0; fav_hit = fav_n = 0; win = dict(bsA=0.0, bsB=0.0, bsC=0.0, n=0)
        for r in sub.itertuples():
            if r.start < pd.Timestamp(START) or r.end > pd.Timestamp(END): continue
            try: w = OBS_T_ALL.loc[r.city].loc[r.start:r.end]
            except KeyError: continue
            if len(w) != L: continue
            lo, hi = T3[(r.city, L, min(365, r.start.dayofyear))]
            m = w.mean(); oa, ob = float(m > hi), float(m < lo)
            pa, pb = r.p_above / 100, r.p_below / 100
            b = (pa - oa) ** 2 + (pb - ob) ** 2; bc = (1 / 3 - oa) ** 2 + (1 / 3 - ob) ** 2
            bsA += b; bsC += bc; n += 1
            if season_of((r.start + (r.end - r.start) / 2).month) == "winter":
                win["bsA"] += b; win["bsC"] += bc; win["n"] += 1
            if max(pa, pb) > 0.34:
                fav_n += 1; fav_hit += (oa == 1) if pa > pb else (ob == 1)
        res[kind] = dict(n=n, brier=bsA / n, brier_clim=bsC / n, bss=1 - bsA / bsC, favored_hit=fav_hit / fav_n if fav_n else None, favored_n=fav_n,
                         winter_bss=1 - win["bsA"] / win["bsC"] if win["n"] else None, winter_n=win["n"])
    return res

# CPC 가스 가중 「수요 신호」: 겨울 = (아래 − 위) 확률, 여름 = (위 − 아래). 0.10 = 가중 평균으로 10%p 기울었다
cpc["mid"] = cpc["start"] + (cpc["end"] - cpc["start"]) / 2
cpc["season"] = cpc["mid"].dt.month.map(season_of)
cs = cpc[cpc["season"].notna()].copy()
cs["w"] = [CITIES[c][wkey(s)] for c, s in zip(cs["city"], cs["season"])]
cs["sig"] = cs["w"] * np.where(cs["season"] == "winter", cs["p_below"] - cs["p_above"], cs["p_above"] - cs["p_below"]) / 100
SIG = cs.groupby(["issued", "kind"])["sig"].sum().groupby("issued").mean()      # 6~10 · 8~14 평균
SIGd = {d.date(): v for d, v in SIG.items()}

def q1_cpc_weighted():
    # 발표 신호의 방향 vs 그 창(6~14일 뒤 전체)의 실제 가스 가중 도일 이상치
    hit = n = 0; xs, ys = [], []
    for d, v in SIGd.items():
        if abs(v) < 0.03: continue
        days = pd.date_range(pd.Timestamp(d) + pd.Timedelta(days=6), pd.Timestamp(d) + pd.Timedelta(days=14))
        a = OBS["anom"].reindex(days).dropna()
        if len(a) < 7 or pd.Timestamp(d) < pd.Timestamp(START): continue
        n += 1; hit += np.sign(v) == np.sign(a.sum()); xs.append(v); ys.append(a.sum())
    rho = stats.spearmanr(xs, ys) if len(xs) > 10 else None
    return dict(n=n, dir_hit=hit / n if n else None, spearman=float(rho.statistic) if rho else None)

# ── 가격 구간과 「예보 소식」 ──
def ret_windows(col):
    if col == "fut":
        s = px[["c1", "fut_ret"]].dropna()
        idx = s.index
        return pd.DataFrame({"D": idx[:-1], "D2": idx[1:], "ret": s["fut_ret"].values[1:]})
    s = px[col].dropna()
    return pd.DataFrame({"D": s.index[:-1], "D2": s.index[1:], "ret": np.log(s.values[1:] / s.values[:-1])})

def gfs_news(D, D2, lag=0):
    """가스 가중 도일 예보가 바뀐 양의 합(양수 = 수요 쪽 = 오를 쪽).
    lag=0: 구간 (D → D2) 동안 나온 소식 — D−1 에 낸 예보 → D2−1 에 낸 예보(모두 D2 정산 전에 공개).
    lag=1: 구간이 시작되기 전에 끝난 소식 — D−2 → D−1 에 낸 예보(D 정산 전에 공개). 미리 보기 없음"""
    D, D2 = D.date(), D2.date()
    a, b = (D - dt.timedelta(days=1), D2 - dt.timedelta(days=1)) if not lag else (D - dt.timedelta(days=2), D - dt.timedelta(days=1))
    tot, cnt = 0.0, 0
    T = b + dt.timedelta(days=1)
    while (T - a).days <= PREV_DAYS:
        kn, ko = (T - b).days, (T - a).days
        if kn >= 1:
            fn, fo = fc(T, kn), fc(T, ko)
            if fn is not None and fo is not None: tot += fn - fo; cnt += 1
        T += dt.timedelta(days=1)
    return tot if cnt else np.nan

def cpc_news(D, D2, lag=0):
    # CPC 는 미 동부 오후 3시(정산 뒤) 발표. lag=0: D−1 발표 → D2−1 발표(구간 안 소식) · lag=1: D−2 → D−1 발표(구간 시작 전에 공개)
    a, b = ((D - pd.Timedelta(days=1)).date(), (D2 - pd.Timedelta(days=1)).date()) if not lag else ((D - pd.Timedelta(days=2)).date(), (D - pd.Timedelta(days=1)).date())
    if a not in SIGd or b not in SIGd: return np.nan
    return SIGd[b] - SIGd[a]

def realized_delta(D, D2):
    # 현물은 「다음 날 인도」 — 인도일(D2+1)의 실제 수요 도일 이상치 − 앞 인도일(D+1)의 것
    a, b = OBS["anom"].get(D + pd.Timedelta(days=1)), OBS["anom"].get(D2 + pd.Timedelta(days=1))
    return np.nan if a is None or b is None or pd.isna(a) or pd.isna(b) else b - a

def realized(D, D2):
    days = pd.date_range(D + pd.Timedelta(days=1), D2)
    a = OBS["anom"].reindex(days).dropna()
    return a.sum() if len(a) else np.nan

def evaluate(x, y):
    m = ~(np.isnan(x) | np.isnan(y)) & (y != 0) & (x != 0)
    x, y = x[m], y[m]
    if len(x) < 20: return None
    agree = np.sign(x) == np.sign(y)
    p_up, p_pos = np.mean(y > 0), np.mean(x > 0)
    expect = p_up * p_pos + (1 - p_up) * (1 - p_pos)      # 서로 무관할 때의 「같은 방향」 비율
    big = np.abs(x) >= np.quantile(np.abs(x), 2 / 3)
    return dict(n=int(len(x)), hit=float(agree.mean()), hit_expected=float(expect),
                p_value=float(stats.binomtest(int(agree.sum()), len(x), expect).pvalue),
                hit_top_third=float(agree[big].mean()), n_top_third=int(big.sum()),
                spearman=float(stats.spearmanr(x, y).statistic), up_share=float(p_up))

def evaluate_small(x, y):
    m = ~(np.isnan(x) | np.isnan(y)) & (y != 0) & (x != 0)
    x, y = x[m], y[m]
    return dict(n=int(len(x)), hit=float(np.mean(np.sign(x) == np.sign(y)))) if len(x) else None

def logistic_fit(x, y, l2=1.0):
    X = np.c_[np.ones_like(x), x]; b = np.zeros(2)
    for _ in range(50):
        p = 1 / (1 + np.exp(-X @ b)); W = p * (1 - p)
        H = X.T @ (X * W[:, None]) + l2 * np.diag([0, 1]); g = X.T @ (y - p) - l2 * np.r_[0, b[1]]
        b = b + np.linalg.solve(H, g)
    return b

def auc(p, y):
    r = stats.rankdata(p); n1 = y.sum(); n0 = len(y) - n1
    return float((r[y == 1].sum() - n1 * (n1 + 1) / 2) / (n1 * n0)) if n1 and n0 else None

def walk_forward(df, col, min_train=40):
    """겨울마다: 그 앞 겨울들로 P(오름) = 로지스틱(소식) 을 맞추고 이번 겨울을 예측 → Brier · 기준(앞 겨울들의 오른 비율) 대비"""
    df = df.dropna(subset=[col, "ret"]); df = df[df["ret"] != 0].copy()
    df["up"] = (df["ret"] > 0).astype(float); df["wid"] = df["D"].map(winter_id)
    preds = []
    for s in sorted(df["wid"].unique())[1:]:
        tr, te = df[df["wid"] < s], df[df["wid"] == s]
        if len(tr) < min_train or not len(te): continue
        sd = tr[col].std() or 1
        b = logistic_fit(tr[col].values / sd, tr["up"].values)
        p = 1 / (1 + np.exp(-(b[0] + b[1] * te[col].values / sd)))
        preds.append(te.assign(p=p, clim=tr["up"].mean(), slope=b[1]))
    if not preds: return None
    P = pd.concat(preds)
    bs, bc = np.mean((P["p"] - P["up"]) ** 2), np.mean((P["clim"] - P["up"]) ** 2)
    bins = pd.cut(P["p"], [0, .4, .45, .5, .55, .6, 1])
    rel = P.groupby(bins, observed=True).agg(n=("up", "size"), p_mean=("p", "mean"), up_rate=("up", "mean")).reset_index(drop=True)
    return dict(n=int(len(P)), seasons=sorted(P["wid"].unique().tolist()), brier=float(bs), brier_clim=float(bc), bss=float(1 - bs / bc),
                auc=auc(P["p"].values, P["up"].values), slopes={k: float(v) for k, v in P.groupby("wid")["slope"].first().items()},
                reliability=rel.round(3).to_dict("records"))

def q234():
    res = {}
    for inst, col in (("henry_hub_spot", "spot"), ("ng_futures_front", "fut"), ("heating_oil_spot", "heating_oil"), ("propane_spot", "propane")):
        W = ret_windows(col)
        W = W[(W["D"] >= pd.Timestamp(START)) & (W["D2"] <= pd.Timestamp(END))].copy()
        W["season"] = W["D2"].dt.month.map(season_of)
        W["gfs"] = [gfs_news(a, b) for a, b in zip(W["D"], W["D2"])]
        W["gfs_lag"] = [gfs_news(a, b, lag=1) for a, b in zip(W["D"], W["D2"])]
        W["cpc"] = [cpc_news(a, b) for a, b in zip(W["D"], W["D2"])]
        W["cpc_lag"] = [cpc_news(a, b, lag=1) for a, b in zip(W["D"], W["D2"])]
        W["real"] = [realized(a, b) for a, b in zip(W["D"], W["D2"])]
        W["real_delta"] = [realized_delta(a, b) for a, b in zip(W["D"], W["D2"])]
        r = {"period": [str(W["D"].min().date()), str(W["D2"].max().date())]}
        for s in ("winter", "summer"):
            X = W[W["season"] == s]
            if not len(X): continue
            r[s] = {k: evaluate(X[k].values.astype(float), X["ret"].values) for k in ("gfs", "cpc", "real", "real_delta", "gfs_lag", "cpc_lag")}
            # 주 단위(금요일까지): 하루 소식 합 vs 주간 변화
            wk = X.assign(week=X["D2"].dt.to_period("W-FRI")).groupby("week").agg(ret=("ret", "sum"), gfs=("gfs", "sum"), cpc=("cpc", "sum"), real=("real", "sum"), n=("ret", "size"))
            wk = wk[wk["n"] >= 3]
            r[s]["weekly"] = {k: evaluate(wk[k].values.astype(float), wk["ret"].values) for k in ("gfs", "cpc", "real")}
            wk["combo"] = wk["gfs"] / (wk["gfs"].std() or 1) + wk["cpc"] / (wk["cpc"].std() or 1)
            r[s]["weekly"]["gfs+cpc"] = evaluate(wk["combo"].values.astype(float), wk["ret"].values)
            # 소식이 가장 큰 주 10% 의 방향 일치 · 겨울(해)마다 CPC 주간 일치율(한 해만 그런 건지)
            big = wk[wk["combo"].abs() >= wk["combo"].abs().quantile(0.9)].dropna(subset=["combo"])
            big = big[big["ret"] != 0]
            r[s]["weekly"]["top_decile"] = dict(n=int(len(big)), hit=float((np.sign(big["combo"]) == np.sign(big["ret"])).mean())) if len(big) else None
            wk["wid"] = [winter_id(p.end_time) if s == "winter" else str(p.end_time.year) for p in wk.index]
            r[s]["weekly"]["by_year"] = {y: evaluate_small(g["cpc"].values.astype(float), g["ret"].values) for y, g in wk.groupby("wid")}
            if s == "winter":
                wkd = wk.reset_index().assign(D=lambda d: d["week"].map(lambda p: p.end_time.normalize()))
                r[s]["weekly_walk_forward"] = {k: walk_forward(wkd, k, min_train=20) for k in ("cpc", "gfs", "combo")}
            if s == "winter":
                r[s]["walk_forward"] = {k: walk_forward(X, k) for k in ("gfs", "cpc", "gfs_lag", "cpc_lag")}
                both = X.assign(combo=lambda d: d["gfs"].fillna(0) / (d["gfs"].std() or 1) + d["cpc"].fillna(0) / (d["cpc"].std() or 1))
                r[s]["walk_forward"]["gfs+cpc"] = walk_forward(both, "combo")
        res[inst] = r
        W.to_csv(os.path.join(PROCESSED, f"windows_{inst}.csv"), index=False, float_format="%.5g")
    return res

def charts(R):
    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
    plt.rcParams.update({"font.size": 10, "axes.spines.top": False, "axes.spines.right": False})
    ACC, ACC2, GREY = "#4D4DCE", "#D98A00", "#A3A1BA"
    # 1 예보 오차: 그대로 · 지난 30일 편향 뺀 것 · 평년(겨울 · 여름)
    fig, axs = plt.subplots(1, 2, figsize=(9, 3.6), dpi=160, sharey=False)
    for ax, s, unit in zip(axs, ("winter", "summer"), ("HDD", "CDD")):
        g = pd.DataFrame(R["q1_gfs"][s])
        ax.plot(g["lead"], g["mae"], "-o", color=GREY, ms=4, label="GFS raw")
        ax.plot(g["lead"], g["mae_debiased"], "-o", color=ACC, ms=4, label="GFS minus last-30-day bias")
        ax.plot(g["lead"], g["mae_clim"], "--", color=ACC2, label="Climatology (normal)")
        ax.set_title(f"{s.title()} ({unit})"); ax.set_xlabel("Lead (days before)"); ax.set_ylim(0, None)
    axs[0].set_ylabel("MAE, gas-weighted degree days"); axs[0].legend(frameon=False, fontsize=8)
    fig.suptitle("Q1  Weather forecasts were good (after removing bias)", x=0.02, ha="left"); fig.tight_layout(); fig.savefig(os.path.join(REPORT, "q1_forecast_error.png")); plt.close(fig)
    # 2 같은 방향 비율 한눈에(헨리허브 현물, 겨울)
    w = R["q234"]["henry_hub_spot"]["winter"]
    items = [("Daily: GFS forecast change", w["gfs"]["hit"]), ("Daily: CPC outlook change", w["cpc"]["hit"]),
             ("Daily: actual delivery-day weather", w["real_delta"]["hit"]), ("Weekly: GFS+CPC change", w["weekly"]["gfs+cpc"]["hit"]),
             ("Weekly: biggest 1/3 of changes", w["weekly"]["gfs+cpc"]["hit_top_third"]), ("Ahead of time: yesterday's GFS", w["gfs_lag"]["hit"]),
             ("Ahead of time: yesterday's CPC", w["cpc_lag"]["hit"])]
    fig, ax = plt.subplots(figsize=(7.2, 3.8), dpi=160)
    ys = range(len(items))[::-1]
    ax.barh(list(ys), [v * 100 for _, v in items], color=[ACC if "Ahead" not in k else GREY for k, _ in items], height=.6)
    ax.axvline(50, color=ACC2, ls="--", lw=1); ax.text(50.3, len(items) - .4, "coin flip", color=ACC2, fontsize=8)
    for y, (_, v) in zip(ys, items): ax.text(v * 100 + .4, y, f"{v * 100:.0f}%", va="center", fontsize=8)
    ax.set_yticks(list(ys)); ax.set_yticklabels([k for k, _ in items], fontsize=8); ax.set_xlim(40, 75)
    ax.set_xlabel("Share of periods where price moved the way the weather pointed (%)")
    ax.set_title("Q2/Q3  Henry Hub spot, winters 2021-26", loc="left"); fig.tight_layout(); fig.savefig(os.path.join(REPORT, "q2_hit_rates.png")); plt.close(fig)
    # 3 해마다(겨울) 주간 일치율 — 한 해만 그런 건지
    by = w["weekly"]["by_year"]
    ks = [k for k, v in by.items() if v and v["n"] >= 10]
    fig, ax = plt.subplots(figsize=(6.4, 3.2), dpi=160)
    ax.bar(ks, [by[k]["hit"] * 100 for k in ks], color=ACC, width=.6)
    ax.axhline(50, color=ACC2, ls="--", lw=1)
    for i, k in enumerate(ks): ax.text(i, by[k]["hit"] * 100 + 1, f"{by[k]['hit'] * 100:.0f}% (n={by[k]['n']})", ha="center", fontsize=8)
    ax.set_ylim(0, 100); ax.set_ylabel("%"); ax.set_title("Weekly CPC outlook change vs Henry Hub spot, by winter", loc="left")
    fig.tight_layout(); fig.savefig(os.path.join(REPORT, "q2_by_winter.png")); plt.close(fig)
    # 4 주간 산점도(GFS+CPC 합친 소식)
    W = pd.read_csv(os.path.join(PROCESSED, "windows_henry_hub_spot.csv"), parse_dates=["D", "D2"])
    X = W[W["season"] == "winter"].assign(week=lambda d: d["D2"].dt.to_period("W-FRI")).groupby("week").agg(ret=("ret", "sum"), gfs=("gfs", "sum"), cpc=("cpc", "sum"), n=("ret", "size"))
    X = X[X["n"] >= 3].dropna(); X["combo"] = X["gfs"] / X["gfs"].std() + X["cpc"] / X["cpc"].std()
    fig, ax = plt.subplots(figsize=(6.4, 4), dpi=160)
    ax.axhline(0, color=GREY, lw=.8); ax.axvline(0, color=GREY, lw=.8)
    ax.scatter(X["combo"], X["ret"] * 100, s=16, color=ACC, alpha=.65, edgecolor="none")
    ax.set_xlabel("Weekly forecast change, GFS+CPC (std units, + = colder)"); ax.set_ylabel("Henry Hub spot weekly change (%)")
    ax.set_title("Winter weeks: forecast turned colder vs price", loc="left"); fig.tight_layout(); fig.savefig(os.path.join(REPORT, "q2_weekly_scatter.png")); plt.close(fig)
    for old in ("q1_gfs_mae.png", "q3_reliability.png"):
        if os.path.exists(os.path.join(REPORT, old)): os.remove(os.path.join(REPORT, old))

if __name__ == "__main__":
    R = {"generated": dt.datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"), "window": [START, END]}
    R["q1_gfs"] = q1_gfs(); R["q1_cpc"] = q1_cpc(); R["q1_cpc_weighted"] = q1_cpc_weighted()
    R["q234"] = q234()
    json.dump(R, open(os.path.join(REPORT, "results.json"), "w"), indent=1, ensure_ascii=False, default=lambda o: o.item() if hasattr(o, "item") else str(o))
    charts(R)
    print(json.dumps({k: R[k] for k in ("q1_gfs", "q1_cpc", "q1_cpc_weighted")}, indent=1, default=str)[:3000])
