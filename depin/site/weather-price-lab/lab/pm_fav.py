"""후보 가설 H-F(12/16 미리 적음 — 시장 가격에서 우연히 본 무늬라, 아직 안 본 자료로만 판정한다). 내부 연구 · 투자 권유 아님.
발견: pm_analyze 의 가격대별 적중표(B 시점)에서 비싼 구간(0.65~)이 가격보다 자주 맞았다(0.707 → 0.797, 256개).
      칸 18개 가운데 하나를 골라 본 것이고, 달마다 들쭉날쭉(10월 +8¢ · 11월 0¢ · 12월 +2.5¢)해서 발견 자료로는 판정하지 않는다.
규칙(고정): B = 대상일 06:00 UTC 직전 시간 봉. 가격(매수 · 매도 가운데)이 가장 높은 구간 하나의 매도 호가가 0.65 이상이면
      예(YES)를 매도 호가에 한 계약 사서 정산까지. 수수료 = 0.07 × p × (1 − p), 1센트 올림.
판정 자료(고정): 대상일 2026-07-03 이전(뉴욕 · 시카고 과거 호가 — 12/16 현재 아직 안 받음) 또는 2026-12-15 이후(앞으로 쌓이는 20개 도시).
통과: 판정 자료에서 계약 100개 이상 · 계약당 손익 > 0 · 날짜 묶음 부트스트랩 90% 구간 하한 > 0. 하나라도 못 미치면 기각.
주의: 통과해도 날씨 예보의 힘이 아니라 시장 가격의 버릇이다. 호가 뒤 물량(살 수 있는 계약 수)은 보지 않았다.
   python3 lab/pm_fav.py → report/pm_fav.json"""
import os, sys, json, datetime as dt
import numpy as np, pandas as pd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import REPORT
import pm_analyze as A

ASK_MIN = 0.65
HOLD = lambda D: D < dt.date(2026, 7, 3) or D >= dt.date(2026, 12, 15)

def trades():
    rows = []
    for s in A.STATIONS:
        if not os.path.exists(os.path.join(A.O, f"markets_{s}.json")): continue
        for ev, lst, tk, cdl in A.events(s):
            D = A.tdate(ev); res = {m["ticker"]: (1.0 if m.get("result") == "yes" else 0.0) for m in lst}
            if sum(res.values()) != 1: continue
            ts = dt.datetime.combine(D, dt.time(6), tzinfo=dt.timezone.utc)
            q = A.quotes(s, ev, tk, cdl, int(ts.timestamp()))
            if len(q) != len(lst): continue
            t = max(q, key=lambda t: q[t][0] + q[t][1]); bid, ask = q[t]
            if ask < ASK_MIN: continue
            rows.append(dict(series=s, date=str(D), set="holdout" if HOLD(D) else "discovery", ask=ask, fee=A.fee(ask), y=res[t], pnl=res[t] - ask - A.fee(ask)))
    return pd.DataFrame(rows)

if __name__ == "__main__":
    T = trades(); out = {}
    for name, X in T.groupby("set"):
        ci = A.boot(X, "pnl")
        out[name] = dict(n=int(len(X)), days=int(X.date.nunique()), cities=int(X.series.nunique()), period=[X.date.min(), X.date.max()],
                         hit=float(X.y.mean()), ask=float(X.ask.mean()), pnl_per_contract=float(X.pnl.mean()), pnl_ci90=ci,
                         by_month={m: dict(n=int(len(g)), pnl=float(g.pnl.mean())) for m, g in X.groupby(X.date.str[:7])})
    h = out.get("holdout")
    out["verdict"] = ("자료 부족" if not h or h["n"] < 100 else ("통과" if h["pnl_per_contract"] > 0 and h["pnl_ci90"][0] > 0 else "기각"))
    json.dump(out, open(os.path.join(REPORT, "pm_fav.json"), "w"), indent=1)
    for k, v in out.items():
        print(k, v if isinstance(v, str) else {a: b for a, b in v.items() if a != "by_month"})
