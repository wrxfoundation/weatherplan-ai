// 상품 사진 한 장 (2026-12-31 쇼핑몰 관리) — GET /api/store/image?id=…&v=판
// 사진이 바뀌면 판(v)이 올라가 주소가 달라진다 — 그래서 같은 주소는 오래 간직해도 된다.
import { dbConfigured, dbErrorCode } from "../../../lib/db";
import { readImage } from "../../../lib/store-server";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "method-not-allowed" });
  }
  const id = String(req.query.id || "");
  if (!/^[A-Za-z0-9-]{1,40}$/.test(id) || !dbConfigured()) return res.status(404).end();
  try {
    const jpg = await readImage(id);
    if (!jpg) return res.status(404).end();
    res.setHeader("Content-Type", "image/jpeg");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "public, max-age=604800, immutable");
    return res.status(200).send(jpg);
  } catch (e) {
    const code = dbErrorCode(e);
    console.error("[store/image]", code);
    return res.status(code === "schema-missing" ? 404 : 502).end();
  }
}
