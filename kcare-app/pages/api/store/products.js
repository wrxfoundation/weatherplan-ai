// 쇼핑몰 상품 (2026-12-31 쇼핑몰 관리)
//
//   GET    /api/store/products             누구나 — 고객 화면용 목록 { source, products } (숨긴 상품은 빠진다)
//   GET    /api/store/products?manage=1    관제 · 쇼핑몰 담당 — 관리 화면용 { ready, canEdit, products(숨긴 것 포함), log }
//   POST   /api/store/products  { product }                 센터 관리자 · 쇼핑몰 담당 — 새 상품
//   PATCH  /api/store/products  { id, version, product }    센터 관리자 · 쇼핑몰 담당 — 바뀐 칸만
//   PATCH  /api/store/products  { order: [id …] }           센터 관리자 · 쇼핑몰 담당 — 보이는 순서
//
// 지우기는 두지 않는다 — 지난 주문 · 안전진단이 상품 번호를 가리킨다. 안 팔 상품은 '판매 중지' 또는 '숨김'으로.
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import { authConfigured } from "../../../lib/auth-server";
import { db, dbConfigured, dbErrorCode } from "../../../lib/db";
import { sameSiteJson } from "../../../lib/http";
import { memberStillValid } from "../../../lib/members";
import { checkProduct } from "../../../lib/store";
import { addProduct, canEditStore, canOpenStoreAdmin, editProduct, publicProduct, readCatalog, readLog, sortProducts } from "../../../lib/store-server";

export const config = { api: { bodyParser: { sizeLimit: "1mb" } } }; // 줄인 사진 한 장까지

async function storeUser(req, res) {
  if (!authConfigured()) return { code: 401, error: "login-required" };
  const user = (await getServerSession(req, res, authOptions))?.user;
  if (!user?.role) return { code: 401, error: "login-required" };
  if (!canOpenStoreAdmin(user)) return { code: 403, error: "ops-only" };
  if (dbConfigured()) {
    const still = await memberStillValid(user);
    if (!still.ok) return { code: 401, error: still.reason };
  }
  return { user };
}

const manageView = async (user) => {
  const { source, products } = await readCatalog();
  const ready = source === "db";
  return { ready, canEdit: ready && canEditStore(user), products, log: ready ? await readLog() : [] };
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET" && !req.query.manage) {
      const { source, products } = await readCatalog();
      return res.status(200).json({ source, products: products.filter((p) => p.status !== "hidden").map(publicProduct) });
    }
    if (!["GET", "POST", "PATCH"].includes(req.method)) {
      res.setHeader("Allow", "GET, POST, PATCH");
      return res.status(405).json({ error: "method-not-allowed" });
    }
    const who = await storeUser(req, res);
    if (who.error) return res.status(who.code).json({ error: who.error });
    if (req.method === "GET") return res.status(200).json(await manageView(who.user));

    if (!sameSiteJson(req)) return res.status(400).json({ error: "json-only" });
    if (!canEditStore(who.user)) return res.status(403).json({ error: "owner-only" });
    if (!dbConfigured()) return res.status(503).json({ error: "db-not-configured" });
    const by = String(who.user.name || who.user.id).slice(0, 80);
    const body = req.body && typeof req.body === "object" ? req.body : {};

    let r;
    let id = null;
    if (req.method === "POST") {
      const { value, fields } = checkProduct(body.product);
      if (Object.keys(fields).length) return res.status(400).json({ error: "invalid", fields });
      r = await addProduct(value, by, db());
      id = r.id;
    } else if (Array.isArray(body.order)) {
      r = await sortProducts(body.order.map(String), db());
    } else {
      id = String(body.id || "");
      const version = Number(body.version);
      if (!/^[A-Za-z0-9-]{1,40}$/.test(id) || !Number.isSafeInteger(version)) return res.status(400).json({ error: "invalid" });
      const { value, fields } = checkProduct(body.product, { partial: true });
      if (Object.keys(fields).length) return res.status(400).json({ error: "invalid", fields });
      r = await editProduct(id, version, value, by, db());
    }
    if (r.error) return res.status(r.error === "not-found" ? 404 : 409).json({ error: r.error });
    return res.status(200).json({ ...(await manageView(who.user)), id });
  } catch (e) {
    // 키 · 주소는 싣지 않는다 — 짧은 코드만
    const code = dbErrorCode(e) || "db-error";
    console.error("[store/products]", code);
    return res.status(code === "schema-missing" ? 503 : 502).json({ error: code });
  }
}
