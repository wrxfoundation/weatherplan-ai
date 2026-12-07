'use strict';
// 한 사람이 운영할 때의 한 달 손익 어림 — 자료 비용(호출당 과금 · 케이웨더 API) · 호스팅 · 결제 수수료 대 구독료.
//   node tools/unit-econ.js [도시 수=40] [하루 회차=4]
// 가정값은 아래 A 한 곳. 실제 계약 · 영수증 숫자가 나오면 여기만 바꾼다.
const W = require('../lib/source/wdm');
const cfg = require('../lib/config').get();
const A = {
  usd_per_krw: 1 / 1400,          // 환율 가정
  kweather_model_krw: 12500,      // 케이웨더 날씨 API Starter 한 모델 한 달(출시 할인 50% — 2027-10-19까지, research 10절)
  kweather_models: 3,             // GFS · KIM · IFS
  hosting_usd: 20,                // 호스팅(가정)
  fee_rate: 0.05, fee_fixed: 0.3, // 결제 수수료(가정 — 결제 수단 미정)
};
const cities = Number(process.argv[2]) || 40, cycles = Number(process.argv[3]) || 4;
const wdm = W.monthlyCost({ cities, cyclesPerDay: cycles });
const kw = A.kweather_model_krw * A.kweather_models * A.usd_per_krw;
const fixed = { 'Weather Data Market(호출당)': wdm.usd_per_month, '케이웨더 날씨 API(모델 3)': Math.round(kw * 100) / 100, 호스팅: A.hosting_usd };
const total = Object.values(fixed).reduce((a, b) => a + b, 0);
console.log(`도시 ${cities} · 하루 ${cycles}회 · 하루 호출 ${wdm.calls_per_day} · 한 달 ${wdm.calls_per_month}`);
for (const [k, v] of Object.entries(fixed)) console.log(`  ${k.padEnd(26)} $${v.toFixed(2)}`);
console.log(`  한 달 고정비 합계            $${total.toFixed(2)}\n`);
for (const p of cfg.PLANS.filter((x) => x.month_usd)) {
  const net = p.month_usd * (1 - A.fee_rate) - A.fee_fixed;
  console.log(`${p.name.ko.padEnd(4)} $${p.month_usd}/월 → 수수료 뺀 $${net.toFixed(2)} · 손익분기 ${Math.ceil(total / net)}명`);
}
console.log('\n가정: 환율 · 호스팅 · 결제 수수료는 미확정. 자료 비용은 12/7 공개 안내문 단가 기준 — 계약 전 재확인.');
