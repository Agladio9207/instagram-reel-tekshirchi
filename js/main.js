import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildWorld, Sky, MODES, FLOORS, floorY } from './world.js';
import { makeFlats } from './flat.js';

/* ====== SOZLAMALAR: haqiqiy loyiha uchun shu yerni almashtiring ====== */
let TELEGRAM = '', PHONE = ''; // masalan 'https://t.me/...' va '+998 ...'; bo'sh bo'lsa tugma ko'rinmaydi. Saytda sozlamalardan olinadi
const TYPES = [ // plan: x, y, en, bo'y (metr), fasad pastda
  { id: 'A', rooms: 2, area: 70, side: 'janub, hovli tomon', plan: [0, 6, 10, 7], balcony: 'bor' },
  { id: 'B', rooms: 2, area: 60, side: 'shimol tomon', plan: [0, 0, 10, 6], balcony: "yo'q" },
  { id: 'C', rooms: 3, area: 80, side: 'janub, hovli tomon', plan: [14, 5, 10, 8], balcony: 'bor' },
  { id: 'D', rooms: 1, area: 50, side: 'shimol tomon', plan: [14, 0, 10, 5], balcony: "yo'q" }];
const STATUS = ['0010', '2001', '0200', '1002', '0020', '0100', '2010', '0001']; // 2-9 qavat; 0 bo'sh, 1 band, 2 sotilgan
const perM = f => 9 + (f - 2) * .1; // namuna narx, mln so'm / m2
/* ===================================================================== */

const $ = id => document.getElementById(id), ST = [["Bo'sh", ''], ['Band qilingan', 'band'], ['Sotilgan', 'sold']];
const units = []; for (let f = 2; f <= FLOORS; f++) TYPES.forEach((t, i) => units.push({ ...t, f, no: (f - 2) * 4 + i + 1, st: +STATUS[f - 2][i], price: Math.round(t.area * perM(f)) }));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches, small = () => innerWidth <= 760;
const pause = ms => new Promise(r => setTimeout(r, ms)), step = async p => { $('bar').style.width = p + '%'; await pause(20); };

await step(35);
const renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
let dpr = Math.min(devicePixelRatio, touch ? 1.75 : 2); renderer.setPixelRatio(dpr);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, .1, 1500);
scene.fog = new THREE.FogExp2('#fff', .003);
await document.fonts?.load('800 40px Inter').catch(() => {});
await step(50); const world = buildWorld(scene);
await step(75); const sky = new Sky(renderer, scene);
const roomEnv = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
const flat = makeFlats(scene, roomEnv);
await step(90);
const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(); sun.castShadow = true; sun.shadow.mapSize.setScalar(touch ? 2048 : 4096); sun.shadow.bias = -.0004; scene.add(hemi, sun, sun.target);

let composer, bloom, ao;
if (!touch) {
  composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, cam)); ao = new GTAOPass(scene, cam, 4, 4); ao.updateGtaoMaterial({ radius: .32, distanceExponent: 1.5, thickness: .5, scale: 1.1, samples: 16 }); ao.blendIntensity = .75; ao.enabled = false; composer.addPass(ao); bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .3, .55, 1.05); composer.addPass(bloom); composer.addPass(new OutputPass());
}

