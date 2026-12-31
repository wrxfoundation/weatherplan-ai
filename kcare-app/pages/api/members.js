// 관제 센터 회원 · 권한 (2026-10-06) — 그 센터 관제(ops)만. 다른 센터 회원은 보이지도 바뀌지도 않는다.
//
//   GET    /api/members                    { center: { id, name, joinCode }, members: [...], families: [...] | null, audit: [...] }
//   PATCH  /api/members  { id, action, role, household }
//          action: approve(role 선택) · reject · role(role) · suspend · activate · delete · move(household — 다른 가족으로)
//                  · password(임시 비밀번호 발급 → 응답에 { tempPassword } 한 번만 · 2026-11-18)
//   POST   /api/members  { action: "rotate-code" }   가입 코드 바꾸기 → { joinCode } (옛 코드는 바로 막힌다)
//   POST   /api/members  { action: "add-shop", name, loginId }   쇼핑몰 담당 계정 만들기 → { member, tempPassword } (한 번만 · 2027-01-01)
//          센터 관리자(ops1~3)만. 이 계정의 정지 · 삭제 · 임시 비밀번호도 센터 관리자만 하고, 역할은 바꾸지 않는다 (lib/centers.js SHOP_ROLE)
//
// 바꾼 것은 account_audit 에 남기고 센터 가구 활동 기록(관제 감사로그)에도 한 줄 남긴다.
// 자기 자신은 바꿀 수 없다 (실수로 자기 권한을 잃지 않게). 테스트 계정(비밀번호 해시가 없는 계정)도 바꾸지 않는다.
// 관제 역할을 주거나 빼는 일 · 관제 회원의 정지 · 다시 사용은 센터 관리자(ops1~3)만 한다 (2026-10-06 점검:
// 관제 회원 한 명이 관제 계정을 계속 만들거나 다른 관제를 모두 정지시킬 수 있었다).
// 역할 · 정지는 상대가 다음에 서버를 부를 때(15초 안) 적용된다 — 역할이 바뀌면 다시 로그인해야 한다.
// 계정 삭제(2026-11-12 요청)는 되돌릴 수 없어 센터 관리자(ops1~3)만 한다. 승인 대기는 거절한 뒤에 지운다.
// 계정 줄만 지운다 — 그 회원이 남긴 기록과 권한 변경 기록은 남고(지운 사실도 한 줄 남긴다), 같은 아이디로 다시 가입할 수 있다.
// 가족 옮기기(2026-11-12 · lib/families.js) — 어르신 · 보호자를 그 센터의 다른 가족으로. 기록은 가족에 남고 사람만 옮긴다.
// 옮긴 회원은 다음에 서버를 부를 때(15초 안) 멈추고, 다시 로그인하면 새 가족의 기록이 열린다.
import { getServerSession } from "next-auth/next";
import { authOptions } from "./auth/[...nextauth]";
import { authConfigured } from "../../lib/auth-server";
import { dbConfigured, dbErrorCode } from "../../lib/db";
import { ALL_ROLES, CENTERS, SHOP_ROLE, areaOfRole, centerOfHousehold, checkLoginId, isFamilyRole } from "../../lib/centers";
import { familyNames, familyRow, forgetFamilyAccess } from "../../lib/families";
import { eraseHealthIfAny } from "../../lib/health-server";
import { activityLine, audit, auditList, centerRow, createMember, deleteMember, forgetMember, getMember, listMembers, loginIdTaken, memberStillValid, patchMember, secOf, setJoinCode, setPassword } from "../../lib/members";
import { hashPassword, newJoinCode, newTempPassword } from "../../lib/password";
import { ROLE_LABEL, isCenterOwner } from "../../lib/test-accounts";
import { sameSiteJson } from "../../lib/http";

// 그 회원이 속한 가족 — 어르신 · 보호자만 (직원은 가족에 속하지 않는다). 번호가 이 센터 것이 아니면 첫 가족
const homeOf = (m, center) => (isFamilyRole(m.role) ? (centerOfHousehold(m.household_id)?.id === center.id ? m.household_id : center.household) : null);

// 관제 화면으로 내보내는 회원 한 줄 — 비밀번호 해시는 애초에 읽지 않는다 (lib/members.js MEMBER_COLS)
const view = (m, center) => ({
  id: m.id,
  household: homeOf(m, center),
  // 역할과 상관없이 계정에 적힌 가족 — 직원을 어르신 · 보호자로 바꾸면 이 가족에 들어간다 (화면이 미리 알려 준다)
  home: centerOfHousehold(m.household_id)?.id === center.id ? m.household_id : center.household,
  loginId: m.login_id || null,
  name: m.name,
  role: m.role,
  requestedRole: m.requested_role || null,
  area: areaOfRole(m.role),
  status: m.status || "active",
  phone: m.phone || null,
  // 보안 표시(profile.sec)는 화면으로 보내지 않는다 — 임시 비밀번호 상태인지만 알려 준다
  profile: m.profile && typeof m.profile === "object" ? Object.fromEntries(Object.entries(m.profile).filter(([k]) => k !== "sec")) : null,
  tempPassword: !!secOf(m.profile).temp,
  member: m.provider === "member",
  createdAt: m.created_at,
  approvedBy: m.approved_by || null,
  approvedAt: m.approved_at || null,
  lastLoginAt: m.last_login_at || null,
});

