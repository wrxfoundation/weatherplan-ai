// 관제 › 밴드 연결 (2026-12-29 현장 요청 — "고객 샤오미워치를 헬스커넥트로 연동하고, 앱과 관제에 수치가 잘 반영되는지 확인하는 틀 · 관제에서 연동시킬 수 있는 메뉴").
//
// 센터의 어르신 모두가 어디까지 연결됐는지 보고, 한 분씩 도와 끝까지 간다: 연결 요청 → 연결 → 첫 기록 → 값 확인.
//  · 관제가 대신 연결할 수는 없다 — 건강정보 동의와 헬스 커넥트 권한은 어르신이 자기 휴대폰에서 한다. 여기서는 어르신 앱 홈에 안내를 띄운다.
//  · 값 확인은 밴드 앱(Mi Fitness) 화면과 K-CARE 가 받은 값을 사람이 견주는 것이다. 결과만 남기고 숫자는 적지 않는다.
//  · 이상 여부를 판정하지 않는다 (docs/HEALTH-CONNECT.md 5장).
import { useEffect, useState } from "react";
import { Btn, Drawer, Empty, KV, Note, Panel, PanelHead, Pill, Stat, Steps, Table } from "./ui";
import { ASK_DAYS, CHECK_ITEMS, CHECK_RESULT, STALE_HOURS, atText, checkText, cleanCheck, clock, daySeries, linkStage, resultText, sourceName } from "../../lib/health";
import { HC_IN_STORE } from "../../lib/app-mode";
import { askBand, readBand, saveBandCheck, useBandCenter } from "../../lib/health-client";

const ERR = {
  "already-linked": "이미 연결된 어르신입니다. 새로고침해 주세요.",
  "not-linked": "연결이 끊긴 어르신입니다. 새로고침해 주세요.",
  "elder-not-found": "사용 중인 어르신 계정이 아닙니다.",
  "too-many": "잠시 뒤 다시 해 주세요.",
  "login-required": "로그인이 만료됐습니다. 다시 로그인해 주세요.",
  network: "서버에 연결하지 못했습니다.",
};
const errText = (c) => ERR[c] || "처리하지 못했습니다. 다시 해 주세요.";
const hm = (m) => `${Math.floor(m / 60)}시간 ${m % 60}분`;
const TROUBLE = ["off", "empty", "stale", "diff"];

// 단계마다 다음에 할 일 한 줄
const NEXT = {
  none: "[연결 요청 보내기]를 누르면 어르신 앱 홈에 안내가 뜹니다. 전화나 방문으로 아래 1~4번을 함께 해 주세요.",
  asked: "어르신이 앱 홈의 안내를 누르고 동의하면 연결됩니다. 아래 1~4번을 함께 해 주세요.",
  off: "어르신 휴대폰의 K-CARE 앱 › 마이 › 밴드 연결에서 다시 연결하고, 헬스 커넥트 권한을 모두 허용해 주세요.",
  waiting: "연결은 됐습니다. 첫 기록은 연결할 때 바로 보냅니다. 몇 분이 지나도 안 오면 휴대폰 인터넷과 K-CARE 앱 배터리 설정(제한 없음)을 봐 주세요.",
  empty: "앱은 보내고 있지만 헬스 커넥트에 기록이 없습니다. 3번(Mi Fitness › 헬스 커넥트 연결)을 다시 봐 주세요.",
  stale: `${STALE_HOURS}시간 넘게 새 기록이 없습니다. 밴드 착용, 충전, Mi Fitness 에서 밴드가 연결돼 있는지, 두 앱의 배터리 설정을 봐 주세요. K-CARE 앱을 지우고 다시 깔았다면 앱의 마이 › 밴드 연결에서 다시 연결해야 합니다.`,
  unchecked: "기록이 들어옵니다. 아래에서 밴드 앱 화면과 값을 견주고 결과를 남겨 주세요.",
  diff: "다른 값이 있습니다. 아래 '값이 다를 때'를 보고 고친 뒤 다시 확인해 주세요.",
  ok: "끝났습니다. 휴대폰이나 밴드를 바꾸면 다시 확인해 주세요.",
};

