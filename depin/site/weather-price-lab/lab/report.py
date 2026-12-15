"""results.json(v2) → report/report.md(한국어) + 그림. python3 lab/report.py"""
import os, sys, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import REPORT, GFS_MODEL

R = json.load(open(os.path.join(REPORT, "results.json")))
pc = lambda v: "—" if v is None else f"{v * 100:.0f}%"
pc1 = lambda v: "—" if v is None else f"{v * 100:.1f}%"
f2 = lambda v: "—" if v is None else f"{v:.2f}"
ci = lambda c: "—" if not c else f"{c[0] * 100:.0f}~{c[1] * 100:.0f}%"
cis = lambda c: "—" if not c else f"{c[0] * 100:+.1f} ~ {c[1] * 100:+.1f}%"
def pv(p): return "—" if p is None else ("< 0.001" if p < 0.001 else f"{p:.3f}")
NAME = {"gfs_global": "GFS(미국)", "jma_gsm": "JMA(일본)", "ecmwf_ifs025": "ECMWF IFS(유럽)", "icon_global": "ICON(독일)", "gem_global": "GEM(캐나다)",
        "gfs_graphcast025": "GraphCast(구글 AI, GFS 초기값)", "mean_of_models": "여러 모델 평균"}

# ── 그림 ──
def charts():
    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
    plt.rcParams.update({"font.size": 10, "axes.spines.top": False, "axes.spines.right": False})
    ACC, ACC2, GREY, OK = "#4D4DCE", "#D98A00", "#A3A1BA", "#0E8A66"
    for f in os.listdir(REPORT):
        if f.endswith(".png"): os.remove(os.path.join(REPORT, f))
    # 1 예보 오차 vs 기준 예보(관측소 정답)
    fig, axs = plt.subplots(1, 2, figsize=(9, 3.6), dpi=160)
    for ax, s, u in zip(axs, ("winter", "summer"), ("HDD", "CDD")):
        rows = R["q1"][GFS_MODEL][s]["rows"]; L = [r["lead"] for r in rows]
        ax.plot(L, [r["mae_raw"] for r in rows], "-o", ms=3, color=GREY, label="GFS raw")
        ax.plot(L, [r["mae_debiased"] for r in rows], "-o", ms=3, color=ACC, label="GFS, last-30-day bias removed")
        ax.plot(L, [r["mae_normal_debiased"] for r in rows], "--", color=ACC2, label="Normal, same bias removal")
        ax.plot(L, [r["mae_persistence"] for r in rows], ":", color=OK, label="Persistence")
        ax.set_title(f"{s.title()} ({u}) vs airport stations"); ax.set_xlabel("Lead (days)"); ax.set_ylim(0, None)
    axs[0].set_ylabel("MAE, gas-weighted degree days"); axs[1].legend(frameon=False, fontsize=7.5)
    fig.tight_layout(); fig.savefig(os.path.join(REPORT, "q1_forecast_error.png")); plt.close(fig)
    # 2 CPC 믿음도
    fig, ax = plt.subplots(figsize=(4.6, 4.2), dpi=160); ax.plot([0, 1], [0, 1], "--", color=GREY)
    for k, c in (("610", ACC), ("814", ACC2)):
        rel = R["q1_cpc"][k]["reliability_above"]
        ax.plot([r["p"] for r in rel], [r["obs"] for r in rel], "-o", color=c, label=f"{k[0]}-{k[1:]} day" if k == "610" else "8-14 day")
    ax.set_xlabel("CPC probability of above-normal"); ax.set_ylabel("Observed frequency"); ax.legend(frameon=False)
    ax.set_title("CPC outlooks are under-confident", loc="left"); fig.tight_layout(); fig.savefig(os.path.join(REPORT, "q1_cpc_reliability.png")); plt.close(fig)
    # 3 주 검정 두 개 + 겨울별
    bw = {k: v for k, v in R["spot_exante_by_winter"].items() if v}
    fig, ax = plt.subplots(figsize=(6.4, 3.4), dpi=160)
    ks = list(bw); hs = [bw[k]["hit"] * 100 for k in ks]
    ax.bar(ks, hs, color=ACC, width=.55); ax.axhline(50, color=ACC2, ls="--", lw=1)
    for i, k in enumerate(ks):
        lo, hi = bw[k]["hit_ci95"]; ax.plot([i, i], [lo * 100, hi * 100], color="#16142B", lw=1)
        ax.text(i + .3, hs[i], f"{hs[i]:.0f}%", fontsize=8, va="center")
    ax.set_ylim(30, 85); ax.set_ylabel("Same-direction share (%)"); ax.set_title("P2  Henry Hub spot, ex-ante delivery-day forecast, by winter", loc="left", fontsize=9.5)
    fig.tight_layout(); fig.savefig(os.path.join(REPORT, "p2_by_winter.png")); plt.close(fig)
    # 4 모델 비교
    q5 = {m: v for m, v in R.get("q5", {}).items() if v["test"]}
    if q5:
        ms = sorted(q5, key=lambda m: -q5[m]["test"]["hit"])
        fig, ax = plt.subplots(figsize=(6.8, 0.5 * len(ms) + 1.4), dpi=160)
        ys = np.arange(len(ms))[::-1]
        for y, m in zip(ys, ms):
            t = q5[m]["test"]; ax.plot([t["hit_ci95"][0] * 100, t["hit_ci95"][1] * 100], [y, y], color=GREY, lw=3)
            ax.plot(t["hit"] * 100, y, "o", color=ACC); ax.text(t["hit_ci95"][1] * 100 + .5, y, f"{t['hit'] * 100:.1f}%", va="center", fontsize=8)
        ax.axvline(50, color=ACC2, ls="--", lw=1); ax.set_yticks(ys); ax.set_yticklabels([m for m in ms], fontsize=8)
        ax.set_xlabel("Same-direction share, 95% interval (%)"); ax.set_title(f"Q5  Models, Henry Hub spot ex-ante ({R['q5_period'][0]} ~ {R['q5_period'][1]}, n={R['q5_n']})", loc="left", fontsize=9)
        fig.tight_layout(); fig.savefig(os.path.join(REPORT, "q5_models.png")); plt.close(fig)

