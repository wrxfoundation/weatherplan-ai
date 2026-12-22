// 여행지 예보를 묶음 단위로 모은다. Vercel API(pages/api/travel-weather.js)와 빌드 스냅샷이 함께 쓴다.
//
// 원본(WorldWeather Live /api/forecast)은 동시 3건부터 503 "Forecast queue busy"를 돌려준다(2026-12-22 측정).
// 그래서 한 번에 한 건씩만 부르고, 결과는 엣지 캐시로 나눠 쓴다. 병렬로 바꾸지 말 것.
import { DESTINATIONS } from "./destinations.mjs";
import { aggregate } from "./core.mjs";

const API = "https://worldweatherlive.io/api/forecast";
export const PART_SIZE = 8; // 한 묶음이 피클의 요청 제한(10초) 안에 끝나는 크기
export const PARTS = Math.ceil(DESTINATIONS.length / PART_SIZE);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function forecast(p, { fetchImpl, retryMs }) {
  for (let attempt = 0; ; attempt++) {
    const r = await fetchImpl(`${API}?lat=${p.lat}&lon=${p.lon}`, { signal: AbortSignal.timeout(6000) });
    if (r.ok) return r.json();
    if (r.status !== 503 || attempt >= 2) throw new Error(String(r.status));
    await sleep(retryMs * (attempt + 1));
  }
}

export async function buildPart(part, { fetchImpl = fetch, budgetMs = 20000, retryMs = 600 } = {}) {
  const until = Date.now() + budgetMs;
  const d = {}, missing = [];
  for (const p of DESTINATIONS.slice(part * PART_SIZE, (part + 1) * PART_SIZE)) {
    try {
      if (Date.now() > until) throw new Error("budget");
      const fc = await forecast(p, { fetchImpl, retryMs });
      const a = aggregate(fc, p.tz);
      if (!a.x.length) throw new Error("empty");
      d[p.id] = { t: fc.analysis_time || fc.issued_at, ...a };
    } catch {
      missing.push(p.id);
    }
  }
  return { v: 1, part, parts: PARTS, d, missing };
}
