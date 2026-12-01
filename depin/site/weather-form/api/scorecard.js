'use strict';
// GET /api/scorecard?season=all|DJF|MAM|JJA|SON — 공개 성적표(누구나, 전체)
const { route } = require('../lib/http');
const views = require('../lib/views');
module.exports = route((ctx) => ({ body: views.scorecard(ctx) }));
