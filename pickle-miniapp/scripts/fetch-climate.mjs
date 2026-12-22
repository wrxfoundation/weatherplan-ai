// 월별 평년값(2015–2024) 생성: NASA POWER 일자료 → src/climate.json. 거의 바뀌지 않으므로 여행지를 추가할 때만 돌린다.
// 이미 있는 곳은 건너뛴다. 전부 다시 받으려면 --all
import { readFileSync, writeFileSync } from "node:fs";
import { DESTINATIONS } from "../src/destinations.mjs";
const RAIN_DAY_MM = 3; // 재분석 자료는 약한 비를 과하게 만들어 내므로 1mm 대신 3mm
const file = new URL("../src/climate.json", import.meta.url);
const out = process.argv.includes("--all") ? {} : JSON.parse(readFileSync(file, "utf8"));
const queue = DESTINATIONS.filter((d) => !out[d.id]);
async function one(d) {
  const u = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M_MAX,T2M_MIN,PRECTOTCORR&community=AG&longitude=${d.lon}&latitude=${d.lat}&start=20150101&end=20241231&format=JSON`;
  const r = await fetch(u, { signal: AbortSignal.timeout(40000) });
  if (!r.ok) throw new Error(`${d.id} ${r.status}`);
  const p = (await r.json()).properties.parameter;
  const m = Array.from({ length: 12 }, () => ({ n: 0, lo: 0, hi: 0, wet: 0 }));
  for (const k of Object.keys(p.T2M_MAX)) {
    if ([p.T2M_MAX[k], p.T2M_MIN[k], p.PRECTOTCORR[k]].some((v) => v <= -900)) continue;
    const a = m[+k.slice(4, 6) - 1];
    a.n++; a.lo += p.T2M_MIN[k]; a.hi += p.T2M_MAX[k]; if (p.PRECTOTCORR[k] >= RAIN_DAY_MM) a.wet++;
  }
  out[d.id] = m.map((a) => [Math.round(a.lo / a.n), Math.round(a.hi / a.n), Math.round((a.wet / a.n) * 100)]);
}
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let d; (d = queue.shift()); ) {
    try { await one(d); } catch { await new Promise((r) => setTimeout(r, 2000)); await one(d); }
  }
}));
const lines = DESTINATIONS.map((d) => `  "${d.id}": ${JSON.stringify(out[d.id])}`);
writeFileSync(file, `{\n${lines.join(",\n")}\n}\n`);
console.log(lines.length, "곳");
