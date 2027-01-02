// 밴드 연결 (2026-12-22) — 어르신이 동의하고, 이 휴대폰의 헬스 커넥트 기록을 가족 · 관제와 나누기 시작하는 화면.
//   동의 → 1회용 코드 → 안드로이드 앱의 연결 화면(HealthLinkActivity) → 헬스 커넥트 권한 → 돌아오면 '연결됨'
// 어르신 마이 › 밴드 연결이 여기로 잇는다. 앱 1.1.0 부터 된다 — 예전 앱 · 웹에서는 업데이트 안내만 보인다 (lib/app-mode.js hcMode).
// 가구 기록을 쓰지 않는 화면이다 (standalone).
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import AreaShell, { ShellLinks } from "../components/AreaShell";
import { useAuth } from "../lib/auth";
import { HC_IN_STORE, hcMode, linkAppUrl } from "../lib/app-mode";
import { HEALTH_CONSENT, LINK_STATUS, QUIET_HOURS, atText, daySeries, isQuiet, sourceName, vitals24, vitalsHint } from "../lib/health";
import { askLinkCode, unlinkHealth, useHealth } from "../lib/health-client";
import { ROLE_HOME } from "../lib/roles";

BandPage.standalone = true;

const PLAY = "https://play.google.com/store/apps/details?id=com.kcarelife.app";
const ERR = {
  "too-many": "여러 번 누르셨습니다. 10분 뒤에 다시 해 주세요.",
  "login-required": "로그인이 만료됐습니다. 다시 로그인해 주세요.",
  "elder-only": "어르신 아이디로 로그인해야 연결할 수 있습니다.",
  network: "서버에 연결하지 못했습니다. 인터넷을 확인하고 다시 해 주세요.",
};
const errText = (c) => ERR[c] || "처리하지 못했습니다. 잠시 뒤 다시 해 주세요.";
const big = "flex min-h-[58px] w-full items-center justify-center rounded-2xl px-4 text-center text-[19px] font-black";
const P = ({ children }) => <p className="mt-2 text-[17px] leading-[1.7] text-ink">{children}</p>;

// 밴드를 읽는 앱의 이름 — 1.1.0 이 스토어에 나오기 전에는 시험용 앱뿐이다 (아이콘 이름이 다르다)
const HC_APP = HC_IN_STORE ? "최신 버전 K-CARE 앱" : "'K-CARE 시험' 앱";

function Update() {
  if (!HC_IN_STORE)
    return (
      <>
        <h2 className="text-[20px] font-black text-navy">지금 쓰시는 앱에서는 아직 연결할 수 없습니다</h2>
        <P>밴드 연결은 K-CARE 앱 1.1.0부터 됩니다. 새 앱은 아직 Play 스토어에 나오지 않았습니다. 나오면 알려 드리겠습니다. 지금 하실 일은 없습니다.</P>
      </>
    );
  return (
    <>
      <h2 className="text-[20px] font-black text-navy">휴대폰의 K-CARE 앱에서 연결합니다</h2>
      <P>밴드가 연결된 안드로이드 휴대폰에서 K-CARE 앱을 최신 버전으로 업데이트한 뒤, 앱의 마이 › 밴드 연결을 눌러 주세요.</P>
      <a href={PLAY} className={`${big} mt-4 bg-navy text-white`}>Play 스토어 열기</a>
    </>
  );
}

