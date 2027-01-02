// 밴드 건강 기록 화면 조각 (2026-12-22 · 헬스 커넥트 연동) — 보호자 활동 · 수면 · 워치, 관제 어르신 상세가 같이 쓴다.
// 정직 표기: '실시간'이라 하지 않고 마지막 측정 · 받은 시각을 늘 같이 보인다. 양호 · 주의 같은 판정을 붙이지 않는다 (진단이 아니다).
// 기록이 없는 날은 '없음' — 0 으로 채우면 '안 걸으셨다 · 안 주무셨다'로 읽힌다.
import Link from "next/link";
import { useState } from "react";
import { Card, Tog, TONE } from "./ds";
import { MonthBars, WeekBars } from "./GuardianCharts";
import { LINK_STATUS, STALE_HOURS, atText, avgOf, clock, daySeries, isStale, sourceName, vitals24, vitalsHint } from "../lib/health";

const PERIOD = [{ v: 7, label: "7일" }, { v: 30, label: "30일" }];
const hm = (min) => (min ? (min < 60 ? `${min}분` : `${Math.floor(min / 60)}시간 ${min % 60}분`) : "—");
const dim = { color: "#5E6270" };

// 어르신이 두 분이면 고른다
export function useElderPick(elders) {
  const [id, setId] = useState(null);
  const cur = elders.find((e) => e.elderId === id) || elders[0] || null;
  const picker =
    elders.length > 1 ? <Tog value={cur.elderId} onChange={setId} label="어르신" options={elders.map((e) => ({ v: e.elderId, label: e.name || "어르신" }))} /> : null;
  return [cur, picker];
}

// 어디서 언제 온 값인지 — 권한이 꺼졌거나 오래됐으면 그것부터 말한다. name — 두 분 이상 연결한 가구의 홈에서 누구 것인지
export function BandSource({ link, name = "" }) {
  const from = [...new Set((link.sources || []).map(sourceName))].join(", ");
  const warn =
    link.status !== "ok"
      ? `${LINK_STATUS[link.status]?.label || "연결 확인 필요"}: 어르신 휴대폰의 K-CARE 앱 › 마이 › 밴드 연결에서 다시 연결해 주세요.`
      : !link.lastSeenAt
        ? "연결은 됐고 첫 기록을 기다리고 있습니다."
        : isStale(link)
          ? `${STALE_HOURS}시간 넘게 새 기록이 없습니다. 밴드 충전·착용과 휴대폰 연결을 확인해 주세요. K-CARE 앱을 다시 깔았다면 앱의 마이 › 밴드 연결에서 다시 연결해야 합니다.`
          : null;
  return (
    <div className="ds-r flex flex-col gap-1.5" style={{ "--d": "160ms" }}>
      {warn && (
        <p className="rounded-[14px] px-3.5 py-2.5 text-[14px] font-bold leading-[1.6]" style={{ background: TONE.gold.bg, color: TONE.gold.fg }}>
          {name ? `${name} 님: ` : ""}{warn}
        </p>
      )}
      <p className="ds-src">
        {name ? `${name} 님, ` : ""}마지막 측정 {atText(link.lastDataAt)}, 받은 때 {atText(link.lastSeenAt)}
        {from ? `, ${from}` : ""}, 실시간이 아니며 생활 참고용입니다
      </p>
    </div>
  );
}

function Period({ days, k, unit, tone, text, note }) {
  const [per, setPer] = useState(7);
  const shown = per === 7 ? days.slice(-7) : days;
  const avg = avgOf(shown, k);
  const top = Math.max(1, ...days.map((d) => d[k] || 0)) * 1.1;
  const has = shown.filter((d) => d[k] !== null).length;
  const at = (v) => avg !== null && v >= avg;
  return (
    <div className="ds-gcard ds-r" style={{ "--d": "80ms", background: TONE[tone].bg }}>
      <div className="flex items-center justify-between gap-2">
        <span className="ds-lab" style={{ color: TONE[tone].fg }}>
          {per === 7 ? "최근 7일" : "30일"}
          {avg !== null ? `, 평균 ${text(avg)}${unit}` : ""}
        </span>
        <Tog value={per} onChange={setPer} label="기간" options={PERIOD} />
      </div>
      {per === 7 ? (
        <WeekBars label={`최근 7일 ${note}`} days={shown.map((d) => ({ label: d.label, value: d[k], text: d[k] === null ? "기록 없음" : text(d[k], true) }))} color={TONE[tone].solid} dark={at} max={top} />
      ) : (
        <MonthBars label={`30일 ${note}`} days={shown} value={(d) => d[k]} lo={0} hi={top} color={TONE[tone].solid} dark={at} base={avg || 0} baseLabel="평균" />
      )}
      <div className="ds-src">
        {shown[0].md} – {shown[shown.length - 1].md}, 기록 있는 날 {has}일, 진한 막대 평균 이상
      </div>
    </div>
  );
}

