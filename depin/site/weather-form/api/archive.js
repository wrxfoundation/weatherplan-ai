'use strict';
// GET /api/archive?def=&limit=&offset= — 발행 기록(지문 · 발행 시각 · 모델 버전). 무료판은 확률 구간을 채점 뒤에 연다
const { route } = require('../lib/http');
const views = require('../lib/views');
module.exports = route((ctx) => ({ body: views.archive(ctx) }));
