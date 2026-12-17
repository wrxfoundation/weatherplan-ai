// 날씨 리허설 — 3D 보기. 같은 날씨 한 해를 기본안 매장과 추천안 매장에 나란히 흘려 보낸다.
// 매장 · 손님 모형은 Higgsfield 로 만든 GLB(assets/), 날씨 효과는 three.js 로 그린다.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const ASSET = (window.WR_ASSETS || {});
const url = (k) => ASSET[k] || ('assets/' + k + '.glb');
const MONTH_START = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const host = document.getElementById('v3d');
const hud = {
  date: document.getElementById('v3-date'), wx: document.getElementById('v3-wx'),
  a: document.getElementById('v3-a'), b: document.getElementById('v3-b'),
  play: document.getElementById('v3-play'), seek: document.getElementById('v3-seek'),
  speed: document.getElementById('v3-speed'), pick: document.getElementById('v3-pick'),
  night: document.getElementById('v3-night'), cine: document.getElementById('v3-cine'),
  strip: document.getElementById('v3-strip'), msg: document.getElementById('v3-msg'),
  brief: document.getElementById('v3-brief'), ahead: document.getElementById('v3-ahead')
};

// ---------- 장면 ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
const SMALL = matchMedia('(max-width:640px), (pointer:coarse)').matches; // 휴대폰: 해상도 · 그림자 · 반사를 가볍게
renderer.setPixelRatio(Math.min(SMALL ? 1.5 : 2, devicePixelRatio));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const sky = new THREE.Color('#bfe0f5');
scene.background = sky.clone();
scene.fog = new THREE.Fog(sky.clone(), 30, 80);

// 실사 쪽 — 주변 반사(PBR) · 밝은 불빛 번짐(bloom)
const pmrem = new THREE.PMREMGenerator(renderer);
const ENV = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // 모형에만 쓴다(바닥은 뿌옇게 뜨지 않게)
const envMats = [];
renderer.toneMappingExposure = 1.0;
const camera = new THREE.PerspectiveCamera(32, 2, 0.1, 200);
camera.position.set(9, 9, 17);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.2, 0);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.47;
controls.minDistance = 8; controls.maxDistance = 40;
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.0, 0.5, 0.9);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const hemi = new THREE.HemisphereLight('#ffffff', '#8a9097', 1.1);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff4e0', 2.2);
sun.position.set(8, 14, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(SMALL ? 1024 : 2048, SMALL ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 10, bottom: -10 });
scene.add(sun);

// 바닥: 길 · 보도
const mirror = new Reflector(new THREE.PlaneGeometry(44, 18), { textureWidth: SMALL ? 512 : 1024, textureHeight: SMALL ? 256 : 512, color: '#39424a' });
mirror.rotation.x = -Math.PI / 2; mirror.position.set(0, -0.004, 3); mirror.visible = false; scene.add(mirror);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: '#c9ccc6', roughness: 1, transparent: true }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 5), new THREE.MeshStandardMaterial({ color: '#5d6266', roughness: 0.95, transparent: true }));
road.rotation.x = -Math.PI / 2; road.position.set(0, 0.005, 6.2); road.receiveShadow = true; scene.add(road);
const wet = new THREE.Mesh(new THREE.PlaneGeometry(80, 5), new THREE.MeshStandardMaterial({ color: '#2b3a46', roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0 }));
wet.rotation.x = -Math.PI / 2; wet.position.set(0, 0.01, 6.2); scene.add(wet);
for (let i = -9; i <= 9; i++) {
  const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.12), new THREE.MeshBasicMaterial({ color: '#e9e6d8' }));
  dash.rotation.x = -Math.PI / 2; dash.position.set(i * 2.4, 0.012, 6.2); scene.add(dash);
}
const snowCover = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: '#f4f7fa', roughness: 1, transparent: true, opacity: 0 }));
snowCover.rotation.x = -Math.PI / 2; snowCover.position.y = 0.02; scene.add(snowCover);

