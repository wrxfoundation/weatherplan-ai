// index.html 한 파일로 묶어 public/pickle/ 에 내보낸다.
//   node scripts/build.mjs            앱에 담긴 예보(src/snapshot.json)를 그대로 사용
//   node scripts/build.mjs --refresh  예보를 새로 받아 snapshot.json도 갱신 (약 1분)
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { DESTINATIONS } from "../src/destinations.mjs";
import { buildPart, PARTS, PART_SIZE } from "../src/digest.mjs";

const at = (p) => new URL(p, import.meta.url);
const LIMIT = 600 * 1024; // 피클 공식 한도는 20MB. 폰에서 바로 열리도록 훨씬 작게 잡는다

if (process.argv.includes("--refresh")) {
  const all = {}, missing = [];
  for (let i = 0; i < PARTS; i++) {
    const part = await buildPart(i, { budgetMs: 60000 });
    Object.assign(all, part.d); missing.push(...part.missing);
  }
  if (missing.length) throw new Error("예보를 못 받은 도시: " + missing.join(", "));
  writeFileSync(at("../src/snapshot.json"), JSON.stringify(all) + "\n");
}

const read = (p) => readFileSync(at(p), "utf8");
const core = read("../src/core.mjs").replace(/^export /gm, "");
if (/^import /m.test(core)) throw new Error("core.mjs에는 import를 쓸 수 없습니다");
const prompts = DESTINATIONS.filter((d) => d.region !== "ref").map((d) =>
  `<a data-p="${d.id}" data-k="now" href="prompt:어디맑음에서 방금 고른 날짜의 ${d.name} 날씨 예보를 WorldWeather Live(worldweatherlive.io)에서 찾아 알려 줘">피클에게 ${d.name} 실제 예보 물어보기</a>
<a data-p="${d.id}" data-k="plan" href="prompt:어디맑음에서 방금 고른 날짜와 날씨로 ${d.name} 여행 일정 짜 줘. 비 오는 날은 실내 위주로">피클에게 ${d.name} 일정 부탁하기</a>`).join("\n");
const b64 = (f) => readFileSync(at("../src/art/" + f)).toString("base64");
const art = `@font-face{font-family:"Montserrat Num";src:url(data:font/woff2;base64,${b64("montserrat-num.woff2")}) format("woff2");font-weight:100 900}\n`
  + ["clear", "cloud", "rain", "snow"].map((k) => `.art.${k}{background-image:url(data:image/webp;base64,${b64(k + ".webp")})}`).join("\n");
const parts = {
  ART: art,
  CORE: core, DEST: JSON.stringify(DESTINATIONS), CLIMATE: JSON.stringify(JSON.parse(read("../src/climate.json"))),
  SNAPSHOT: read("../src/snapshot.json").trim(), PARTS: String(PARTS), PARTSIZE: String(PART_SIZE), PROMPTS: prompts,
};
const html = read("../src/template.html").replace(/\/\*([A-Z]+)\*\//g, (_, k) => {
  if (!(k in parts)) throw new Error("모르는 자리: " + k);
  return parts[k];
});
const bytes = Buffer.byteLength(html);
if (bytes > LIMIT) throw new Error(`index.html ${bytes}바이트, 한도 ${LIMIT} 초과`);
mkdirSync(at("../../public/pickle/"), { recursive: true });
writeFileSync(at("../../public/pickle/index.html"), html);
copyFileSync(at("../app.py"), at("../../public/pickle/app.py"));
console.log(`public/pickle/index.html ${(bytes / 1024).toFixed(1)}KB`);
