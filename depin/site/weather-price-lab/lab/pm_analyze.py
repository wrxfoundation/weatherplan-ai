"""우리 기온 확률 vs 칼시 시장 가격(도시 하루 최고기온). 내부 연구 — 제품 · 대외로 넘기지 않는다.
돌리기 전에 정한 것(12/16)
  우리 확률(섞음): 모델 7개(GFS · ECMWF · ICON · GEM · JMA · NBM · HRRR, Open-Meteo 이전 실행 보관본)의 「k일 전」 예보에서 지방 표준시 하루 최고(시간별 최댓값)를 뽑고,
            도시 × 모델마다 「그때 이미 알던」 지난 45일 오차로 편향 · 크기를 재 빼고 섞는다(오차 상관 0.6 최소 분산 가중).
            섞은 값의 지난 45일 오차로 퍼짐을 정하고(최소 1.5°F) 정규분포 → 구간마다 확률(정수 판정: lo−0.5 ≤ X < hi+0.5).
            시장 가격은 우리 확률을 만드는 데 한 번도 쓰지 않는다.
  비교 시점(12/16 고침 — 처음 정한 전날 18:00 · 당일 13:00 UTC 는 우리 쪽이 하루 묵은 예보라 불공평): 「k일 전」 예보는 각 시각마다
             24k~24k+5시간 전 실행이라, 대상일 마지막 시각 값까지 모두 공개되는 때로 맞춘다
             A = 전날 16:00 UTC(시장이 열린 직후, 동부 오전 11시) — 이틀 전 예보(시장보다 묵은 정보 — 우리에게 불리)
             B = 당일 06:00 UTC(동부 새벽 1시) — 하루 전 예보. 관측(정산값)은 그보다 하루 더 앞까지만 안다
  시장 확률: 그 시각 직전 시간 봉의 매수 · 매도 호가 가운데 값, 구간 합이 1 이 되게 나눔(모든 구간에 호가가 있을 때만)
  채점: 여러 범주 Brier · 로그 점수(우리 · 시장 · 반반 섞음)
  매매 흉내(미리 정한 규칙): 수수료(받는 쪽 0.07 × p × (1−p), 1센트 단위 올림)를 뺀 우리 확률 − 호가 ≥ θ(5 · 10%p)면
            예(YES)를 매도 호가에, 반대쪽이면 아니오(NO)를 (1 − 매수 호가)에 한 계약 사서 정산까지. 날짜 묶음 부트스트랩.
  둘째 확률(12/16 추가 — 섞음이 시장에 크게 진 뒤, 원인이 「묵은 예보」인지 가르려고. 결과를 보기 전에 정함):
            NBM 지점 예보문(pm_nbm.py) — 비교 시각 전에 공개된 실행의 낮 최고 하나. 지난 45일 오차로 편향을 빼고
            퍼짐 = 그 오차의 표준편차(최소 1.0°F). 채점 · 매매 흉내는 섞음과 같은 규칙.
   python3 lab/pm_analyze.py → report/pm.json"""
import os, sys, json, glob, math, datetime as dt
import numpy as np, pandas as pd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import CACHE, REPORT
from pm_fetch import STATIONS, FC_MODELS, STD_OFF, HIST_SERIES

O = os.path.join(CACHE, "kalshi")
MON = {m: i for i, m in enumerate(["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"], 1)}
def tdate(ev): c = ev.split("-")[1]; return dt.date(2000 + int(c[:2]), MON[c[2:5]], int(c[5:]))
def lo_hi(m):
    st, f, c = m["strike_type"], m.get("floor_strike"), m.get("cap_strike")
    return (f, c) if st == "between" else ((f + 1, None) if st == "greater" else (None, c - 1))
Phi = lambda z: 0.5 * (1 + math.erf(z / math.sqrt(2)))
def bracket_p(mu, sd, lo, hi):
    return (1.0 if hi is None else Phi((hi + 0.5 - mu) / sd)) - (0.0 if lo is None else Phi((lo - 0.5 - mu) / sd))
