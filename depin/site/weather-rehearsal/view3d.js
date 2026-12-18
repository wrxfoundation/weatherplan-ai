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
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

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
  night: document.getElementById('v3-night'), cine: document.getElementById('v3-cine'), view: document.getElementById('v3-view'),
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
// 하늘 돔 — 지평선 색(날씨)에서 천정 색으로 번지는 하늘. 주변 반사도 이 하늘에서 뽑는다.
function makeDome(hor, zen, r) {
  return new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { hor: { value: new THREE.Color(hor) }, zen: { value: new THREE.Color(zen) } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 hor; uniform vec3 zen; varying vec3 p; void main(){ float h = clamp(normalize(p).y, 0.0, 1.0); gl_FragColor = vec4(mix(hor, zen, pow(h, 0.55)), 1.0); }'
  }));
}
function makeEnv(hor, zen, floor, sunCol, sunPow, warm) {
  const es = new THREE.Scene();
  es.add(makeDome(hor, zen, 50));
  const fl = new THREE.Mesh(new THREE.CircleGeometry(50, 24), new THREE.MeshBasicMaterial({ color: floor })); fl.rotation.x = -Math.PI / 2; fl.position.y = -1; es.add(fl);
  const sd = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(sunCol).multiplyScalar(sunPow) })); sd.position.set(18, 30, 20); es.add(sd);
  for (let i = 0; i < warm; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(2, 1.2, 0.2), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb45e').multiplyScalar(6) })); const a = i / warm * Math.PI * 2; b.position.set(Math.cos(a) * 14, 2 + (i % 3), Math.sin(a) * 14); b.lookAt(0, 2, 0); es.add(b); }
  const t = pmrem.fromScene(es, 0.02).texture;
  es.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  return t;
}
let ENV_DAY, ENV_NIGHT;
try { ENV_DAY = makeEnv('#dfeaf2', '#5d95d6', '#9a9d98', '#fff2d8', 14, 0); ENV_NIGHT = makeEnv('#1a2433', '#05080f', '#15181c', '#9fb4d8', 1.2, 7); }
catch (e) { ENV_DAY = ENV_NIGHT = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; }
const ENV = ENV_DAY; // 모형에만 쓴다(바닥은 뿌옇게 뜨지 않게)
let envNow = ENV_DAY;
const envMats = [];
renderer.toneMappingExposure = 1.0;
const camera = new THREE.PerspectiveCamera(32, 2, 0.1, 200);
camera.position.set(9, 9, 17);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.2, 0);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.47;
controls.minDistance = 8; controls.maxDistance = 40;
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: SMALL ? 0 : 4 }));
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.0, 0.5, 0.9);
composer.addPass(bloom);
// ---------- 필름 룩 (v0.7) ----------
// Prithvi-Web/cinematic-city-blender(MIT)의 pipeline/comp.py grade() 순서를 GLSL 로 옮겼다:
// 노출 → 채도 → 피벗 대비 → 어두운 곳/밝은 곳 색 나눔 → 타원 비네트 → 모서리 태움 → 중간 밝기에 가장 센 필름 그레인.
// 값 묶음(LOOKS)은 그쪽 look.json 처럼 날씨마다 한 줄. 코드는 새로 썼다.
const FILM_GLSL = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ return vn(p) * .5 + vn(p * 2.03) * .3 + vn(p * 4.1) * .2; }
vec3 film(vec3 c, vec2 uv, vec4 L1, vec4 L2, vec3 sh, vec3 hi, float t){
  c *= L1.x; float l = dot(c, vec3(.2126, .7152, .0722));
  c = max(vec3(l) + (c - vec3(l)) * L1.z, 0.);
  c = L2.w * pow(max(c, vec3(1e-4)) / L2.w, vec3(L1.y));
  c *= mix(sh, hi, clamp(l / (l + .25), 0., 1.));
  vec2 q = (uv - .5) * 2.; float r2 = q.x * q.x * .92 + q.y * q.y * .42;
  c *= pow(1. / (1. + L1.w * r2), 2.6);
  c *= 1. - .34 * L2.x * smoothstep(.45, 1.15, length(q * vec2(.8, 1.)));
  float l2 = clamp(dot(c, vec3(.3333)), 0., 1.); float n = h21(uv * vec2(1920., 1080.) + fract(t) * 91.7) - .5;
  c += n * 2. * L2.y * (.35 + 1.2 * sqrt(l2 * (1. - l2)));
  return max(c, 0.);
}`;
// [노출, 대비, 채도, 비네트, 태움, 그레인, 글로, 어두운 곳 색, 밝은 곳 색, 헤이즈, 헤이즈 색, 빛줄기, 아지랑이]
const LOOKS = {
  clear:     { e: 1.10, c: 1.06, s: 1.08, v: .14, b: .12, g: .016, gl: .22, sh: [.98, 1, 1.04], hi: [1.03, 1.01, .97], hz: .07, hc: [.82, .88, .96], sf: .50, sm: 0 },
  rain:      { e: 1.04, c: 1.08, s: .94,  v: .20, b: .22, g: .022, gl: .20, sh: [.95, 1, 1.06], hi: [1, 1.01, 1.02],   hz: .16, hc: [.62, .67, .72], sf: 0,   sm: 0 },
  snow:      { e: 1.08, c: 1.03, s: .92,  v: .14, b: .10, g: .020, gl: .28, sh: [.96, 1, 1.06], hi: [1.02, 1.02, 1.03], hz: .18, hc: [.90, .93, .97], sf: .10, sm: 0 },
  heat:      { e: 1.12, c: 1.08, s: 1.05, v: .16, b: .14, g: .018, gl: .40, sh: [1, .99, .95],  hi: [1.06, 1.02, .93], hz: .12, hc: [1, .93, .80],   sf: .70, sm: .35 },
  dust:      { e: 1.08, c: .97,  s: .86,  v: .18, b: .16, g: .024, gl: .28, sh: [1.01, 1, .95], hi: [1.04, 1, .92],    hz: .30, hc: [.85, .79, .64], sf: .30, sm: 0 },
  night:     { e: 1.10, c: 1.10, s: 1.06, v: .24, b: .28, g: .030, gl: .85, sh: [.94, .98, 1.08], hi: [1.05, 1, .92],  hz: .05, hc: [.10, .13, .20], sf: 0,   sm: 0 },
  nightrain: { e: 1.08, c: 1.10, s: 1.03, v: .26, b: .30, g: .034, gl: .95, sh: [.92, .98, 1.1], hi: [1.05, 1, .92],   hz: .10, hc: [.12, .15, .22], sf: 0,   sm: 0 }
};
const lookNow = JSON.parse(JSON.stringify(LOOKS.clear));
function lookStep(st, k) {
  const T = LOOKS[st] || LOOKS.clear;
  for (const key in T) { if (Array.isArray(T[key])) T[key].forEach((x, n) => { lookNow[key][n] += (x - lookNow[key][n]) * k; }); else lookNow[key] += (T[key] - lookNow[key]) * k; }
}
const wxState = (d, rainy, haze, snowing) => nightOn ? (rainy && !snowing ? 'nightrain' : 'night') : snowing ? 'snow' : rainy ? 'rain' : haze ? 'dust' : d.tmax >= 33 ? 'heat' : 'clear';
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, L1: { value: new THREE.Vector4(1, 1.05, 1.08, .3) }, L2: { value: new THREE.Vector4(.25, .015, 0, .18) }, sh: { value: new THREE.Vector3(1, 1, 1) }, hi: { value: new THREE.Vector3(1, 1, 1) }, t: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform vec4 L1; uniform vec4 L2; uniform vec3 sh; uniform vec3 hi; uniform float t; varying vec2 vUv;' + FILM_GLSL + 'void main(){ vec4 c = texture2D(tDiffuse, vUv); c.rgb = film(c.rgb, vUv, L1, L2, sh, hi, t); gl_FragColor = c; }'
});
composer.addPass(grade);
composer.addPass(new OutputPass());
// 구석 그늘(GTAO) · 카메라 연출 때 심도 — PC 에서만, 받지 못하면 없이 간다
let bokeh = null;
if (!SMALL) {
  import('three/addons/postprocessing/GTAOPass.js').then((m) => {
    const ao = new m.GTAOPass(scene, camera, host.clientWidth || 800, host.clientHeight || 450);
    if (ao.updateGtaoMaterial) ao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 12 });
    ao.blendIntensity = 0.9; composer.insertPass(ao, 1);
  }).catch(() => {});
  import('three/addons/postprocessing/BokehPass.js').then((m) => {
    bokeh = new m.BokehPass(scene, camera, { focus: 20, aperture: 0.0005, maxblur: 0.007 });
    bokeh.enabled = false; composer.insertPass(bokeh, composer.passes.indexOf(bloom));
  }).catch(() => {});
}

const hemi = new THREE.HemisphereLight('#ffffff', '#8a9097', 1.1);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff4e0', 2.2);
sun.position.set(8, 14, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(SMALL ? 1024 : 2048, SMALL ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 12, bottom: -12 });
sun.shadow.radius = 4; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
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

// ---------- 재질 · 주변 환경 ----------
function canvasTex(size, draw, rx, ry) {
  const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
}
function noise(g, n, a0, a1, lo, hi) { for (let i = 0; i < a0; i++) { const v = lo + Math.random() * (hi - lo) | 0; g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + a1 + ')'; const r = Math.random() * 2.2 + 0.4; g.fillRect(Math.random() * n, Math.random() * n, r, r); } }
// 아스팔트: 자글자글한 알갱이 + 얼룩
const asphalt = (g, n) => { g.fillStyle = '#e6e6e6'; g.fillRect(0, 0, n, n); noise(g, n, 9000, 0.5, 150, 255); for (let i = 0; i < 14; i++) { const x = Math.random() * n, y = Math.random() * n, r = 30 + Math.random() * 70, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(120,120,120,.22)'); gr.addColorStop(1, 'rgba(120,120,120,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } };
road.material.map = canvasTex(512, asphalt, 20, 1.25); road.material.map.colorSpace = THREE.SRGBColorSpace;
road.material.bumpMap = canvasTex(512, asphalt, 20, 1.25); road.material.bumpScale = 1.6;
road.material.roughnessMap = road.material.bumpMap; road.material.roughness = 1; road.material.needsUpdate = true;
// 보도: 블록 줄눈
const pavers = (g, n) => { g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, n, n); const k = n / 4; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = 222 + Math.random() * 30 | 0; g.fillStyle = 'rgb(' + v + ',' + v + ',' + (v - 3) + ')'; g.fillRect(x * k + 2, y * k + 2, k - 4, k - 4); } noise(g, n, 3000, 0.25, 170, 255); g.strokeStyle = 'rgba(95,95,95,.9)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * k, 0); g.lineTo(i * k, n); g.moveTo(0, i * k); g.lineTo(n, i * k); g.stroke(); } };
ground.material.map = canvasTex(512, pavers, 70, 70); ground.material.map.colorSpace = THREE.SRGBColorSpace;
ground.material.bumpMap = canvasTex(512, pavers, 70, 70); ground.material.bumpScale = 2; ground.material.roughness = 0.92; ground.material.needsUpdate = true;
// 겹친 바닥 면의 그리는 순서를 못박는다(보도 → 길 → 젖은 막)
ground.renderOrder = 0; road.renderOrder = 1; wet.renderOrder = 2;
[[road, -2], [wet, -3]].forEach(([o, f]) => { o.material.polygonOffset = true; o.material.polygonOffsetFactor = f; o.material.polygonOffsetUnits = f; });
// 연석 · 횡단보도
const curbMat = new THREE.MeshStandardMaterial({ color: '#b9bcb8', roughness: 0.85 });
[3.6, 8.8].forEach((z) => { const c = new THREE.Mesh(new THREE.BoxGeometry(80, 0.14, 0.22), curbMat); c.position.set(0, 0.07, z); c.castShadow = true; c.receiveShadow = true; scene.add(c); });
for (let k = 0; k < 7; k++) { const z = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 3.6), new THREE.MeshStandardMaterial({ color: '#e4e2d6', roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })); z.rotation.x = -Math.PI / 2; z.position.set(-1.8 + k * 0.6, 0.013, 6.2); z.receiveShadow = true; scene.add(z); }
// 뒤쪽 거리 건물(창문은 밤에 켜짐)
const bgMats = [];
function building(x, z, w, h, dpt, tint) {
  const cols = Math.max(2, Math.round(w / 1.1)), rows = Math.max(2, Math.round(h / 1.3));
  const lights = []; for (let k = 0; k < rows * cols; k++) lights.push(Math.random() < 0.42 ? ['#ffd9a0', '#ffe9c4', '#cfe2ff'][Math.random() * 3 | 0] : null);
  const face = (lit) => canvasTex(512, (g, n) => {
    g.fillStyle = lit ? '#000' : tint; g.fillRect(0, 0, n, n);
    const cw = n / cols, rh = n / rows;
    if (!lit) { noise(g, n, 5000, 0.18, 90, 255); g.fillStyle = 'rgba(0,0,0,.10)'; for (let r = 0; r <= rows; r++) g.fillRect(0, r * rh - 3, n, 6); }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = c * cw + cw * 0.18, y = r * rh + rh * 0.2, w2 = cw * 0.64, h2 = rh * 0.56, on = lights[r * cols + c];
      if (lit) { if (on && r < rows - 1) { g.fillStyle = on; g.fillRect(x, y, w2, h2); } continue; }
      g.fillStyle = 'rgba(40,44,50,.9)'; g.fillRect(x - 3, y - 3, w2 + 6, h2 + 6);
      const gr = g.createLinearGradient(x, y, x + w2, y + h2); gr.addColorStop(0, '#9db6cc'); gr.addColorStop(0.5, '#5f7890'); gr.addColorStop(1, '#3d5268'); g.fillStyle = gr; g.fillRect(x, y, w2, h2);
      g.fillStyle = 'rgba(40,44,50,.9)'; g.fillRect(x + w2 / 2 - 1.5, y, 3, h2);
      g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x - 5, y + h2 + 3, w2 + 10, 4);
    }
  }, 1, 1);
  const map = face(false); map.colorSpace = THREE.SRGBColorSpace; const em = face(true); em.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.55, metalness: 0.15, envMap: ENV_DAY, envMapIntensity: 0.6 }); envMats.push(m);
  const roof = new THREE.MeshStandardMaterial({ color: tint, roughness: 0.9 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, dpt), [roof, roof, roof, roof, m, roof]);
  b.position.set(x, h / 2, z); b.receiveShadow = true; scene.add(b); bgMats.push(m);
}
(() => {
  const tints = ['#b9b2a6', '#a7adb3', '#c4bcae', '#9fa6a3', '#b2a79d', '#aab3bd'];
  let x = -30, k = 0;
  while (x < 30) { const w = 3.2 + ((k * 37) % 5) * 0.7, h = 5 + ((k * 53) % 7) * 1.3; building(x + w / 2, -8.5 - ((k * 17) % 3) * 0.6, w, h, 4, tints[k % tints.length]); x += w + 0.25; k++; }
  x = -34; while (x < 34) { const w = 5 + ((k * 29) % 4), h = 12 + ((k * 41) % 6) * 2.2; building(x + w / 2, -15, w, h, 5, tints[(k + 3) % tints.length]); x += w + 0.6; k++; }
})();
// 가로수 — 계절 따라 잎 색이 바뀐다
const leafMat = new THREE.MeshStandardMaterial({ color: '#5f8f4a', roughness: 0.95 });
const trees = [];
[-15.5, -8.6, 8.6, 15.5, -22, 22].forEach((x, n) => {
  const t = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.9, 8), new THREE.MeshStandardMaterial({ color: '#5b4636', roughness: 1 })); trunk.position.y = 0.95; trunk.castShadow = true; t.add(trunk);
  const crown = new THREE.Group(); crown.position.y = 2.5;
  [[0, 0, 0, 0.9], [0.6, -0.15, 0.2, 0.62], [-0.55, -0.1, -0.25, 0.66], [0.1, 0.55, -0.1, 0.62], [-0.15, -0.2, 0.55, 0.58], [0.3, 0.25, 0.45, 0.5], [-0.35, 0.3, 0.2, 0.52], [0.2, -0.3, -0.5, 0.5]].forEach(([a, b, c, r]) => { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), leafMat); f.position.set(a, b, c); f.rotation.set(n, a * 3, c * 2); f.castShadow = true; crown.add(f); });
  t.add(crown);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.9), new THREE.MeshStandardMaterial({ color: '#4d4338', roughness: 1 })); bed.position.y = 0.04; t.add(bed);
  t.position.set(x, 0, n < 4 ? 2.7 : -3.6); t.scale.setScalar(0.95 + (n % 3) * 0.12); scene.add(t); trees.push(crown);
});
// 하늘 · 별 · 가로등 빛기둥
const dome = makeDome('#bfe0f5', '#5d95d6', 120); dome.renderOrder = -10; scene.add(dome);
const stars = (() => { const n = 500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, e = 0.12 + Math.random() * 1.3; p.set([Math.cos(a) * Math.cos(e) * 110, Math.sin(e) * 110, Math.sin(a) * Math.cos(e) * 110], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const s = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false })); scene.add(s); return s; })();
const coneMat = new THREE.MeshBasicMaterial({ color: '#ffcf8a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
[-10.5, -3.6, 3.6, 10.5].forEach((x) => { const c = new THREE.Mesh(new THREE.ConeGeometry(1.7, 3.1, 24, 1, true), coneMat); c.position.set(x, 1.6, 4.25); scene.add(c); });
const ZEN_DAY = new THREE.Color('#3f7fd0'), ZEN_NIGHT = new THREE.Color('#04070d'), LEAF = ['#8a8f86', '#8a8f86', '#9fb07a', '#f0b9c8', '#6fa552', '#5f8f4a', '#4f8443', '#4f8443', '#6c9048', '#d08a3a', '#b0652e', '#8a8f86'].map((c) => new THREE.Color(c));
function look(i, rainy, haze) {
  const clear = (1 - Math.min(1, rainy * 1.4)) * (1 - haze) * (1 - night);
  dome.material.uniforms.hor.value.copy(scene.background);
  dome.material.uniforms.zen.value.copy(scene.background).lerp(ZEN_DAY, 0.6 * clear).lerp(ZEN_NIGHT, night * 0.85);
  stars.material.opacity = night * (1 - Math.min(1, rainy * 2)) * (1 - haze) * 0.9;
  bgMats.forEach((m) => { m.emissiveIntensity = night * 1.5; });
  coneMat.opacity = night * (0.022 + rainy * 0.025 + haze * 0.04);
  const want = night > 0.5 ? ENV_NIGHT : ENV_DAY;
  if (want !== envNow) { envNow = want; envMats.forEach((m) => { m.envMap = want; m.needsUpdate = true; }); }
  let mo = 11; for (let k = 0; k < 12; k++) if (i >= MONTH_START[k]) mo = k;
  leafMat.color.lerp(LEAF[mo], 0.05);
  const bare = (mo === 11 || mo <= 1) ? 0.55 : 1; trees.forEach((c) => { c.scale.x = c.scale.y = c.scale.z += (bare - c.scale.x) * 0.05; });
  if (bokeh) { bokeh.enabled = cine && !reduce; if (bokeh.enabled) bokeh.uniforms.focus.value = camera.position.distanceTo(controls.target); }
}

// ---------- 실사 장면(Higgsfield 로 만든 거리 사진 · 날씨별 7장) ----------
// 같은 거리를 날씨만 바꿔 만든 사진을 겹쳐 두고, 그날 날씨에 맞는 장으로 넘긴다. 못 받으면 3D 모형으로 본다.
const SCENE = (window.WR_SCENES || {});
const sceneUrl = (k, st) => SCENE[k + '-' + st] || ('assets/scene/' + k + '-' + st + '.jpg');
const photo = { on: false, ok: false, key: null, state: '', els: [], top: 0, fx: null, drops: [] };
(() => {
  const w = document.createElement('div'); w.className = 'v3photo'; w.hidden = true;
  for (let k = 0; k < 2; k++) { const im = document.createElement('img'); im.alt = ''; im.decoding = 'async'; w.appendChild(im); photo.els.push(im); }
  photo.fx = document.createElement('canvas'); w.appendChild(photo.fx);
  host.appendChild(w); photo.wrap = w;
  for (let i = 0; i < 420; i++) photo.drops.push([Math.random(), Math.random(), 0.6 + Math.random() * 0.8, Math.random()]);
})();
// 사진을 그대로 띄우지 않고 셰이더로 한 번 거른다: 느린 카메라(밀기 · 흐르기 · 가까운 곳이 더 움직임) → 번짐 → 공기(먼 곳 헤이즈 · 빛줄기 · 아지랑이) → 필름 룩.
// 「공기는 나중에 칠한다」(같은 저장소 9장)를 깊이 대신 화면 높이로 어림했다.
const film = { ok: false, tex: {}, a: null, b: null, mix: 1, cinema: false, move: 0.5 };
const filmCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), filmScene = new THREE.Scene();
const filmMat = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: { A: { value: null }, B: { value: null }, mixv: { value: 1 }, t: { value: 0 }, asp: { value: 16 / 9 }, move: { value: 0.5 },
    L1: { value: new THREE.Vector4() }, L2: { value: new THREE.Vector4() }, sh: { value: new THREE.Vector3(1, 1, 1) }, hi: { value: new THREE.Vector3(1, 1, 1) },
    hz: { value: 0 }, hc: { value: new THREE.Vector3(1, 1, 1) }, sf: { value: 0 }, sm: { value: 0 }, gl: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: 'uniform sampler2D A; uniform sampler2D B; uniform float mixv, t, asp, move, hz, sf, sm, gl; uniform vec4 L1; uniform vec4 L2; uniform vec3 sh, hi, hc; varying vec2 vUv;' + FILM_GLSL + `
