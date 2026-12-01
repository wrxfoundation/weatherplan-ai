'use strict';
// POST /api/checkout — 결제 자리(stub). 결제 수단이 정해지지 않았다(README 4절) — 실결제를 연결하지 않고 늘 501 을 돌려준다
const { route } = require('../lib/http');
module.exports = route(() => ({ status: 501, body: { error: 'payment_not_connected', message: { ko: '결제는 아직 열지 않았습니다.', en: 'Payments are not open yet.' } } }), { open: true });