/* ---------- vaqt ---------- */
let mode = 'tong', inside = false, floor = 0;
const lerpC = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);
function applyMode() {
  const m = MODES[mode]; sky.set(m); scene.environment = sky.env(mode); scene.fog.color.set(m.fog); scene.fog.density = m.fogD; scene.environmentIntensity = m.env;
  world.setNight(m.night, m); sun.color.set(m.lightC); hemi.color.set(m.hemi[0]); hemi.groundColor.set(m.hemi[1]);
  const d = new THREE.Vector3(...m.light).normalize(), s = sun.shadow.camera;
  if (inside) { // quyosh nuri derazadan tushsin
    const f = flat.cur, [tx, tz] = f.toWorld(5, f.D / 2); sun.target.position.set(tx, floorY(floor) + 1, tz); if (mode === 'tong') d.set(...(f.north ? [-.5, .42, -.76] : [.42, .5, .76])).normalize(); s.left = s.bottom = -8; s.right = s.top = 8; sun.shadow.normalBias = .02; sun.intensity = m.lightI * (mode === 'tun' ? .3 : mode === 'tong' ? .8 : 1.1); hemi.intensity = m.hemi[2] * (mode === 'kun' ? .5 : mode === 'tong' ? .22 : .08);
  } else { sun.target.position.set(0, 6, 4); s.left = s.bottom = -52; s.right = s.top = 52; sun.shadow.normalBias = .06; sun.intensity = m.lightI; hemi.intensity = m.hemi[2]; }
  sun.position.copy(sun.target.position).addScaledVector(d, 110); s.near = 20; s.far = 230; s.updateProjectionMatrix(); sun.target.updateMatrixWorld();
  renderer.toneMappingExposure = m.exp * (inside ? .95 : 1);
  if (bloom) { bloom.strength = inside ? .14 : .1 + .22 * m.night; ao.enabled = inside && !ao.off; }
  flat.ambient(mode === 'kun' ? 1 : mode === 'tong' ? .5 : .05); shadows();
  for (const b of $('time').children) b.setAttribute('aria-pressed', b.dataset.m === mode);
}
const shadows = () => { renderer.shadowMap.needsUpdate = true; flat.refresh(); };
$('time').onclick = e => { const m = e.target.dataset.m; if (m) { mode = m; applyMode(); } };

/* ---------- tashqi kamera ---------- */
const ctl = new OrbitControls(cam, $('gl')); Object.assign(ctl, { enableDamping: true, dampingFactor: .06, enablePan: false, minDistance: 20, maxDistance: 92, maxPolarAngle: 1.53, minPolarAngle: .15, rotateSpeed: .55, autoRotate: !calm, autoRotateSpeed: .35 });
const VIEWS = { Umumiy: [45, 12, 61, 0, 17, 0], Old: [0, 11, 74, 0, 17, 0], Yon: [-66, 17, 22, 0, 16, 0], Orqa: [-30, 20, -64, 0, 15, 0], Kirish: [-3.500, 4.2, 33, 0, 7, 6], Yuqori: [30, 56, 34, 0, 8, 2] };
let fly = null, shift = [0, 0], shiftTo = [0, 0];
const sph = (p, t) => new THREE.Spherical().setFromVector3(p.clone().sub(t));
function flyTo([x, y, z, tx, ty, tz], dur = 1.700) {
  const t1 = new THREE.Vector3(tx, ty, tz), a = sph(cam.position, ctl.target), b = sph(new THREE.Vector3(x, y, z), t1); let d = b.theta - a.theta; d = Math.atan2(Math.sin(d), Math.cos(d)); b.theta = a.theta + d;
  const k = small() && innerHeight > innerWidth ? 1.32 : 1; if (dur !== 1) b.radius = Math.min(b.radius * k, 104);
  ctl.autoRotate = false; ctl.enabled = false; return new Promise(done => { fly = { t: 0, dur: calm ? .01 : dur, a, b, t0: ctl.target.clone(), t1, done }; });
}
const setViewBtn = n => { document.body.toggleAttribute('data-close', !!n && n !== 'Umumiy'); for (const b of $('views').children) b.setAttribute('aria-pressed', b.textContent === n); };
for (const n in VIEWS) { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { setViewBtn(n); flyTo(VIEWS[n]); }; $('views').append(b); }