def q1_rows(m, s, leads=(1, 3, 5, 7)):
    out = ["| 리드 | GFS 그대로 | 편향 뺀 GFS | 평년(같은 방식 편향 뺌) | 지속성(k일 전 실제값) | 가장 나은 기준보다 | 방향 점수(Peirce) GFS / 지속성 |", "|---|---|---|---|---|---|---|"]
    for r in R["q1"][m][s]["rows"]:
        if r["lead"] in leads:
            out.append(f"| {r['lead']}일 | {f2(r['mae_raw'])} | {f2(r['mae_debiased'])} | {f2(r['mae_normal_debiased'])} | {f2(r['mae_persistence'])} | {pc(r['skill_vs_best_ref'])} | {f2(r['peirce'])} / {f2(r['peirce_persistence'])} |")
    return "\n".join(out)

def test_line(t):
    if not t: return "—"
    return f"같은 방향 {pc1(t['hit'])}(95% {ci(t['hit_ci95'])}, n {t['hit_n']}) · 순위 상관 {t['ic']:+.2f} · 기울기 t {t['t_hac']:+.2f}(p {pv(t['p_hac'])}) · 설명력 {t['r2'] * 100:.1f}%"

def wf_line(w):
    if not w: return "—"
    return f"오를 확률 모형(걸어가며 검증, {', '.join(w['seasons'])}) Brier 기술 점수 {w['bss'] * 100:+.1f}%(90% {cis(w['bss_ci90'])}) · AUC {w['auc']:.2f}"

charts()
P1, P2 = R["primary"]["P1_futures_gfs_lag"], R["primary"]["P2_spot_exante_gfs"]
c6, c8 = R["q1_cpc"]["610"], R["q1_cpc"]["814"]
w0, s0 = R["q1"][GFS_MODEL]["winter"], R["q1"][GFS_MODEL]["summer"]
EX = R["exploratory"]; sig = [c for c in EX if c["q_bh"] < 0.05]
q5 = {m: v for m, v in R.get("q5", {}).items() if v["test"]}