function Consent({ mode, again }) {
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [url, setUrl] = useState(null);
  const go = async () => {
    setBusy(true);
    setErr(null);
    const r = await askLinkCode(HEALTH_CONSENT.version);
    setBusy(false);
    if (!r.ok) return setErr(errText(r.j.error));
    const u = linkAppUrl(r.j.code, mode, window.location.origin);
    setUrl(u);
    window.location.href = u; // 바로 열리지 않으면 아래 단추로 연다
    return undefined;
  };
  if (url)
    return (
      <>
        <h2 className="text-[20px] font-black text-navy">연결 화면을 열었습니다</h2>
        <P>앱 화면에서 이름을 확인하고 헬스 커넥트 권한을 모두 허용해 주세요. 끝나면 이 화면으로 돌아옵니다.</P>
        <a href={url} className={`${big} mt-4 bg-navy text-white`}>연결 화면이 안 열리면 누르세요</a>
        <button type="button" onClick={() => setUrl(null)} className="mt-3 min-h-[44px] w-full text-[16px] font-bold text-navy underline underline-offset-4">
          처음부터 다시 하기 (10분이 지났을 때)
        </button>
      </>
    );
  return (
    <>
      <h2 className="text-[20px] font-black text-navy">{again ? "다시 연결하기" : HEALTH_CONSENT.title}</h2>
      <dl className="mt-3 divide-y divide-navy/10">
        {HEALTH_CONSENT.rows.map(([k, v]) => (
          <div key={k} className="py-2.5">
            <dt className="text-[15px] font-bold text-muted">{k}</dt>
            <dd className="mt-0.5 text-[17px] leading-[1.6] text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-[16px] leading-[1.7] text-ink">
        {HEALTH_CONSENT.refuse} 진단이나 응급 감지에는 쓰지 않습니다. 자세한 것은{" "}
        <Link href="/privacy" className="font-bold underline underline-offset-4">개인정보 처리방침</Link>에 있습니다.
      </p>
      <label className="mt-4 flex min-h-[52px] items-center gap-3 rounded-2xl bg-navy/[.05] px-4 py-3 text-[18px] font-bold text-navy">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="h-6 w-6 flex-none accent-[#1B2340]" />
        읽었고, 동의합니다
      </label>
      {err && <p role="alert" className="mt-3 text-[16px] font-bold text-amber">{err}</p>}
      <button type="button" disabled={!agree || busy} onClick={go} className={`${big} mt-4 bg-navy text-white disabled:opacity-40`}>
        {busy ? "준비하는 중…" : "동의하고 연결하기"}
      </button>
    </>
  );
}

// 다시 연결 — 앱을 다시 깔았거나 휴대폰을 바꾸면 기기 토큰이 없어 기록이 멈춘다. 받은 기록은 지우지 않는다 (서버는 새 토큰으로 바꾸기만 한다)
function Again({ mode, quiet }) {
  const [open, setOpen] = useState(false);
  // 지금 연 앱 · 브라우저는 밴드를 읽지 못한다 — 어느 앱에서 해야 하는지 말한다 (한 번 연결하면 스토어 1.0.0 앱에도 이 화면으로 오는 메뉴가 보인다 · 2027-01-02)
  if (!mode) return <P>지금 여신 화면에서는 밴드를 연결할 수 없습니다. {quiet ? "다시 연결하려면" : "기록이 안 오면"} 밴드를 연결한 휴대폰에서 {HC_APP}의 마이 › 밴드 연결을 열어 주세요.</P>;
  if (open)
    return (
      <div className="mt-4 border-t border-navy/10 pt-4">
        <Consent mode={mode} again />
      </div>
    );
  return (
    <button type="button" onClick={() => setOpen(true)} className={quiet ? `${big} mt-4 bg-navy text-white` : "mt-4 min-h-[48px] w-full text-[16px] font-bold text-navy underline underline-offset-4"}>
      {quiet ? "다시 연결하기" : "기록이 안 오면 다시 연결하기"}
    </button>
  );
}

function Linked({ me, mode, reload }) {
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const t = daySeries(me.days, 1)[0];
  const v = vitals24(me.hours);
  const hint = vitalsHint(me, "이 휴대폰");
  const on = me.link.status === "ok";
  const quiet = on && isQuiet(me.link);
  const from = [...new Set(me.link.sources.map(sourceName))].join(", ");
  const rows = [
    ["상태", quiet ? "새 기록이 오지 않음" : LINK_STATUS[me.link.status]?.label || "확인 필요"],
    ["마지막 측정", atText(me.link.lastDataAt)],
    ["마지막으로 받은 때", me.link.lastSeenAt ? atText(me.link.lastSeenAt) : "첫 기록을 기다리는 중"],
    ["오늘 걸음", t.steps === null ? "아직 없음" : `${t.steps.toLocaleString("ko-KR")}걸음`],
    ["어젯밤 수면", t.row?.sleep_min ? `${Math.floor(t.row.sleep_min / 60)}시간 ${t.row.sleep_min % 60}분` : "아직 없음"],
    ["심박수 (24시간)", v.hr ? `평균 ${v.hr.avg}` : "없음"],
    ["산소포화도 (24시간)", v.o2 ? `평균 ${v.o2.avg}%` : "없음"],
    ...(from ? [["기록한 앱", from]] : []),
    ...(me.link.device ? [["연결한 휴대폰", me.link.device]] : []),
  ];
  const cut = async () => {
    setBusy(true);
    setErr(null);
    const r = await unlinkHealth(me.elderId);
    setBusy(false);
    if (!r.ok) return setErr(errText(r.j.error));
    return reload();
  };
  return (
    <>
      <h2 className="text-[20px] font-black text-navy">{quiet ? "휴대폰에서 새 기록이 오지 않습니다" : "밴드가 연결되어 있습니다"}</h2>
      {quiet && <P>{QUIET_HOURS}시간 넘게 받은 것이 없습니다. K-CARE 앱을 지우고 다시 깔았거나 휴대폰을 바꾸셨다면 다시 연결해 주세요. 지금까지 받은 기록은 그대로 남습니다.</P>}
      <dl className="mt-3 divide-y divide-navy/10">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-3 py-2.5">
            <dt className="flex-none text-[16px] font-bold text-muted">{k}</dt>
            <dd className="min-w-0 text-right text-[17px] font-bold text-ink [overflow-wrap:anywhere]">{v}</dd>
          </div>
        ))}
      </dl>
      {hint && <p className="mt-3 rounded-2xl bg-navy/[.05] px-4 py-3 text-[17px] font-bold leading-[1.6] text-navy">{hint}</p>}
      {on && <Again mode={mode} quiet={quiet} />}
      {!on && (
        <div className="mt-4 border-t border-navy/10 pt-4">
          {mode ? <Consent mode={mode} again /> : <Again quiet />}
        </div>
      )}
      {err && <p role="alert" className="mt-3 text-[16px] font-bold text-amber">{err}</p>}
      {ask ? (
        <div className="mt-4 rounded-2xl bg-navy/[.05] p-4">
          <p className="text-[17px] font-bold leading-[1.6] text-navy">연결을 끊으면 지금까지 받은 걸음·수면·심박·산소포화도 기록이 모두 지워집니다. 되돌릴 수 없습니다.{!mode && " 이 화면에서는 다시 연결할 수도 없습니다."}</p>
          <button type="button" disabled={busy} onClick={cut} className={`${big} mt-3 bg-navy text-white disabled:opacity-40`}>{busy ? "지우는 중…" : "끊고 기록 지우기"}</button>
          <button type="button" onClick={() => setAsk(false)} className="mt-2 min-h-[48px] w-full text-[17px] font-bold text-navy">그대로 두기</button>
        </div>
      ) : (
        <button type="button" onClick={() => setAsk(true)} className="mt-4 min-h-[48px] w-full text-[16px] font-bold text-navy underline underline-offset-4">
          연결 끊기 (동의 철회)
        </button>
      )}
    </>
  );
}

