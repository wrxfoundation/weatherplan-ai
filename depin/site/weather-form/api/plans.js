'use strict';
// GET /api/plans — 요금제 자리. 결제는 연결하지 않는다(1차 빌드)
const { route } = require('../lib/http');
const views = require('../lib/views');
module.exports = route((ctx) => ({ body: views.plans(ctx) }), { open: true });