def fee(p): return math.ceil(0.07 * p * (1 - p) * 100 - 1e-9) / 100

# ── 자료 ──
def obs(s):
    d = pd.read_csv(os.path.join(O, "ghcn", s + ".csv"))
    return {dt.date.fromisoformat(a): float(b) for a, b in zip(d.DATE, pd.to_numeric(d.TMAX, errors="coerce")) if not pd.isna(b)}

def model_max(s):
    """모델 → {(대상일, k): 하루 최고}(지방 표준시 하루, 시간 20개 이상일 때)"""
    out = {}
    for m in FC_MODELS:
        p = os.path.join(O, "fc", m, s + ".json")
        if not os.path.exists(p): continue
        h = pd.DataFrame(json.load(open(p))["hourly"]); h["d"] = pd.to_datetime(h["time"]).dt.date
        for k in (1, 2):
            c = f"temperature_2m_previous_day{k}"
            if c not in h: continue
            g = h.groupby("d")[c].agg(["max", "count"]); g = g[g["count"] >= 20]
            for d, r in g.iterrows(): out.setdefault(m, {})[(d, k)] = float(r["max"])
    return out

def our_prob(s, OB, MM, D, k, window=45, rho=0.6):
    """D 의 하루 최고 분포(평균, 표준편차) — k 일 전 예보 · 그때 알던 관측만"""
    known_until = D - dt.timedelta(days=k + 1)      # 비교 시각엔 전날 기후보고가 아직 없을 수 있다 — 하루 더 앞까지만
    xs, sig, used = [], [], []
    for m, F in MM.items():
        f = F.get((D, k))
        if f is None: continue
        e = [F[(d, k)] - OB[d] for d in (known_until - dt.timedelta(days=i) for i in range(window)) if (d, k) in F and d in OB]
        if len(e) < 15: continue
        xs.append(f - np.mean(e)); sig.append(max(0.8, float(np.std(e, ddof=1)))); used.append(m)
    if not xs: return None
    x, sg = np.array(xs), np.array(sig); u = 1 / sg; c = rho / (1 - rho + len(x) * rho)
    w = np.maximum(0, u * (u - c * u.sum())) if len(x) > 1 else np.ones(1)
    if w.sum() == 0: w = 1 / sg ** 2
    w = w / w.sum(); mu = float(w @ x)
    return mu, w, used

def blend_sd(s, OB, MM, D, k, window=45):
    """섞은 값의 지난 오차로 퍼짐(그때 알던 날만) — 최소 1.5°F"""
    known_until = D - dt.timedelta(days=k + 1); errs = []
    for i in range(window):
        d = known_until - dt.timedelta(days=i)
        if d not in OB: continue
        r = our_prob(s, OB, MM, d, k)
        if r: errs.append(r[0] - OB[d])
    if len(errs) < 15: return None
    return max(1.5, float(np.sqrt(np.mean(np.square(errs)))))

def nbm(s):
    """{(대상일, A/B): (최고, 공개 시각)} — 같은 지점이 두 번 실리면 처음 것"""
    p = os.path.join(O, "nbm"); out = {}
    for tag in "AB":
        f = os.path.join(p, tag + ".csv")
        if not os.path.exists(f): continue
        d = pd.read_csv(f, header=None, names=["s", "D", "tag", "run", "lm", "tx", "xnd"])
        for r in d[d.s == s].itertuples():
            out.setdefault((dt.date.fromisoformat(r.D), tag), (float(r.tx), dt.datetime.fromisoformat(r.lm)))
    return out

def nbm_prob(NB, OB, D, tag, k, ts, window=45):
    """NBM 하나로 (평균, 표준편차) — 비교 시각 전에 공개된 판만 · 그때 알던 관측으로 편향 · 퍼짐"""
    v = NB.get((D, tag))
    if not v or v[1] >= ts.replace(tzinfo=None): return None
    known_until = D - dt.timedelta(days=k + 1)
    e = [NB[(d, tag)][0] - OB[d] for d in (known_until - dt.timedelta(days=i) for i in range(window)) if (d, tag) in NB and d in OB]
    if len(e) < 15: return None
    return v[0] - float(np.mean(e)), max(1.0, float(np.std(e, ddof=1)))

