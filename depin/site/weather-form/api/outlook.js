'use strict';
// GET /api/outlook?def= — 15일 전망(에너지 가중 도일 · 동아시아 난방 도일 · 농산물 산지 생육 도일/강수량). 프로 등급부터 · 한국판은 도일 설정이 켜져야. 걸름은 서버에서
const { route } = require('../lib/http');
const views = require('../lib/views');
module.exports = route((ctx) => ({ body: views.outlook(ctx) }));
