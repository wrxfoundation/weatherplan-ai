'use strict';
// GET /api/session — 판 · 지역 · 요금제 · 거주국 신고 상태. 모든 화면 머리가 부른다(내부판에서도 열쇠 없이 판 정보만 준다)
const { route } = require('../lib/http');
const views = require('../lib/views');
module.exports = route((ctx) => ({ body: views.session(ctx) }), { open: true });