// 가로등(밤에 켜짐)
const lamps = [];
[-10.5, -3.6, 3.6, 10.5].forEach((x) => {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.2, 10), new THREE.MeshStandardMaterial({ color: '#3a4046', metalness: 0.6, roughness: 0.4 }));
  pole.position.set(x, 1.6, 4.25); pole.castShadow = true; scene.add(pole);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff1d0', emissive: '#ffcf87', emissiveIntensity: 0 }));
  bulb.position.set(x, 3.25, 4.25); scene.add(bulb);
  const l = new THREE.PointLight('#ffc77a', 0, 9, 1.6); l.position.set(x, 3.1, 4.25); scene.add(l);
  lamps.push({ bulb, l });
});

// ---------- 날씨 입자 ----------
function particles(n, size, color) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 34; p[i * 3 + 1] = Math.random() * 14; p[i * 3 + 2] = (Math.random() - 0.5) * 22; }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0, depthWrite: false });
  const pts = new THREE.Points(g, m); scene.add(pts); return pts;
}
// 비는 짧은 선(빗줄기)으로
const rain = (() => {
  const n = 2600, g = new THREE.BufferGeometry(), p = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) {
    const x = (Math.random() - 0.5) * 34, y = Math.random() * 14, z = (Math.random() - 0.5) * 22;
    p.set([x, y, z, x + 0.04, y - 0.45, z], i * 6);
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#c6d6e2', transparent: true, opacity: 0, depthWrite: false }));
  l.userData.line = true; scene.add(l); return l;
})();
const snow = particles(2500, 0.12, '#ffffff');
const dust = particles(1500, 0.18, '#b8a27c');

// ---------- 모형 ----------
const loader = new GLTFLoader();
// data: 주소로 실린 모형은 직접 풀어서 읽는다(fetch 를 막는 환경에서도 열리게)
function load(k) {
  const u = url(k);
  if (u.startsWith('data:')) {
    try {
      const bin = atob(u.slice(u.indexOf(',') + 1)), buf = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      return loader.parseAsync(buf.buffer, '').then((g) => g.scene).catch(() => null);
    } catch (e) { return Promise.resolve(null); }
  }
  return loader.loadAsync(u).then((g) => g.scene).catch(() => null);
}
function fit(obj, width) {
  const box = new THREE.Box3().setFromObject(obj), size = box.getSize(new THREE.Vector3());
  const s = width / Math.max(size.x, size.z);
  obj.scale.setScalar(s);
  const b2 = new THREE.Box3().setFromObject(obj), c = b2.getCenter(new THREE.Vector3());
  obj.position.x -= c.x; obj.position.z -= c.z; obj.position.y -= b2.min.y;
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material && 'envMapIntensity' in o.material) { o.material = o.material.clone(); o.material.envMap = ENV; o.material.envMapIntensity = 0.55; envMats.push(o.material); } } });
  const g = new THREE.Group(); g.add(obj); return g;
}
function placeholder() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.4, 3.2), new THREE.MeshStandardMaterial({ color: '#e7e2d8' }));
  body.position.y = 1.2; body.castShadow = true; g.add(body); return g;
}

const STORE_X = [-3.6, 3.6];
const stores = [{}, {}];
let personProto = null;
let presetKey = null;

function makeStore(i, model) {
  const s = stores[i];
  if (s.group) scene.remove(s.group);
  const g = new THREE.Group(); g.position.set(STORE_X[i], 0, 0);
  const m = model ? fit(model.clone(true), 4.4) : placeholder();
  m.rotation.y = MODEL_YAW + (YAW[presetKey] || 0); g.add(m);
  // 측정기 불빛
  const dev = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16), new THREE.MeshStandardMaterial({ color: '#3d8a66', emissive: '#3d8a66', emissiveIntensity: 2 }));
  dev.position.set(-0.2, 1.05, 2.1); g.add(dev);
  const win = new THREE.PointLight('#ffd49a', 0, 6, 1.5); win.position.set(0, 1.4, 0.6); g.add(win);
  const glow = new THREE.PointLight('#3d8a66', 3, 3.5); glow.position.copy(dev.position).add(new THREE.Vector3(0, 0, 0.3)); g.add(glow);
  // 현금 기둥
  const barMat = new THREE.MeshStandardMaterial({ color: '#3d8a66', roughness: 0.4 });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1, 24), barMat);
  bar.position.set(2.75, 0.5, 1.6); bar.castShadow = true; g.add(bar);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 24), new THREE.MeshStandardMaterial({ color: '#d7dade' }));
  base.position.set(2.75, 0.03, 1.6); g.add(base);
  // 손님
  const people = [];
  for (let k = 0; k < 10; k++) {
    const p = personProto ? personProto.clone(true) : new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.35, 4, 8), new THREE.MeshStandardMaterial({ color: '#2c3e57' }));
    p.userData = { t: Math.random(), dir: Math.random() < 0.5 ? 1 : -1, lane: 3.0 + Math.random() * 0.9, speed: 0.06 + Math.random() * 0.05 };
    p.visible = false; g.add(p); people.push(p);
  }
  scene.add(g);
  Object.assign(s, { group: g, dev, glow, win, bar, barMat, people });
}
let MODEL_YAW = 0;
const YAW = { cafe: Math.PI / 4, unmanned: Math.PI / 4, meal: Math.PI / 4 };

