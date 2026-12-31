// 관제 › 생체정보 (2026-12-31 현장 요청 — "관제실에서 어르신의 중요 생체정보를 보는 메뉴가 없는 듯합니다").
//
// 밴드를 연결한 어르신 모두의 걸음 · 수면 · 심박 · 산소포화도를 한 표로 본다. 줄을 누르면 7일 추이와 시간별 값.
//  · 연결을 돕고 값을 견주는 일은 '밴드 연결' 메뉴다. 여기는 보기만 한다.
//  · 이상 여부를 판정하지 않는다 — 숫자에 색을 입히지 않고 순위도 매기지 않는다 (docs/HEALTH-CONNECT.md 5장).
//    '새 기록 없음'은 몸이 아니라 기록이 끊긴 것이라 알린다.
import { useEffect, useState } from "react";
import { Btn, Drawer, Empty, Note, Panel, PanelHead, Pill, Stat, Table } from "./ui";
import { BandRecord } from "./OpsBand";
import { LINK_STATUS, STALE_HOURS, atText, clock, daySeries, isStale } from "../../lib/health";
import { readBand, useBandVitals } from "../../lib/health-client";

const num = (n) => (n === null || n === undefined ? "없음" : n.toLocaleString("ko-KR"));
const md = (day) => day.slice(5).split("-").map(Number).join("/");
const Two = ({ main, sub }) => (
  <>
    <div className="font-num font-bold text-navy">{main}</div>
    {sub && <div className="font-num text-[11px] text-muted">{sub}</div>}
  </>
);
// 기록이 끊긴 까닭 — 권한 꺼짐 · 아직 받은 것 없음 · 오래됨. 잘 들어오면 null
const gap = (l) => (l.status !== "ok" ? LINK_STATUS[l.status]?.label || "확인 필요" : !l.lastDataAt ? "받은 기록 없음" : isStale(l) ? `${STALE_HOURS}시간 넘게 없음` : null);
const None = () => <span className="text-muted">없음</span>;

// 시간별 값 — 최근 24시간, 새 것부터. 잰 적이 없는 시간은 줄이 없다
function Hours({ hours }) {
  const rows = hours.filter((h) => Date.parse(h.hour) > Date.now() - 86400e3 && (h.hr_avg || h.o2_avg)).reverse();
  return (
    <section className="mt-5" aria-label="시간별 심박과 산소포화도">
      <h4 className="mb-1.5 text-[14px] font-bold text-navy">시간별 심박 · 산소포화도 (24시간)</h4>
      <Table
        dense
        cols={[
          { k: "hour", label: "시각", render: (h) => <span className="font-num">{atText(h.hour)}</span> },
          { k: "hr", label: "심박 평균 (범위)", render: (h) => <span className="font-num">{h.hr_avg ? `${h.hr_avg} (${h.hr_min}–${h.hr_max})` : "—"}</span> },
          { k: "o2", label: "산소포화도 평균 (최저)", render: (h) => <span className="font-num">{h.o2_avg ? `${h.o2_avg}% (${h.o2_min}%)` : "—"}</span> },
        ]}
        rows={rows}
        rowKey={(h) => h.hour}
        empty="최근 24시간에 잰 값이 없습니다."
      />
    </section>
  );
}

function Detail({ row }) {
  const [v, setV] = useState({ loading: true });
  const at = row.link.lastSeenAt; // 새 기록을 받으면 다시 읽는다
  useEffect(() => {
    let live = true;
    readBand(row.household, row.elderId).then((r) => live && setV(r));
    return () => {
      live = false;
    };
  }, [row.household, row.elderId, at]);
  if (v.loading) return <Empty>읽는 중…</Empty>;
  if (v.failed) return <Note tone="warn">값을 불러오지 못했습니다. 창을 닫고 다시 열어 주세요.</Note>;
  if (!v.me) return <Empty>연결이 끊겼거나 받은 값이 없습니다.</Empty>;
  return (
    <>
      <BandRecord e={{ ...v.me, name: row.name }} />
      <Hours hours={v.me.hours} />
    </>
  );
}