def quotes(series, ev, tickers, cdl, ts):
    """시각 ts 직전 봉의 (매수, 매도) 호가 — 칼시 이벤트 봉 · 과거 계약 봉 두 꼴"""
    out = {}
    for t, cs in zip(tickers, cdl):
        best = None
        for c in cs:
            if c["end_period_ts"] <= ts: best = c
        if not best: continue
        g = lambda k: best.get(k) or {}
        bid = g("yes_bid").get("close_dollars", g("yes_bid").get("close")); ask = g("yes_ask").get("close_dollars", g("yes_ask").get("close"))
        try: bid, ask = float(bid), float(ask)
        except (TypeError, ValueError): continue
        if 0 < ask <= 1 and 0 <= bid < ask: out[t] = (bid, ask)
    return out

def events(series):
    """(이벤트, 계약 목록, 계약별 봉) — 최근(이벤트 봉) + 과거(계약 봉)"""
    ms = json.load(open(os.path.join(O, f"markets_{series}.json")))
    by = {}
    for m in ms: by.setdefault(m["event_ticker"], []).append(m)
    for ev, lst in by.items():
        p = os.path.join(O, "candles", series, ev + ".json")
        if not os.path.exists(p): continue
        j = json.load(open(p)); tk = j.get("market_tickers", []); cdl = j.get("market_candlesticks", [])
        yield ev, lst, tk, cdl
    hd = os.path.join(O, "hist", series)
    if os.path.exists(os.path.join(hd, "_markets.json")):
        hb = {}
        for m in json.load(open(os.path.join(hd, "_markets.json"))): hb.setdefault(m["event_ticker"], []).append(m)
        for ev, lst in hb.items():
            if ev in by: continue
            tk, cdl = [], []
            for m in lst:
                f = os.path.join(hd, m["ticker"] + ".json")
                if os.path.exists(f): tk.append(m["ticker"]); cdl.append(json.load(open(f)).get("candlesticks", []))
            if len(tk) == len(lst): yield ev, lst, tk, cdl

OFFS = [-9, -6, -3, 0, 3, 6, 9, 12, 15, 18, 21, 24]      # 시장 정확도 시간표 — 대상일 00 UTC 기준 시간

def implied_mean(mids, br):
    """구간 가운데 값의 가격 가중 평균(끝 구간은 경계 ±1) — 구간 폭 탓에 0.5°F 안팎의 바닥이 있다"""
    z = sum(mids.values())
    return sum(mids[t] / z * ((br[t][0] + br[t][1]) / 2 if None not in br[t] else (br[t][0] + 1 if br[t][1] is None else br[t][1] - 1)) for t in br)