async function loadModels(key) {
  if (presetKey === key) return;
  presetKey = key;
  hud.msg.textContent = '모형을 불러오는 중…';
  if (!personProto) {
    const p = await load('person');
    if (p) personProto = fit(p, 0.32);
  }
  const m = await load(key);
  makeStore(0, m); makeStore(1, m);
  if (data) [0, 1].forEach((k) => stores[k].group.scale.setScalar([0.9, 1, 1.1][data.plans[k].space]));
  hud.msg.textContent = m ? '' : '모형 파일을 불러오지 못해 상자로 대신했습니다.';
}

// ---------- 자료 ----------
let data = null; // { sc, tr:[trace0, trace1], start, P }
let day = 0, playing = !reduce, speed = 6;
let night = 0, nightOn = false, cine = false, cineT = 0;
const NIGHT_SKY = new THREE.Color('#101a2b'), GROUND_NIGHT = new THREE.Color('#3b4047'), ROAD_NIGHT = new THREE.Color('#1f2327');

function scenarioChoices(res) {
  const R = window.Rehearsal, base = res.grid[0], best = res.grid[res.bestIdx];
  const sc = res.scenarios;
  const pick = [];
  const add = (label, j) => { if (j != null && !pick.some((p) => p.j === j)) pick.push({ label, j }); };
  let gap = -1, gj = null;
  sc.forEach((s, j) => { const d = best[j].profit - base[j].profit; if (base[j].status > 0 && d > gap) { gap = d; gj = j; } });
  add('기본안만 적자가 난 해', gj);
  let worst = null; sc.forEach((s, j) => { if (worst == null || s.sev.score > sc[worst].sev.score) worst = j; });
  add('가장 거친 해', worst);
  let mon = null; sc.forEach((s, j) => { if ((s.stress.monsoonX || 0) > ((mon != null && sc[mon].stress.monsoonX) || 0)) mon = j; });
  add('장마가 긴 해', mon);
  let heat = null; sc.forEach((s, j) => { if ((s.stress.heatRun || 0) > ((heat != null && sc[heat].stress.heatRun) || 0)) heat = j; });
  add('폭염이 긴 해', heat);
  let pm = null; sc.forEach((s, j) => { if ((s.stress.pmRun || 0) > ((pm != null && sc[pm].stress.pmRun) || 0)) pm = j; });
  add('미세먼지가 긴 해', pm);
  const normals = sc.map((s, j) => j).filter((j) => !Object.keys(sc[j].stress).length);
  add('평년형 해', normals[Math.floor(normals.length / 2)]);
  return pick;
}

function setScenario(j) {
  const R = window.Rehearsal, res = window.WR_RESULT;
  const sc = res.scenarios[j], P = res.preset;
  const tr = [[], []];
  R.runYear(P, res.plans[0], sc, { trace: tr[0] });
  R.runYear(P, res.best, sc, { trace: tr[1] });
  data = { sc, tr, start: P.startCash, P };
  const SC = [0.9, 1, 1.1];
  [res.plans[0], res.best].forEach((pl, k) => { if (stores[k].group) stores[k].group.scale.setScalar(SC[pl.space]); });
  data.plans = [res.plans[0], res.best];
  day = 0; briefDay = -1; drawStrip();
}