// 1~4번은 휴대폰에서 하는 일이라 관제가 알 수 없다 — 연결 전에는 모두 '할 일'로 보인다
function stepsOf(key) {
  const linked = !["none", "asked"].includes(key);
  const data = ["stale", "unchecked", "diff", "ok"].includes(key);
  const s = (done, now) => (done ? "done" : now ? "active" : "wait");
  return [
    { k: "phone", title: "휴대폰 준비", state: s(linked, true), sub: "안드로이드 9 이상 휴대폰. 안드로이드 13까지는 Play 스토어에서 '헬스 커넥트' 앱을 깔고, 14부터는 설정 안에 있습니다. 아이폰은 되지 않습니다." },
    { k: "band", title: "Mi Fitness 에 밴드 등록", state: s(linked && key !== "stale", true), sub: "심박수 연속 모니터링과 산소포화도 모니터링을 켭니다. 산소포화도는 켜지 않으면 손으로 잴 때만 기록됩니다. 앱 배터리는 '제한 없음'으로 둡니다." },
    { k: "hc", title: "Mi Fitness › 헬스 커넥트 연결", state: s(data, true), sub: "Mi Fitness › 프로필 › 타사 데이터 › 헬스 커넥트 › 연결. 걸음·수면·심박·산소포화도를 모두 허용합니다." },
    { k: "kcare", title: "K-CARE 앱 › 마이 › 밴드 연결", state: s(linked && key !== "off", true), sub: "앱 1.1.0 이상, 어르신 아이디로 로그인. 어르신이 안내를 읽고 동의한 뒤 권한을 모두 허용합니다. 앱 배터리는 '제한 없음'으로 둡니다." },
    { k: "first", title: "첫 기록 들어옴", state: s(data, linked), sub: "15분쯤마다 받습니다. 이 화면은 1분마다 새로 읽습니다." },
    { k: "check", title: "값 확인", state: s(key === "ok", data), sub: "밴드 앱, 보호자 앱, 관제의 숫자가 같은지 견줍니다." },
  ];
}

const guideText = `[K-CARE] 밴드 연결 안내
1. Play 스토어에서 K-CARE 앱을 최신 버전으로 업데이트해 주세요.
2. Mi Fitness 앱 › 프로필 › 타사 데이터 › 헬스 커넥트에서 '연결'을 눌러 주세요.
3. K-CARE 앱 › 마이 › 밴드 연결에서 안내를 읽어 보시고, 동의하시면 연결됩니다.
동의하지 않으셔도 다른 서비스는 그대로 쓰실 수 있습니다.`;

// K-CARE 가 받은 값 — 보호자 앱 · 관제 상세와 같은 기록이다
function Values({ me }) {
  const [today, yday] = daySeries(me.days, 2).reverse();
  const night = [...me.days].reverse().find((d) => d.sleep_min);
  const hr = me.hours.filter((h) => h.hr_avg).slice(-3).reverse();
  const o2 = me.hours.filter((h) => h.o2_avg).slice(-3).reverse();
  const steps = (d) => (d.steps === null ? "없음" : d.steps.toLocaleString("ko-KR"));
  const at = (h) => {
    const d = new Date(h.hour);
    return `${d.toDateString() === new Date().toDateString() ? "" : `${d.getMonth() + 1}/${d.getDate()} `}${d.getHours()}시`;
  };
  return (
    <div className="mt-2">
      <KV k="걸음 수" v={`어제 ${steps(yday)}, 오늘 ${steps(today)}`} />
      <KV k="수면" v={night ? `${night.day.slice(5).replace("-", "/")} 아침, ${hm(night.sleep_min)} (${clock(night.sleep_start)}–${clock(night.sleep_end)})` : "없음"} />
      <KV k="심박수" v={hr.length ? hr.map((h) => `${at(h)} ${h.hr_min}–${h.hr_max}`).join(", ") : "최근 이틀 없음"} />
      <KV k="산소포화도" v={o2.length ? o2.map((h) => `${at(h)} 평균 ${h.o2_avg}% (최저 ${h.o2_min}%)`).join(", ") : "최근 이틀 없음"} />
      <KV k="마지막 측정" v={atText(me.link.lastDataAt)} />
    </div>
  );
}

