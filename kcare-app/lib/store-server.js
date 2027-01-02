// 쇼핑몰 상품 — 서버 쪽 (2026-12-31 "쇼핑몰은 관리자 기능을 따로 만들어서 상품명 · 설명 · 가격 등을 자체적으로 관리하게").
// 상품 표(supabase/products.sql)를 읽고 고친다. 고객 화면 · 결제 금액 · 관리 화면이 모두 여기를 거친다.
//
//   · 표를 아직 만들지 않았거나 서버 저장이 없는 배포(시연) → 코드에 있는 기본 목록 (lib/store.js DEFAULT_PRODUCTS)
//   · 표는 있는데 못 읽었다 → 오류. 기본 목록으로 대신하지 않는다 — 고쳐 둔 가격과 다른 값으로 팔거나 결제하면 안 된다
//   · 상품은 센터마다가 아니라 앱 전체에 한 벌이다
import crypto from "crypto";
import { db, dbConfigured, dbErrorCode } from "./db";
import { SHOP_ROLE } from "./centers";
import { DEFAULT_PRODUCTS, PRODUCT_FACTS, PRODUCT_STATUS } from "./store";

const FACT_KEYS = PRODUCT_FACTS.map(([k]) => k);
// 목록에는 사진 자체를 싣지 않는다 — 있는지만 보고 주소(/api/store/image)로 따로 받는다. 상품이 늘어도 목록이 가볍다
const COLS = ["id", "name", "effect", "price", "status", "sort", ...FACT_KEYS, "version", "updated_at", "updated_by"].join(",");
const LOG_ROWS = 60;

const fail = (error, status) => Object.assign(error, { status: error.status || status });
export const imageUrl = (id, version) => `/api/store/image?id=${encodeURIComponent(id)}&v=${version}`;

// 관리 화면에서 고칠 수 있는 사람 — 센터 관리자(ops1 · ops2 · ops3)와 그가 만든 쇼핑몰 담당 계정(2027-01-01).
// 승인된 관제 회원 · 테스트 관제는 보기만 한다 (테스트 관제 비밀번호는 테스터가 같이 쓴다 — 고객이 보는 가격을 바꾸게 두지 않는다)
const isShopManager = (user) => user?.role === SHOP_ROLE && user?.provider === "member";
export const canEditStore = (user) => (user?.role === "ops" && user?.provider === "center") || isShopManager(user);
// 관리 화면용 목록을 볼 수 있는 사람 — 관제와 쇼핑몰 담당. 쇼핑몰 담당의 세션에는 가구가 없다 (고객 기록을 열지 않는 계정)
export const canOpenStoreAdmin = (user) => (!!user?.household && user.role === "ops") || isShopManager(user);

async function rowsOf(client) {
  const { data, error, status } = await client.from("store_products").select(COLS).order("sort", { ascending: true }).order("id", { ascending: true });
  if (error) throw fail(error, status);
  const rows = data || [];
  // 사진이 있는 상품만 따로 묻는다
  const pics = await client.from("store_products").select("id").not("image", "is", null);
  if (pics.error) throw fail(pics.error, pics.status);
  const has = new Set((pics.data || []).map((r) => r.id));
  return rows.map((r) => ({ ...r, image: has.has(r.id) ? imageUrl(r.id, r.version) : null }));
}

// 지금 상품 목록 — { source: "db" | "default", products }. 표가 있는데 읽지 못하면 던진다
export async function readCatalog() {
  if (!dbConfigured()) return { source: "default", products: DEFAULT_PRODUCTS };
  try {
    return { source: "db", products: await rowsOf(db()) };
  } catch (e) {
    if (dbErrorCode(e) === "schema-missing") return { source: "default", products: DEFAULT_PRODUCTS };
    throw e;
  }
}

// 고객 화면으로 나가는 칸만 — 숨긴 상품 · 누가 고쳤는지는 뺀다
export const publicProduct = (p) => ({
  id: p.id,
  name: p.name,
  effect: p.effect || null,
  price: p.status === "sale" ? p.price : null,
  status: p.status,
  image: p.image || null,
  ...Object.fromEntries(FACT_KEYS.map((k) => [k, p[k] || null])),
});

