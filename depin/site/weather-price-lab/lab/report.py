"""results.json → report/report.md (한국어). python3 lab/report.py"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import REPORT

R = json.load(open(os.path.join(REPORT, "results.json")))
pc = lambda v: "—" if v is None else f"{v * 100:.0f}%"
f2 = lambda v: "—" if v is None else f"{v:.2f}"
def pv(p): return "—" if p is None else ("< 0.001" if p < 0.001 else f"{p:.3f}")

def q1_table(s):
    rows = [r for r in R["q1_gfs"][s] if r["lead"] in (1, 3, 5, 7)]
    out = ["| 며칠 전 예보 | 그대로 오차 | 지난 30일 편향 뺀 오차 | 평년으로 찍었을 때 | 평년보다 나은 정도(편향 뺀 것) | 춥다/덥다 방향 적중 |", "|---|---|---|---|---|---|"]
    for r in rows:
        out.append(f"| {r['lead']}일 | {f2(r['mae'])} | {f2(r['mae_debiased'])} | {f2(r['mae_clim'])} | {pc(r['skill_debiased'])} | {pc(r['dir_hit'])} |")
    return "\n".join(out)

def hit_row(name, e, extra=""):
    if not e: return f"| {name} | — | — | — | — |"
    return f"| {name} | {e['n']} | **{pc(e['hit'])}** (무관하면 {pc(e['hit_expected'])}) | {pv(e['p_value'])} | {pc(e.get('hit_top_third'))}{extra} |"

def inst_table(inst, s):
    r = R["q234"][inst][s]; w = r["weekly"]
    out = ["| 비교 | 구간 수 | 같은 방향 비율 | p 값 | 소식이 큰 1/3 만 |", "|---|---|---|---|---|"]
    out += [hit_row("하루: GFS 예보 변화(같은 구간)", r["gfs"]), hit_row("하루: CPC 전망 변화(같은 구간)", r["cpc"]),
            hit_row("하루: 실제 인도일 날씨 변화(사후)", r.get("real_delta")),
            hit_row("주: GFS+CPC 변화 합(같은 주)", w.get("gfs+cpc")), hit_row("주: CPC 전망 변화(같은 주)", w.get("cpc")),
            hit_row("**미리**: 어제까지 나온 GFS 변화 → 오늘~다음 거래일", r["gfs_lag"]), hit_row("**미리**: 어제까지 나온 CPC 변화 → 오늘~다음 거래일", r["cpc_lag"])]
    return "\n".join(out)

def wf_table(inst):
    r = R["q234"][inst]["winter"]; out = ["| 확률 모형(겨울마다 앞 겨울들로 맞춤) | 예측한 구간 | Brier(낮을수록 좋음) | 「오른 비율」만 쓴 기준 | 기준보다 나은 정도 | AUC(0.5 = 무작위) |", "|---|---|---|---|---|---|"]
    names = {"gfs_lag": "하루 · 미리: 어제까지 GFS 변화", "cpc_lag": "하루 · 미리: 어제까지 CPC 변화", "gfs+cpc": "하루 · 같은 구간: GFS+CPC(참고 — 미리 알 수 없음)"}
    for k, nm in names.items():
        x = r["walk_forward"].get(k)
        if x: out.append(f"| {nm} | {x['n']} | {x['brier']:.4f} | {x['brier_clim']:.4f} | {x['bss'] * 100:+.1f}% | {x['auc']:.2f} |")
    x = r.get("weekly_walk_forward", {}).get("combo")
    if x: out.append(f"| 주 · 같은 주: GFS+CPC(참고 — 미리 알 수 없음) | {x['n']} | {x['brier']:.4f} | {x['brier_clim']:.4f} | {x['bss'] * 100:+.1f}% | {x['auc']:.2f} |")
    return "\n".join(out)

hh = R["q234"]["henry_hub_spot"]; fut = R["q234"]["ng_futures_front"]
byw = hh["winter"]["weekly"]["by_year"]
c6, c8 = R["q1_cpc"]["610"], R["q1_cpc"]["814"]
g1w = R["q1_gfs"]["winter"][0]; g1s = R["q1_gfs"]["summer"][0]
md = f"""# 날씨 예보는 맞았나, 그리고 가격 방향도 맞혔나 — 5년 검토 (내부 연구)