def q5_block():
    if not q5: return "모델 비교 자료가 아직 없다.\n"
    head = (f"같은 기간({R['q5_period'][0]} ~ {R['q5_period'][1]}, 겨울 {R['q5_n']}구간 — 비교 모델 보관본이 2024년부터라 겨울 약 2.5번):\n\n"
            "| 모델 | 같은 방향(95% 구간) | 순위 상관 | 기울기 t | 오를 확률 모형 Brier 기술 점수(90% 구간) · AUC | 겨울 1일 · 5일 전 오차(편향 뺀 것, 같은 기간) |\n|---|---|---|---|---|---|\n")
    rows = []
    for m, v in sorted(q5.items(), key=lambda kv: -kv[1]["test"]["hit"]):
        t, w = v["test"], v["walk_forward"]
        wf = f"{w['bss'] * 100:+.1f}% ({cis(w['bss_ci90'])}) · {w['auc']:.2f}" if w else "—"
        err = " · ".join(f2(r["mae_debiased"]) for r in R["q1_common"][m]["winter"]["rows"] if r["lead"] in (1, 5))
        rows.append(f"| {NAME.get(m, m)} | {pc1(t['hit'])} ({ci(t['hit_ci95'])}) | {t['ic']:+.2f} | {t['t_hac']:+.2f} | {wf} | {err} |")
    full = " · ".join(f"{NAME.get(m, m)} {pc1(v['test']['hit'])}(95% {ci(v['test']['hit_ci95'])}), Brier 기술 점수 {v['walk_forward']['bss'] * 100:+.1f}%"
                      for m, v in R.get("q5_full_period", {}).items() if v["test"] and v["walk_forward"])
    sp = ""
    for m, v in R.get("q5_sparse", {}).items():
        if v.get("model") and v.get("gfs_same_rows"):
            sp += (f"{NAME.get(m, m)}는 보관본이 듬성듬성해(2024~2026 중 약 160일) 공통 비교에서 뺐다 — 자기 표본 {v['n']}구간에서 {pc1(v['model']['hit'])}, "
                   f"같은 구간 GFS {pc1(v['gfs_same_rows']['hit'])}(표본이 너무 작아 판단 불가).\n")
    return head + "\n".join(rows) + "\n\n![모델 비교](q5_models.png)\n\n" + (f"5년 전체(GFS · JMA 둘만): {full}\n\n" if full else "") + sp
Q5BLOCK = q5_block()

def edge_block():
    p = os.path.join(REPORT, "edge.json")
    if not os.path.exists(p): return "아직 돌리지 않았다.\n"
    E = json.load(open(p))
    NM = {"H1": "지난 주 예보 수정 → 다음 주", "H2": "저장량 보고 주 날씨 놀람 → 목요일", "H3": "CPC 강한 추위 · 따뜻함 전망(수준) → 다음 5거래일",
          "H4": "현물 인도일 신호 → 선물 다음 날", "H5": "GFS · JMA 수정이 같은 쪽일 때만 → 다음 날"}
    rows = ["| 가설 | 상품 | 탐색(같은 방향 · t) | 남겨 둔 겨울(같은 방향 · t) | 합격 |", "|---|---|---|---|---|"]
    f = lambda t: "—" if not t else f"{pc1(t['hit'])} · {t['t_hac']:+.2f} (n {t['n']})"
    for k, v in E.items():
        if k.startswith("_"): continue
        h, inst = k.split("_")[0], "선물" if "futures" in k else "현물"
        rows.append(f"| {h} {NM[h]} | {inst} | {f(v.get('search'))} | {f(v.get('holdout'))} | {'**합격**' if v['pass'] else '불합격'} |")
    txt = ("시험 기간 나누기: 선물 = 탐색 2021-22 · 2022-23 겨울 / 남겨 둔 시험 2023-24 겨울, 현물 = 탐색 2021-22 ~ 2023-24 / 남겨 둔 시험 2024-25 ~ 2026-27(일부). "
           "합격 기준은 돌리기 전에 정했다: 탐색 · 시험 방향 같음 · 시험 같은 방향 ≥ 55% · 기울기 t ≥ 2(주 단위 ≥ 1.5) · 선물은 비용 뒤 손익 > 0.\n\n" + "\n".join(rows) + "\n")
    pm = E.get("H1_futures_weekly", {}).get("permutation")
    if pm:
        h, a = pm["holdout"], pm["all"]
        txt += (f"\n**H1 이 합격했지만 우위로 보지 않는다.** 남겨 둔 2023-24 겨울은 기록적으로 따뜻해 가격이 계속 내렸고(주 평균 {h['mean_ret'] * 100:+.1f}%), 신호도 {pc(h['short_share'])}가 「따뜻해짐(숏)」이었다. "
                f"신호를 주끼리 섞어도 이만한 같은 방향 비율이 나올 확률 {h['p_hit']:.2f} · 손익 {h['p_pnl']:.2f}(5년 전체 {a['p_hit']:.2f} · {a['p_pnl']:.2f}). "
                f"겨울별 같은 방향: " + " · ".join(f"{w} {pc(v['hit'])}" for w, v in pm["by_winter"].items()) + ". "
                "즉 주마다 때를 맞힌 게 아니라 「따뜻한 겨울 = 내림」이라는 철 하나를 탔다 — 겨울 하나가 사실상 표본 하나라 우연과 가를 수 없다.\n")
    return txt