def run():
    rows, trades, brk, prof = [], [], [], []
    for s in STATIONS:
        if not os.path.exists(os.path.join(O, f"markets_{s}.json")): continue
        OB, MM, NB = obs(s), model_max(s), nbm(s)
        if not MM and not NB: continue
        for ev, lst, tk, cdl in events(s):
            D = tdate(ev); res = {m["ticker"]: (1.0 if m.get("result") == "yes" else 0.0) for m in lst}
            if sum(res.values()) != 1: continue
            br = {m["ticker"]: lo_hi(m) for m in lst}
            if D in OB:
                for h in OFFS:
                    q = quotes(s, ev, tk, cdl, int((dt.datetime.combine(D, dt.time(0), tzinfo=dt.timezone.utc) + dt.timedelta(hours=h)).timestamp()))
                    if len(q) == len(lst): prof.append(dict(series=s, date=str(D), h=h, err=implied_mean({t: (q[t][0] + q[t][1]) / 2 for t in q}, br) - OB[D]))
            for tag, k, ts in (("A", 2, dt.datetime.combine(D - dt.timedelta(days=1), dt.time(16)).replace(tzinfo=dt.timezone.utc)),
                               ("B", 1, dt.datetime.combine(D, dt.time(6)).replace(tzinfo=dt.timezone.utc))):
                r = our_prob(s, OB, MM, D, k); sd = blend_sd(s, OB, MM, D, k) if r else None
                nb = nbm_prob(NB, OB, D, tag, k, ts)
                if not (r and sd) and not nb: continue
                q = quotes(s, ev, tk, cdl, int(ts.timestamp()))
                if len(q) != len(lst): continue
                def probs(mu, sg):
                    P = {t: bracket_p(mu, sg, *br[t]) for t in br}; z = sum(P.values()); return {t: v / z for t, v in P.items()}
                src = {}
                if r and sd: src["blend"] = probs(r[0], sd)
                if nb: src["nbm"] = probs(*nb)
                mids = {t: (q[t][0] + q[t][1]) / 2 for t in q}; zm = sum(mids.values())
                if zm <= 0: continue
                mkt = {t: v / zm for t, v in mids.items()}
                win = [t for t, v in res.items() if v == 1][0]
                br_s = lambda P: sum((P[t] - res[t]) ** 2 for t in br)
                lg = lambda P: -math.log(max(0.01, P[win]))
                row = dict(series=s, city=STATIONS[s][0], date=str(D), tag=tag, n_br=len(br), overround=zm, spread=float(np.mean([q[t][1] - q[t][0] for t in q])),
                           brier_mkt=br_s(mkt), log_mkt=lg(mkt), p_win_mkt=mkt[win], obs=OB.get(D))
                if "blend" in src:
                    ours = src["blend"]; mix = {t: (ours[t] + mkt[t]) / 2 for t in br}
                    row.update(brier_ours=br_s(ours), brier_mix=br_s(mix), log_ours=lg(ours), log_mix=lg(mix), p_win_ours=ours[win], mu=r[0], sd=sd, models=len(r[2]))
                if "nbm" in src:
                    P = src["nbm"]; row.update(brier_nbm=br_s(P), log_nbm=lg(P), p_win_nbm=P[win], mu_nbm=nb[0], sd_nbm=nb[1])
                rows.append(row)
                for t in br:
                    brk.append(dict(series=s, date=str(D), tag=tag, mkt=mkt[t], bid=q[t][0], ask=q[t][1], y=res[t],
                                    ours=src["blend"][t] if "blend" in src else np.nan, nbm=src["nbm"][t] if "nbm" in src else np.nan))
                for name, P in src.items():
                    for t in br:
                        bid, ask = q[t]; p = P[t]
                        for th in (0.05, 0.10):
                            if p - ask - fee(ask) >= th: trades.append(dict(src=name, series=s, date=str(D), tag=tag, th=th, side="YES", price=ask, fee=fee(ask), p=p, pnl=res[t] - ask - fee(ask)))
                            no_price = 1 - bid
                            if (1 - p) - no_price - fee(no_price) >= th: trades.append(dict(src=name, series=s, date=str(D), tag=tag, th=th, side="NO", price=no_price, fee=fee(no_price), p=1 - p, pnl=(1 - res[t]) - no_price - fee(no_price)))
    return pd.DataFrame(rows), pd.DataFrame(trades), pd.DataFrame(brk), pd.DataFrame(prof)