> 날씨예측 에이전트에서 갈라져 나온 내부 연구. **투자 · 거래 권유가 아니며 밖에 인용하지 않는다.** 만든 날 {R['generated']} · 기간 {R['window'][0]} ~ {R['window'][1]}.
> 상품: 헨리허브 천연가스 현물(5년) · NYMEX 천연가스 근월물 선물({fut['period'][0]} ~ {fut['period'][1]}, EIA 공개 중단) · 뉴욕항 난방유 · 몽벨뷰 프로판 현물.
> 예보: GFS 수치모델의 1~7일 전 예보(지난 실행 보관본) · 미국 기후예측센터(CPC) 6~10일 · 8~14일 기온 전망(위 · 보통 · 아래 확률). 실제 날씨: ERA5 재분석. 방법은 README.

## 한 줄 결론

**날씨 예보는 잘 맞았지만, 그 예보로 가격 오르내림을 「미리」 맞히지는 못했다.** 예보가 크게 바뀐 주에는 가격이 같은 쪽으로 움직인 비율이 높아(헨리허브 현물 겨울 {pc(hh['winter']['weekly']['gfs+cpc']['hit'])}, 소식이 큰 1/3 은 {pc(hh['winter']['weekly']['gfs+cpc']['hit_top_third'])}),
날씨가 가격에 들어가는 길은 분명히 있다. 하지만 예보는 공개되는 순간 가격에 반영돼, 하루 전에 나온 예보로 다음 날 방향을 맞힌 비율은 동전 던지기와 같았다(확률 모형의 기준 대비 개선 ≈ 0).

## Q1. 날씨 예보 자체는 맞았나 — 맞았다(편향만 빼면)

가스 소비 지역 10곳을 가중한 「수요 도일」 하루 값으로 잰 오차(겨울 = 난방 도일, 여름 = 냉방 도일).

**겨울**
{q1_table('winter')}

**여름**
{q1_table('summer')}

- 그대로 쓴 GFS 는 겨울에 약간 따뜻하게(1일 전 편향 {g1w['bias']:+.2f}), 여름에 크게 덥게({g1s['bias']:+.2f}) 본다. 여름은 그대로 쓰면 평년으로 찍은 것보다도 못하지만, **지난 30일 편향만 빼도 오차가 {f2(g1s['mae'])} → {f2(g1s['mae_debiased'])} 로 줄어 평년보다 훨씬 낫다.** 날씨예측 에이전트의 지점 보정(편향 빼기)이 값을 만드는 자리가 바로 여기다.
- CPC 범주 확률(지점별, 위 · 보통 · 아래 3분위로 채점): 6~10일 Brier 기술 점수 {c6['bss'] * 100:.0f}%(겨울 {c6['winter_bss'] * 100:.0f}%) · 가장 높게 본 범주가 맞은 비율 {pc(c6['favored_hit'])}, 8~14일 {c8['bss'] * 100:.0f}%(겨울 {c8['winter_bss'] * 100:.0f}%) · {pc(c8['favored_hit'])}. 가스 가중 신호의 방향은 {pc(R['q1_cpc_weighted']['dir_hit'])} 맞았다(연이은 날이 거의 같은 창이라 실제 표본은 훨씬 적다). 기후가 따뜻해지는 추세를 전망도 알고 있어 점수가 조금 부풀었을 수 있다.

## Q2 · Q3. 가격 방향은 맞혔나 — 헨리허브 천연가스 현물, 겨울(11~3월)

![같은 방향 비율](q2_hit_rates.png)

{inst_table('henry_hub_spot', 'winter')}

- **하루 단위로는 예보 변화와 가격 방향이 무관**하다(약 50%). 현물은 「다음 날 인도」 가격이라 1~2주 앞 예보보다 **인도일의 실제 날씨**와 더 붙어 움직인다({pc(hh['winter']['real_delta']['hit'])}, p {pv(hh['winter']['real_delta']['p_value'])}).
- **주 단위로 모으면 같은 방향이 뚜렷해진다**: 예보가 추운 쪽으로 바뀐 주에 오른 비율 {pc(hh['winter']['weekly']['gfs+cpc']['hit'])}(p {pv(hh['winter']['weekly']['gfs+cpc']['p_value'])}), 변화가 큰 1/3 은 {pc(hh['winter']['weekly']['gfs+cpc']['hit_top_third'])}, 가장 큰 10%({hh['winter']['weekly']['top_decile']['n']}주)는 {pc(hh['winter']['weekly']['top_decile']['hit'])}.
- **그러나 해마다 크게 다르다** — 겨울별 CPC 주간 일치율: {" · ".join(f"{k} {pc(v['hit'])}" for k, v in byw.items() if v and v['n'] >= 10)}. 2022-23 겨울처럼 날씨보다 큰 요인(유럽 가스 위기 뒤 가격 급락 · 저장량 · LNG 수출 설비 사고)이 이기는 해에는 반대로 움직였다.