const Hero = ({ tone, title, right, children }) => (
  <div className="ds-hero ds-r" style={{ "--d": "40ms", background: TONE[tone].bg }}>
    <div className="flex items-center justify-between gap-2">
      <span className="text-[16px] font-extrabold" style={{ color: TONE[tone].title }}>
        {title}
      </span>
      {right}
    </div>
    {children}
  </div>
);

// 심박 · 산소포화도만 비었을 때 볼 곳
function VitalsHint({ e }) {
  const t = vitalsHint(e);
  return t ? <p className="ds-r m-0 rounded-[14px] bg-white px-3.5 py-3 text-[14px] font-bold leading-[1.6]" style={dim}>{t}</p> : null;
}

function Vitals({ hours }) {
  const v = vitals24(hours);
  const cell = (label, big, small) => (
    <div>
      <span>{label}</span>
      <b>{big}</b>
      <span>{small}</span>
    </div>
  );
  return (
    <div className="ds-gcard ds-r" style={{ "--d": "120ms", background: TONE.green.bg }}>
      <span className="ds-lab" style={{ color: TONE.green.fg }}>
        몸 신호, 최근 24시간
      </span>
      <div className="ds-tile3">
        {cell("심박 평균", v.hr ? v.hr.avg : "—", v.hr ? "bpm" : "기록 없음")}
        {cell("심박 범위", v.hr ? `${v.hr.min}–${v.hr.max}` : "—", v.hr ? "bpm" : "기록 없음")}
        {cell("산소포화도", v.o2 ? `${v.o2.avg}%` : "—", v.o2 ? `가장 낮을 때 ${v.o2.min}%` : "기록 없음")}
      </div>
    </div>
  );
}

export function LiveActivity({ elders }) {
  const [e, picker] = useElderPick(elders);
  const days = daySeries(e.days);
  const today = days[days.length - 1];
  const past = avgOf(days.slice(-8, -1), "steps");
  return (
    <>
      <Hero tone="green" title="오늘 걸음, 지금까지" right={picker}>
        <div className="ds-big" style={{ color: "#1F4A2C" }}>
          {today.steps === null ? "—" : today.steps.toLocaleString("ko-KR")}
          <small> {today.steps === null ? "아직 기록 없음" : "걸음"}</small>
        </div>
        {past !== null && (
          <div className="text-[14px] font-extrabold" style={{ color: TONE.green.fg }}>
            지난 7일 하루 평균 {Math.round(past).toLocaleString("ko-KR")}걸음
          </div>
        )}
      </Hero>
      <Period days={days} k="steps" unit="걸음" tone="green" note="걸음" text={(v, short) => (short ? `${(v / 1000).toFixed(1)}k` : Math.round(v).toLocaleString("ko-KR"))} />
      <Vitals hours={e.hours} />
      <VitalsHint e={e} />
      <BandSource link={e.link} />
    </>
  );
}

const STAGE = [["deep_min", "깊은 잠", "#3A4E96"], ["light_min", "얕은 잠", "#C5CDE8"], ["rem_min", "렘", "#7D95DA"], ["awake_min", "깸", "#E8B54A"]];

export function LiveSleep({ elders }) {
  const [e, picker] = useElderPick(elders);
  const days = daySeries(e.days);
  const n = days[days.length - 1].row?.sleep_min ? days[days.length - 1].row : null;
  const parts = n ? STAGE.map(([k, label, color]) => ({ label, color, min: n[k] })).filter((p) => p.min) : [];
  return (
    <>
      <Hero tone="blue" title="어젯밤" right={picker}>
        <div className="ds-big" style={{ color: "#26336B" }}>
          {n ? `${Math.floor(n.sleep_min / 60)}시간 ${n.sleep_min % 60}` : "—"}
          <small> {n ? "분" : "아직 기록 없음"}</small>
        </div>
        {n && (
          <div className="text-[15px] font-extrabold" style={{ color: TONE.blue.fg }}>
            {clock(n.sleep_start)} 잠듦, {clock(n.sleep_end)} 일어남
          </div>
        )}
      </Hero>
      {parts.length > 0 && (
        <div className="ds-gcard ds-r" style={{ "--d": "60ms", background: TONE.blue.bg }}>
          <span className="ds-lab" style={{ color: TONE.blue.fg }}>
            잠의 구성
          </span>
          <div className="ds-seg" role="img" aria-label={parts.map((p) => `${p.label} ${hm(p.min)}`).join(", ")}>
            {parts.map((p) => (
              <i key={p.label} style={{ flex: p.min, background: p.color }} />
            ))}
          </div>
          <div className="ds-leg">
            {parts.map((p) => (
              <span key={p.label}>
                <i style={{ background: p.color }} />
                {p.label} {hm(p.min)}
              </span>
            ))}
          </div>
        </div>
      )}
      <Period days={days} k="sleep" unit="시간" tone="blue" note="수면" text={(v) => v.toFixed(1)} />
      <BandSource link={e.link} />
    </>
  );
}