def market_checks(K, P):
    """시장 쪽 점검 — ① 가격대별 실제 적중(눈금 맞음) ② 시각별 정확도(미리 본 값이 섞였는지) ③ 우리 확률을 섞으면 나아지나(앞 절반에서 비중 고르고 뒤 절반에서 채점)"""
    out = {}
    bins = [0, .02, .05, .1, .2, .35, .5, .65, .8, 1]
    for tag in ("A", "B"):
        X = K[K.tag == tag].assign(bin=lambda d: pd.cut(d.mkt, bins))
        g = X.groupby("bin", observed=True).agg(n=("y", "size"), price=("mkt", "mean"), ask=("ask", "mean"), bid=("bid", "mean"), hit=("y", "mean"))
        out[f"calib_{tag}"] = [dict(bin=str(i), **{c: float(v) if c != "n" else int(v) for c, v in r.items()}) for i, r in g.iterrows()]
        Y = X[X.ours.notna()].copy(); Y["D"] = pd.to_datetime(Y.date); cut = Y.D.quantile(0.5); tr, te = Y[Y.D <= cut], Y[Y.D > cut]
        def brier(df, w): p = (1 - w) * df.mkt + w * df.ours; return float(((p - df.y) ** 2).groupby([df.series, df.date]).sum().mean())
        ws = [round(w, 2) for w in np.arange(0, 0.51, 0.05)]; btr = {w: brier(tr, w) for w in ws}; wb = min(btr, key=btr.get)
        d = Y.ours - Y.mkt
        out[f"pool_{tag}"] = dict(train=[str(tr.D.min().date()), str(tr.D.max().date())], test=[str(te.D.min().date()), str(te.D.max().date())], w_best=wb,
                                  test_brier_mkt=brier(te, 0), test_brier_wbest=brier(te, wb), test_brier_w10=brier(te, 0.1),
                                  slope=float((d * (Y.y - Y.mkt)).sum() / (d * d).sum()))
    full = P.groupby(["series", "date"]).h.count(); keep = full[full == len(OFFS)].index
    Q = P.set_index(["series", "date"]).loc[keep].reset_index()
    out["profile"] = dict(n_events=int(len(keep)), mae={int(h): float(g.err.abs().mean()) for h, g in Q.groupby("h")})
    return out

def boot(df, col, by="date", B=4000, seed=9):
    """날짜 묶음 부트스트랩 90% 구간(같은 날 여러 도시 · 구간이 기대는 것을 그대로)"""
    if df.empty: return None
    g = df.groupby(by)[col].sum(); cnt = df.groupby(by)[col].count(); keys = g.index.values; rng = np.random.default_rng(seed); out = []
    for _ in range(B):
        pk = rng.choice(keys, len(keys)); out.append(g.loc[pk].sum() / cnt.loc[pk].sum())
    return [float(np.quantile(out, .05)), float(np.quantile(out, .95))]

