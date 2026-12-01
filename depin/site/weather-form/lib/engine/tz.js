'use strict';
// 시간대 · 하루 기준(관측 정의의 day_window). 서머타임 규칙은 미국 · EU 두 가지만 둔다(필요하면 더한다).
//   local_standard_time : 서머타임 중에도 표준시 하루(뉴욕 서머타임 중 = 01:00~익일 00:59 EDT)
//   local_civil         : 그날 현지 시계의 0시~24시(서머타임이 끝나는 날은 25시간)
//   utc                 : UTC 0시~24시
const H = 3600e3;

function nthSunday(y, m, n) { const d = new Date(Date.UTC(y, m, 1)); const first = (7 - d.getUTCDay()) % 7; return Date.UTC(y, m, 1 + first + 7 * (n - 1)); }
function lastSunday(y, m) { const d = new Date(Date.UTC(y, m + 1, 0)); return Date.UTC(y, m, d.getUTCDate() - d.getUTCDay()); }

// 서머타임 구간 [시작, 끝) UTC ms
function dstRange(rule, y, std) {
  if (rule === 'US') return [nthSunday(y, 2, 2) + (2 - std) * H, nthSunday(y, 10, 1) + (1 - std) * H];
  if (rule === 'EU') return [lastSunday(y, 2) + 1 * H, lastSunday(y, 9) + 1 * H];
  return null;
}

// 그 순간의 UTC 편차(시간)
function offsetAt(zone, ms) {
  const r = dstRange(zone.dst, new Date(ms).getUTCFullYear(), zone.std);
  return r && ms >= r[0] && ms < r[1] ? zone.std + 1 : zone.std;
}

const dayStartUtc = (date) => Date.parse(date + 'T00:00:00Z');
const addDays = (date, n) => new Date(dayStartUtc(date) + n * 864e5).toISOString().slice(0, 10);

// 관측 정의의 하루 [시작, 끝) UTC ms
function windowFor(zone, dayWindow, date) {
  const d0 = dayStartUtc(date), d1 = d0 + 864e5;
  if (dayWindow === 'utc') return [d0, d1];
  if (dayWindow === 'local_standard_time') return [d0 - zone.std * H, d1 - zone.std * H];
  // local_civil: 현지 0시의 UTC — 편차는 그 시각 근처에서 정한다
  const s = d0 - offsetAt(zone, d0 - zone.std * H) * H, e = d1 - offsetAt(zone, d1 - zone.std * H) * H;
  return [s, e];
}

// UTC 순간의 현지 날짜(시계 기준)
function localDate(zone, ms) { return new Date(ms + offsetAt(zone, ms) * H).toISOString().slice(0, 10); }

module.exports = { H, offsetAt, windowFor, localDate, addDays, dayStartUtc, dstRange };
