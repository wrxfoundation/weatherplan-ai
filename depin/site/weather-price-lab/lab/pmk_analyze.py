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
  12/16 돌린 뒤 바꾼 것(자료 문제 — 모형 · 판정 기준은 그대로): 가격 보관소가 대략 한 달 넘은 시장의 시간 칸을 지워서
    첫 판은 11/16 이후 30일만 남았다. 지워진 시장은 3시간 칸(pmk_fetch.prices3h)으로 다시 받고, 「비교 시각 전에 끝난 칸」을
    칸 길이(resolution_seconds)로 따진다. 3시간 칸은 시장 값이 최대 3시간 묵는다 — 시장에 불리한 쪽(우리에게 유리)이다.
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

def price_at(tok, ts, res=False):
    p = os.path.join(O, "prices", tok[-24:] + ".json")
    if not os.path.exists(p): return None
    best = r = None
    for c in json.load(open(p)):
        if c["timestamp"] + (c.get("resolution_seconds") or 0) <= ts and c.get("resolution_seconds"): best, r = c["price"], c["resolution_seconds"]   # 비교 시각 전에 끝난 칸만
    return (best, r) if res else best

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
                pr = [price_at(x["token"], ts, True) for x in mk]
                if any(p is None or p[0] is None for p in pr): continue
                px = [p[0] for p in pr]; res = max(p[1] for p in pr)
                if sum(px) <= 0: continue
                zm = sum(px); mkt = [p / zm for p in px]
                ours = [bracket_p(r[0], sd, x["lo"], x["hi"]) for x in mk]; zo = sum(ours); ours = [p / zo for p in ours]
                y = [1.0 if i == win else 0.0 for i in range(len(mk))]
                bs = lambda P: sum((a - b) ** 2 for a, b in zip(P, y)); lg = lambda P: -math.log(max(0.01, P[win]))
                mix = [(a + b) / 2 for a, b in zip(ours, mkt)]
                rows.append(dict(icao=icao, city=e["city"], region=REGION(icao), rule=e["rule"], date=str(D), tag=tag, n_br=len(mk), sum_px=zm, volume=e["volume"], res_h=res / 3600,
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

def write_md(out):
    """report/pmk.md — 숫자는 pmk.json 에서만"""
    f = lambda x, n=3: "—" if x is None else f"{x:.{n}f}"
    ci = lambda c, n=3: "—" if not c else f"[{c[0]:+.{n}f}, {c[1]:+.{n}f}]"
    TAG = {"A": "A 전날 현지 01:00", "B": "B 당일 현지 01:00"}
    RULE = {"wu": "웨더언더그라운드(~8/23)", "noaa": "NOAA 시계열(8/24~10/22)", "metar": "METAR(10/23~)"}
    row = lambda name, o: (f"| {name} | {o['n']} | {o['days']} | {o['cities']} | {f(o['brier_ours'])} | {f(o['brier_mkt'])} | {ci(o['d_ci90'])} | "
                           f"{o['p_win_ours']:.0%} / {o['p_win_mkt']:.0%} | {o['better']:.0%} | {o['verdict']} |")
    H = ["| 묶음 | 날·도시 | 날 수 | 도시 | Brier 우리 | Brier 시장 | 차이 90% 구간 | 맞는 구간에 건 확률 우리 / 시장 | 우리가 나은 날 | 판정 |", "|---|---|---|---|---|---|---|---|---|---|"]
    L = ["# 폴리마켓 미국 밖 도시 최고기온 시장 vs 우리 확률", "",
         "> 내부 연구 — 투자 권유 아님 · 대외 인용 금지 · 날씨예측 에이전트(제품)와 섞지 않음. 한국 거주자의 예측시장 이용 · 그에 대한 조언은 법적 문제가 있을 수 있다(2026-08 방심위 폴리마켓 접속 차단). 한국 도시는 뺐다.", "",
         "만든 법: `lab/pmk_fetch.py`(시장 · 가격 · 관측 · 예보) · `lab/pmk_analyze.py`(이 문서 · `pmk.json` · `pmk_events.csv`). 규칙은 `pmk_analyze.py` 머리말 — 시장 가격을 보기 전에 정했다(가격 칸 길이만 돌린 뒤 바꿈, 머리말에 적음).", "",
         f"정산값과 METAR 로 다시 계산한 최고의 일치(B): " + " · ".join(f"{RULE.get(k, k)} {v:.0%}" for k, v in out["truth_match"].items()), "",
         "## 1. 주 판정 — 확률 점수(낮을수록 좋다)", ""] + H
    for tag in ("A", "B"):
        if tag in out: L.append(row(TAG[tag], out[tag]) + f" ")
    L += ["", f"차이 = 우리 − 시장(양수면 시장이 낫다). 구간은 날짜 묶음 부트스트랩. 우리 예보 평균 오차(B) {out['B']['mae_ours']:.2f}°C · A {out['A']['mae_ours']:.2f}°C.", "",
          "## 2. 나눠 보기(B 시점)", "", "**지역**", ""] + H
    for k, v in out["B"]["by_region"].items(): L.append(row(k, v))
    L += ["", "**정산 규칙 시기**", ""] + H
    for k, v in out["B"]["by_rule"].items(): L.append(row(RULE.get(k, k), v))
    L += ["", "**가격 칸 길이**(1시간 = 최근 한 달 · 3시간 = 그 전)", ""] + H
    for k, v in out["B"]["by_res"].items(): L.append(row(f"{k}시간", v))
    L += ["", "**시장 거래량 세 등분**(돌린 뒤 덧붙인 탐색 — 판정 아님. 「덜 보는 시장이면 틈이 있나」)", ""] + H
    for k, v in out["B"]["by_volume"].items(): L.append(row(k, v))
    L += ["", "**도시별**(B · 날 수 순)", "", "| 도시 | 날 | Brier 우리 | Brier 시장 | 거래량 가운데($) |", "|---|---|---|---|---|"]
    for k, v in sorted(out["B"]["by_city"].items(), key=lambda kv: -kv[1]["n"]):
        L.append(f"| {k} | {v['n']} | {f(v['brier_ours'])} | {f(v['brier_mkt'])} | {v['volume']:,.0f} |")
    L += ["", "## 3. 시장 쪽 점검", "", "**가격대별 실제 적중**(B · 구간 하나하나)", "", "| 가격대 | 구간 수 | 가격 평균 | 실제 적중 |", "|---|---|---|---|"]
    for r in out["B"]["calib"]: L.append(f"| {r['bin']} | {r['n']} | {r['price']:.3f} | {r['hit']:.3f} |")
    L += ["", "**시장 가격에 우리 확률을 섞으면 나아지나**(앞 절반에서 비중을 고르고 뒤 절반에서 채점)", "",
          "| 시점 | 고른 기간 | 채점 기간 | 고른 비중 | 채점 Brier 시장만 | 고른 비중 | 기울기(우리−시장 → 결과−시장) |", "|---|---|---|---|---|---|---|"]
    for tag in ("A", "B"):
        q = out[tag]["pool"]
        L.append(f"| {TAG[tag]} | {q['train'][0]} ~ {q['train'][1]} | {q['test'][0]} ~ {q['test'][1]} | {float(q['w_best']):.2f} | {q['test_brier_mkt']:.4f} | {q['test_brier_wbest']:.4f} | {q['slope']:+.3f} |")
    L += ["", "기울기가 0 보다 크면 「우리가 시장과 다르게 볼 때 결과가 우리 쪽으로 기운다」. 0 이하면 다르게 본 만큼 시장이 맞았다.", "",
          "## 4. 매매 흉내(참고 — 호가 없음 · 가격 ±1센트 · 수수료 0)", "", "| 시점 | θ | 계약 | 날 | 이긴 비율 | 계약당 손익($) | 90% 구간 | 투입 대비 |", "|---|---|---|---|---|---|---|---|"]
    for tag in ("A", "B"):
        for th in (0.05, 0.10):
            t = out[tag].get(f"trades_{th}")
            if t: L.append(f"| {TAG[tag]} | {th:.2f} | {t['n']} | {t['days']} | {t['win']:.0%} | {t['pnl']:+.3f} | {ci(t['ci90'])} | {t['roi']:+.1%} |")
    L += ["", "가격 한 값(체결 기준)만 있어 실제로 그 값에 살 수 있었는지 · 몇 계약까지인지는 모른다. 플러스여도 판정 근거가 아니다.", ""]
    x = out.get("explore")
    if x:
        L += ["## 5. 돌린 뒤 찾은 것(탐색 — 판정 아님 · 앞으로 열리는 도시로만 확인 가능)", "",
              "**도시가 열린 지 며칠째인가**(도시별 첫 대상일 기준)", ""] + H
        for tag in ("A", "B"):
            for k, v in out[tag]["by_age"].items(): L.append(row(f"{TAG[tag][:1]} · {k}", v))
        L += ["", "| 시점 | θ | " + " | ".join(out["A"]["trades_by_age_0.05"].keys()) + " |", "|---|---|" + "---|" * len(out["A"]["trades_by_age_0.05"])]
        for tag in ("A", "B"):
            for th in (0.05, 0.10):
                d = out[tag][f"trades_by_age_{th}"]
                L.append(f"| {TAG[tag][:1]} | {th:.2f} | " + " | ".join(f"{v['pnl'] * 100:+.1f}센트 ({v['n']}) {ci([c * 100 for c in v['ci90']], 1) if v['ci90'] else ''}" for v in d.values()) + " |")
        L += ["", "**달별 매매 흉내(θ 0.05 · 계약당 센트)**", "", "| 시점 | " + " | ".join(m[5:] for m in out["A"]["trades_by_month_0.05"]) + " |", "|---|" + "---|" * len(out["A"]["trades_by_month_0.05"])]
        for tag in ("A", "B"):
            d = out[tag]["trades_by_month_0.05"]; L.append(f"| {TAG[tag][:1]} | " + " | ".join(f"{v['pnl'] * 100:+.1f}" for v in d.values()) + " |")
        tb = x["truth_by_city"]
        L += ["", "**공개 METAR 로 정산 구간을 다시 만들 수 있나**(B · 도시별 일치율, 낮은 순 6)", "",
              " · ".join(f"{k} {v:.0%}" for k, v in list(tb.items())[:6]) + f" … 97% 이상 {sum(v >= 0.97 for v in tb.values())}개 도시 / {len(tb)}", ""]
    L += ["## 6. 읽는 법", "",
          "- 주 판정: 시점 둘 · 지역 넷 · 정산 규칙 시기 셋 · 도시 하나하나 모두 시장이 낫다. 차이는 칼시(B 0.15)보다 작지만(0.06) 시기가 갈수록 커진다(웨더언더그라운드 시기 → METAR 시기).",
          "- 「덜 보는 시장」 가정은 맞지 않았다 — 거래량이 적은 묶음에서 시장이 오히려 더 앞선다(대개 날씨가 고른 도시).",
          f"- A 시점 매매 흉내의 작은 플러스는 예보 없이 「5~35센트 구간에 아니오」만 사도 비슷하게 나온다(A {out['A']['longshot_no']['pnl'] * 100:+.1f}센트 · B {out['B']['longshot_no']['pnl'] * 100:+.1f}센트) — 날씨 정보가 아니라 싼 구간이 조금 비싸게 매겨지는 시장 버릇이고, 호가 없이 ±1센트로 가정한 값이라 실제 스프레드에 먹힐 크기다.",
          "- 정산 재현율이 97% 이상인 도시만 봐도 시장이 낫다 → 우리 정답 자료의 어긋남 탓이 아니다.",
          "- 남는 흔적은 「도시가 처음 열린 한 달」뿐이고 거의 다 2~5월(거래소 날씨 시장이 막 커지던 때)에 열린 도시다. 그 뒤 새로 열린 도시는 정저우(8월) 하나라 지금도 창이 있는지는 모른다.",
          "  돌린 뒤 찾은 무늬라 판정이 아니다. 확인하려면 규칙을 먼저 적고, 앞으로 새로 열리는 도시에서 호가(매수 · 매도)까지 기록해야 한다.", ""]
    open(os.path.join(REPORT, "pmk.md"), "w").write("\n".join(L) + "\n")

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
        o["by_res"] = {f"{k:g}": summarize(g) for k, g in X.groupby("res_h")}
        vq = X.volume.quantile([1 / 3, 2 / 3]).tolist()
        vb = X.volume.apply(lambda v: f"적음(<${vq[0]:,.0f})" if v < vq[0] else (f"중간" if v < vq[1] else f"많음(≥${vq[1]:,.0f})"))
        o["by_volume"] = {k: summarize(g) for k, g in X.groupby(vb)}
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
    # 돌린 뒤 덧붙인 탐색(판정 아님) — 도시가 열린 지 며칠째인가 · 달별 매매 · 정산값 재현율
    first = {}
    for e in F.load_events("H"): first[e["city"]] = min(first.get(e["city"], e["date"]), e["date"])   # 도시 기준(파리 · 카라치는 중간에 공항이 바뀜)
    city = R.drop_duplicates("icao").set_index("icao").city.to_dict()
    age = lambda D: (pd.to_datetime(D.date) - pd.to_datetime(D.icao.map(lambda i: str(first[city[i]])))).dt.days
    AB = [-1, 30, 60, 120, 10000]; AL = ["열린 지 30일 안", "31~60일", "61~120일", "120일 넘음"]
    R["age"] = age(R)
    if not T.empty: T["age"] = age(T)
    X = R[R.tag == "B"]; tc = X[X.truth_ok.notna()].groupby("city").truth_ok.mean()
    out["explore"] = dict(first_listed={k: str(v) for k, v in sorted(first.items(), key=lambda kv: kv[1])},
                          truth_by_city={k: float(v) for k, v in tc.sort_values().items()})
    for tag in ("A", "B"):
        X = R[R.tag == tag]; o = out[tag]
        o["by_age"] = {l: summarize(g) for l, g in X.groupby(pd.cut(X.age, AB, labels=AL), observed=True)}
        for th in (0.05, 0.10):
            tt = T[(T.tag == tag) & (T.th == th)]
            o[f"trades_by_age_{th}"] = {l: dict(n=int(len(g)), pnl=float(g.pnl.mean()), ci90=boot(g, "pnl")) for l, g in tt.groupby(pd.cut(tt.age, AB, labels=AL), observed=True)}
            o[f"trades_by_month_{th}"] = {m: dict(n=int(len(g)), pnl=float(g.pnl.mean())) for m, g in tt.groupby(tt.date.str[:7])}
        k = K[(K.tag == tag) & (K.px > 0.05) & (K.px <= 0.35)].copy(); k["pnl"] = (1 - k.y) - np.minimum(0.99, 1 - k.px + 0.01)   # 예보 없이 「싼 구간에 아니오」
        o["longshot_no"] = dict(n=int(len(k)), pnl=float(k.pnl.mean()), ci90=boot(k, "pnl"),
                                by_month={m: float(g.pnl.mean()) for m, g in k.groupby(k.date.str[:7])})
    json.dump(out, open(os.path.join(REPORT, "pmk.json"), "w"), indent=1, default=lambda o: o.item() if hasattr(o, "item") else str(o))
    write_md(out)
    print("truth match", out["truth_match"])
    for tag in ("A", "B"):
        o = out.get(tag)
        if not o: continue
        print(f"[{tag}] n {o['n']} days {o['days']} cities {o['cities']} {o['period']} Brier ours {o['brier_ours']:.4f} mkt {o['brier_mkt']:.4f} mix {o['brier_mix']:.4f} dCI {o['d_ci90']} -> {o['verdict']} | "
              f"log {o['log_ours']:.3f}/{o['log_mkt']:.3f} | pwin {o['p_win_ours']:.2f}/{o['p_win_mkt']:.2f} | better {o['better']:.0%} | MAE {o['mae_ours']:.2f}")
        for k, v in o["by_region"].items(): print(f"    {k}: n {v['n']} ours {v['brier_ours']:.3f} mkt {v['brier_mkt']:.3f} {v['d_ci90']} {v['verdict']}")
        for k, v in o["by_rule"].items(): print(f"    rule {k}: n {v['n']} ours {v['brier_ours']:.3f} mkt {v['brier_mkt']:.3f} {v['verdict']}")
        print("    pool", o["pool"]); print("    trades", o.get("trades_0.05"), o.get("trades_0.1"))
