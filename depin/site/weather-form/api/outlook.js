'use strict';
// GET /api/outlook — 15일 전망(가스 소비 가중 난방 도일). 프로 등급부터 · 한국판은 도일 설정이 켜져야. 걸름은 서버에서
const { route } = require('../lib/http');
const views = require('../lib/views');
module.exports = route((ctx) => ({ body: views.outlook(ctx) }));