EDGEBLOCK = edge_block()

def gefs_block():
    p = os.path.join(REPORT, "gefs.json")
    if not os.path.exists(p): return "아직 돌리지 않았다.\n"
    G = json.load(open(p)); w = G.get("G2_walk_forward"); pn = G.get("G2_pnl"); g3 = G.get("G3_futures_weekly", {})
    t = lambda x: test_line(x) if x else "—"
    return (f"NOAA 공개 GEFS 앙상블 평균(실행 {G['runs']}개, {G['first'][:10]} ~ {G['last'][:10]} 겨울 00z · 12z)에서 지점 10곳 값을 뽑아, 실행마다 다음 15일 가스 가중 난방 도일을 만들고 "
            "**실행이 공개된 시각**(00z ≈ 05:30 UTC, 12z ≈ 17:30 UTC — 선물 정산 19:30 UTC 전)에 맞춰 정산 구간에 붙였다(두 검토의 시간 맞춤 지적).\n\n"
            f"- **G1 같은 구간**(D 정산 뒤 ~ D2 정산 전 공개된 실행의 변화, 선물): {t(G.get('G1_futures_same_window'))}. 같은 표본 결정론 GFS: {t(G.get('G1_compare_gfs_det_same'))}\n"
            f"- **G2 미리**(D 정산 전 마지막 실행 변화 → D~D2, 선물): {t(G.get('G2_futures_exante'))}"
            + (f" · {wf_line(w)} · 부호대로 롱/숏 비용 뒤 샤프 {f2(pn['sharpe_net'])}(이긴 날 {pc1(pn['win_rate'])}, 몇몇 큰 날에 기댐)" if w and pn else "") + "\n"
            f"- **G3 주간 뒤늦은 반영**(지난 주 실행 변화 합 → 다음 주, 선물): 탐색 {pc1((g3.get('search') or {}).get('hit'))} · 남겨 둔 겨울 {pc1((g3.get('holdout') or {}).get('hit'))} → {'합격' if g3.get('pass') else '불합격'}\n"
            f"- **G4 현물 인도일 신호**: GEFS {t(G.get('G4_spot_exante_gefs'))} / 같은 구간 결정론 GFS {t(G.get('G4_spot_exante_gfs_same_rows'))}\n\n"
            "읽기: GEFS 앙상블 평균의 같은 구간 변화는 결정론 GFS 보다 가격과 잘 붙지만, 「CPC 를 하루 당긴 것」(탐색 표, 선물 t ≈ 4.8)보다 약하다. "
            "시장은 GEFS 평균 하나보다 ECMWF 앙상블이나 여러 모델을 합친 판단을 더 따르는 것으로 보인다. 정산 전에 공개된 앙상블 변화로 다음 날 선물을 맞히는 길은 여기서도 통계적으로 보이지 않았다.\n")
GEFSBLOCK = gefs_block()