export default function BandPage() {
  const router = useRouter();
  const auth = useAuth();
  const user = auth.user;
  const health = useHealth({ on: user?.role === "elder" });
  const [mode, setMode] = useState(null);
  useEffect(() => setMode(hcMode()), []);
  const me = health.elders.find((e) => e.elderId === user?.id);

  let body;
  if (auth.status === "loading") body = <P>확인하는 중입니다…</P>;
  else if (!user?.household || user.role !== "elder")
    body = (
      <>
        <h2 className="text-[20px] font-black text-navy">어르신 아이디로 로그인해 주세요</h2>
        <P>건강정보는 어르신 본인이 동의해야 나눌 수 있습니다. 밴드가 연결된 휴대폰의 K-CARE 앱에서 어르신 아이디로 로그인한 뒤 마이 › 밴드 연결을 눌러 주세요.</P>
        {!user && <Link href="/login?callbackUrl=%2Fband" className={`${big} mt-4 bg-navy text-white`}>로그인</Link>}
      </>
    );
  else if (health.loading) body = <P>확인하는 중입니다…</P>;
  else if (health.failed) body = <P>{ERR.network}</P>;
  else if (!health.ready) body = <P>밴드 연결은 아직 준비 중입니다. 열리면 알려 드리겠습니다.</P>;
  else if (me) body = <Linked me={me} mode={mode} reload={health.reload} />;
  else if (router.query.update || !mode) body = <Update />;
  else body = <Consent mode={mode} />;

  return (
    <AreaShell
      bare
      title="밴드 연결"
      lead="밴드가 잰 걸음·수면·심박·산소포화도를 가족과 K-CARE 관제가 함께 봅니다."
      below={<ShellLinks links={[[ROLE_HOME[user?.role] || "/login", user ? "내 화면으로 돌아가기" : "로그인 화면으로"]]} center />}
    >
      {body}
    </AreaShell>
  );
}