export async function readLog(client = db()) {
  const { data, error, status } = await client.from("store_product_log").select("id, at, product_id, by_name, field, before, after").order("id", { ascending: false }).limit(LOG_ROWS);
  if (error) throw fail(error, status);
  return data || [];
}

const FIELDS = ["name", "effect", "price", "status", ...FACT_KEYS];
const say = (field, v) => (v === null || v === undefined || v === "" ? null : field === "status" ? PRODUCT_STATUS[v] || String(v) : String(v));

async function writeLog(client, id, by, lines) {
  if (!lines.length) return;
  const { error, status } = await client.from("store_product_log").insert(lines.map((l) => ({ product_id: id, by_name: by, ...l })));
  // 이력을 못 남겨도 고친 것은 되돌리지 않는다 — 이미 고객 화면에 나갔다
  if (error) console.error("[store] 변경 이력 저장 실패", dbErrorCode(error, status));
}

// 새 상품 — 맨 아래에 놓인다
export async function addProduct(value, by, client = db()) {
  const last = await client.from("store_products").select("sort").order("sort", { ascending: false }).limit(1);
  if (last.error) throw fail(last.error, last.status);
  const id = `p-${crypto.randomBytes(5).toString("hex")}`;
  const { error, status } = await client.from("store_products").insert({ ...value, id, sort: (last.data?.[0]?.sort || 0) + 10, updated_by: by });
  if (error) throw fail(error, status);
  await writeLog(client, id, by, [{ field: "created", before: null, after: value.name }]);
  return { id };
}

// 고치기 — 화면이 읽은 판(version)과 지금 판이 다르면 덮지 않는다 (두 사람이 같이 고칠 때)
export async function editProduct(id, version, value, by, client = db()) {
  const cur = await client.from("store_products").select([...FIELDS, "image", "version"].join(",")).eq("id", id).maybeSingle();
  if (cur.error) throw fail(cur.error, cur.status);
  if (!cur.data) return { error: "not-found" };
  if (cur.data.version !== version) return { error: "changed" };
  const lines = FIELDS.filter((k) => k in value && (value[k] ?? null) !== (cur.data[k] ?? null)).map((k) => ({ field: k, before: say(k, cur.data[k]), after: say(k, value[k]) }));
  if ("image" in value && (value.image ?? null) !== (cur.data.image ?? null)) lines.push({ field: "image", before: cur.data.image ? "사진 있음" : null, after: value.image ? (cur.data.image ? "다른 사진" : "사진 있음") : null });
  if (!lines.length) return { ok: true, same: true };
  const { data, error, status } = await client
    .from("store_products")
    .update({ ...value, version: version + 1, updated_at: new Date().toISOString(), updated_by: by })
    .eq("id", id)
    .eq("version", version)
    .select("id");
  if (error) throw fail(error, status);
  if (!data?.length) return { error: "changed" };
  await writeLog(client, id, by, lines);
  return { ok: true };
}

// 보이는 순서 — 지금 있는 상품을 빠짐없이 한 번씩 보내야 바꾼다 (그 사이 상품이 늘었으면 다시 읽게)
export async function sortProducts(ids, client = db()) {
  const { data, error, status } = await client.from("store_products").select("id, sort");
  if (error) throw fail(error, status);
  const rows = data || [];
  if (ids.length !== rows.length || new Set(ids).size !== ids.length || !rows.every((r) => ids.includes(r.id))) return { error: "changed" };
  const moved = rows.filter((r) => r.sort !== (ids.indexOf(r.id) + 1) * 10);
  const done = await Promise.all(moved.map((r) => client.from("store_products").update({ sort: (ids.indexOf(r.id) + 1) * 10 }).eq("id", r.id)));
  const bad = done.find((d) => d.error);
  if (bad) throw fail(bad.error, bad.status);
  return { ok: true };
}

// 사진 한 장 — JPEG 바이트. 없으면 null
export async function readImage(id, client = db()) {
  const { data, error, status } = await client.from("store_products").select("image").eq("id", id).maybeSingle();
  if (error) throw fail(error, status);
  const m = /^data:image\/jpeg;base64,(.+)$/.exec(data?.image || "");
  return m ? Buffer.from(m[1], "base64") : null;
}
