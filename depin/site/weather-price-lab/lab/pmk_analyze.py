"""폴리마켓 미국 밖 도시 「하루 최고기온」 시장 vs 우리 확률. 내부 연구 — 투자 권유 아님 · 대외 인용 금지 · 제품과 섞지 않음.
돌리기 전에 정한 것(12/16 — 가격을 보기 전에 적음. 칼시 비교 pm_analyze.py 와 같은 틀, 다른 점만 적는다)
  대상: 미국 · 한국 밖 39개 공항(홍콩은 천문대 기준이라 뺌), 대상일 2026-01-15 ~ 12-15, 섭씨 1도 구간 묶음.
  정답(채점): 시장이 실제로 정산한 구간. 규칙 문구가 세 번 바뀌어서(웨더언더그라운드 → NOAA → METAR) 정산값을 그대로 쓴다.
  정답(우리 보정 학습): 판정 공항 정시 관측(METAR, IEM 보관)의 현지 날짜(서머타임 포함) 최고 — 0.1도 값(T 묶음)이 있으면 그것, 없으면 본문 정수,
             반올림(0.5 는 올림). 정산 구간과 얼마나 맞는지 함께 낸다.
  우리 확률: 모델 5개(GFS · ECMWF · ICON · GEM · JMA, Open-Meteo 이전 실행) — 미국 밖이라 NBM · HRRR 없음. 나머지는 칼시와 같다
             (지난 45일 오차로 지점 보정 · 오차 상관 0.6 가중 · 섞은 값의 지난 오차로 퍼짐, 최소 0.8°C · 정규분포 · 구간 확률).
  비교 시점: B = 대상일 현지 01:00(하루 전 예보) · A = 전날 현지 01:00(이틀 전 예보). 시장 묶음은 이틀 전에 열린다.
  시장 확률: 비교 시각 전에 끝난 시간 칸의 가격(체결가 기준 한 값 — 호가가 없다), 구간 합이 1 이 되게 나눔(모든 구간에 값이 있을 때만).
  주 판정: B 시점 여러 범주 Brier 차(우리 − 시장)의 날짜 묶음 부트스트랩 90% 구간. 전부 0 아래 = 우리 우위 · 전부 0 위 = 시장 우위 · 걸치면 가름 못 함.
  매매 흉내(참고): 호가가 없어 가격 ±1센트에 산다고 가정, 수수료 0. 실제 체결 가능성 · 물량은 모른다.
   python3 lab/pmk_analyze.py → report/pmk.md · pmk.json · pmk_events.csv"""
import os, sys, json, math, re, datetime as dt
from zoneinfo import ZoneInfo
import numpy as np, pandas as pd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import REPORT
import pmk_fetch as F
from pm_analyze import bracket_p, boot

O = F.O
START = dt.date(2026, 1, 15)
SD_FLOOR = 0.8
REGION = lambda icao: "유럽" if icao[0] in "EL" or icao.startswith("UU") else ("동아시아" if icao[0] in "ZR" else ("동남 · 남아시아" if icao[0] in "WVO" else "그 밖(미주 · 아프리카 · 오세아니아)"))

def tzname(icao):
    for m in F.FC_MODELS:
        p = os.path.join(O, "fc", m, icao + ".json")
        if os.path.exists(p): return json.load(open(p)).get("timezone")

TG = re.compile(r"\bT([01])(\d{3})([01])(\d{3})\b"); BODY = re.compile(r"\s(M?\d{2})/(M?\d{2})?\s")
def obs(icao, tz):
    """현지 날짜 → 하루 최고(반올림 정수)"""
    p = os.path.join(O, "metar", icao + ".csv")
    if not os.path.exists(p) or not tz: return {}
    d = pd.read_csv(p); z = ZoneInfo(tz); out = {}
    for v, txt in zip(d.valid, d.metar.astype(str)):
        if txt.startswith("SPECI"): continue
        t = TG.search(txt)
        if t: x = (-1 if t.group(1) == "1" else 1) * int(t.group(2)) / 10
        else:
            b = BODY.search(" " + txt.split(" RMK")[0] + " ")
            if not b: continue
            x = -int(b.group(1)[1:]) if b.group(1).startswith("M") else int(b.group(1))
        loc = dt.datetime.fromisoformat(v).replace(tzinfo=dt.timezone.utc).astimezone(z).date()
        out[loc] = max(out.get(loc, -99), x)
    return {k: math.floor(v + 0.5) for k, v in out.items()}

def model_max(icao):
    out = {}
    for m in F.FC_MODELS:
        p = os.path.join(O, "fc", m, icao + ".json")
        if not os.path.exists(p): continue
        j = json.load(open(p))
        if "hourly" not in j: continue
        h = pd.DataFrame(j["hourly"]); h["d"] = pd.to_datetime(h["time"]).dt.date
        for k in (1, 2):
            c = f"temperature_2m_previous_day{k}"
            if c not in h: continue
            g = h.groupby("d")[c].agg(["max", "count"]); g = g[g["count"] >= 20]
            for d, r in g.iterrows(): out.setdefault(m, {})[(d, k)] = float(r["max"])
    return out