const HINT = {
  steps: "어제 숫자로 견줍니다. 첫날이라 어제가 없으면, Mi Fitness 를 동기화하고 15~30분 뒤 오늘 숫자로 봅니다.",
  sleep: "K-CARE 는 깬 시간을 뺀 잠든 시간입니다. 잠든·일어난 시각도 함께 봅니다.",
  hr: "밴드 앱의 그 시간 값이 K-CARE 범위 안에 있으면 같음입니다.",
  o2: "그 시간대에 밴드가 잰 적이 없으면 기록 없음입니다.",
  app: "보호자 앱 › 활동·수면·워치 화면에 위와 같은 숫자가 보이는지 봅니다.",
};

function Check({ row, onSaved }) {
  const [v, setV] = useState({ loading: true });
  const [pick, setPick] = useState({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const at = row.link.lastSeenAt; // 새 기록을 받으면 값도 다시 읽는다
  useEffect(() => {
    let live = true;
    readBand(row.household, row.elderId).then((r) => live && setV(r));
    return () => {
      live = false;
    };
  }, [row.household, row.elderId, at]);
  const clean = cleanCheck(pick);
  const allPicked = CHECK_ITEMS.every(([k]) => pick[k]);
  const save = async () => {
    setBusy(true);
    setErr(null);
    const r = await saveBandCheck(row.elderId, clean);
    if (r.ok) await onSaved();
    setBusy(false);
    if (!r.ok) return setErr(errText(r.j.error));
    return setPick({});
  };
  return (
    <section className="mt-5" aria-label="값 확인">
      <h4 className="text-[14px] font-bold text-navy">K-CARE 가 받은 값</h4>
      {v.loading ? <Empty>읽는 중…</Empty> : v.failed ? <Note tone="warn">값을 불러오지 못했습니다. 새로고침해 주세요.</Note> : v.me ? <Values me={v.me} /> : <Empty>받은 값이 없습니다.</Empty>}
      <h4 className="mt-5 text-[14px] font-bold text-navy">밴드 앱 화면과 견주기</h4>
      {row.check && <p className="mt-1 text-[12px] leading-[1.7] text-muted">마지막 확인 {atText(row.check.at)}, {row.check.by}: {checkText(row.check.result)}</p>}
      <div className="mt-1 divide-y divide-navy/[.06]">
        {CHECK_ITEMS.map(([k, label]) => (
          <fieldset key={k} className="py-2.5">
            <legend className="float-left w-[112px] pt-1.5 text-[13px] font-bold text-navy">{label}</legend>
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(CHECK_RESULT).map((r) => (
                <Btn key={r} small ghost={pick[k] !== r} tone={pick[k] === r ? (r === "same" ? "ok" : r === "diff" ? "warn" : "muted") : "muted"} aria-pressed={pick[k] === r} aria-label={`${label} ${resultText(k, r)}`} onClick={() => setPick((p) => ({ ...p, [k]: r }))}>
                  {resultText(k, r)}
                </Btn>
              ))}
            </div>
            <p className="clear-left mt-1 text-[11px] leading-[1.6] text-muted">{HINT[k]}</p>
          </fieldset>
        ))}
      </div>
      {err && <p role="alert" className="mt-2 text-[12px] font-bold text-amber">{err}</p>}
      {allPicked && !clean && <p className="mt-2 text-[12px] text-muted">걸음·수면·심박·산소포화도 가운데 하나는 견줘야 남길 수 있습니다.</p>}
      <Btn className="mt-3 w-full" disabled={!clean || busy} onClick={save}>{busy ? "남기는 중…" : "확인 결과 남기기"}</Btn>
      <p className="mt-1.5 text-[11px] leading-[1.6] text-muted">같음·다름만 감사로그에 남습니다. 건강 숫자는 적지 않습니다.</p>
      <h4 className="mt-5 text-[14px] font-bold text-navy">값이 다를 때</h4>
      <ul className="mt-1 list-disc space-y-1 pl-4 text-[12px] leading-[1.7] text-ink">
        <li>K-CARE 가 늦음: Mi Fitness 를 열어 밴드와 동기화하고 15~30분 뒤 다시 봅니다.</li>
        <li>마지막으로 받은 때가 멈춤: K-CARE 앱을 지우고 다시 깔면 연결이 풀립니다. 어르신 휴대폰의 K-CARE 앱 › 마이 › 밴드 연결에서 다시 연결합니다. 받은 기록은 남습니다.</li>
        <li>걸음이 더 많음: 휴대폰이 센 걸음이 섞였을 수 있습니다. 헬스 커넥트의 데이터 소스 우선순위에서 Mi Fitness 를 맨 위로 둡니다.</li>
        <li>한 가지만 없음: Mi Fitness 와 K-CARE 양쪽의 헬스 커넥트 권한에서 그 항목이 켜져 있는지 봅니다.</li>
        <li>보호자 앱만 다름: 보호자 앱을 새로 고칩니다. 그래도 다르면 개발 쪽에 알려 주세요.</li>
      </ul>
    </section>
  );
}

function Detail({ row, stage, reload }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const ask = async () => {
    setBusy(true);
    const r = await askBand(row.elderId);
    await reload(); // 단계가 바뀐 뒤에 알린다 — 먼저 알리면 '연결 전'인 채로 한 번 더 누르게 된다
    setBusy(false);
    setMsg(r.ok ? { t: "어르신 앱 홈에 안내를 띄웠습니다" } : { t: errText(r.j.error), bad: true });
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(guideText);
      setMsg({ t: "안내 문구를 복사했습니다" });
    } catch (_) {
      setMsg({ t: "복사하지 못했습니다. 아래 문구를 직접 복사해 주세요.", bad: true, show: true });
    }
  };
  const l = row.link;
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Pill tone={stage.tone}>{stage.label}</Pill>
        {!l && row.askedAt && <span className="text-[12px] text-muted">요청 {atText(row.askedAt)}, {ASK_DAYS}일 동안 보입니다</span>}
      </div>
      <p className="mt-2 text-[13px] font-medium leading-[1.7] text-ink">{NEXT[stage.key]}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {!l && <Btn small disabled={busy} onClick={ask}>{row.askedAt ? "연결 요청 다시 보내기" : "연결 요청 보내기"}</Btn>}
        {HC_IN_STORE && <Btn small ghost onClick={copy}>안내 문구 복사</Btn>}
      </div>
      {msg && <p role="status" className={`mt-2 text-[12px] font-bold ${msg.bad ? "text-amber" : "text-navy"}`}>{msg.t}</p>}
      {msg?.show && <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-navy/[.04] p-3 text-[12px] leading-[1.7] text-ink">{guideText}</pre>}
      {l && (
        <div className="mt-3">
          <KV k="휴대폰·앱" v={`${l.device || "—"}, K-CARE ${l.appVersion || "—"}`} />
          <KV k="기록한 앱" v={[...new Set(l.sources.map(sourceName))].join(", ") || "아직 없음"} />
          <KV k="마지막 측정" v={atText(l.lastDataAt)} />
          <KV k="마지막으로 받은 때" v={atText(l.lastSeenAt)} />
        </div>
      )}
      <h4 className="mt-5 text-[14px] font-bold text-navy">연결 순서 (샤오미 밴드)</h4>
      <p className="mb-3 mt-0.5 text-[12px] text-muted">갤럭시 핏은 2, 3번을 Mi Fitness 대신 삼성헬스에서 합니다.</p>
      <Steps steps={stepsOf(stage.key)} />
      {l?.lastDataAt && <Check key={row.elderId} row={row} onSaved={async () => (await reload(), setMsg({ t: "확인 결과를 남겼습니다" }))} />}
    </>
  );
}