// ---------- 이날 매장 브리핑 — 그날 값으로만 계산(지어낸 숫자 없음), 줄마다 근거 id ----------
let briefDay = -1;
const WD = ['월', '화', '수', '목', '금', '토', '일'];
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ev = (id) => '<button class="ev" data-ev="' + id + '">근거</button>';
function pmGrade(v) { return v >= 76 ? ['매우 나쁨', 'bad'] : v >= 36 ? ['나쁨', 'bad'] : v >= 16 ? ['보통', 'warn'] : ['좋음', 'ok']; }
function dateOf(i) { const d = data.sc.days[i], m = d.m; return (m + 1) + '/' + (i - MONTH_START[m] + 1) + '(' + WD[d.wd] + ')'; }
function brief(i) {
  if (!hud.brief || !data) return;
  const days = data.sc.days, d = days[i], P = data.P, prev = days[i - 1];
  const fs = d.wd === 4 || d.wd === 5;
  const rl = d.rain >= 1 ? Math.min(0.30, 0.05 + 0.002 * d.rain) * P.rainSens * (fs ? 1.3 : 1) : 0;
  const pg = pmGrade(d.pm);
  const temp = d.tmax >= 33 ? ['폭염', 'bad'] : d.tmin <= -12 ? ['한파', 'bad'] : d.tmax >= 30 ? ['더움', 'warn'] : d.tmax < 3 ? ['추움', 'warn'] : ['보통', 'ok'];
  const ta = data.tr[0][i], tb = data.tr[1][i];
  const air = ta.badH > 3 ? ['나쁨', 'bad'] : ta.badH > 0.5 ? ['주의', 'warn'] : ['좋음', 'ok'];
  const idx = [
    ['비 · 손님', d.rain >= 1 ? '−' + Math.round(rl * 100) + '%' : '영향 없음', d.rain >= 1 ? (rl > 0.1 ? 'bad' : 'warn') : 'ok', 'rain', d.rain >= 1 ? '비 ' + Math.round(d.rain) + 'mm' + (fs ? ' · 금 · 토라 더 큼' : '') : '맑거나 흐림'],
    ['기온', temp[0], temp[1], d.tmin <= -12 ? 'std-cold' : 'std-heat', '최고 ' + Math.round(d.tmax) + '° · 최저 ' + Math.round(d.tmin) + '°'],
    ['초미세먼지', pg[0], pg[1], 'std-pm', Math.round(d.pm) + '㎍/㎥'],
    ['실내 공기(기본안)', air[0], air[1], 'co2', ta.badH > 0.05 ? '환기 필요 ' + ta.badH.toFixed(1) + '시간' : '기준 안쪽']
  ];
  const todo = [];
  if (d.rain >= 1 && fs) todo.push(['금 · 토 비 — 픽업 · 포장 안내를 앞에', '비 오는 금 · 토에 손님이 더 빠집니다.', 'rain']);
  if (d.rain >= 1 && P.deliveryBase > 0.05) todo.push(['배달 준비 늘리기', '비 오는 날 배달 결제가 느는 경향이 있습니다.', 'rain-deliv']);
  if (d.rain < 1 && prev && prev.rain >= 1) todo.push(['그친 날 — 재고는 평소대로', '비가 그친 뒤 손님이 돌아오는 경향이 있습니다.', 'rain']);
  if (d.tmax >= 33) todo.push(['아이스 메뉴 재고 · 냉방 필터 점검', '폭염에 아이스 음료 비중이 커집니다(손님 수 증가와는 별개).', 'heat']);
  if (d.tmin <= -12) todo.push(['출입문 열림 줄이기 · 난방 설정 확인', '한파 기준에 드는 날입니다.', 'std-cold']);
  if (d.pm >= 36) todo.push(['환기는 짧게 · 실내 측정값 보고 열기', '바깥 초미세먼지가 나쁨 이상입니다.', 'pm']);
  if (ta.badH > 0.5) todo.push(['붐비는 시간 환기 알림 확인', '실내 이산화탄소가 기준을 넘는 시간이 있습니다.', 'co2']);
  const nx = days[i + 1];
  if (nx && d.rain < 1 && nx.rain >= 5) todo.push(['내일 비 ' + Math.round(nx.rain) + 'mm — 오늘 픽업 쿠폰 · 광고 예약', '예보 전날 광고를 거는 해외 사례가 있습니다(Weather Plan AI).', 'weather-ad']);
  else if (nx && d.tmax < 33 && nx.tmax >= 33) todo.push(['내일 폭염 — 오늘 아이스 메뉴 광고 예약', '더위 전날 알리는 방식입니다(Weather Plan AI).', 'weather-ad']);
  if (!todo.length) todo.push(['평범한 날 — 평소대로', '날씨 기준에 걸리는 값이 없습니다.', 'clim']);
  const diff = Math.round(tb.cust - ta.cust);
  hud.brief.innerHTML =
    '<div class="bf-idx">' + idx.map((x) => '<div class="bf-i" data-s="' + x[2] + '"><span class="l">' + x[0] + ' ' + ev(x[3]) + '</span><b>' + esc(x[1]) + '</b><span class="n">' + esc(x[4]) + '</span></div>').join('') + '</div>' +
    '<div class="bf-todo"><div class="bf-h">이날 할 일 <span>' + dateOf(i) + ' · 날씨 기준에 걸린 것만</span></div>' +
    todo.slice(0, 3).map((x, k) => '<div class="bf-t"><i>' + (k + 1) + '</i><div><b>' + x[0] + '</b> ' + ev(x[2]) + '<div class="n">' + x[1] + '</div></div></div>').join('') +
    '<div class="bf-cmp">오늘 손님 기본안 ' + Math.round(ta.cust) + '명 · 추천안 ' + Math.round(tb.cust) + '명' + (diff ? ' (' + (diff > 0 ? '+' : '') + diff + ')' : '') + '</div></div>';
  // 다가오는 7일 — 가장 먼저 걸리는 날씨 하나
  let note = '';
  for (let k = i + 1; k <= Math.min(364, i + 7) && !note; k++) {
    const x = days[k], when = (k - i) + '일 뒤 ' + dateOf(k);
    if (x.tmax >= 33) note = when + ' 폭염(최고 ' + Math.round(x.tmax) + '°)';
    else if (x.tmin <= -12) note = when + ' 한파(최저 ' + Math.round(x.tmin) + '°)';
    else if (x.rain >= 20) note = when + ' 비 ' + Math.round(x.rain) + 'mm' + ((x.wd === 4 || x.wd === 5) ? ' — 금 · 토' : '');
    else if (x.pm >= 36) note = when + ' 초미세먼지 나쁨(' + Math.round(x.pm) + ')';
  }
  if (hud.ahead) { hud.ahead.hidden = !note; hud.ahead.innerHTML = note ? '<b>다가오는 날씨</b> ' + esc(note) + ' <span>· 이 시나리오 안의 날씨(예보 아님)</span>' : ''; }
}