vec3 pic(vec2 uv){ return mix(texture2D(A, uv).rgb, texture2D(B, uv).rgb, mixv); }
void main(){
  vec2 uv = vUv; float r = asp / (16. / 9.);
  if (r > 1.) uv.y = (uv.y - .5) / r + .5; else uv.x = (uv.x - .5) * r + .5;
  float far = smoothstep(.02, .58, uv.y);                       // 아래 = 가까움, 위 = 멂
  float z = 1.05 + .035 * move * sin(t * .045);
  vec2 pan = vec2(sin(t * .037), cos(t * .029) * .5) * .011 * move;
  uv = (uv - .5) / z + .5 + pan * (1.6 - far);
  uv.x += sm * .0016 * sin(uv.y * 230. + t * 5.5) * smoothstep(.02, .1, uv.y) * (1. - smoothstep(.16, .3, uv.y));
  vec3 c = pic(uv);
  vec3 g = vec3(0.);
  for (int i = 0; i < 8; i++) { float a = float(i) * .7854; vec2 o = vec2(cos(a), sin(a) * asp);
    g += max(pic(uv + o * .006) - .72, 0.) + .6 * max(pic(uv + o * .018) - .72, 0.); }
  c += g * gl * .17;
  float n = fbm(vec2(uv.x * 3. + t * .012, uv.y * 5. - t * .004));
  c = mix(c, hc, clamp(hz * (.25 + .75 * far) * (.6 + .8 * n), 0., .85));
  vec2 sp = vec2(.08, 1.12), dv = vUv - sp; float ang = atan(dv.y, dv.x);
  float ray = pow(fbm(vec2(ang * 9., t * .02)), 2.2) * smoothstep(1.5, .1, length(dv)) * (.35 + .65 * far);
  c += vec3(1., .93, .8) * ray * sf * .5;
  gl_FragColor = vec4(clamp(film(c, vUv, L1, L2, sh, hi, t), 0., 1.), 1.);
}`
});
filmScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), filmMat));
const filmLoader = new THREE.TextureLoader();
function filmTex(url, done) {
  if (film.tex[url]) { if (film.tex[url].image) done(film.tex[url]); return; }
  film.tex[url] = filmLoader.load(url, (tx) => { tx.colorSpace = THREE.NoColorSpace; tx.minFilter = THREE.LinearFilter; tx.generateMipmaps = false; tx.wrapS = tx.wrapT = THREE.MirroredRepeatWrapping; done(tx); });
}
function filmShow(url) {
  film.want = url;
  filmTex(url, (tx) => { if (film.want !== url) return; const u = filmMat.uniforms;
    if (!film.ok) { u.A.value = u.B.value = tx; film.mix = 1; film.ok = true; photo.wrap.classList.add('gl'); }
    else { u.A.value = film.mix > 0.5 ? u.B.value : u.A.value; u.B.value = tx; film.mix = 0; } });
}
function filmFrame(st, dt, now) {
  lookStep(st, Math.min(1, dt * 1.6));
  const u = filmMat.uniforms, L = lookNow;
  film.mix = Math.min(1, film.mix + dt / 1.4); u.mixv.value = film.mix * film.mix * (3 - 2 * film.mix);
  u.t.value = reduce ? 0 : now / 1000; u.asp.value = host.clientWidth / Math.max(1, host.clientHeight);
  film.move += ((film.cinema ? 1.6 : 0.6) * (reduce ? 0 : 1) - film.move) * 0.05; u.move.value = film.move;
  u.L1.value.set(L.e, L.c, L.s, L.v); u.L2.value.set(L.b, reduce ? 0 : L.g, 0, .45); u.sh.value.fromArray(L.sh); u.hi.value.fromArray(L.hi);
  u.hz.value = L.hz; u.hc.value.fromArray(L.hc); u.sf.value = L.sf; u.sm.value = reduce ? 0 : L.sm; u.gl.value = L.gl;
}
function photoPreset(key) {
  photo.key = key; photo.ok = false; photo.state = '';
  const probe = new Image();
  probe.onload = () => { photo.ok = true; ['rain', 'snow', 'heat', 'dust', 'night', 'nightrain'].forEach((st) => { new Image().src = sceneUrl(key, st); }); photoMode(photo.want !== false); };
  probe.onerror = () => { photo.ok = false; photoMode(false); };
  probe.src = sceneUrl(key, 'clear');
}
function photoMode(v) {
  photo.on = !!v && photo.ok; photo.wrap.hidden = !photo.on;
  if (hud.view) { hud.view.hidden = !photo.ok; hud.view.textContent = photo.on ? '3D 모형으로' : '실사 장면으로'; hud.view.setAttribute('aria-pressed', photo.on); }
  if (hud.cine) { const on = photo.on ? film.cinema : cine; hud.cine.setAttribute('aria-pressed', on); hud.cine.textContent = photo.on ? (on ? '영화 화면 끄기' : '영화 화면') : (on ? '연출 끄기' : '카메라 연출'); }
  host.classList.toggle('bars', photo.on && film.cinema);
  if (photo.on) photo.state = '';
}
function photoFrame(d, rainy, haze, snowing, dt) {
  const st = wxState(d, rainy, haze, snowing);
  if (st !== photo.state) {
    filmShow(sceneUrl(photo.key, st));
    photo.state = st; photo.top = 1 - photo.top;
    const im = photo.els[photo.top]; im.src = sceneUrl(photo.key, st);
    photo.els[photo.top].classList.add('on'); photo.els[1 - photo.top].classList.remove('on');
  }
  // 비 · 눈은 사진 위에 얇게 흘린다
  const c = photo.fx, w = c.clientWidth, h = c.clientHeight;
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const g = c.getContext('2d'); g.clearRect(0, 0, w, h);
  const wetP = snowing ? 0 : rainy, n = Math.round((snowing ? 260 : wetP * 420) * (reduce ? 0 : 1));
  if (!n) return;
  g.strokeStyle = 'rgba(225,235,245,.38)'; g.fillStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const p = photo.drops[i];
    if (snowing) { p[1] = (p[1] + dt * 0.09 * p[2]) % 1; p[0] = (p[0] + Math.sin(p[3] * 9 + p[1] * 8) * dt * 0.02 + 1) % 1; g.moveTo(p[0] * w + 2 * p[2], p[1] * h); g.arc(p[0] * w, p[1] * h, 1.2 + p[2], 0, 6.3); }
    else { p[1] = (p[1] + dt * 1.5 * p[2]) % 1; const x = p[0] * w, y = p[1] * h; g.moveTo(x, y); g.lineTo(x - 3, y + 16 * p[2]); }
  }
  if (snowing) g.fill(); else g.stroke();
}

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
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material && 'envMapIntensity' in o.material) { o.material = o.material.clone(); o.material.envMap = ENV; o.material.envMapIntensity = 0.9; ['map', 'normalMap', 'roughnessMap', 'metalnessMap'].forEach((k) => { if (o.material[k]) o.material[k].anisotropy = renderer.capabilities.getMaxAnisotropy(); }); envMats.push(o.material); } } });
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
  if (photo.key !== res.presetKey) photoPreset(res.presetKey);
  const ch = scenarioChoices(res);
  hud.pick.innerHTML = '';
  ch.forEach((c) => { const o = document.createElement('option'); o.value = c.j; o.textContent = c.label + ' — ' + res.scenarios[c.j].label.split(' (')[0]; hud.pick.appendChild(o); });
  setScenario(ch[0].j);
}
window.addEventListener('wr:result', onResult);
hud.pick.onchange = () => setScenario(+hud.pick.value);
hud.play.onclick = () => { playing = !playing; if (day >= 364) day = 0; syncPlay(); };
hud.seek.oninput = () => { day = +hud.seek.value; };
if (hud.view) hud.view.onclick = () => { photo.want = !photo.on; photoMode(photo.want); };
if (hud.night) hud.night.onclick = () => { nightOn = !nightOn; hud.night.setAttribute('aria-pressed', nightOn); hud.night.textContent = nightOn ? '낮으로' : '밤으로'; };
if (hud.cine) hud.cine.onclick = () => { if (photo.on) { film.cinema = !film.cinema; photoMode(true); return; } cine = !cine; hud.cine.setAttribute('aria-pressed', cine); hud.cine.textContent = cine ? '연출 끄기' : '카메라 연출'; controls.enabled = !cine; if (!cine) { camera.position.set(9, 9, 17); controls.target.set(0, 1.2, 0); } };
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
    scene.fog.near += ((haze ? 14 : rainy ? 20 : 30) - scene.fog.near) * 0.06;
    scene.fog.far += ((haze ? 72 - haze * 26 : rainy ? 64 : 80) - scene.fog.far) * 0.06;
    sun.intensity += (((rainy ? 0.5 : haze ? 1.0 : d.tmax >= 33 ? 3.2 : 2.2) * (1 - night * 0.93)) - sun.intensity) * 0.06;
    hemi.intensity = 1.1 * (1 - night * 0.8);
    if (envMats.length > 400) envMats.splice(0, envMats.length - 400);
    envMats.forEach((m) => { m.envMapIntensity = 0.9 * (1 - night * 0.75) * (rainy ? 0.7 : 1); });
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
    look(i, rainy, haze);
    const wst = wxState(d, rainy, haze, snowing);
    if (photo.on) { photoFrame(d, rainy, haze, snowing, dt); filmFrame(wst, dt, now); }
    else { lookStep(wst, Math.min(1, dt * 1.6)); const L = lookNow, gu = grade.uniforms; gu.L1.value.set(1 + (L.e - 1) * .5, 1 + (L.c - 1) * .6, L.s, L.v); gu.L2.value.set(L.b, reduce ? 0 : L.g * .45, 0, .18); gu.sh.value.fromArray(L.sh); gu.hi.value.fromArray(L.hi); gu.t.value = now / 1000; }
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
  if (photo.on && film.ok) renderer.render(filmScene, filmCam); else if (!photo.on) composer.render();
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