const has = (o, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k);
const NEXT = {
  approve: (m) => m.status === "pending",
  reject: (m) => m.status === "pending",
  suspend: (m) => m.status === "active",
  activate: (m) => m.status === "suspended" || m.status === "rejected",
  role: (m) => m.status !== "rejected",
  delete: (m) => m.status !== "pending",
  move: (m) => m.status !== "rejected",
  // 임시 비밀번호 발급 (2026-11-18) — 비밀번호를 잊은 회원. 사용 중인 계정만 (대기 · 거절 · 정지 계정은 어차피 로그인하지 못한다)
  password: (m) => m.status === "active",
};
const ACTION_TEXT = { approve: "가입 승인", reject: "가입 거절", suspend: "사용 정지", activate: "다시 사용", role: "역할 변경", delete: "계정 삭제", move: "가족 옮김", password: "임시 비밀번호 발급" };

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!authConfigured()) return res.status(401).json({ error: "login-required" });
  const session = await getServerSession(req, res, authOptions);
  const user = session?.user;
  if (!user?.household) return res.status(401).json({ error: "login-required" });
  if (user.role !== "ops") return res.status(403).json({ error: "ops-only" });
  const center = CENTERS[user.center];
  if (!center) return res.status(403).json({ error: "no-center" });
  if (!dbConfigured()) return res.status(503).json({ error: "db-not-configured" });

  try {
    const still = await memberStillValid(user);
    if (!still.ok) return res.status(401).json({ error: still.reason });
    if (req.method !== "GET" && !sameSiteJson(req)) return res.status(415).json({ error: "json-only" });
    const owner = isCenterOwner(user.id, center.id);

    if (req.method === "GET") {
      const [row, members, log] = await Promise.all([centerRow(center.id), listMembers(center.id), auditList(center.id)]);
      // 가족 이름 — 표에 가족 칸이 아직 없으면(families.sql 실행 전) null: 화면은 예전처럼 한 가족으로 보인다
      let families = null;
      try {
        families = await familyNames(center.id);
      } catch (e) {
        if (dbErrorCode(e) !== "schema-missing") throw e;
      }
      return res.status(200).json({
        center: { id: center.id, name: row?.name || center.name, joinCode: row?.join_code || null },
        me: user.id,
        owner,
        members: members.map((m) => view(m, center)),
        families,
        audit: log,
      });
    }

    // 쇼핑몰 담당 계정 만들기 — 가입 신청 · 승인 없이 바로 쓸 수 있는 계정이라 센터 관리자만. 비밀번호는 임시로 만들어 이 응답에 한 번만
    // 싣고, 담당자는 처음 로그인할 때 새 비밀번호를 정한다. 가구 칸은 비워 둔다 — 어느 가족에도 속하지 않는다
    if (req.method === "POST" && req.body?.action === "add-shop") {
      if (!owner) return res.status(403).json({ error: "owner-only", message: "쇼핑몰 담당 계정은 센터 관리자만 만들 수 있습니다" });
      const name = typeof req.body.name === "string" ? req.body.name.trim().slice(0, 20) : "";
      const loginId = typeof req.body.loginId === "string" ? req.body.loginId.trim().slice(0, 40).toLowerCase() : "";
      const fields = {};
      if (name.length < 2) fields.name = "이름을 2자 이상 적어 주세요";
      const idErr = checkLoginId(loginId);
      if (idErr) fields.loginId = idErr;
      if (Object.keys(fields).length) return res.status(400).json({ error: "invalid", fields });
      const taken = () => res.status(409).json({ error: "taken", fields: { loginId: "이미 쓰는 아이디입니다" } });
      if (await loginIdTaken(loginId)) return taken();
      const temp = newTempPassword();
      const now = new Date().toISOString();
      try {
        await createMember({
          id: loginId,
          login_id: loginId,
          name,
          role: SHOP_ROLE,
          requested_role: SHOP_ROLE,
          status: "active",
          profile: { sec: { temp: true, pwAt: now } },
          center_id: center.id,
          household_id: null,
          password_hash: await hashPassword(temp),
          provider: "member",
          is_test: true,
          approved_by: user.id,
          approved_at: now,
          first_login_at: null,
          last_login_at: null,
        });
      } catch (e) {
        if (String(e.code) === "23505") return taken(); // 그 사이 같은 아이디로 가입했다
        throw e;
      }
      forgetMember(loginId); // 지웠던 아이디를 다시 만든 경우 — 기억해 둔 옛 상태를 버린다
      await audit({ center_id: center.id, account_id: loginId, actor_id: user.id, action: "add-shop", before: null, after: { role: SHOP_ROLE, status: "active" } });
      await activityLine(center.household, user.id, user.role, "memberAdmin", `쇼핑몰 담당 계정 만듦 — ${name} (${loginId})`);
      const m = await getMember(loginId);
      return res.status(201).json({ member: m ? view(m, center) : null, tempPassword: temp });
    }

    if (req.method === "POST") {
      if (req.body?.action !== "rotate-code") return res.status(400).json({ error: "invalid-request" });
      let code = null;
      for (let i = 0; i < 5 && !code; i++) {
        try {
          code = await setJoinCode(center.id, newJoinCode());
        } catch (e) {
          if (String(e.code) !== "23505") throw e; // 다른 센터 코드와 겹침 — 다시 뽑는다
        }
      }
      if (!code) return res.status(502).json({ error: "code-failed" });
      await audit({ center_id: center.id, account_id: null, actor_id: user.id, action: "join-code", before: null, after: null });
      await activityLine(center.household, user.id, user.role, "memberAdmin", "가입 코드를 새로 만듦 (옛 코드는 더 쓸 수 없음)");
      return res.status(200).json({ joinCode: code });
    }

    if (req.method === "PATCH") {
      const { id, action, role, household } = req.body || {};
      if (typeof id !== "string" || !has(NEXT, action)) return res.status(400).json({ error: "invalid-request" });
      if (id === user.id) return res.status(400).json({ error: "self", message: "자기 계정은 바꿀 수 없습니다" });
      const m = await getMember(id);
      if (!m || m.center_id !== center.id) return res.status(404).json({ error: "not-found" });
      if (m.provider !== "member") return res.status(400).json({ error: "test-account", message: "테스트 계정은 바꿀 수 없습니다" });
      if (!NEXT[action](m)) return res.status(409).json({ error: "bad-state", message: "지금 상태에서는 할 수 없는 일입니다" });
      const nextRole = action === "approve" || action === "role" ? role || m.role : m.role;
      if (nextRole !== m.role && (nextRole === SHOP_ROLE || m.role === SHOP_ROLE)) return res.status(400).json({ error: "shop-role", message: "쇼핑몰 담당 계정은 역할을 바꾸지 않습니다" });
      if (!ALL_ROLES.includes(nextRole) && nextRole !== SHOP_ROLE) return res.status(400).json({ error: "bad-role" });
      if (action === "role" && nextRole === m.role) return res.status(400).json({ error: "same-role" });
      if (!owner && (m.role === "ops" || nextRole === "ops" || m.role === SHOP_ROLE))
        return res.status(403).json({ error: "owner-only", message: "관제 회원과 쇼핑몰 담당 계정은 센터 관리자만 바꿀 수 있습니다" });

      // 지우기 — 센터 관리자만. 지운 사실은 권한 변경 기록(이름을 같이 적어 둔다 — 계정 줄이 없어지므로)과 감사로그에 남긴다
      if (action === "delete") {
        if (!owner) return res.status(403).json({ error: "owner-only-delete", message: "계정 삭제는 센터 관리자만 할 수 있습니다" });
        if (m.role === "elder") await eraseHealthIfAny(m.id); // 밴드 건강 기록(민감정보)부터 — 못 지우면 계정 삭제도 멈춘다
        const n = await deleteMember(m.id, center.id);
        forgetMember(m.id);
        if (!n) return res.status(409).json({ error: "bad-state", message: "지금 상태에서는 할 수 없는 일입니다" });
        await audit({ center_id: center.id, account_id: m.id, actor_id: user.id, action: "delete", before: { role: m.role, status: m.status, name: m.name }, after: null });
        await activityLine(homeOf(m, center) || center.household, user.id, user.role, "memberAdmin", `${ACTION_TEXT.delete} — ${m.name} (${m.login_id || m.id}) · ${ROLE_LABEL[m.role]}`);
        return res.status(200).json({ member: null, deleted: m.id });
      }

      // 임시 비밀번호 발급 — 비밀번호를 잊은 회원에게. 관제가 전화로 본인을 확인한 뒤 누른다 (화면이 그렇게 안내한다).
      // 임시 비밀번호는 이 응답에 한 번만 싣는다 — 저장하는 것은 해시뿐이고, 기록(권한 변경 기록 · 감사로그)에는 발급 사실만 남긴다.
      // 그 회원은 임시 비밀번호로 로그인하면 새 비밀번호를 정해야 하고, 그 전에 로그인해 있던 기기는 모두 다시 로그인해야 한다
      if (action === "password") {
        const temp = newTempPassword();
        const after = await setPassword(m.id, await hashPassword(temp), { temp: true });
        forgetMember(m.id);
        if (!after) return res.status(409).json({ error: "bad-state", message: "지금 상태에서는 할 수 없는 일입니다" });
        await audit({ center_id: center.id, account_id: m.id, actor_id: user.id, action: "password-reset", before: null, after: null });
        await activityLine(homeOf(m, center) || center.household, user.id, user.role, "memberAdmin", `${ACTION_TEXT.password} — ${m.name} (${m.login_id || m.id}) · ${ROLE_LABEL[m.role]}`);
        return res.status(200).json({ member: view(after, center), tempPassword: temp });
      }

      // 가족 옮기기 — 어르신 · 보호자만, 이 센터의 가족으로만
      if (action === "move") {
        if (!isFamilyRole(m.role)) return res.status(400).json({ error: "not-family-role", message: "가족은 어르신 · 보호자만 옮길 수 있습니다" });
        const from = homeOf(m, center);
        if (typeof household !== "string" || centerOfHousehold(household)?.id !== center.id) return res.status(400).json({ error: "bad-family" });
        if (household === from) return res.status(400).json({ error: "same-family", message: "이미 그 가족입니다" });
        if (household !== center.household && !(await familyRow(household))) return res.status(404).json({ error: "family-not-found" });
        // 밴드 기록은 앞 가족에게 보이려고 동의한 것이다 — 옮기기 전에 지운다. 새 가족에서 다시 연결한다 (2026-12-22)
        if (m.role === "elder") await eraseHealthIfAny(m.id);
        const moved = await patchMember(m.id, { household_id: household });
        forgetMember(m.id);
        forgetFamilyAccess();
        await audit({ center_id: center.id, account_id: m.id, actor_id: user.id, action: "move", before: { household: from }, after: { household } });
        const line = `${ACTION_TEXT.move} — ${m.name} (${m.login_id || m.id}) · ${ROLE_LABEL[m.role]}`;
        await activityLine(from, user.id, user.role, "memberAdmin", `${line} · 다른 가족으로 나감`);
        await activityLine(household, user.id, user.role, "memberAdmin", `${line} · 이 가족으로 들어옴`);
        return res.status(200).json({ member: moved ? view(moved, center) : null });
      }

      const now = new Date().toISOString();
      const fields =
        action === "approve"
          ? { status: "active", role: nextRole, approved_by: user.id, approved_at: now }
          : action === "reject"
            ? { status: "rejected", approved_by: user.id, approved_at: now }
            : action === "suspend"
              ? { status: "suspended" }
              : action === "activate"
                ? { status: "active", ...(m.status === "rejected" ? { approved_by: user.id, approved_at: now } : {}) }
                : { role: nextRole };
      // 직원 역할이 되면 계정에 적힌 가족 번호를 센터 첫 가족으로 되돌린다 (2026-11-18 점검 — 가족 가입 코드로 들어온 사람을
      // 컨시어지 등으로 승인 · 변경하면 그 가족 번호가 직원 계정에 남아, 보이지 않는 구성원 때문에 빈 가족을 지울 수 없었다)
      if ((action === "approve" || action === "role") && !isFamilyRole(nextRole) && m.household_id !== center.household) fields.household_id = center.household;
      if (action === "role" && m.role === "elder") await eraseHealthIfAny(m.id); // 어르신이 아니게 되면 밴드 연결도 끝난다
      const after = await patchMember(m.id, fields);
      if (fields.household_id) forgetFamilyAccess();
      forgetMember(m.id);
      await audit({
        center_id: center.id,
        account_id: m.id,
        actor_id: user.id,
        action,
        before: { role: m.role, status: m.status },
        after: { role: after?.role ?? nextRole, status: after?.status ?? fields.status ?? m.status },
      });
      const roleNote = nextRole !== m.role ? ` · ${ROLE_LABEL[m.role]} → ${ROLE_LABEL[nextRole]}` : ` · ${ROLE_LABEL[nextRole]}`;
      // 어르신 · 보호자의 일은 그 가족의 기록에, 직원의 일은 센터 첫 가족의 기록에 남긴다
      await activityLine(homeOf(m, center) || center.household, user.id, user.role, "memberAdmin", `${ACTION_TEXT[action]} — ${m.name} (${m.login_id || m.id})${roleNote}`);
      return res.status(200).json({ member: after ? view(after, center) : null });
    }

    res.setHeader("Allow", "GET, POST, PATCH");
    return res.status(405).json({ error: "method-not-allowed" });
  } catch (e) {
    const code = dbErrorCode(e);
    console.error("[members]", code);
    return res.status(code === "schema-missing" ? 503 : 502).json({ error: code });
  }
}
