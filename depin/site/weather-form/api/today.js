'use strict';
// GET /api/today — 오늘의 확률지(홈) 카드. 무료판 걸름은 서버에서 한다
const { route } = require('../lib/http');
const views = require('../lib/views');
module.exports = route((ctx) => ({ body: views.today(ctx) }));
