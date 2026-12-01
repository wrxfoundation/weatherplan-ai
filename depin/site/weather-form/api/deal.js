'use strict';
// GET /api/deal?def=&date= — 확률표 자세히(정의 × 대상일). 무료판 걸름(도시 · 지연 · 하루 1회)은 서버에서
const { route } = require('../lib/http');
const views = require('../lib/views');
module.exports = route((ctx) => ({ body: views.deal(ctx) }));
