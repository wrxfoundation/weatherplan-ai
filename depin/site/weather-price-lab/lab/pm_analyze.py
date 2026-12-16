"""우리 기온 확률 vs 칼시 시장 가격(도시 하루 최고기온). 내부 연구 — 제품 · 대외로 넘기지 않는다.
돌리기 전에 정한 것(12/16)
  우리 확률: 모델 5개(GFS · ECMWF · ICON · GEM · JMA)의 「k일 전」 예보에서 지방 표준시 하루 최고(시간별 최댓값)를 뽑고,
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

def run():
    rows, trades = [], []
    for s in STATIONS:
        if not os.path.exists(os.path.join(O, f"markets_{s}.json")): continue
        OB, MM = obs(s), model_max(s)
        if not MM: continue
        for ev, lst, tk, cdl in events(s):
            D = tdate(ev); res = {m["ticker"]: (1.0 if m.get("result") == "yes" else 0.0) for m in lst}
            if sum(res.values()) != 1: continue
            br = {m["ticker"]: lo_hi(m) for m in lst}
            for tag, k, ts in (("A", 2, dt.datetime.combine(D - dt.timedelta(days=1), dt.time(16)).replace(tzinfo=dt.timezone.utc)),
                               ("B", 1, dt.datetime.combine(D, dt.time(6)).replace(tzinfo=dt.timezone.utc))):
                r = our_prob(s, OB, MM, D, k); sd = blend_sd(s, OB, MM, D, k)
                if not r or not sd: continue
                q = quotes(s, ev, tk, cdl, int(ts.timestamp()))
                if len(q) != len(lst): continue
                ours = {t: bracket_p(r[0], sd, *br[t]) for t in br}; z = sum(ours.values()); ours = {t: v / z for t, v in ours.items()}
                mids = {t: (q[t][0] + q[t][1]) / 2 for t in q}; zm = sum(mids.values())
                if zm <= 0: continue
                mkt = {t: v / zm for t, v in mids.items()}
                win = [t for t, v in res.items() if v == 1][0]
                br_s = lambda P: sum((P[t] - res[t]) ** 2 for t in br)
                lg = lambda P: -math.log(max(0.01, P[win]))
                mix = {t: (ours[t] + mkt[t]) / 2 for t in br}
                rows.append(dict(series=s, city=STATIONS[s][0], date=str(D), tag=tag, n_br=len(br), overround=zm, spread=float(np.mean([q[t][1] - q[t][0] for t in q])),
                                 brier_ours=br_s(ours), brier_mkt=br_s(mkt), brier_mix=br_s(mix), log_ours=lg(ours), log_mkt=lg(mkt), log_mix=lg(mix),
                                 p_win_ours=ours[win], p_win_mkt=mkt[win], mu=r[0], sd=sd, obs=OB.get(D), models=len(r[2])))
                for t in br:
                    bid, ask = q[t]; p = ours[t]
                    for th in (0.05, 0.10):
                        if p - ask - fee(ask) >= th: trades.append(dict(series=s, date=str(D), tag=tag, th=th, side="YES", price=ask, fee=fee(ask), p=p, pnl=res[t] - ask - fee(ask)))
                        no_price = 1 - bid
                        if (1 - p) - no_price - fee(no_price) >= th: trades.append(dict(series=s, date=str(D), tag=tag, th=th, side="NO", price=no_price, fee=fee(no_price), p=1 - p, pnl=(1 - res[t]) - no_price - fee(no_price)))
    return pd.DataFrame(rows), pd.DataFrame(trades)

def boot(df, col, by="date", B=4000, seed=9):
    """날짜 묶음 부트스트랩 90% 구간(같은 날 여러 도시 · 구간이 기대는 것을 그대로)"""
    if df.empty: return None
    g = df.groupby(by)[col].sum(); cnt = df.groupby(by)[col].count(); keys = g.index.values; rng = np.random.default_rng(seed); out = []
    for _ in range(B):
        pk = rng.choice(keys, len(keys)); out.append(g.loc[pk].sum() / cnt.loc[pk].sum())
    return [float(np.quantile(out, .05)), float(np.quantile(out, .95))]

if __name__ == "__main__":
    R, T = run()
    R.to_csv(os.path.join(REPORT, "pm_events.csv"), index=False, float_format="%.4f"); T.to_csv(os.path.join(REPORT, "pm_trades.csv"), index=False, float_format="%.4f")
    out = {"n_events": int(len(R))}
    for tag in ("A", "B"):
        X = R[R.tag == tag]
        if X.empty: continue
        X = X.assign(d_brier=X.brier_ours - X.brier_mkt, d_log=X.log_ours - X.log_mkt)
        out[tag] = dict(n=int(len(X)), cities=int(X.series.nunique()), days=int(X.date.nunique()), period=[X.date.min(), X.date.max()],
                        brier_ours=float(X.brier_ours.mean()), brier_mkt=float(X.brier_mkt.mean()), brier_mix=float(X.brier_mix.mean()),
                        log_ours=float(X.log_ours.mean()), log_mkt=float(X.log_mkt.mean()), log_mix=float(X.log_mix.mean()),
                        d_brier_ci90=boot(X, "d_brier"), d_log_ci90=boot(X, "d_log"), spread=float(X.spread.mean()), overround=float(X.overround.mean()),
                        ours_better_share=float((X.d_brier < 0).mean()),
                        by_city={c: dict(n=int(len(g)), brier_ours=float(g.brier_ours.mean()), brier_mkt=float(g.brier_mkt.mean())) for c, g in X.groupby("city")})
        for th in (0.05, 0.10):
            tt = T[(T.tag == tag) & (T.th == th)] if not T.empty else T
            if tt.empty: out[tag][f"trades_{th}"] = None; continue
            out[tag][f"trades_{th}"] = dict(n=int(len(tt)), days=int(tt.date.nunique()), win=float((tt.pnl > 0).mean()), pnl_per_contract=float(tt.pnl.mean()),
                                            pnl_ci90=boot(tt, "pnl"), cost_per_contract=float((tt.price + tt.fee).mean()),
                                            roi=float(tt.pnl.sum() / (tt.price + tt.fee).sum()), yes_share=float((tt.side == "YES").mean()),
                                            by_city={c: dict(n=int(len(g)), pnl=float(g.pnl.mean())) for c, g in tt.groupby("series")})
    json.dump(out, open(os.path.join(REPORT, "pm.json"), "w"), indent=1, default=lambda o: o.item() if hasattr(o, "item") else str(o))
    for tag in ("A", "B"):
        o = out.get(tag)
        if not o: continue
        print(f"[{tag}] n {o['n']} cities {o['cities']} days {o['days']} {o['period']} | Brier ours {o['brier_ours']:.4f} mkt {o['brier_mkt']:.4f} mix {o['brier_mix']:.4f} dCI {o['d_brier_ci90']} | "
              f"log ours {o['log_ours']:.3f} mkt {o['log_mkt']:.3f} | spread {o['spread']:.3f} overround {o['overround']:.3f} | ours better {o['ours_better_share']:.0%}")
        for th in (0.05, 0.10):
            t = o.get(f"trades_{th}")
            if t: print(f"    θ={th}: trades {t['n']} days {t['days']} win {t['win']:.0%} pnl/contract {t['pnl_per_contract']:+.3f} CI {t['pnl_ci90']} ROI {t['roi']:+.1%} yes {t['yes_share']:.0%}")