def our_prob(OB, MM, D, k, window=45, rho=0.6):
    known_until = D - dt.timedelta(days=k + 1); xs, sig = [], []
    for m, Fm in MM.items():
        f = Fm.get((D, k))
        if f is None: continue
        e = [Fm[(d, k)] - OB[d] for d in (known_until - dt.timedelta(days=i) for i in range(window)) if (d, k) in Fm and d in OB]
        if len(e) < 15: continue
        xs.append(f - np.mean(e)); sig.append(max(0.4, float(np.std(e, ddof=1))))
    if not xs: return None
    x, sg = np.array(xs), np.array(sig); u = 1 / sg; c = rho / (1 - rho + len(x) * rho)
    w = np.maximum(0, u * (u - c * u.sum())) if len(x) > 1 else np.ones(1)
    if w.sum() == 0: w = 1 / sg ** 2
    return float((w / w.sum()) @ x), len(x)

def blend_sd(OB, MM, D, k, window=45):
    known_until = D - dt.timedelta(days=k + 1); errs = []
    for i in range(window):
        d = known_until - dt.timedelta(days=i)
        if d not in OB: continue
        r = our_prob(OB, MM, d, k)
        if r: errs.append(r[0] - OB[d])
    if len(errs) < 15: return None
    return max(SD_FLOOR, float(np.sqrt(np.mean(np.square(errs)))))

def price_at(tok, ts):
    p = os.path.join(O, "prices", tok[-24:] + ".json")
    if not os.path.exists(p): return None
    best = None
    for c in json.load(open(p)):
        if c["timestamp"] + 3600 <= ts: best = c["price"]      # 비교 시각 전에 끝난 칸만
    return best

def run():
    ev = [e for e in F.load_events("H") if e["date"] >= START]
    st = F.stations("H"); ev = [e for e in ev if e["icao"] in st]
    by = {}
    for e in ev: by.setdefault(e["icao"], []).append(e)
    rows, trades, brk = [], [], []
    for icao, lst in by.items():
        tz = tzname(icao); OB = obs(icao, tz); MM = model_max(icao)
        if not tz or not MM: continue
        z = ZoneInfo(tz)
        for e in lst:
            D = e["date"]; mk = e["markets"]
            win = [i for i, x in enumerate(mk) if x["yes"] > 0.5][0]
            tb = OB.get(D); truth_ok = None if tb is None else ((mk[win]["lo"] is None or tb >= mk[win]["lo"]) and (mk[win]["hi"] is None or tb <= mk[win]["hi"]))
            for tag, k, day in (("A", 2, D - dt.timedelta(days=1)), ("B", 1, D)):
                ts = int(dt.datetime.combine(day, dt.time(1), tzinfo=z).timestamp())
                r = our_prob(OB, MM, D, k); sd = blend_sd(OB, MM, D, k) if r else None
                if not (r and sd): continue
                px = [price_at(x["token"], ts) for x in mk]
                if any(p is None for p in px) or sum(px) <= 0: continue
                zm = sum(px); mkt = [p / zm for p in px]
                ours = [bracket_p(r[0], sd, x["lo"], x["hi"]) for x in mk]; zo = sum(ours); ours = [p / zo for p in ours]
                y = [1.0 if i == win else 0.0 for i in range(len(mk))]
                bs = lambda P: sum((a - b) ** 2 for a, b in zip(P, y)); lg = lambda P: -math.log(max(0.01, P[win]))
                mix = [(a + b) / 2 for a, b in zip(ours, mkt)]
                rows.append(dict(icao=icao, city=e["city"], region=REGION(icao), rule=e["rule"], date=str(D), tag=tag, n_br=len(mk), sum_px=zm, volume=e["volume"],
                                 brier_ours=bs(ours), brier_mkt=bs(mkt), brier_mix=bs(mix), log_ours=lg(ours), log_mkt=lg(mkt),
                                 p_win_ours=ours[win], p_win_mkt=mkt[win], mu=r[0], sd=sd, obs=tb, truth_ok=truth_ok, models=r[1]))
                for i, x in enumerate(mk):
                    brk.append(dict(icao=icao, date=str(D), tag=tag, ours=ours[i], mkt=mkt[i], px=px[i], y=y[i]))
                    for th in (0.05, 0.10):
                        ask = min(0.99, px[i] + 0.01); no = min(0.99, 1 - px[i] + 0.01)
                        if ours[i] - ask >= th: trades.append(dict(icao=icao, date=str(D), tag=tag, th=th, side="YES", price=ask, pnl=y[i] - ask))
                        if (1 - ours[i]) - no >= th: trades.append(dict(icao=icao, date=str(D), tag=tag, th=th, side="NO", price=no, pnl=(1 - y[i]) - no))
    return pd.DataFrame(rows), pd.DataFrame(trades), pd.DataFrame(brk)

