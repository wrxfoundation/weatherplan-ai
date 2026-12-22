// 피클 스토어 규격(2026-12-22 피클 답변) 검사. public/pickle/의 빌드 결과를 본다.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const html = read("../../public/pickle/index.html");
const store = JSON.parse(read("../store.json"));
const len = (s) => [...s].length;

test("등록 정보 글자 수와 카테고리", () => {
  assert.ok(len(store.name) <= 60 && len(store.summary) <= 80);
  assert.ok(["home", "work", "culture", "health", "travel", "shopping", "game"].includes(store.category));
  assert.ok(store.previews.length <= 3);
  for (const p of store.previews) assert.ok(len(p.kicker) <= 24 && len(p.title) <= 40 && len(p.body) <= 80, p.title);
  assert.ok(Object.keys(store.exampleData).length <= 100 && Buffer.byteLength(JSON.stringify(store.exampleData)) <= 64 * 1024);
});
test("개인정보로 보이는 문자열이 없다", () => {
  const text = JSON.stringify(store);
  assert.doesNotMatch(text, /\d{6}-?[1-8]\d{6}/);
  assert.doesNotMatch(text, /[\w.+-]+@[\w-]+\.\w+/);
  assert.doesNotMatch(text, /\b0\d{1,2}-?\d{3,4}-?\d{4}\b/);
  assert.doesNotMatch(html, /\d{13}/);
});
test("외부 리소스와 막힌 기능을 쓰지 않는다", () => {
  assert.ok(Buffer.byteLength(html) <= 20 * 1024 * 1024);
  assert.doesNotMatch(html, /<(script|link|img|iframe|audio|video)\b[^>]*(src|href)=/i);
  assert.doesNotMatch(html, /@import|url\(\s*["']?https?:|fetch\(\s*["'`]https?:/i);
  assert.doesNotMatch(html, /\b(alert|confirm|prompt)\(|getUserMedia|AudioContext|geolocation|window\.open/);
});
test("빌드 결과가 최신 소스와 같다", () => {
  assert.equal(read("../../public/pickle/app.py"), read("../app.py"));
  const core = read("../src/core.mjs").replace(/^export /gm, "");
  assert.ok(html.includes(core.trim()), "node pickle-miniapp/scripts/build.mjs 를 다시 실행하세요");
});