def write_md(out):
    """report/pm.md — 숫자는 pm.json 에서만"""
    f = lambda x, n=3: "—" if x is None else f"{x:.{n}f}"
    ci = lambda c, n=3: "—" if not c else f"[{c[0]:+.{n}f}, {c[1]:+.{n}f}]"
    NAME = {"blend": "섞음(모델 7개)", "nbm": "NBM 지점 예보문"}
    TAG = {"A": "A 전날 16:00 UTC", "B": "B 당일 06:00 UTC"}
    L = ["# 칼시 도시 최고기온 시장 vs 우리 확률", "",
         "> 내부 연구 — 투자 권유 아님 · 대외 인용 금지 · 날씨예측 에이전트(제품)와 섞지 않음. 칼시는 미국 거주자만 거래할 수 있고, 한국에서 예측시장에 돈을 거는 것은 법적 문제가 있을 수 있다.", "",
         "만든 법: `lab/pm_fetch.py`(시장 · 관측 · 예보) · `lab/pm_nbm.py`(NBM 지점 예보문) · `lab/pm_analyze.py`(이 문서 · `pm.json` · `pm_events.csv` · `pm_trades.csv`). 규칙은 `pm_analyze.py` 머리말 — 시장 가격을 보기 전에 정했다.", "",
         "## 1. 확률 점수 — 낮을수록 좋다", "",
         "| 시점 | 우리 쪽 | 날 수 | 도시 | 기간 | Brier 우리 | Brier 시장 | 차이 90% 구간 | 로그 우리 | 로그 시장 | 평균 오차(°F) | 맞는 구간에 건 확률 우리 / 시장 | 우리가 나은 날 |",
         "|---|---|---|---|---|---|---|---|---|---|---|---|---|"]
    for tag in ("A", "B"):
        for src, o in out.get(tag, {}).items():
            L.append(f"| {TAG[tag]} | {NAME[src]} | {o['n']} | {o['cities']} | {o['period'][0]} ~ {o['period'][1]} | {f(o['brier'])} | {f(o['brier_mkt'])} | {ci(o['d_brier_ci90'])} | {f(o['log'])} | {f(o['log_mkt'])} | {f(o['mae'], 2)} | {o['p_win']:.0%} / {o['p_win_mkt']:.0%} | {o['better_share']:.0%} |")
    L += ["", "차이 = 우리 − 시장(양수면 시장이 낫다). 구간은 날짜 묶음 부트스트랩.", "",
          "## 2. 매매 흉내 — 수수료 뺀 차이가 θ 이상일 때 한 계약 사서 정산까지", "",
          "| 시점 | 우리 쪽 | θ | 계약 | 날 | 이긴 비율 | 계약당 손익($) | 90% 구간 | 투입 대비 | 예(YES) 비중 |", "|---|---|---|---|---|---|---|---|---|---|"]
    for tag in ("A", "B"):
        for src, o in out.get(tag, {}).items():
            for th in (0.05, 0.10):
                t = o.get(f"trades_{th}")
                if t: L.append(f"| {TAG[tag]} | {NAME[src]} | {th:.2f} | {t['n']} | {t['days']} | {t['win']:.0%} | {t['pnl_per_contract']:+.3f} | {ci(t['pnl_ci90'])} | {t['roi']:+.1%} | {t['yes_share']:.0%} |")
    mk = out["market"]; pr = mk["profile"]
    L += ["", "## 3. 시장 쪽 점검", "", f"**시각별 시장 정확도**(가격이 가리키는 평균과 실제 최고의 평균 차, °F · 모든 시각에 호가가 있던 {pr['n_events']}일). 구간 폭 탓에 정산 뒤에도 0.5°F 안팎이 남는다.", "",
          "| 대상일 00 UTC 기준 | " + " | ".join(f"{h:+d}h" for h in pr["mae"]) + " |", "|---|" + "---|" * len(pr["mae"]),
          "| 평균 오차 | " + " | ".join(f"{v:.2f}" for v in pr["mae"].values()) + " |", "",
          "→ 열린 직후부터 당일 오전까지 천천히 줄고, 해가 뜬 뒤(+18h~) 빠르게 준다. 미리 본 값이 섞였다면 보일 계단이 없다.", "",
          "**가격대별 실제 적중**(B 시점, 구간 하나하나)", "", "| 가격대 | 구간 수 | 가격(가운데) | 매수 | 매도 | 실제 적중 |", "|---|---|---|---|---|---|"]
    for r in mk["calib_B"]: L.append(f"| {r['bin']} | {r['n']} | {r['price']:.3f} | {r['bid']:.3f} | {r['ask']:.3f} | {r['hit']:.3f} |")
    L += ["", "**시장 가격에 우리 확률을 섞으면 나아지나**(앞 절반에서 비중을 고르고 뒤 절반에서 채점 · 섞음 기준)", "",
          "| 시점 | 고른 기간 | 채점 기간 | 고른 비중 | 채점 Brier 시장만 | 10% 섞음 | 기울기(우리−시장 → 결과−시장) |", "|---|---|---|---|---|---|---|"]
    for tag in ("A", "B"):
        q = mk[f"pool_{tag}"]
        L.append(f"| {TAG[tag]} | {q['train'][0]} ~ {q['train'][1]} | {q['test'][0]} ~ {q['test'][1]} | {float(q['w_best']):.2f} | {q['test_brier_mkt']:.4f} | {q['test_brier_w10']:.4f} | {q['slope']:+.3f} |")
    L += ["", "기울기가 0 보다 크면 「우리가 시장과 다르게 볼 때 우리 쪽으로 결과가 기운다」는 뜻이다. 0 이하면 우리가 다르게 본 만큼 시장이 맞았다.", ""]
    open(os.path.join(REPORT, "pm.md"), "w").write("\n".join(L) + "\n")

