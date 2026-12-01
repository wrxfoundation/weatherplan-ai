'use strict';
// GET /api/registry — 관측 정의 레지스트리(누구나). 계약 연결 칸은 미국판 · CONTRACT_LAYER=on 에서만 실린다
const { route } = require('../lib/http');
const views = require('../lib/views');
module.exports = route((ctx) => ({ body: views.registry(ctx) }));