function onResult() {
  const res = window.WR_RESULT;
  loadModels(res.presetKey);
  const ch = scenarioChoices(res);
  hud.pick.innerHTML = '';
  ch.forEach((c) => { const o = document.createElement('option'); o.value = c.j; o.textContent = c.label + ' — ' + res.scenarios[c.j].label.split(' (')[0]; hud.pick.appendChild(o); });
  setScenario(ch[0].j);
}
window.addEventListener('wr:result', onResult);
hud.pick.onchange = () => setScenario(+hud.pick.value);
hud.play.onclick = () => { playing = !playing; if (day >= 364) day = 0; syncPlay(); };
hud.seek.oninput = () => { day = +hud.seek.value; };
if (hud.night) hud.night.onclick = () => { nightOn = !nightOn; hud.night.setAttribute('aria-pressed', nightOn); hud.night.textContent = nightOn ? '낮으로' : '밤으로'; };
if (hud.cine) hud.cine.onclick = () => { cine = !cine; hud.cine.setAttribute('aria-pressed', cine); hud.cine.textContent = cine ? '연출 끄기' : '카메라 연출'; controls.enabled = !cine; if (!cine) { camera.position.set(9, 9, 17); controls.target.set(0, 1.2, 0); } };
function stripSeek(e) { const r = hud.strip.getBoundingClientRect(); day = Math.max(0, Math.min(364, (e.clientX - r.left) / r.width * 364)); }
hud.strip.addEventListener('pointerdown', (e) => { stripSeek(e); hud.strip.setPointerCapture(e.pointerId); });
hud.strip.addEventListener('pointermove', (e) => { if (e.buttons) stripSeek(e); });
hud.speed.onchange = () => { speed = +hud.speed.value; };
function syncPlay() { hud.play.textContent = playing ? '멈춤' : '재생'; hud.play.setAttribute('aria-pressed', playing); }
syncPlay();