/* ---------- qavatlar ---------- */
const freeOn = f => units.filter(u => u.f === f && !u.st).length;
for (let f = FLOORS; f >= 1; f--) { const b = document.createElement('button'); b.dataset.f = f; b.innerHTML = `${f}<em>${f > 1 ? freeOn(f) + " bo'sh" : "do'kon"}</em>`; b.setAttribute('aria-label', `${f}-qavat`); b.onclick = () => openFloor(f); b.onpointerenter = () => !touch && world.place(world.hover, f); b.onpointerleave = () => world.place(world.hover, 0); $('rail').append(b); }
let tab = 'plan', unit = null, filter = 0;
function openFloor(f, u) {
  floor = f; unit = u ?? (f > 1 ? units.find(x => x.f === f && !x.st) ?? units.find(x => x.f === f) : null); if (!u) tab = 'plan';
  $('panel').hidden = false; document.body.dataset.panel = 1; world.place(world.pick, f); world.pick.material.opacity = .07; world.place(world.hover, 0); $('tag').hidden = true;
  for (const b of $('rail').children) b.setAttribute('aria-pressed', +b.dataset.f === f);
  setViewBtn(''); const y = floorY(f) + 1.6, s = unit && unit.id > 'B' ? 1 : -1, back = unit && (unit.id === 'B' || unit.id === 'D') ? -1 : 1;
  flyTo([s * 25, y + 8, back * 48, 0, Math.max(y, 6), 0], 1.4); draw(); layout();
}
function closePanel() { floor = 0; unit = null; $('panel').hidden = true; delete document.body.dataset.panel; world.place(world.pick, 0); for (const b of $('rail').children) b.setAttribute('aria-pressed', false); layout(); setViewBtn('Umumiy'); flyTo(VIEWS.Umumiy); }
const price = n => n.toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + " mln so'm";
function draw() {
  $('fname').textContent = floor + '-qavat'; $('up').disabled = floor >= FLOORS; $('down').disabled = floor <= 1;
  for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.dataset.t === tab);
  const P = $('pbody');
  if (tab === 'list') {
    const L = units.filter(u => !u.st && (!filter || u.rooms === filter));
    P.innerHTML = `<div class="chips" role="group" aria-label="Xonalar soni">${[0, 1, 2, 3].map(n => `<button data-n="${n}" aria-pressed="${n === filter}">${n ? n + ' xonali' : 'Hammasi'}</button>`).join('')}</div><p class="soft">${L.length} ta bo'sh xonadon, namuna narxlar</p><div class="list">${L.map(u => `<button data-u="${u.no}"><b>${u.rooms} xonali, ${u.area} m²</b><b>${price(u.price)}</b><span>${u.f}-qavat, ${u.no}-xonadon</span></button>`).join('')}</div>`;
  } else if (floor === 1) {
    P.innerHTML = `<div class="plan"><span style="left:0;top:0;width:41.700%;height:100%">Do'konlar<br>130 m²</span><span style="left:42.500%;top:0;width:15%;height:100%">Kirish<br>zali</span><span style="left:58.300%;top:0;width:41.700%;height:100%">Do'konlar<br>130 m²</span></div><p>Birinchi qavatda kirish zali va do'konlar joylashgan. Xonadonlar 2-qavatdan boshlanadi.</p>`;
  } else {
    const u = unit, F = units.filter(x => x.f === floor);
    P.innerHTML = `<div class="plan">${F.map(x => { const [l, t, w, h] = x.plan; return `<button class="${ST[x.st][1]}" data-u="${x.no}" aria-pressed="${x === u}" style="left:${l / .24}%;top:${t / .13}%;width:calc(${w / .24}% - 4px);height:calc(${h / .13}% - 4px)">${x.rooms} xonali<small>${x.st ? ST[x.st][0] : x.area + ' m²'}</small></button>`; }).join('')}<span style="left:41.700%;top:0;width:calc(16.600% - 4px);height:calc(100% - 4px)">Lift va<br>zina</span></div><p class="soft front">Hovli tomon</p>
    <div class="unit"><h3>${u.no}-xonadon <span class="st ${ST[u.st][1]}">${ST[u.st][0]}</span></h3>
    <div class="price">${price(u.price)}<small>Namuna narx, 1 m² ${perM(u.f).toFixed(1).replace('.', ',')} mln so'm</small></div>
    <dl class="facts"><div><dt>Xonalar</dt><dd>${u.rooms}</dd></div><div><dt>Maydoni</dt><dd>${u.area} m²</dd></div><div><dt>Balkon</dt><dd>${u.balcony}</dd></div></dl>
    <div class="row"><button class="solid" id="go">Ichiga kirish</button>${u.st < 2 ? '<button class="ghost" id="cost">Narxini bilish</button>' : ''}</div></div>`;
    $('go').onclick = enter; if ($('cost')) $('cost').onclick = ask;
  }
}
$('pbody').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) { filter = +b.dataset.n; draw(); } else if (b.dataset.u) { const u = units[b.dataset.u - 1]; tab = 'plan'; if (u.f !== floor || (u.id === 'B' || u.id === 'D') !== (unit?.id === 'B' || unit?.id === 'D')) openFloor(u.f, u); else { unit = u; draw(); } } };
$('tabs').onclick = e => { if (e.target.dataset.t) { tab = e.target.dataset.t; draw(); } };
$('up').onclick = () => openFloor(floor + 1); $('down').onclick = () => openFloor(floor - 1); $('pclose').onclick = closePanel;
function ask() {
  const u = unit; $('askwhat').textContent = `${u.f}-qavat, ${u.no}-xonadon, ${u.rooms} xonali, ${u.area} m²`;
  $('askmsg').textContent = `Assalomu alaykum! Isfar Qurilish, ${u.f}-qavatdagi ${u.no}-xonadon (${u.rooms} xonali, ${u.area} m²) narxini bilmoqchiman.`; $('copy').textContent = 'Matnni nusxalash';
  $('tg').hidden = !TELEGRAM; if (TELEGRAM) $('tg').href = TELEGRAM; $('tel').hidden = !PHONE; if (PHONE) { $('tel').href = 'tel:' + PHONE.replace(/[^\d+]/g, ''); $('tel').textContent = PHONE; } $('asknote').textContent = TELEGRAM || PHONE ? 'Bino, narxlar va bandlik namuna. Haqiqiy narxni sotuv ofisi aytadi.' : "Bu namuna. Haqiqiy saytda shu yerda Telegram va telefon raqamingiz turadi."; $('ask').showModal();
}
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('askmsg').textContent); $('copy').textContent = 'Nusxalandi'; } catch { $('copy').textContent = "Matnni qo'lda belgilab oling"; } };
$('askclose').onclick = () => $('ask').close();
if (location.pathname.startsWith('/static/3d/')) { // sotuv sayti ichida: orqaga havola, telefon va Telegram admin sozlamalaridan
  $('home').href = '/?intro=0'; $('back').hidden = false;
  fetch('/api/settings').then(r => r.json()).then(s => { PHONE = String(s.phone || '').trim(); const u = String(s.telegram || '').replace(/^@/, '').trim(); if (u) TELEGRAM = 'https://t.me/' + encodeURIComponent(u); }).catch(() => {});
}