// 어르신 건강 화면 — 본인 밴드가 잰 것 (2026-12-29). 오늘은 아직 끝나지 않은 날이라 '어제보다 줄었다'고 하지 않고 어제 값만 나란히 둔다
export function ElderBand({ e }) {
  const [y, t] = daySeries(e.days, 2);
  const v = vitals24(e.hours);
  const n = (x) => x.toLocaleString("ko-KR");
  const cells = [
    ["오늘 걸음", t.steps === null ? "—" : n(t.steps), y.steps === null ? "어제 기록 없음" : `어제 ${n(y.steps)}`],
    ["어젯밤 잠", t.sleep === null ? "—" : `${t.sleep}시간`, y.sleep === null ? "전날 기록 없음" : `전날 ${y.sleep}시간`],
    ["맥박 평균", v.hr ? v.hr.avg : "—", v.hr ? "지난 하루" : "기록 없음"],
  ];
  const fix = e.link.status !== "ok";
  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {cells.map(([k, big, small]) => (
          <div key={k} className="rounded-[20px] bg-white px-1.5 py-3 text-center">
            <div className="text-[15px] font-extrabold" style={{ color: TONE.blue.sub }}>
              {k}
            </div>
            <div className="ds-num text-[22px] font-black">{big}</div>
            <div className="text-[14px] font-bold" style={dim}>
              {small}
            </div>
          </div>
        ))}
      </div>
      <p className="text-[16px] font-bold leading-[1.5]" style={dim}>
        {fix ? "밴드 연결을 확인해 주세요. 새 기록이 오지 않고 있어요." : e.link.lastDataAt ? `밴드가 ${atText(e.link.lastDataAt)}에 잰 것까지예요.` : "연결됐어요. 첫 기록을 기다리고 있어요."}
      </p>
      <Link href="/band" className="flex min-h-[54px] items-center justify-center rounded-[18px] bg-white text-[17px] font-extrabold" style={{ boxShadow: `0 3px 0 ${TONE.blue.sh}`, color: TONE.blue.fg }}>
        {fix ? "밴드 연결 확인하기" : "밴드 연결 보기"}
      </Link>
    </>
  );
}

// 보호자 워치 화면 — 네 가지 값과 '여기에 오지 않는 것'
export function LiveWatch({ elders }) {
  const [e, picker] = useElderPick(elders);
  const t = daySeries(e.days, 1)[0];
  const v = vitals24(e.hours);
  const rows = [
    ["걸음", t.steps === null ? "—" : `${t.steps.toLocaleString("ko-KR")}걸음`, "오늘 지금까지"],
    ["수면", hm(t.row?.sleep_min), t.row?.sleep_min ? `${clock(t.row.sleep_start)} – ${clock(t.row.sleep_end)}` : "어젯밤 기록 없음"],
    ["심박수", v.hr ? `${v.hr.avg} bpm` : "—", v.hr ? `최근 24시간 ${v.hr.min}–${v.hr.max}` : "최근 24시간 기록 없음"],
    ["산소포화도", v.o2 ? `${v.o2.avg}%` : "—", v.o2 ? `가장 낮을 때 ${v.o2.min}%` : "최근 24시간 기록 없음"],
  ];
  return (
    <>
      {picker}
      <Card pad={18} className="ds-r">
        <h2 className="ds-lab m-0 text-[17px]">밴드가 잰 것</h2>
        {rows.map(([k, big, small]) => (
          <div key={k} className="ds-row">
            <span className="ds-k">
              <b>{k}</b>
              <small>{small}</small>
            </span>
            <span className="ds-num flex-none text-[19px] font-black">{big}</span>
          </div>
        ))}
      </Card>
      <VitalsHint e={e} />
      <BandSource link={e.link} />
      <Card tone="stone" shadow={false} pad={16} className="ds-r text-[14px] leading-[1.7]" style={{ "--d": "180ms", ...dim }}>
        낙상 감지, 위치, 착용 여부, 배터리는 이 경로로 오지 않습니다. 밴드 기록은 15분마다 확인하지만 더 늦게 올 수 있어 응급 상황을 알려 드리지 못합니다. 급할 때는 SOS나 119를 눌러 주세요.
      </Card>
    </>
  );
}