// ---------- 아래 줄: 두 매장 현금 흐름 ----------
function cssv(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
function drawStrip() {
  if (!data) return;
  const c = hud.strip, w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, devicePixelRatio);
  c.width = w * dpr; c.height = h * dpr;
  const g = c.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, w, h);
  const all = data.tr[0].concat(data.tr[1]).map((t) => t.cash).concat([0, data.start]);
  const lo = Math.min(...all), hi = Math.max(...all), y = (v) => h - 6 - (v - lo) / (hi - lo || 1) * (h - 12);
  // 날씨 띠
  data.sc.days.forEach((d, i) => {
    const x = i / 364 * w;
    let col = null;
    if (d.rain >= 1) col = 'rgba(80,120,170,' + Math.min(0.45, 0.12 + d.rain / 120) + ')';
    else if (d.tmax >= 33) col = 'rgba(214,120,40,.35)';
    else if (d.tmin <= -12) col = 'rgba(120,150,200,.4)';
    else if (d.pm >= 36) col = 'rgba(160,130,80,.35)';
    if (col) { g.fillStyle = col; g.fillRect(x, 0, w / 365 + 0.5, h); }
  });
  g.strokeStyle = cssv('--line'); g.setLineDash([3, 3]); g.beginPath(); g.moveTo(0, y(data.start)); g.lineTo(w, y(data.start)); g.stroke(); g.setLineDash([]);
  [[0, cssv('--muted')], [1, cssv('--accent')]].forEach(([k, col]) => {
    g.strokeStyle = col; g.lineWidth = 2; g.beginPath();
    data.tr[k].forEach((t, i) => { const x = i / 364 * w; i ? g.lineTo(x, y(t.cash)) : g.moveTo(x, y(t.cash)); });
    g.stroke();
  });
  data._strip = { w, h };
}
window.addEventListener('resize', drawStrip);