![겨울별](q2_by_winter.png)

**확률이 맞았나(Q3)** — 「오를 확률」을 내는 모형을 앞 겨울들로 맞추고 다음 겨울에 적용:

{wf_table('henry_hub_spot')}

- **미리 알 수 있는 정보(어제까지 나온 예보)로 낸 오를 확률은 「그냥 오른 비율」보다 나아지지 않았다.** 예보가 공개되자마자 가격에 들어가기 때문이다(효율적 시장과 맞는 결과).
- 같은 주의 예보 변화를 안다고 쳐도(미리는 알 수 없음) 기준보다 몇 % 나아지는 데 그친다 — 날씨는 가격 변화의 일부만 설명한다.

## 다른 상품

| 상품 · 철 | 주: 예보 변화 합 → 같은 방향 | 큰 1/3 | 하루 · 미리(어제 CPC) |
|---|---|---|---|
""" + "\n".join(
    f"| {nm} · {'겨울' if s == 'winter' else '여름'} | {pc(R['q234'][k][s]['weekly']['gfs+cpc']['hit'])} (n {R['q234'][k][s]['weekly']['gfs+cpc']['n']}, p {pv(R['q234'][k][s]['weekly']['gfs+cpc']['p_value'])}) | {pc(R['q234'][k][s]['weekly']['gfs+cpc']['hit_top_third'])} | {pc(R['q234'][k][s]['cpc_lag']['hit'])} |"
    for k, nm in (("henry_hub_spot", "헨리허브 현물"), ("ng_futures_front", "천연가스 선물(~2024-04)"), ("heating_oil_spot", "난방유 현물"), ("propane_spot", "프로판 현물"))
    for s in ("winter", "summer") if R["q234"][k].get(s) and R["q234"][k][s]["weekly"].get("gfs+cpc")) + f"""

- 천연가스 선물은 공개 자료가 2.5년뿐이라 표본이 적다. 난방유 · 프로판은 날씨 말고 원유 가격에 크게 끌려가 관계가 더 약하다.

## 그래서 우리에게 뜻하는 것

1. **날씨 확률은 그 자체로 값이 있다** — 예보를 보정하면 평년보다 훨씬 잘 맞는다(Q1). 날씨예측 에이전트가 「날씨만 판다」는 원칙과 맞다.
2. **「날씨로 가격 방향을 맞혀 준다」는 말은 근거가 없다** — 미리 맞히기는 동전 던지기 수준(Q3). 가격 방향 · 오를 확률을 상품으로 내면 안 되고, 낼 근거도 없다.
3. 가격과 이어지는 건 **「예보가 크게 바뀌었다」는 소식의 크기**다(큰 주일수록 같은 방향). 정보 상품으로 쓴다면 「이번 주 가스 가중 도일 예보가 평년 대비 얼마나 바뀌었나」까지가 날씨 층이고, 그 뒤 해석은 이용자 몫이다.
4. **우리 예보의 5년 기록은 없다** — 이번 검토는 우리가 입력으로 쓸 공개 예보(GFS · CPC)로 했다. 우리 보정값의 기록은 Forecast Watch(2026-10-14 부터)와 날씨예측 에이전트 발행부터 쌓인다.

## 한계

- 가스 가중치 · 지점 10곳은 가정. 실제 날씨는 ERA5 격자값(공항 관측 아님).
- 가격을 움직이는 다른 요인(주간 저장량 · LNG · 생산 · 사고)을 빼지 않았다. 하루 수익률은 서로 기대어 있어 p 값이 실제보다 작게 나올 수 있다 — 0.05 근처 숫자는 「약한 신호」로만 읽는다.
- GFS 지난 실행은 하루 단위라 「같은 구간」 검정은 반나절쯤 흐리다(「미리」 검정은 하루 늦춰 흐림을 없앴다).
- 현물은 주말 · 연휴 묶음 거래가 있다. 선물 근월물은 만기 갈아타는 날을 차월물 기준으로 이었다.
"""
open(os.path.join(REPORT, "report.md"), "w").write(md)
print("report.md", len(md))
