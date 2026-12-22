/* ============================================================
 * /api/travel-weather?part=0..N
 *
 * 피클 미니앱 '어디맑음'(pickle-miniapp/)의 여행지 예보 묶음.
 * 원본 WorldWeather Live API가 동시 요청에 약하므로 여기서 한 번만 모아
 * 엣지 캐시로 나눠 준다. 사용자가 늘어도 원본 호출 수는 늘지 않는다.
 * ============================================================ */
import { buildPart, PARTS } from "../../pickle-miniapp/src/digest.mjs";

export const config = { maxDuration: 30 };

const KEEP_SEC = 6 * 3600;
const lastGood = {}; // 같은 인스턴스 안에서, 이번에 못 받은 도시를 직전 값으로 메운다

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "GET only" });
  }
  // 캐시 키를 묶음 수만큼으로 묶어 두기 위해 다른 값은 거절한다
  const raw = String(req.query.part ?? "0");
  if (!/^(\d|[1-9]\d)$/.test(raw) || Number(raw) >= PARTS || Object.keys(req.query).some((k) => k !== "part")) {
    return res.status(400).json({ error: `part는 0~${PARTS - 1}` });
  }
  const out = await buildPart(Number(raw));
  Object.assign(lastGood, out.d);
  const now = Date.now() / 1000;
  for (const id of out.missing) {
    if (lastGood[id] && now - lastGood[id].t < KEEP_SEC) out.d[id] = lastGood[id];
  }
  if (!Object.keys(out.d).length) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(502).json({ error: "예보 서버가 응답하지 않습니다." });
  }
  res.setHeader("Cache-Control", out.missing.length
    ? "public, s-maxage=120, stale-while-revalidate=600"
    : "public, s-maxage=1800, stale-while-revalidate=21600");
  return res.status(200).json(out);
}