// ---------- 매 프레임 ----------
const man = (v) => Math.round(v / 10000).toLocaleString('ko-KR') + '만';
const lerpC = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t)));
function weatherAt(d) {
  let col = lerpC('#d4dde6', '#bfe0f5', (d.tmax - 2) / 14);
  if (d.tmax > 27) col = lerpC('#bfe0f5', '#f2d6a8', (d.tmax - 27) / 9);
  if (d.rain >= 1) col.lerp(new THREE.Color('#8e9aa4'), Math.min(0.85, 0.35 + d.rain / 60));
  if (d.pm >= 36) col.lerp(new THREE.Color('#c4b28e'), Math.min(0.7, (d.pm - 30) / 60));
  return col;
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (!host.offsetParent) { requestAnimationFrame(frame); return; }
  if (data) {
    if (playing) { day += dt * speed; if (day >= 364) { day = 364; playing = false; syncPlay(); } }
    if (!(day >= 0)) day = 0; if (day > 364) day = 364;
    const i = Math.floor(day), d = data.sc.days[i];
    hud.seek.value = i;
    // 하늘 · 빛 · 안개
    const target = weatherAt(d);
    night += ((nightOn ? 1 : 0) - night) * 0.05;
    target.lerp(NIGHT_SKY, night * 0.92);
    scene.background.lerp(target, 0.08); scene.fog.color.copy(scene.background);
    const haze = d.pm >= 36 ? Math.min(1, (d.pm - 30) / 50) : 0, rainy = d.rain >= 1 ? Math.min(1, 0.25 + d.rain / 50) : 0;
    scene.fog.near += ((haze ? 6 : rainy ? 20 : 30) - scene.fog.near) * 0.06;
    scene.fog.far += ((haze ? 26 - haze * 8 : rainy ? 64 : 80) - scene.fog.far) * 0.06;
    sun.intensity += (((rainy ? 0.5 : haze ? 1.0 : d.tmax >= 33 ? 3.2 : 2.2) * (1 - night * 0.93)) - sun.intensity) * 0.06;
    hemi.intensity = 1.1 * (1 - night * 0.8);
    if (envMats.length > 400) envMats.splice(0, envMats.length - 400);
    envMats.forEach((m) => { m.envMapIntensity = 0.55 * (1 - night * 0.75) * (rainy ? 0.7 : 1); });
    const snowing = d.rain >= 1 && d.tmax < 3;
    // 젖은 바닥 반사 — 비 오는 날이나 그친 다음 날
    const wetness = Math.max(rainy, (data.sc.days[i - 1] || d).rain >= 5 ? 0.35 : 0);
    mirror.visible = wetness > 0.05 && !snowing;
    const op = mirror.visible ? 1 - Math.min(0.3, wetness * 0.4) : 1;
    road.material.opacity += (op - road.material.opacity) * 0.08; ground.material.opacity += ((mirror.visible ? 1 - Math.min(0.1, wetness * 0.14) : 1) - ground.material.opacity) * 0.08;
    // 밤 불빛
    lamps.forEach((L) => { L.bulb.material.emissiveIntensity = night * 4; L.l.intensity = night * 5; });
    ground.material.color.set('#c9ccc6').lerp(GROUND_NIGHT, night * 0.85); road.material.color.set(rainy ? '#4a4f54' : '#5d6266').lerp(ROAD_NIGHT, night * 0.8);
    stores.forEach((st) => { if (st.win) st.win.intensity = night * 5; });
    bloom.strength = 0.08 + night * 0.6;
    sun.color.lerp(new THREE.Color(d.tmax >= 33 ? '#ffd29a' : '#fff4e0'), 0.06);
    // 비 · 눈 · 먼지
    rain.material.opacity += (((rainy && !snowing) ? 0.75 - night * 0.3 : 0) - rain.material.opacity) * 0.1;
    snow.material.opacity += ((snowing ? 0.95 : 0) - snow.material.opacity) * 0.1;
    dust.material.opacity += ((haze * 0.55) - dust.material.opacity) * 0.08;
    wet.material.opacity += ((rainy ? 0.22 : 0) - wet.material.opacity) * 0.05;
    snowCover.material.opacity += ((d.tmax < 0 ? 0.55 : snowing ? 0.4 : 0) - snowCover.material.opacity) * 0.03;
    [[rain, 14 + rainy * 10], [snow, 1.4], [dust, 0.15]].forEach(([pts, v]) => {
      if (pts.material.opacity < 0.01) return;
      const a = pts.geometry.attributes.position.array;
      if (pts.userData.line) {
        for (let k = 0; k < a.length; k += 6) { a[k + 1] -= v * dt; a[k + 4] -= v * dt; if (a[k + 4] < 0) { a[k + 1] += 14; a[k + 4] += 14; } }
      } else for (let k = 1; k < a.length; k += 3) { a[k] -= v * dt; if (pts === dust) a[k - 1] += 0.4 * dt; if (a[k] < 0) a[k] += 14; if (a[k - 1] > 17) a[k - 1] -= 34; }
      pts.geometry.attributes.position.needsUpdate = true;
    });
    // 매장
    [0, 1].forEach((k) => {
      const s = stores[k]; if (!s.group) return;
      const t = data.tr[k][i];
      const hmax = Math.max(data.start * 2.2, ...data.tr[k].map((x) => x.cash));
      const hh = 0.08 + 3.2 * Math.max(0, t.cash) / hmax;
      s.bar.scale.y += (hh - s.bar.scale.y) * 0.15; s.bar.position.y = s.bar.scale.y / 2 + 0.06;
      s.barMat.color.set(t.cash < 0 ? cssv('--bad') : t.cash < data.start ? cssv('--warn') : cssv('--ok'));
      const air = t.badH > 3 ? '--bad' : t.badH > 0.5 ? '--warn' : '--ok';
      s.dev.material.color.set(cssv(air)); s.dev.material.emissive.set(cssv(air)); s.glow.color.set(cssv(air));
      const n = Math.max(0, Math.min(10, Math.round(t.cust / (data.P.base || 80) * 6)));
      s.people.forEach((p, j) => {
        p.visible = j < n;
        if (!p.visible) return;
        const u = p.userData; u.t += u.speed * u.dir * dt * (reduce ? 0 : 1);
        if (u.t > 1) { u.t = 1; u.dir = -1; } if (u.t < 0) { u.t = 0; u.dir = 1; }
        p.position.set(-2.4 + u.t * 4.8, Math.abs(Math.sin(now / 160 + j)) * 0.03, u.lane);
        p.rotation.y = u.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      });
    });
    // 글
    const m = d.m, dd = i - MONTH_START[m] + 1;
    hud.date.textContent = (m + 1) + '월 ' + dd + '일';
    const wx = [];
    if (d.rain >= 1) wx.push((d.tmax < 3 ? '눈 ' : '비 ') + Math.round(d.rain) + 'mm');
    wx.push('최고 ' + Math.round(d.tmax) + '° · 최저 ' + Math.round(d.tmin) + '°');
    wx.push('초미세먼지 ' + Math.round(d.pm));
    if (d.tmax >= 33) wx.push('폭염'); if (d.tmin <= -12) wx.push('한파'); if (d.pm >= 36) wx.push('미세먼지 나쁨');
    hud.wx.textContent = wx.join(' · ');
    [[hud.a, 0], [hud.b, 1]].forEach(([el, k]) => {
      const t = data.tr[k][i], profit = t.cash - data.start;
      el.querySelector('.cash').textContent = man(t.cash) + '원';
      el.querySelector('.cash').dataset.s = t.cash < 0 ? 'bad' : profit < 0 ? 'warn' : 'ok';
      el.querySelector('.sub').textContent = '오늘 손님 ' + Math.round(t.cust) + '명 · 올해 ' + (profit >= 0 ? '+' : '') + man(profit) + '원' + (t.badH > 3 ? ' · 실내 공기 나쁨' : '');
    });
    if (i !== briefDay) { briefDay = i; brief(i); }
    // 띠 위 현재 위치
    const st = data._strip;
    if (st) hud.strip.parentNode.style.setProperty('--x', (i / 364 * 100) + '%');
  }
  controls.update();
  if (cine && !reduce) {
    // 천천히 앞으로 다가가며 시선을 올리는 한 바퀴(30초)
    cineT = (cineT + dt / 30) % 1;
    const a = cineT * Math.PI * 2, r = 19 - 5 * Math.sin(cineT * Math.PI);
    camera.position.set(Math.sin(a * 0.5 - 0.6) * r, 3.2 + 4 * Math.sin(cineT * Math.PI), 4 + Math.cos(a * 0.5 - 0.6) * r);
    controls.target.set(0, 1.1 + 0.8 * Math.sin(cineT * Math.PI), 1);
    camera.lookAt(controls.target);
  }
  composer.render();
  requestAnimationFrame(frame);
}

function resize() {
  const w = host.clientWidth, h = host.clientHeight;
  if (!w || !h) return;
  drawStrip();
  renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (mirror.getRenderTarget) mirror.getRenderTarget().setSize(Math.min(SMALL ? 512 : 1024, w), Math.min(SMALL ? 256 : 512, h));
  if (w < 560 && !cine) camera.position.set(11, 12, 24);
}
new ResizeObserver(resize).observe(host); resize();
requestAnimationFrame(frame);
window.WR3D = { night(v) { nightOn = v; }, cine(v) { if (v !== cine) hud.cine.click(); }, setYaw(y) { MODEL_YAW = y; presetKey = null; if (window.WR_RESULT) loadModels(window.WR_RESULT.presetKey); }, get day() { return day; }, set day(v) { day = v; }, pause() { playing = false; syncPlay(); } };
if (window.WR_RESULT) onResult();
