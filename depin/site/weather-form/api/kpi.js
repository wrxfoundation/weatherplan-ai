'use strict';
// GET /api/kpi — 내부 지표(맞힘 비율 · 목표 대비). 0단계 내부판 관리자만, 미리보기(?as= · ?region=)가 아닐 때만.
// 공개판 · 미리보기 · 열쇠 없는 요청에는 404 — 손님 응답에 이 지표가 섞이지 않게(README 3절 9: 공개 성적은 채점 지표로만)
const { route } = require('../lib/http');
const views = require('../lib/views');
module.exports = route((ctx) => {
  if (ctx.cfg.EDITION !== 'internal' || !ctx.admin || ctx.preview) return { status: 404, body: { error: 'not_found' } };
  return { body: views.kpi(ctx) };
});