md = f"""# 날씨 예보는 맞았나, 그리고 가격 오르내림을 맞혔나 — 5년 검토 v2 (내부 연구)

> 날씨예측 에이전트에서 갈라져 나온 **내부 연구**. 투자 · 거래 권유가 아니며 밖에 인용하지 않는다. 만든 날 {R['generated']} · 기간 {R['window'][0]} ~ {R['window'][1]}.
> v2 = 금융(퀀트 · 계량) 쪽과 기상(예보 검증) 쪽 관점의 독립 검토 두 건을 반영해 다시 잰 판. v1 의 결론 일부가 바뀌었다(아래 「v1 에서 바뀐 것」).

## 한눈에

| 질문 | 답 | 근거 |
|---|---|---|
| 날씨 예보는 맞았나 | **맞았다.** 겨울 GFS 1일 전 예보는 가장 나은 기준 예보보다 오차가 {pc(w0['rows'][0]['skill_vs_best_ref'])} 작고, 7일 전도 {pc(w0['rows'][-1]['skill_vs_best_ref'])} 작다. CPC 6~10일 전망은 RPS 기술 점수 {pc(c6['n30']['rpss'])}(추세 반영 기준으로 {pc(c6['n10']['rpss'])}) | Q1 |
| 선물 오르내림을 미리 맞히나 | **못 맞혔다.** 구간이 열리기 전에 공개된 GFS 예보 수정으로 근월물 방향을 맞힌 비율 {pc1(P1['test']['hit'])} · 비용 뺀 연환산 샤프 {f2(P1['pnl']['sharpe_net'])} | P1(미리 정한 주 검정) |
| 현물 오르내림을 미리 맞히나 | **맞혔다 — 하지만 사고팔 수 있는 값이 아니다.** 「다음 인도일이 지난 인도일보다 추울까」 예보로 헨리허브 현물 방향 {pc1(P2['test']['hit'])}(95% {ci(P2['test']['hit_ci95'])}), 다섯 겨울 모두 50% 위 | P2(미리 정한 주 검정) |
| 시장은 예보를 언제 반영하나 | CPC 전망이 공개되기 **전에** 이미 움직인다(같은 내용을 하루 당겨 맞추면 선물과 뚜렷하게 같이 움직임) — 시장은 앙상블 모델이 도는 순간 반응하고, CPC 는 그 요약이다 | 탐색 |
| 어떤 모델을 보면 적중이 오르나 | 아래 Q5 — 같은 기간 · 같은 방법으로 견준 모델별 현물 적중 | Q5 |

## 전문가 검토 — 무엇을 지적했고 무엇을 고쳤나

| 지적(검토자 등급) | 쪽 | 처리 |
|---|---|---|
| 「ERA5」 정답이 사실 2017년에 자료가 바뀌는 묶음 — 평년과 검증 기간이 다른 자료(치명) | 기상 | **고침** — 정답을 공항 관측소(NOAA GHCN-D, 기후보고 · 도일 정산과 같은 값)로, 평년 · 3분위도 같은 관측소 1991~2020 으로 |
| 여름 「GFS +3 도일 편향」은 예보 오차가 아니라 격자 대 지점 차이(치명) | 기상 | **고침** — 관측소 기준으로 다시 재고, 분석 시각(리드 0) 차이를 따로 적음(겨울 {f2(w0['lead0_offset'])} · 여름 {f2(s0['lead0_offset'])}). 「우리 보정이 값을 만드는 자리」라는 v1 문장은 뺐다 |
| 기준 예보가 불공평(평년만 편향 안 뺌) · 지속성 없음(중대) | 기상 | **고침** — 평년에도 같은 30일 편향 빼기, 지속성 추가, 「가장 나은 기준보다」로 잰다 |
| 방향 적중에 우연 기준이 없음(중대) | 기상 | **고침** — Peirce 점수(맞힌 비율 − 헛짚은 비율)로, 지속성의 점수와 나란히 |
| CPC 확률 변환 오류(등치선 값 = 구간 아래 끝) · 추세가 점수를 부풀림(중대) | 기상 | **고침** — 구간 가운데 값 · 반대 범주 최소 3.33%(CPC 관례), 기준을 「발표 해 바로 앞 10년 3분위」로도 · 발표 달 묶음 부트스트랩 구간 · HSS · 믿음도 |
| 「k일 전 예보」가 실제로는 실행 넷을 이어 붙인 값(중대) | 기상 | **일부** — 정의를 바로 적음(각 시각마다 24k~24k+5시간 전 실행). 실행 하나씩 다시 짜려면 실행별 보관본이 필요 — 무료로는 5년치를 못 받음 |
| 현물에 맞지 않는 「미리 아는 신호」 — 현물은 인도일 날씨가 움직인다(치명) | 금융 | **고침** — P2 를 「D−1 예보로 본 인도일 수요 도일 변화」로(주말 묶음 인도일 포함) |
| 시간 맞춤이 공개 시각 기준 — 시장은 모델이 도는 순간 반응(치명) | 금융 | **일부** — CPC 를 하루 당긴 「내용 기준」 검정을 탐색에 넣어 확인. 모델 실행 시각 단위 정렬은 장중 가격과 실행별 보관본이 있어야 함(무료 자료 없음) |
| 상품 · 예보 제품이 실제 거래와 다름(근월물 · ECMWF/GEFS 앙상블 15일)(중대) | 금융 | **못 함(자료)** — 선물 공개 가격은 2024-04 에 끊김, 앙상블 보관본은 무료로 없음. Q5 에서 ECMWF 결정론 모델까지는 견줌 |
| 다중 비교(중대) | 금융 | **고침** — 주 검정 둘을 미리 정하고, 나머지 {len(EX)}칸은 Benjamini–Hochberg 로 함께 보정 |
| 적중률만 보고 크기를 버림(중대) | 금융 | **고침** — 회귀 기울기 · HAC(Newey–West) t · 순위 상관 · 설명력 · 비용 뺀 손익 |
| 걸어가며 검증의 검정력 부족(중대) | 금융 | **고침** — Brier 기술 점수에 10거래일 묶음 부트스트랩 90% 구간 |
| 빠진 요인(저장량 발표 · LNG · 위기)(중대) | 금융 | **일부** — 목요일(저장량 발표) 뺀 민감도 · 겨울별 결과. 저장량 「예상 대비」는 시장 예상치가 공개 자료가 아니라 못 넣음 |
| 불리한 결과 빼고 보고(작음) | 금융 | **고침** — 실제 날씨 「수준」(틀린 쪽 부호)도 표에 둠 |
| 끝 달 가짜 만기 갈아타기 · 전체 기간 표준편차로 합친 신호(작음) | 금융 | **고침** |

## Q1. 날씨 예보 자체 — 공항 관측소 기준

가스 소비 지역 10곳을 가중한 하루 수요 도일(겨울 = 난방 · 여름 = 냉방)의 평균 절대 오차.

![예보 오차](q1_forecast_error.png)

**겨울** (분석 시각 차이 {f2(w0['lead0_offset'])} — 겨울 GFS 는 관측소와 거의 같은 수준에서 출발)
{q1_rows(GFS_MODEL, 'winter')}

**여름** (분석 시각 차이 {f2(s0['lead0_offset'])} — 격자가 관측소보다 더 덥게 잡는 몫. 편향 빼기가 지우는 건 주로 이것이다)
{q1_rows(GFS_MODEL, 'summer')}

**CPC 6~10일 · 8~14일 기온 전망**(지점별 3범주, 관측소 3분위)

| 전망 | RPS 기술 점수(1991~2020 3분위) | 추세 반영 기준(앞 10년 3분위) | 가장 높게 본 범주 적중 · HSS | 검증 기간 「위」 · 「아래」 비율(1991~2020 기준) |
|---|---|---|---|---|
| 6~10일 | {pc(c6['n30']['rpss'])} (90% {ci(c6['n30']['ci90'])}) | {pc(c6['n10']['rpss'])} (90% {ci(c6['n10']['ci90'])}) | {pc(c6['favored_hit'])} · {f2(c6['hss'])} | {pc(c6['n30']['above_share'])} · {pc(c6['n30']['below_share'])} |
| 8~14일 | {pc(c8['n30']['rpss'])} (90% {ci(c8['n30']['ci90'])}) | {pc(c8['n10']['rpss'])} (90% {ci(c8['n10']['ci90'])}) | {pc(c8['favored_hit'])} · {f2(c8['hss'])} | {pc(c8['n30']['above_share'])} · {pc(c8['n30']['below_share'])} |

![CPC 믿음도](q1_cpc_reliability.png)

- 따뜻해진 기후 탓에 1991~2020 기준으로는 「위」가 절반 가까이 나왔다 — 추세를 반영한 기준으로 재면 점수가 몇 %p 줄지만 여전히 뚜렷하다.
- CPC 는 **자신감이 모자란다** — 「위 65%」라고 한 창이 실제로는 80% 넘게 위였다. 확률을 보정하면 더 쓸모 있다.

## 주 검정 P1 — 선물(사고팔 수 있는 상품), 미리 아는 신호

NYMEX 천연가스 근월물(EIA 공개 {P1['period'][0]} ~ {P1['period'][1]}), 겨울, 하루 수익률 ~ 구간이 열리기 전에 공개된 GFS 가스 가중 도일 예보 수정(D−2 → D−1 발행, 대상 D ~ D+5일).

- {test_line(P1['test'])}
- {wf_line(P1['walk_forward'])}
- 부호대로 롱/숏(편도 비용 0.05% 가정): 거래 {P1['pnl']['trades']}번 · 이긴 날 {pc1(P1['pnl']['win_rate'])} · 연환산 샤프 비용 전 {f2(P1['pnl']['sharpe_gross'])} / 비용 뒤 {f2(P1['pnl']['sharpe_net'])}
- 목요일(저장량 발표) 뺀 민감도: 기울기 t {R['sens_futures_no_thursday']['t_hac']:+.2f}

**판정: 미리 공개된 GFS 예보로는 선물 방향을 맞히지 못했다.** 예보 수정은 공개되자마자(또는 그 전에, 모델이 도는 순간) 가격에 들어간다. 이 결론은 **하루 정산 가격 · 공개 GFS 에 대한 것**이다 — 장중에 모델 실행을 남보다 빨리 읽는 쪽(실제 트레이딩 데스크의 방식)은 이 자료로 잴 수 없다.

## 주 검정 P2 — 현물, 미리 아는 신호

헨리허브 현물({P2['period'][0]} ~ {P2['period'][1]}), 겨울, 하루 변화 ~ D−1 에 낸 GFS 로 본 「새 인도일 − 지난 인도일」 수요 도일 변화(주말 묶음 인도일 평균).

- {test_line(P2['test'])}
- {wf_line(P2['walk_forward'])}

![겨울별](p2_by_winter.png)

**판정: 현물은 「내일(인도일) 날씨가 오늘보다 추운가」 예보로 미리 방향을 맞혔다.** 다섯 겨울 모두 50% 위. 다만 현물은 실물 가스의 다음 날 인도 가격이라 **개인이 그대로 사고팔 수 없다** — 날마다 다른 인도일의 값이라 「예측 가능」이 「투자 가능」이 아니다(검토 지적).

## 탐색 — {len(EX)}칸을 함께 보정(Benjamini–Hochberg)

보정 뒤에도 남는 칸(q < 0.05):

| 칸 | n | 같은 방향 | 순위 상관 | 기울기 t | q |
|---|---|---|---|---|---|
""" + "\n".join(f"| {c['cell']} | {c['n']} | {pc1(c['hit'])} | {c['ic']:+.2f} | {c['t_hac']:+.2f} | {c['q_bh']:.3f} |" for c in sig) + f"""

읽는 법: `*_same` = 같은 구간에 나온 소식(미리는 모름), `*_lag` = 구간 전에 공개(미리 앎), `cpc_content` = CPC 를 하루 당긴 것(공개 전 — 시장이 먼저 아는지), `actual_delivery` = 실제 인도일 날씨 변화(사후), `exante_*` = P2 와 같은 현물 신호를 모델마다.
- **`_lag`(미리 아는 신호) 칸은 현물 인도일 신호 말고는 하나도 남지 않았다.**
- `cpc_content` 가 선물에서 가장 강하다 — 시장은 CPC 가 공개되기 전에 같은 정보(앙상블 모델)로 이미 움직였다.
- 실제 날씨 「수준」(`real_level`)은 현물에서 반대 부호가 나온다 — 추위가 「온 날」은 이미 값이 오른 뒤라서. 변화(`actual_delivery`)로 재면 같은 부호다.

## 미리 적은 가설로 「사고팔 수 있는 우위」 찾기(edge.py)

{EDGEBLOCK}

## 시장이 실제로 보는 것에 가깝게 — GEFS 앙상블 15일 가스 가중 도일, 실행 시각 기준(gefs_analyze.py)

{GEFSBLOCK}

## Q5. 어떤 모델을 보면 적중이 오르나 — 현물 인도일 신호(P2 와 같은 방법)

{Q5BLOCK}

- 모델 사이 차이는 대부분 **95% 구간이 서로 겹친다** — 이 표본(겨울 2.5번)으로는 「어느 모델이 확실히 낫다」고 말할 수 없다.
- 날씨 예보로서 더 정확한 모델이 가격 적중도 조금 높은 경향은 있지만, 가격을 움직이는 건 「누가 더 정확한가」보다 「시장이 무엇을 보고 있나」(ECMWF · GEFS 앙상블)와 「얼마나 빨리 읽나」다.

## 롱/숏 · AI 에이전트에 맡기는 문제에 뜻하는 것

1. **사고팔 수 있는 상품(선물)에서, 공개 예보를 하루 단위로 보고 미리 방향을 맞히는 길은 이 자료로는 보이지 않았다**(P1: 동전 던지기 · 비용 뒤 손익 ≈ 0). 「70% 적중」은 근처에도 없다.
2. 날씨로 맞힐 수 있었던 건 **현물의 다음 날 인도분**(약 59%) — 개인이 사고팔 수 없는 값이다.
3. 남은 가능성은 **속도**(모델 실행이 나오는 순간 장중에 반응)와 **시장이 보는 제품**(ECMWF · GEFS 앙상블 15일 가스 가중 도일)이다. 이것을 재려면 장중 선물 가격(CME 라이선스)과 앙상블 실행별 보관본(유료)이 필요하다 — 무료 공개 자료로는 여기까지가 끝이다.
4. 에이전트에 맡기기 전에 필요한 것: 신호 하나를 미리 고정 → 실제 돈 없이 6~12개월 앞으로 기록 → 비용 뒤 손익 · 최대 손실 · 겨울마다 안정성 확인 → 사람 승인 단계 · 손실 한도 · 자동 정지. 남의 돈이나 신호 판매는 규제 영역(법률 확인 먼저). 날씨예측 에이전트(제품)와는 섞지 않는다.

## v1 에서 바뀐 것

- 정답: ERA5(사실은 자료가 바뀌는 묶음) → 공항 관측소. 겨울 「GFS 가 따뜻하게 본다」(−1.5)는 **정답 자료 탓**이었다(관측소 기준 거의 0).
- 「편향 빼기로 우리 예보가 값을 만든다」 → 여름의 편향 빼기 효과는 주로 격자 대 지점 차이(분석 시각부터 있는 차이)를 지우는 것.
- 「하루 전 예보로는 동전 던지기」 → **선물은 그렇고, 현물은 인도일 신호로 맞힌다**(59%).
- 「주 단위 61% · 큰 주 71%」 → 다중 비교 보정 뒤 현물 주 단위는 남지 않는다(q {next((f"{c['q_bh']:.2f}" for c in EX if c['cell'] == 'henry_hub_spot/winter/weekly/cpc_same'), '—')}). 같은 구간 소식이라 미리 쓸 수도 없다.
- 「공개되는 순간 반영」 → 공개 **전에** 반영(앙상블이 도는 순간).

## 한계

- 가스 가중치 · 지점 10곳은 가정. 관측소 10곳(GHCN-D)은 실제 도일 지수 구성 지점과 다를 수 있다.
- 「k일 전 예보」는 각 시각마다 24k~24k+5시간 전 실행을 이어 붙인 값(Open-Meteo 지난 실행) — 실제 발행된 예보 하나와 똑같지 않다.
- 선물 공개 가격은 2.5년뿐, 장중 가격 없음, 앙상블 없음, 저장량 예상치 없음.
- Open-Meteo 무료 API 는 비상업용 — 이 연구는 내부용. 계속 쓰려면 유료 계획이나 원천(NOAA · ECMWF)에서 직접.
"""
open(os.path.join(REPORT, "report.md"), "w").write(md)
print("report.md", len(md), "sig cells", len(sig))