if __name__ == "__main__":
    R, T, K, P = run()
    R.to_csv(os.path.join(REPORT, "pm_events.csv"), index=False, float_format="%.4f"); T.to_csv(os.path.join(REPORT, "pm_trades.csv"), index=False, float_format="%.4f")
    out = {"n_events": int(len(R))}
    COL = {"blend": "ours", "nbm": "nbm"}
    for tag in ("A", "B"):
        for src, c in COL.items():
            if f"brier_{c}" not in R: continue
            X = R[(R.tag == tag) & R[f"brier_{c}"].notna()]
            if X.empty: continue
            X = X.assign(d_brier=X[f"brier_{c}"] - X.brier_mkt, d_log=X[f"log_{c}"] - X.log_mkt)
            mu = "mu" if src == "blend" else "mu_nbm"
            o = out.setdefault(tag, {})[src] = dict(
                n=int(len(X)), cities=int(X.series.nunique()), days=int(X.date.nunique()), period=[X.date.min(), X.date.max()],
                brier=float(X[f"brier_{c}"].mean()), brier_mkt=float(X.brier_mkt.mean()), log=float(X[f"log_{c}"].mean()), log_mkt=float(X.log_mkt.mean()),
                d_brier_ci90=boot(X, "d_brier"), d_log_ci90=boot(X, "d_log"), better_share=float((X.d_brier < 0).mean()),
                p_win=float(X[f"p_win_{c}"].mean()), p_win_mkt=float(X.p_win_mkt.mean()), mae=float((X[mu] - X.obs).abs().mean()),
                spread=float(X.spread.mean()), overround=float(X.overround.mean()),
                by_city={k: dict(n=int(len(g)), brier=float(g[f"brier_{c}"].mean()), brier_mkt=float(g.brier_mkt.mean())) for k, g in X.groupby("city")})
            if src == "blend": o["brier_mix"] = float(X.brier_mix.mean())
            for th in (0.05, 0.10):
                tt = T[(T.src == src) & (T.tag == tag) & (T.th == th)] if not T.empty else T
                if tt.empty: o[f"trades_{th}"] = None; continue
                o[f"trades_{th}"] = dict(n=int(len(tt)), days=int(tt.date.nunique()), win=float((tt.pnl > 0).mean()), pnl_per_contract=float(tt.pnl.mean()),
                                         pnl_ci90=boot(tt, "pnl"), cost_per_contract=float((tt.price + tt.fee).mean()),
                                         roi=float(tt.pnl.sum() / (tt.price + tt.fee).sum()), yes_share=float((tt.side == "YES").mean()),
                                         by_city={k: dict(n=int(len(g)), pnl=float(g.pnl.mean())) for k, g in tt.groupby("series")})
    out["market"] = market_checks(K, P)
    json.dump(out, open(os.path.join(REPORT, "pm.json"), "w"), indent=1, default=lambda o: o.item() if hasattr(o, "item") else str(o))
    write_md(out)
    for tag in ("A", "B"):
        for src, o in out.get(tag, {}).items():
            print(f"[{tag} {src}] n {o['n']} cities {o['cities']} days {o['days']} {o['period']} | Brier {o['brier']:.4f} mkt {o['brier_mkt']:.4f} dCI {o['d_brier_ci90']} | "
                  f"log {o['log']:.3f} mkt {o['log_mkt']:.3f} | MAE {o['mae']:.2f} | p_win {o['p_win']:.2f} mkt {o['p_win_mkt']:.2f} | better {o['better_share']:.0%}")
            for th in (0.05, 0.10):
                t = o.get(f"trades_{th}")
                if t: print(f"    θ={th}: trades {t['n']} days {t['days']} win {t['win']:.0%} pnl/contract {t['pnl_per_contract']:+.3f} CI {t['pnl_ci90']} ROI {t['roi']:+.1%} yes {t['yes_share']:.0%}")
    mk = out["market"]
    print("market profile", mk["profile"]); print("pool A", mk["pool_A"]); print("pool B", mk["pool_B"])