export default function Bands() {
  const c = useBandCenter();
  const [filter, setFilter] = useState(null);
  const [openId, setOpenId] = useState(null);
  const rows = c.elders.map((e) => ({ ...e, stage: linkStage(e) }));
  const groups = [
    ["before", "연결 전", (r) => !r.link, "muted"],
    ["trouble", "손볼 것", (r) => TROUBLE.includes(r.stage.key), "warn"],
    ["check", "값 확인 전", (r) => ["waiting", "unchecked"].includes(r.stage.key), "gold"],
    ["ok", "값 확인함", (r) => r.stage.key === "ok", "ok"],
  ];
  const hit = groups.find(([k]) => k === filter);
  const shown = hit ? rows.filter(hit[2]) : rows;
  const open = rows.find((r) => r.elderId === openId);
  return (
    <Panel>
      <PanelHead
        title="밴드 연결"
        sub="어르신 밴드 기록이 헬스 커넥트를 거쳐 K-CARE 에 들어오는지, 숫자가 같은지 확인합니다"
        right={<Btn ghost small onClick={c.reload}>새로고침</Btn>}
      />
      {c.error && <div className="mt-2" role="alert"><Note tone="warn">{errText(c.error)}</Note></div>}
      {c.status === "loading" && <div className="mt-3"><Empty>읽는 중…</Empty></div>}
      {c.status === "off" && <div className="mt-3"><Note tone="info">밴드 연결은 아직 켜지 않았습니다. Supabase 에서 supabase/health.sql 을 Run 하면 켜집니다.</Note></div>}
      {c.status === "ready" && (
        <>
          {!HC_IN_STORE && (
            <div className="mt-3">
              <Note tone="warn">밴드 연결이 되는 K-CARE 앱 1.1.0이 아직 스토어에 없습니다. 지금은 'K-CARE 시험' 앱을 깐 휴대폰만 연결됩니다. 고객에게는 1.1.0이 나온 뒤에 연결 요청을 보내 주세요.</Note>
            </div>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {groups.map(([k, label, fn, tone]) => {
              const n = rows.filter(fn).length;
              return <Stat key={k} label={label} value={n} unit="명" tone={n ? tone : "muted"} active={filter === k} onClick={() => setFilter(filter === k ? null : k)} />;
            })}
          </div>
          <div className="mt-3">
            <Note tone="info">건강정보 동의와 헬스 커넥트 권한은 어르신이 자기 휴대폰에서 해야 합니다. 관제는 연결 요청을 보내고, 들어온 값을 확인합니다. 실시간 기록이 아니므로 응급은 센서, SOS 로 봅니다.</Note>
          </div>
          <div className="mt-3">
            <Table
              cols={[
                { k: "name", label: "어르신", render: (r) => <><div className="font-bold text-navy">{r.name}</div><div className="text-[11px] text-muted">{r.family}</div></> },
                { k: "stage", label: "단계", render: (r) => <Pill tone={r.stage.tone}>{r.stage.label}</Pill> },
                { k: "device", label: "휴대폰, 기록한 앱", render: (r) => (r.link ? <span className="text-[12px]">{[r.link.device || "—", ...new Set(r.link.sources.map(sourceName))].join(", ")}</span> : "—") },
                { k: "data", label: "마지막 측정", render: (r) => <span className="font-num text-[12px]">{r.link ? atText(r.link.lastDataAt) : "—"}</span> },
                { k: "check", label: "값 확인", render: (r) => <span className="text-[12px]">{r.check ? `${atText(r.check.at)}, ${r.check.by}` : "—"}</span> },
              ]}
              rows={shown}
              rowKey={(r) => r.elderId}
              selected={openId}
              onRow={(r) => setOpenId(r.elderId)}
              empty={rows.length ? "해당하는 어르신이 없습니다." : "사용 중인 어르신 계정이 없습니다. 가족 관리에서 가입 코드를 보내 주세요."}
            />
          </div>
        </>
      )}
      <Drawer open={!!open} onClose={() => setOpenId(null)} title={`${open?.name || ""} 님 밴드`} sub={open?.family}>
        {open && <Detail key={open.elderId} row={open} stage={open.stage} reload={c.reload} />}
      </Drawer>
    </Panel>
  );
}