/* ---------- binoni bosish ---------- */
const ray = new THREE.Raycaster(), P2 = new THREE.Vector2(); let dn = null;
const pickAt = e => { P2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(P2, cam); return ray.intersectObjects(world.hits)[0]?.object.userData.f ?? 0; };
const gl = $('gl');
gl.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; ctl.autoRotate = false; });
gl.addEventListener('pointermove', e => { if (inside || e.pointerType !== 'mouse' || e.buttons || fly) return; const f = pickAt(e); world.place(world.hover, f === floor ? 0 : f); gl.style.cursor = f ? 'pointer' : 'grab'; const t = $('tag'); t.hidden = !f; if (f) { t.textContent = f > 1 ? `${f}-qavat, ${freeOn(f)} ta bo'sh` : "1-qavat, do'konlar"; t.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - 170)}px,${e.clientY + 14}px)`; } });
gl.addEventListener('pointerleave', () => { world.place(world.hover, 0); $('tag').hidden = true; });
gl.addEventListener('pointerup', e => { if (inside || !dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 7) return; const f = pickAt(e); if (f) openFloor(f); });

/* ---------- xonadon ichida ---------- */
const me = { x: 0, z: 0, yaw: 0, pitch: 0, bob: 0 }, keys = new Set(), stick = [0, 0]; let jump = null, look = null, saved = null;
let dot = null;
$('hint').textContent = touch ? "Chap doira bilan yuring, ekranni surib atrofga qarang" : 'W A S D bilan yuring, sichqonchani bosib surib qarang';
function setRoom(i, now) { const { x, z, yaw, pitch } = flat.cur.rooms[i]; if (now || calm) Object.assign(me, { x, z, yaw, pitch }); else { $('fade').style.opacity = 1; setTimeout(() => { Object.assign(me, { x, z, yaw, pitch }); $('fade').style.opacity = 0; }, 330); } markRoom(i); }
const markRoom = i => { [...$('rooms').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
async function enter() {
  if (!unit || fly && inside) return; saved = [cam.position.clone(), ctl.target.clone()]; const f = floor, y = floorY(f) + 1.6, id = unit.id, wx = id < 'C' ? -5 : id === 'C' ? 5 : 7, wz = id === 'A' || id === 'C' ? 1 : -1;
  $('panel').hidden = true; shiftTo = [0, 0];
  const p = flyTo([wx, y + .3, wz * 19, wx, y, wz * 5], 1); await pause(calm ? 0 : 620); $('fade').style.opacity = 1; await p; await pause(200);
  inside = true; document.body.dataset.view = 'in'; ctl.enabled = false; world.house.visible = false; world.pick.visible = world.hover.visible = false; flat.enter(id, floorY(f));
  $('mini').innerHTML = flat.cur.plan; dot = $('me'); $('rooms').replaceChildren(...flat.cur.rooms.map((r, i) => { const b = document.createElement('button'); b.textContent = r.name; b.onclick = () => setRoom(i); return b; })); $('rooms').scrollLeft = 0;
  cam.near = .05; layout(); setRoom(0, true); sync(); applyMode(); await pause(120); $('fade').style.opacity = 0; $('hint').style.opacity = 1; setTimeout(() => $('hint').style.opacity = 0, 6500); gl.focus?.();
}
async function leave() {
  $('fade').style.opacity = 1; await pause(calm ? 0 : 460); inside = false; keys.clear(); document.body.dataset.view = 'out'; world.house.visible = true; flat.exit(); cam.near = .1; $('panel').hidden = false; world.place(world.pick, floor);
  cam.position.copy(saved[0]); ctl.target.copy(saved[1]); ctl.enabled = true; layout(); applyMode(); await pause(80); $('fade').style.opacity = 0;
}
$('exit').onclick = leave;
const sync = () => { $('tLight').setAttribute('aria-pressed', !!flat.light); $('tCur').setAttribute('aria-pressed', !!flat.curtain); $('tTv').setAttribute('aria-pressed', flat.tv); };
$('tLight').onclick = () => { flat.setLight(!flat.light); applyMode(); sync(); }; $('tCur').onclick = () => { flat.setCurtain(!flat.curtain); sync(); }; $('tTv').onclick = () => { flat.setTv(!flat.tv); sync(); };
gl.addEventListener('pointerdown', e => { if (inside && !look) { look = [e.pointerId, e.clientX, e.clientY]; gl.setPointerCapture(e.pointerId); } });
gl.addEventListener('pointermove', e => { if (!inside || !look || look[0] !== e.pointerId) return; const s = touch ? .0052 : .0036; me.yaw += (e.clientX - look[1]) * s; me.pitch = Math.max(-1.2, Math.min(1.2, me.pitch + (e.clientY - look[2]) * s)); look[1] = e.clientX; look[2] = e.clientY; });
for (const t of ['pointerup', 'pointercancel']) gl.addEventListener(t, e => { if (look?.[0] === e.pointerId) look = null; });
const KEY = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr' };
addEventListener('keydown', e => { if (!inside) { if (e.code === 'Escape' && !$('panel').hidden && !$('ask').open && !fly) closePanel(); return; } if (e.code === 'Escape') return leave(); if (KEY[e.code]) { keys.add(KEY[e.code]); e.preventDefault(); } });
addEventListener('keyup', e => keys.delete(KEY[e.code])); addEventListener('blur', () => keys.clear());
const st = $('stick'), knob = st.firstElementChild; let sid = null;
const moveStick = e => { const r = st.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick[0] = x; stick[1] = y; knob.style.transform = `translate(${x * 36}px,${y * 36}px)`; };
st.onpointerdown = e => { sid = e.pointerId; st.setPointerCapture(sid); moveStick(e); }; st.onpointermove = e => { if (sid === e.pointerId) moveStick(e); }; st.onpointerup = st.onpointercancel = () => { sid = null; stick[0] = stick[1] = 0; knob.style.transform = ''; };
const blocked = (x, z) => flat.cur.blocked(x, z);
function walk(dt) {
  const f = (keys.has('f') ? 1 : 0) - (keys.has('b') ? 1 : 0) - stick[1], s = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0) + stick[0]; me.yaw += ((keys.has('tl') ? 1 : 0) - (keys.has('tr') ? 1 : 0)) * dt * 1.7;
  const l = Math.hypot(f, s);
  if (l > .08) { const k = 1.9 * dt / Math.max(1, l), dx = (-Math.sin(me.yaw) * f + Math.cos(me.yaw) * s) * k, dz = (-Math.cos(me.yaw) * f - Math.sin(me.yaw) * s) * k; if (!blocked(me.x + dx, me.z)) me.x += dx; if (!blocked(me.x, me.z + dz)) me.z += dz; me.bob += dt * 8; markRoom(flat.cur.roomAt(me.x, me.z)); $('hint').style.opacity = 0; }
  const [wx, wz] = flat.cur.toWorld(me.x, me.z); cam.position.set(wx, floorY(floor) + 1.6 + (calm ? 0 : Math.sin(me.bob) * .012), wz); cam.rotation.set(me.pitch, me.yaw + flat.cur.rot, 0, 'YXZ');
  dot.setAttribute('transform', `translate(${me.x} ${me.z}) rotate(${-me.yaw * 57.300})`);
}

/* ---------- o'lcham va sikl ---------- */
function layout() {
  const w = innerWidth, h = innerHeight, open = !$('panel').hidden && !inside;
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); composer?.setPixelRatio(dpr); composer?.setSize(w, h);
  cam.aspect = w / h; cam.fov = inside ? (w < h ? 82 : 66) : (w < h ? 48 : 34); cam.updateProjectionMatrix();
  shiftTo = inside ? [0, 0] : small() ? [0, open ? .29 : -.03] : open ? [.12, 0] : [w > 900 ? -.1 : -.05, 0]; if (inside) { shift = [0, 0]; cam.clearViewOffset(); }
}
addEventListener('resize', layout);
let last = performance.now(), slow = 0, frames = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000), raw = now - last; last = now;
  if (++frames > 60 && raw < 400) { slow += raw > 34 ? 1 : -1; slow = Math.max(0, slow); if (slow > 50) { slow = 0; if (ao && !ao.off && inside) { ao.off = true; ao.enabled = false; } else if (composer) { composer = bloom = ao = null; } else if (dpr > 1) dpr = Math.max(1, dpr - .4); else slow = -1e9; layout(); } } // sekin qurilmada sifatni pasaytirish
  if (fly) { fly.t = Math.min(1, fly.t + dt / fly.dur); const k = fly.t < .5 ? 4 * fly.t ** 3 : 1 - ((-2 * fly.t + 2) ** 3) / 2, s = new THREE.Spherical(fly.a.radius + (fly.b.radius - fly.a.radius) * k, fly.a.phi + (fly.b.phi - fly.a.phi) * k, fly.a.theta + (fly.b.theta - fly.a.theta) * k); ctl.target.lerpVectors(fly.t0, fly.t1, k); cam.position.setFromSpherical(s).add(ctl.target); cam.lookAt(ctl.target); if (fly.t >= 1) { const d = fly.done; fly = null; ctl.enabled = !inside; d(); } }
  else if (inside) walk(dt); else ctl.update(dt);
  if (!inside) { cam.position.y = Math.max(1.4, cam.position.y); for (const i of [0, 1]) shift[i] += (shiftTo[i] - shift[i]) * Math.min(1, dt * 4); cam.setViewOffset(innerWidth, innerHeight, shift[0] * innerWidth, shift[1] * innerHeight, innerWidth, innerHeight); }
  sky.mesh.position.copy(cam.position); world.tick(dt); if (inside && flat.tick(dt, now / 1000)) shadows();
  composer ? composer.render() : renderer.render(scene, cam);
}
layout(); shift = [...shiftTo]; cam.position.set(...VIEWS.Umumiy.slice(0, 3)); ctl.target.set(...VIEWS.Umumiy.slice(3)); if (innerWidth < innerHeight) cam.position.multiplyScalar(1.22); ctl.update(); setViewBtn('Umumiy'); applyMode(); await step(100);
requestAnimationFrame(frame); await pause(150); $('load').style.opacity = 0; setTimeout(() => $('load').remove(), 750); window.__ready = true;