def summarize(X):
    X = X.assign(d=X.brier_ours - X.brier_mkt, dl=X.log_ours - X.log_mkt)
    ci = boot(X, "d")
    return dict(n=int(len(X)), days=int(X.date.nunique()), cities=int(X.icao.nunique()), brier_ours=float(X.brier_ours.mean()), brier_mkt=float(X.brier_mkt.mean()),
                brier_mix=float(X.brier_mix.mean()), d_ci90=ci, log_ours=float(X.log_ours.mean()), log_mkt=float(X.log_mkt.mean()), d_log_ci90=boot(X, "dl"),
                p_win_ours=float(X.p_win_ours.mean()), p_win_mkt=float(X.p_win_mkt.mean()), better=float((X.d < 0).mean()),
                verdict=("우리 우위" if ci and ci[1] < 0 else ("시장 우위" if ci and ci[0] > 0 else "가름 못 함")))

if __name__ == "__main__":
    R, T, K = run()
    R.to_csv(os.path.join(REPORT, "pmk_events.csv"), index=False, float_format="%.4f")
    out = {"truth_match": {r: float(g.truth_ok.dropna().mean()) for r, g in R[R.tag == "B"].groupby("rule")}}
    for tag in ("A", "B"):
        X = R[R.tag == tag]
        if X.empty: continue
        o = out[tag] = summarize(X)
        o["period"] = [X.date.min(), X.date.max()]
        o["by_region"] = {k: summarize(g) for k, g in X.groupby("region")}
        o["by_rule"] = {k: summarize(g) for k, g in X.groupby("rule")}
        o["by_city"] = {k: dict(n=int(len(g)), brier_ours=float(g.brier_ours.mean()), brier_mkt=float(g.brier_mkt.mean()), volume=float(g.volume.median()))
                        for k, g in X.groupby("city")}
        o["mae_ours"] = float((X.mu - X.obs).abs().mean())
        Y = K[K.tag == tag].copy(); Y["D"] = pd.to_datetime(Y.date); cut = Y.D.quantile(0.5); tr, te = Y[Y.D <= cut], Y[Y.D > cut]
        def brier(df, w): p = (1 - w) * df.mkt + w * df.ours; return float(((p - df.y) ** 2).groupby([df.icao, df.date]).sum().mean())
        ws = [round(w, 2) for w in np.arange(0, 1.01, 0.05)]; btr = {w: brier(tr, w) for w in ws}; wb = min(btr, key=btr.get)
        d = Y.ours - Y.mkt
        o["pool"] = dict(train=[str(tr.D.min().date()), str(tr.D.max().date())], test=[str(te.D.min().date()), str(te.D.max().date())], w_best=wb,
                         test_brier_mkt=brier(te, 0), test_brier_wbest=brier(te, wb), slope=float((d * (Y.y - Y.mkt)).sum() / (d * d).sum()))
        bins = [0, .02, .05, .1, .2, .35, .5, .65, .8, 1]
        g = Y.assign(bin=pd.cut(Y.mkt, bins)).groupby("bin", observed=True).agg(n=("y", "size"), price=("mkt", "mean"), hit=("y", "mean"))
        o["calib"] = [dict(bin=str(i), n=int(r.n), price=float(r.price), hit=float(r.hit)) for i, r in g.iterrows()]
        for th in (0.05, 0.10):
            tt = T[(T.tag == tag) & (T.th == th)] if not T.empty else T
            o[f"trades_{th}"] = None if tt.empty else dict(n=int(len(tt)), days=int(tt.date.nunique()), win=float((tt.pnl > 0).mean()),
                                                            pnl=float(tt.pnl.mean()), ci90=boot(tt, "pnl"), roi=float(tt.pnl.sum() / tt.price.sum()))
    json.dump(out, open(os.path.join(REPORT, "pmk.json"), "w"), indent=1, default=lambda o: o.item() if hasattr(o, "item") else str(o))
    print("truth match", out["truth_match"])
    for tag in ("A", "B"):
        o = out.get(tag)
        if not o: continue
        print(f"[{tag}] n {o['n']} days {o['days']} cities {o['cities']} {o['period']} Brier ours {o['brier_ours']:.4f} mkt {o['brier_mkt']:.4f} mix {o['brier_mix']:.4f} dCI {o['d_ci90']} -> {o['verdict']} | "
              f"log {o['log_ours']:.3f}/{o['log_mkt']:.3f} | pwin {o['p_win_ours']:.2f}/{o['p_win_mkt']:.2f} | better {o['better']:.0%} | MAE {o['mae_ours']:.2f}")
        for k, v in o["by_region"].items(): print(f"    {k}: n {v['n']} ours {v['brier_ours']:.3f} mkt {v['brier_mkt']:.3f} {v['d_ci90']} {v['verdict']}")
        for k, v in o["by_rule"].items(): print(f"    rule {k}: n {v['n']} ours {v['brier_ours']:.3f} mkt {v['brier_mkt']:.3f} {v['verdict']}")
        print("    pool", o["pool"]); print("    trades", o.get("trades_0.05"), o.get("trades_0.1"))