export default function Vitals({ onBands }) {
  const c = useBandVitals();
  const [only, setOnly] = useState(null);
  const [openId, setOpenId] = useState(null);
  const rows = c.elders.map((e) => {
    const [today, yday] = daySeries(e.days, 2).reverse();
    return { ...e, today, yday, night: [...e.days].reverse().find((d) => d.sleep_min), gap: gap(e.link) };
  });
  const fresh = rows.filter((r) => !r.gap);
  const old = rows.filter((r) => r.gap);
  const shown = only === "fresh" ? fresh : only === "old" ? old : rows;
  const open = rows.find((r) => r.elderId === openId);
  const flip = (k) => () => setOnly(only === k ? null : k);
  const wait = Math.max(0, c.total - rows.length);
  return (
    <Panel>
      <PanelHead title="생체정보" sub="어르신 밴드가 잰 걸음 · 수면 · 심박 · 산소포화도입니다. 줄을 누르면 7일 추이와 시간별 값을 봅니다" right={<Btn ghost small onClick={c.reload}>새로고침</Btn>} />
      {c.error && (
        <div className="mt-2" role="alert">
          <Note tone="warn">{c.error === "login-required" ? "로그인이 만료됐습니다. 다시 로그인해 주세요." : c.status === "ready" ? "새 값을 읽지 못했습니다. 아래는 앞서 읽은 값입니다." : "값을 불러오지 못했습니다. 새로고침해 주세요."}</Note>
        </div>
      )}
      {c.status === "loading" && <div className="mt-3"><Empty>읽는 중…</Empty></div>}
      {c.status === "off" && <div className="mt-3"><Note tone="info">밴드 연결은 아직 켜지 않았습니다. Supabase 에서 supabase/health.sql 을 Run 하면 켜집니다.</Note></div>}
      {c.status === "ready" && (
        <>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Stat label="최근 기록 있음" value={fresh.length} unit="명" sub={`${STALE_HOURS}시간 안에 잰 값이 있는 분`} tone="navy" active={only === "fresh"} onClick={flip("fresh")} />
            <Stat label="새 기록 없음" value={old.length} unit="명" sub={`${STALE_HOURS}시간 넘게 없거나 권한이 꺼진 분`} tone={old.length ? "warn" : "muted"} active={only === "old"} onClick={flip("old")} />
            <Stat label="밴드 연결 전" value={wait} unit="명" sub="'밴드 연결' 메뉴로 갑니다" tone="muted" onClick={onBands} />
          </div>
          <div className="mt-3">
            <Note tone="info">15분쯤마다 받는 기록이라 실시간이 아닙니다. 이상 여부를 판정하거나 알리지 않으니, 응급은 센서 · SOS 로 확인하세요.</Note>
          </div>
          <div className="mt-3">
            <Table
              cols={[
                { k: "name", label: "어르신", render: (r) => <><div className="font-bold text-navy">{r.name}</div><div className="text-[11px] text-muted">{r.family}</div></> },
                { k: "steps", label: "걸음 (오늘)", render: (r) => <Two main={num(r.today.steps)} sub={`어제 ${num(r.yday.steps)}`} /> },
                { k: "sleep", label: "수면 (최근 밤)", render: (r) => (r.night ? <Two main={`${Math.floor(r.night.sleep_min / 60)}시간 ${r.night.sleep_min % 60}분`} sub={`${md(r.night.day)} 아침 · ${clock(r.night.sleep_start)}–${clock(r.night.sleep_end)}`} /> : <None />) },
                { k: "hr", label: "심박 (24시간)", render: (r) => (r.hr ? <Two main={`${r.hr.min}–${r.hr.max} bpm`} sub={`평균 ${r.hr.avg}`} /> : <None />) },
                { k: "o2", label: "산소포화도 (24시간)", render: (r) => (r.o2 ? <Two main={`평균 ${r.o2.avg}%`} sub={`최저 ${r.o2.min}%`} /> : <None />) },
                { k: "at", label: "마지막 측정", render: (r) => <><div className="font-num text-[12px]">{atText(r.link.lastDataAt)}</div>{r.gap && <div className="mt-1"><Pill tone="warn">{r.gap}</Pill></div>}</> },
              ]}
              rows={shown}
              rowKey={(r) => r.elderId}
              selected={openId}
              onRow={(r) => setOpenId(r.elderId)}
              empty={rows.length ? "해당하는 어르신이 없습니다." : "밴드를 연결한 어르신이 아직 없습니다. 왼쪽 메뉴의 밴드 연결에서 시작해 주세요."}
            />
          </div>
        </>
      )}
      <Drawer open={!!open} onClose={() => setOpenId(null)} title={`${open?.name || ""} 님 생체정보`} sub={open?.family}>
        {open && <Detail key={open.elderId} row={open} />}
      </Drawer>
    </Panel>
  );
}
