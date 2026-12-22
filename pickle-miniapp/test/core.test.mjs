import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { aggregate, addDays, bestMonths, climateAt, dayScore, packing, tripDays, tripScore } from "../src/core.mjs";
import { DESTINATIONS } from "../src/destinations.mjs";
import { buildPart, PARTS, PART_SIZE } from "../src/digest.mjs";

const COLS = ["time", "temperature_c", "humidity_pct", "sea_level_pressure_hpa", "wind_ms", "precipitation_mm_h", "cloud_pct", "condition", "temperature_models"];
const START = Date.UTC(2026, 11, 22, 9) / 1000; // 다낭(UTC+7) 16시
function forecast({ hours = 72, temp = () => 25, mm = () => 0, cloud = 10, votes = [0, 10], cond = "clear" } = {}) {
  const hourly = Array.from({ length: hours }, (_, i) => [START + i * 3600, temp(i), 70, 1015, 3, mm(i), cloud, cond, 10]);
  return { analysis_time: START, columns: COLS, hourly, quarter_hourly: hourly.slice(0, 1), hourly_rain_votes: hourly.map(() => votes) };
}
const climate = JSON.parse(readFileSync(new URL("../src/climate.json", import.meta.url)));

test("현지 달력 날짜로 묶는다", () => {
  const a = aggregate(forecast({ temp: (i) => i }), "Asia/Ho_Chi_Minh");
  assert.equal(a.s, "2026-12-22");
  assert.deepEqual(a.x[0].slice(0, 2), [0, 7]);   // 16~23시
  assert.deepEqual(a.x[1].slice(0, 2), [8, 31]);  // 다음 날 0~23시
  assert.equal(aggregate(forecast(), "Pacific/Auckland").s, "2026-12-23"); // 이미 22시라 오늘은 버린다
});
test("밤비는 낮 날씨를 비로 만들지 않고, 낮비는 만든다", () => {
  const at = (from, to) => (i) => ((i + 16) % 24 >= from && (i + 16) % 24 < to ? 1 : 0);
  const night = aggregate(forecast({ mm: at(1, 5) }), "Asia/Ho_Chi_Minh").x[1];
  const day = aggregate(forecast({ mm: at(10, 14), votes: [7, 10] }), "Asia/Ho_Chi_Minh").x[1];
  assert.deepEqual([night[2], night[3], night[4]], [4, 0, 0]);
  assert.deepEqual([day[2], day[3], day[4], day[5]], [4, 3, 4, 70]);
  assert.equal(aggregate(forecast({ mm: () => 0.5, temp: () => -3 }), "Asia/Tokyo").x[1][3], 4);
});
test("시간대를 모르는 지점은 시차 숫자로 묶는다", () => {
  assert.equal(aggregate(forecast(), -10).s, aggregate(forecast(), "Pacific/Honolulu").s);
});
test("예보 밖 날짜는 평년값으로 채운다", () => {
  const e = aggregate(forecast(), "Asia/Ho_Chi_Minh");
  const d = tripDays(e, climate.DAD, addDays(e.s, e.x.length - 1), 2);
  assert.equal(d.length, 3);
  assert.deepEqual(d.map((x) => !!x.clim), [false, true, true]);
  assert.ok(tripDays(null, climate.DAD, "2027-05-01", 3).every((x) => x.clim));
});
test("평년값은 날짜에 따라 이어진다", () => {
  const c = Array.from({ length: 12 }, (_, i) => [i * 10, i * 10 + 5, 0]);
  assert.equal(climateAt(c, "2027-06-15")[0], 50);
  assert.ok(climateAt(c, "2027-06-01")[0] < 50 && climateAt(c, "2027-06-30")[0] > 50);
  assert.ok(Math.abs(climateAt(c, "2027-06-30")[0] - climateAt(c, "2027-07-01")[0]) <= 1);
  assert.deepEqual(climateAt(c, "2027-01-01"), [53, 58, 0]); // 12월과 1월 사이
});
test("취향에 따라 순위가 바뀐다", () => {
  const sun = { min: 20, max: 28, mm: 0, c: 0, wet: 0 }, rain = { min: 20, max: 28, mm: 20, c: 3, wet: 8 }, snow = { min: -8, max: -2, mm: 5, c: 4, wet: 6 };
  assert.ok(dayScore(sun, "warm") > 90);
  assert.ok(dayScore(rain, "warm") < 45);
  assert.ok(dayScore(snow, "snow") > dayScore(sun, "snow"));
  assert.ok(dayScore({ min: -9, max: 0, mm: 0, c: 0, wet: 0 }, "snow") < 62); // 춥기만 하고 맑은 날은 추천하지 않는다
  assert.ok(dayScore({ clim: true, min: -10, max: -3, p: 45 }, "snow") > dayScore({ clim: true, min: -10, max: -3, p: 2 }, "snow") + 15);
  assert.ok(dayScore(snow, "any") < dayScore(sun, "any"));
  assert.ok(tripScore([sun, sun, rain], "any") < tripScore([sun, sun, sun], "any"));
  for (const m of ["any", "warm", "cool", "snow"]) for (const d of [sun, rain, snow]) assert.ok(dayScore(d, m) >= 0 && dayScore(d, m) <= 100);
});
test("추천 달이 상식과 맞는다", () => {
  assert.ok(!bestMonths(climate.DAD, "warm").includes(10));                  // 다낭 우기
  assert.ok(bestMonths(climate.DPS, "warm").every((m) => m >= 4 && m <= 10)); // 발리 건기
  assert.ok(bestMonths(climate.CTS, "snow").every((m) => [12, 1, 2, 3].includes(m)));
  assert.deepEqual(bestMonths(climate.SIN, "snow"), []);
});
test("챙길 것", () => {
  assert.ok(packing([{ min: 24, max: 32, c: 3 }]).includes("접이식 우산"));
  assert.ok(packing([{ min: -8, max: -2, c: 4 }]).includes("두꺼운 패딩"));
});
test("여행지마다 평년값과 스냅샷이 있다", () => {
  const snap = JSON.parse(readFileSync(new URL("../src/snapshot.json", import.meta.url)));
  assert.equal(new Set(DESTINATIONS.map((d) => d.id)).size, DESTINATIONS.length);
  for (const d of DESTINATIONS) {
    assert.equal(climate[d.id]?.length, 12, d.id);
    assert.ok(climate[d.id].every(([a, b, r]) => a <= b && r >= 0 && r <= 100), d.id);
    assert.ok(snap[d.id]?.x.length >= 14, d.id);
  }
});
test("app.py의 묶음 수가 같다", () => {
  assert.match(readFileSync(new URL("../app.py", import.meta.url), "utf8"), new RegExp(`^PARTS = ${PARTS}\\b`, "m"));
});
test("원본은 한 번에 한 건만 부르고, 503은 다시 해 본다", async () => {
  let live = 0, peak = 0, calls = 0;
  const fetchImpl = async () => {
    live++; calls++; peak = Math.max(peak, live);
    await new Promise((r) => setTimeout(r, 2)); live--;
    return calls === 1 ? { ok: false, status: 503 } : { ok: true, json: async () => forecast() };
  };
  const p = await buildPart(0, { fetchImpl, retryMs: 1 });
  assert.equal(peak, 1);
  assert.equal(calls, PART_SIZE + 1);
  assert.deepEqual(p.missing, []);
  const bad = await buildPart(1, { fetchImpl: async () => ({ ok: false, status: 500 }), retryMs: 1 });
  assert.equal(bad.missing.length, PART_SIZE);
});
