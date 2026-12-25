// Bino, hovli, shahar va osmon
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Batch, mat, canvasTex, speckle, wall, rnd, rr, reseed, sunMark } from './kit.js';

export const FLOORS = 9, G = 4.4, FH = 3.2;
export const floorY = f => f === 1 ? 0 : G + (f - 2) * FH;
const TOP = floorY(9) + FH;

/* ---------- osmon ---------- */
export const MODES = {
  tong: { top: '#122c6e', mid: '#6a73b4', hor: '#ffae66', low: '#c98d72', sun: [-.80, .105, -.58], sunC: '#ffd89a', size: .034, glow: .7, stars: 0, light: [-.72, .30, .62], lightC: '#ffb377', lightI: 2.3, hemi: ['#8fa6ee', '#4d4a5c', .85], env: .5, fog: '#a98a9e', fogD: .0030, night: .86, exp: .95 },
  kun: { top: '#2465c4', mid: '#7fb0e6', hor: '#dcebf7', low: '#c8d6dd', sun: [.5, .72, .62], sunC: '#fffbe8', size: .025, glow: .35, stars: 0, light: [.52, .8, .62], lightC: '#fff3dc', lightI: 3.4, hemi: ['#cfe2ff', '#7f8a6b', .9], env: .6, fog: '#cfdfec', fogD: .0021, night: 0, exp: .86 },
  tun: { top: '#040822', mid: '#0d1a4c', hor: '#33458c', low: '#101a40', sun: [-.55, .42, -.72], sunC: '#eef2ff', size: .02, glow: .16, stars: 1, light: [-.5, .7, .55], lightC: '#93a8f0', lightI: .75, hemi: ['#4760b5', '#141a35', .8], env: .42, fog: '#1a2660', fogD: .0045, night: 1, exp: 1.08 }
};
function skyMat() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sun: { value: new THREE.Vector3() }, sunC: { value: new THREE.Color() }, size: { value: .03 }, glow: { value: 1 }, stars: { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 top,mid,hor,low,sun,sunC;uniform float size,glow,stars;
    float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5453);}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(vec3(i,1.)),h(vec3(i+vec2(1,0),1.)),f.x),mix(h(vec3(i+vec2(0,1),1.)),h(vec3(i+vec2(1,1),1.)),f.x),f.y);}
    void main(){vec3 v=normalize(d);float y=v.y;
    vec3 c=y<0.?mix(hor,low,smoothstep(0.,-.12,y)):mix(mix(hor,mid,smoothstep(0.,.24,y)),top,smoothstep(.16,.75,y));
    float a=acos(clamp(dot(v,normalize(sun)),-1.,1.));
    c+=sunC*glow*(.55*exp(-a*5.)+.5*exp(-a*18.));
    if(y>.01){vec2 q=v.xz/(y+.22);float cl=n2(q*2.2)*.5+n2(q*4.6+3.)*.3+n2(q*9.+7.)*.2;cl=smoothstep(.5,.82,cl)*smoothstep(.02,.2,y)*(1.-stars*.75);c=mix(c,mix(hor,vec3(1.),.35)*(1.-stars*.8),cl*.5);
      vec3 w=v*110.,s=floor(w);float r=h(s);c+=stars*step(.986,r)*smoothstep(.34,.06,length(fract(w)-.5))*smoothstep(.04,.26,y)*(.35+.9*h(s+4.));}
    c=mix(c,sunC*2.4,1.-smoothstep(size,size*1.12,a));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`
  });
}
export class Sky {
  constructor(renderer, scene) {
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), skyMat()); this.mesh.frustumCulled = false; this.mesh.renderOrder = -1;
    scene.add(this.mesh); this.pm = new THREE.PMREMGenerator(renderer); this.cache = {};
    this.es = new THREE.Scene(); this.em = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), skyMat()); this.es.add(this.em);
  }
  set(m) {
    for (const u of [this.mesh.material.uniforms, this.em.material.uniforms]) {
      for (const k of ['top', 'mid', 'hor', 'low', 'sunC']) u[k].value.set(m[k]);
      u.sun.value.set(...m.sun); u.size.value = m.size; u.glow.value = m.glow; u.stars.value = m.stars;
    }
  }
  env(name) { return this.cache[name] ??= this.pm.fromScene(this.es, .02).texture; }
}

/* ---------- teksturalar ---------- */
function roomTex(kind) { // deraza ortidagi xona surati
  return canvasTex(256, 256, (g, w, h) => {
    const pal = [['#ffdfa6', '#c98a45'], ['#fff0cf', '#d8a566'], ['#ffcf8c', '#a8652e'], ['#dfe9ff', '#8fa3cf']][kind];
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 0, w, 14);
    g.fillStyle = 'rgba(70,35,15,.5)'; g.fillRect(0, h * .83, w, h * .17);
    if (kind === 0) { g.fillStyle = 'rgba(70,40,25,.75)'; g.fillRect(70, 165, 130, 50); g.fillRect(62, 150, 20, 66); g.fillStyle = 'rgba(40,55,110,.8)'; g.fillRect(105, 60, 66, 46); }
    if (kind === 1) { g.fillStyle = 'rgba(80,50,30,.7)'; g.fillRect(30, 60, 60, 160); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,240,210,.7)'; g.fillRect(36, 70 + i * 36, 48, 5); } g.fillStyle = 'rgba(60,40,30,.7)'; g.fillRect(150, 160, 70, 8); g.fillRect(156, 168, 6, 46); g.fillRect(208, 168, 6, 46); }
    if (kind === 2) { g.fillStyle = '#fff6da'; g.beginPath(); g.moveTo(170, 120); g.lineTo(210, 120); g.lineTo(220, 155); g.lineTo(160, 155); g.fill(); g.fillStyle = 'rgba(60,35,20,.7)'; g.fillRect(187, 155, 6, 60); g.fillRect(40, 170, 90, 45); }
    const cur = (x, cw) => { for (let i = 0; i < cw; i += 7) { g.fillStyle = `rgba(${kind === 3 ? '225,232,250' : '250,228,190'},${.55 + .4 * Math.abs(Math.sin(i))})`; g.fillRect(x + i, 0, 7, h); } };
    const c = [34, 48, 78, 110][kind]; cur(0, c); cur(w - c, c);
  }, { repeat: false });
}
const cityTex = (wallC, warm) => { // bir juft: rang va yonib turgan derazalar
  const pat = Array.from({ length: 80 }, () => rnd());
  const paint = lit => canvasTex(256, 320, (g, w, h) => {
    g.fillStyle = lit ? '#000' : wallC; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 10; r++) for (let c = 0; c < 8; c++) {
      const v = pat[r * 8 + c];
      g.fillStyle = lit ? (v > .5 ? (v > .9 ? '#cddcff' : warm) : '#04060f') : '#3d4c6b'; g.fillRect(c * 32 + 9, r * 32 + 7, 14, 19);
      if (!lit) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(c * 32 + 6, r * 32 + 25, 20, 2); }
    }
  });
  return [paint(false), paint(true)];
};

/* ---------- bino ochiqliklari (metr) ---------- */
const FRONT = [[-11.2, -8.6, .12, 2.7], [-7, -2.8, 0, 2.7], [-1.6, 1.6, 0, 3.2], [2.8, 7, 0, 2.7], [8.6, 11.2, .12, 2.7]];
const BACK = [[-10.6, -8.4, .12, 2.7], [-6.2, -3.6, .12, 2.7], [-1.1, 1.1, .9, 2.4], [3.6, 6.2, .12, 2.7], [8.4, 10.6, .12, 2.7]];
const WEST = [[-4.8, -2.6, .12, 2.7], [4.1, 5.7, .12, 2.7]];
const EAST = [[-4.8, -2.8, .12, 2.7], [-.2, 1.6, .12, 2.7], [4.1, 5.7, .12, 2.7]];
const SHOP = [[-11.2, -7.3, .3, 3.5], [-6.7, -2.8, .3, 3.5], [-1.7, 1.7, 0, 3.5], [2.8, 6.7, .3, 3.5], [7.3, 11.2, .3, 3.5]];

export function buildWorld(scene) {
  reseed(11);
  const N = []; // tunda yonadigan materiallar: [material, tungi kuch, kunduzgi kuch]
  const glow = (c, night, day = 0, extra = {}) => { const m = new THREE.MeshStandardMaterial({ color: '#151515', emissive: c, emissiveIntensity: 0, roughness: .6, ...extra }); N.push([m, night, day]); return m; };

  const stoneT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#efe8dc'; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, ['rgba(150,130,105,.16)', 'rgba(255,255,255,.35)', 'rgba(120,105,90,.12)']); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${150 + rnd() * 50},${130 + rnd() * 40},100,${rr(.03, .1)})`; g.fillRect(0, rnd() * h, w, rr(1, 7)); } g.strokeStyle = 'rgba(95,80,66,.42)'; g.lineWidth = 2; for (let r = 0; r < 4; r++) { g.strokeRect(-2, r * 128, w + 4, 128); for (let c = 0; c < 3; c++) { const x = c * 256 + (r % 2) * 128; g.beginPath(); g.moveTo(x, r * 128); g.lineTo(x, r * 128 + 128); g.stroke(); } } });
  const paveT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#b9b2a6'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const v = 168 + rnd() * 34; g.fillStyle = `rgb(${v},${v - 5},${v - 14})`; g.fillRect(c * 64 + 1.500, r * 64 + 1.500, 61, 61); } speckle(g, w, h, 3000, ['rgba(80,70,60,.14)', 'rgba(255,255,255,.12)']); });
  const grassT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#537f38'; g.fillRect(0, 0, w, h); speckle(g, w, h, 16000, ['rgba(40,75,28,.35)', 'rgba(150,180,90,.25)', 'rgba(70,110,45,.4)'], 4); });
  const asphT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4a4c54'; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, ['rgba(255,255,255,.07)', 'rgba(0,0,0,.15)']); });
  const slatT = canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 8; i++) { const v = rr(-14, 14); g.fillStyle = `rgb(${160 + v},${106 + v},${62 + v})`; g.fillRect(i * 16, 0, 15, h); g.fillStyle = '#4a2c17'; g.fillRect(i * 16 + 14, 0, 2, h); } });

  const stone = mat('#ffffff', .82, 0, { map: stoneT, tile: 2.4 }), navy = mat('#16224f', .34, .45), frame = mat('#4a3520', .36, .8), slab = mat('#e8e2d8', .8);
  const gold = mat('#d9a02e', .32, .85), wood = mat('#ffffff', .65, 0, { map: slatT, tile: 1.1 }), pave = mat('#fff', .9, 0, { map: paveT, tile: 5 }), grass = mat('#fff', 1, 0, { map: grassT, tile: 9 }), asph = mat('#fff', .95, 0, { map: asphT, tile: 6 }), white = mat('#eef0f4', .7), roofM = mat('#8d8a88', .95), dark = mat('#22283d', .7);
  const glass = new THREE.MeshStandardMaterial({ color: '#a9c6e8', roughness: .06, metalness: .3, transparent: true, opacity: .28, depthWrite: false });
  const led = glow('#ffc04a', 3.2, .0), ledSoft = glow('#ffd28a', 1.700, .15);

  /* bino */
  const house = new THREE.Group(); scene.add(house);
  const b = new Batch();
  const wins = []; // [x,y,z,w,h,ry]
  const opening = (axis, c, out, [p, q, y0, y1], y, kind) => {
    const m = (p + q) / 2, w = q - p, h = y1 - y0, s = Math.sign(out);
    wins.push({ p: axis === 'x' ? [m, y + y0 + h / 2, c - s * .06] : [c - s * .06, y + y0 + h / 2, m], w, h, r: axis === 'x' ? (s > 0 ? 0 : Math.PI) : s * Math.PI / 2, kind });
    const bar = (a, yy, bw, bh) => axis === 'x' ? b.box(frame, bw, bh, .12, a, yy, c + s * .02) : b.box(frame, .12, bh, bw, c + s * .02, yy, a);
    bar(p + .04, y + y0, .08, h); bar(q - .04, y + y0, .08, h); bar(m, y + y0, w, .07); bar(m, y + y1 - .07, w, .07);
    const n = Math.max(1, Math.round(w / 1.35)); for (let i = 1; i < n; i++) bar(p + w * i / n, y + y0, .06, h);
  };
  for (let f = 1; f <= FLOORS; f++) {
    const y = floorY(f), h = f === 1 ? G : FH, W = f === 1 ? navy : stone;
    for (const [axis, c, L, set] of [['x', 6.65, 12.3, f === 1 ? SHOP : FRONT], ['x', -6.65, 12.3, BACK], ['z', -12.15, 6.5, WEST], ['z', 12.15, 6.5, EAST]]) {
      wall(b, W, axis, c, -L, L, y, h, .3, set);
      set.forEach((o, i) => opening(axis, c, c, o, y, f === 1 && set === SHOP ? 'shop' : i === 2 && set !== EAST ? 'core' : 'flat'));
    }
    b.box(slab, 24, .2, 13, 0, y + h - .2, 0);
    if (f > 1) { b.box(slab, 24.86, .16, 13.86, 0, y - .1, 0); }
    if (f > 1) for (const s of [-1, 1]) { // ayvonlar
      const x = s * 4.9;
      b.box(slab, 5, .2, 1.7, x, y - .14, 7.62); b.box(wood, 4.9, .05, 1.6, x, y - .19, 7.62);
      b.box(gold, 5, .05, .06, x, y + 1.1, 8.42); b.box(glass, 4.9, 1.02, .03, x, y + .07, 8.42);
      if (rnd() > .45) { b.box(dark, .8, .35, .32, x + s * 1.7, y + .06, 8.1); for (let i = 0; i < 4; i++) b.add(leafM(), new THREE.IcosahedronGeometry(.24, 1), x + s * 1.7 + rr(-.3, .3), y + .55, 8.1 + rr(-.06, .06)); }
      if (rnd() > .4) { b.soft(wood, .55, .42, .5, x - s * 1.2, y + .06, 7.6, .05); b.soft(white, .55, .5, .1, x - s * 1.2, y + .4, 7.38, .04); }
    }
  }
  for (const s of [-1, 1]) { // ayvon ramkalari va chiroqlari
    for (const e of [-1, 1]) { b.box(navy, .28, TOP - G + .55, 1.95, s * 4.9 + e * 2.62, G - .25, 7.7); b.box(led, .06, TOP - G + .1, .05, s * 4.9 + e * 2.62, G, 8.7); }
    b.box(navy, 5.52, .4, 1.95, s * 4.9, TOP - .1, 7.7); b.box(led, 5.3, .06, .05, s * 4.9, TOP + .1, 8.7);
    b.box(gold, .1, TOP - G, .12, s * 1.72, G, 6.88); b.box(ledSoft, .05, TOP - G, .05, s * 1.72, G, 6.97);
  }
  b.box(slab, 24.9, .7, .4, 0, TOP, 6.75); b.box(slab, 24.9, .7, .4, 0, TOP, -6.75); b.box(slab, .4, .7, 13.5, 12.25, TOP, 0); b.box(slab, .4, .7, 13.5, -12.25, TOP, 0);
  b.box(roofM, 24, .1, 13, 0, TOP, 0); b.box(gold, 24.95, .07, .06, 0, TOP + .7, 6.95); b.box(ledSoft, 24.9, .05, .05, 0, TOP + .66, 6.97);
  b.box(navy, 7, 3, 5, 0, TOP + .1, -1.500); b.box(slab, 7.4, .2, 5.4, 0, TOP + 3.1, -1.500);
  for (let i = 0; i < 4; i++) b.box(white, 1.5, 1.1, 1.1, 6 + (i % 2) * 2.2, TOP + .1, -3.8 + (i >> 1) * 1.8);
  for (let i = 0; i < 9; i++) b.box(wood, .12, .16, 5, -10.5 + i * .7, TOP + 2.7, 1.500); // pergola
  for (const x of [-10.6, -4.8]) for (const z of [-.8, 3.8]) b.box(frame, .14, 2.7, .14, x, TOP + .1, z);
  b.box(frame, 6.1, .16, .14, -7.7, TOP + 2.6, -.8); b.box(frame, 6.1, .16, .14, -7.7, TOP + 2.6, 3.8);
  // kirish soyaboni
  b.box(navy, 5.6, .3, 3.6, 0, 3.55, 8.4); b.box(wood, 5.4, .04, 3.4, 0, 3.5, 8.4); b.box(led, 5.62, .07, .05, 0, 3.66, 10.2); b.box(gold, .16, 3.5, .16, -2.5, 0, 9.9); b.box(gold, .16, 3.5, .16, 2.5, 0, 9.9);
  b.box(led, 24.4, .07, .06, 0, G - .28, 6.86);
  b.flush(house);
  const signT = canvasTex(1024, 320, (g, w, h) => { sunMark(g, 175, 205, 82); g.font = '800 235px Inter, system-ui, sans-serif'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.fillText('Is', 365, 245); const a = g.measureText('Is').width; g.fillStyle = '#f5b81c'; g.fillText('far', 365 + a, 245); }, { repeat: false });
  const signM = new THREE.MeshBasicMaterial({ map: signT, transparent: true, toneMapped: false }); const sign = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 2.7), signM); sign.position.set(0, TOP + 2.35, 6.7); house.add(sign);
  const sb = new Batch(); sb.box(navy, 9.2, 2.75, .12, 0, TOP + .98, 6.6); sb.box(led, 9.2, .05, .05, 0, TOP + .95, 6.68); for (const x of [-3.6, 0, 3.6]) sb.box(frame, .1, 2.5, .1, x, TOP + .6, 6.55); sb.box(frame, 8.4, .08, .08, 0, TOP + 1.3, 6.55); sb.flush(house);

  // derazalar
  const rooms = [0, 1, 2, 3].map(roomTex), W = {};
  const pane = new THREE.PlaneGeometry(1, 1), O = new THREE.Object3D();
  for (const w of wins) { const k = w.kind === 'core' ? 'c' : w.kind === 'shop' ? 's' : rnd() < .6 ? 'l' + ((rnd() * 3.4) | 0) : 'd'; (W[k] ??= []).push(w); }
  for (const k in W) {
    const lit = k !== 'd', t = k === 'c' ? rooms[1] : k === 's' ? rooms[1] : rooms[+k[1] || 0];
    const m = new THREE.MeshStandardMaterial({ map: lit ? t : null, color: lit ? '#7d89a3' : '#6f82a6', emissive: lit ? '#ffffff' : '#000', emissiveMap: lit ? t : null, emissiveIntensity: 0, roughness: .05, metalness: lit ? .7 : .92 });
    if (lit) N.push([m, k === 's' ? 1.25 : 1.05, k === 's' ? .3 : .04]);
    const im = new THREE.InstancedMesh(pane, m, W[k].length);
    W[k].forEach((w, i) => { O.position.set(...w.p); O.rotation.set(0, w.r, 0); O.scale.set(w.w, w.h, 1); O.updateMatrix(); im.setMatrixAt(i, O.matrix); });
    house.add(im);
  }

  /* hovli */
  const yard = new THREE.Group(); scene.add(yard);
  const g = new Batch();
  const ground = new THREE.Mesh(new THREE.CircleGeometry(560, 64).rotateX(-Math.PI / 2), mat('#76905c', 1)); ground.position.y = -.12; ground.receiveShadow = true; yard.add(ground);
  g.box(grass, 104, .1, 116, 0, -.1, 0);
  g.box(pave, 34, .06, 24, 0, 0, 14); g.box(pave, 34, .06, 7, 0, 0, -10); g.box(pave, 6, .06, 24, -14.500, 0, -4); g.box(pave, 6, .06, 24, 14.500, 0, -4); g.box(pave, 104, .1, 4, 0, 0, 28); g.box(pave, 104, .1, 3.5, 0, 0, 43); g.box(grass, 230, .08, 74, 0, -.1, 82); for (const s of [-1, 1]) g.box(pave, 3, .1, 70, s * 22, 0, 79); g.box(pave, 200, .1, 3, 0, 0, 78);
  g.box(asph, 320, .05, 11, 0, 0, 35.700); g.box(asph, 24, .05, 30, 31, 0, 8); g.box(asph, 7, .05, 12, 24, 0, 25);
  const line = mat('#e9ecf2', .9);
  for (let x = -156; x < 160; x += 6) g.box(line, 2.6, .02, .16, x, .05, 35.700);
  for (let i = 0; i < 7; i++) g.box(line, 1.1, .02, 3.6, -6 + i * 1.95 - .3, .05, 35.700, 0);
  for (let i = 0; i < 9; i++) for (const x of [24.6, 38]) g.box(line, 5, .02, .12, x, .05, -5 + i * 3);
  for (const s of [-1, 1]) { // gulzor va o'rindiqlar
    g.box(slab, 8.4, .45, 5.4, s * 10, 0, 17.500); g.box(grass, 8, .06, 5, s * 10, .42, 17.500);
    for (let i = 0; i < 12; i++) g.add(leafM(), new THREE.IcosahedronGeometry(rr(.35, .6), 1), s * 10 + rr(-3.5, 3.5), .7, 17.500 + rr(-2, 2));
    g.box(wood, 3.2, .1, .6, s * 4.2, .45, 17.500, Math.PI / 2); g.box(dark, .5, .45, .1, s * 4.2, 0, 16.300); g.box(dark, .5, .45, .1, s * 4.2, 0, 18.700);
  }
  // suv havzasi
  g.cyl(slab, 3.4, 3.5, .5, 0, 0, 21.8, 48); const water = mat('#5fa6d6', .05, .4); g.cyl(water, 3.1, 3.1, .06, 0, .46, 21.8, 48); g.add(led, new THREE.TorusGeometry(3.52, .035, 6, 72).rotateX(Math.PI / 2), 0, .12, 21.8);
  // bolalar maydonchasi
  const rub = mat('#c9785a', .95), blue = mat('#3a63d8', .5), yel = mat('#f5b81c', .5);
  g.cyl(rub, 9, 9, .08, -2, 0, -25, 48);
  g.box(wood, 1.9, .12, 1.9, -5, 1.700, -25); for (const [a, c] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) g.box(yel, .12, 3.2, .12, -5 + a, 0, -25 + c);
  g.add(blue, new THREE.ConeGeometry(1.7, 1, 4).rotateY(Math.PI / 4), -5, 3.7, -25); g.add(blue, new THREE.BoxGeometry(3.4, .1, .8), -2.500, .95, -25, 0, 0, -.5);
  for (const x of [1, 4.4]) g.add(yel, new THREE.CylinderGeometry(.07, .07, 2.9), x, 1.4, -25.700, 0, .3).add(yel, new THREE.CylinderGeometry(.07, .07, 2.9), x, 1.4, -24.300, 0, -.3); g.box(yel, 3.5, .1, .1, 2.7, 2.7, -25); g.box(dark, .6, .06, .3, 2, .7, -25); g.box(dark, .6, .06, .3, 3.5, .7, -25);
  // daraxtlar
  const spots = [];
  for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) { spots.push([s * (10 + i * 5.600), 30.2, rr(.85, 1.1)]); spots.push([s * (4 + i * 6), 46 + rr(0, 2), rr(.9, 1.25)]); } spots.push([s * 8, 17, .8], [s * 12.4, 18, .75]); }
  for (let i = 0; i < 120; i++) { const x = rr(-50, 50), z = rr(-56, 56); if (Math.abs(x) < 19 && z > -15 && z < 27 || x > 17 && x < 45 && z > -9 && z < 31 || z > 25 && z < 45.500 || Math.hypot(x + 2, z + 25) < 11) continue; spots.push([x, z, rr(.8, 1.35)]); }
  for (let i = 0; i < 150; i++) { const a = rnd() * 6.283, r = rr(62, 150), x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(z - 36) > 9 && (z < 45 || r > 104)) spots.push([x, z, rr(.9, 1.6)]); }
  for (let i = 0; i < 70; i++) { const x = rr(-105, 105), z = rr(52, 112); if (Math.hypot(x - 45, z - 61) > 13 && Math.hypot(x, z - 74) > 12) spots.push([x, z, rr(.7, 1.05)]); }
  const crown = mergeGeometries([[0, 3.9, 0, 1.7], [.9, 3.3, .4, 1.15], [-.85, 3.4, -.3, 1.2], [.1, 3.2, -.95, 1.05], [-.2, 4.9, .3, 1.1]].map(([x, y, z, r]) => { const q = new THREE.IcosahedronGeometry(r, 3), p = q.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .13 * Math.sin(v.x * 7 + x) * Math.cos(v.y * 6) * Math.sin(v.z * 8 + z); p.setXYZ(i, v.x * k + x, v.y * k + y, v.z * k + z); } const nn = q.attributes.normal; for (let i = 0; i < p.count; i++) { v.set(p.getX(i) - x * .55, p.getY(i) - 3.7 + (y - 3.7) * -.35, p.getZ(i) - z * .55).normalize(); nn.setXYZ(i, v.x, v.y, v.z); } return q; }));
  const trunk = new THREE.CylinderGeometry(.1, .18, 2.8, 7).translate(0, 1.4, 0);
  const cr = new THREE.InstancedMesh(crown, mat('#fff', 1), spots.length), tr = new THREE.InstancedMesh(trunk, mat('#6a4a34', 1), spots.length), col = new THREE.Color();
  spots.forEach(([x, z, s], i) => { O.position.set(x, 0, z); O.rotation.set(0, rnd() * 6, 0); O.scale.set(s, s * rr(.9, 1.2), s); O.updateMatrix(); cr.setMatrixAt(i, O.matrix); tr.setMatrixAt(i, O.matrix); cr.setColorAt(i, col.setHSL(rr(.25, .34), rr(.28, .42), rr(.12, .2))); });
  // tik o'sgan archalar: xiyobon qatorlari
  const cyp = []; for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) cyp.push([s * 18.2, -12 + i * 6.4]); for (let i = 0; i < 4; i++) cyp.push([s * (5.6 + i * 3), 14]); }
  const cg0 = new THREE.LatheGeometry([[0, 0], [.42, .25], [.62, 1], [.6, 2], [.42, 3.4], [.18, 4.6], [0, 5.2]].map(p => new THREE.Vector2(...p)), 14), ci = new THREE.InstancedMesh(cg0, mat('#ffffff', 1), cyp.length);
  cyp.forEach(([x, z], i) => { const k = Math.abs(x) > 17 ? rr(.95, 1.15) : .55; O.position.set(x, Math.abs(x) > 17 ? 0 : .45 * (Math.abs(x) > 5.9 ? 0 : 0), z); O.rotation.set(0, rnd() * 6, 0); O.scale.set(k, k * rr(.95, 1.1), k); O.updateMatrix(); ci.setMatrixAt(i, O.matrix); ci.setColorAt(i, col.setHSL(.33, .34, rr(.09, .13))); }); ci.castShadow = ci.receiveShadow = true; yard.add(ci);
  cr.castShadow = tr.castShadow = cr.receiveShadow = true; yard.add(cr, tr);
  // chiroqlar
  const lampM = glow('#ffd593', 4, 0), poolT = canvasTex(128, 128, (c, w) => { const q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,205,130,.75)'); q.addColorStop(.4, 'rgba(255,190,110,.25)'); q.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); }, { repeat: false });
  const poolM = new THREE.MeshBasicMaterial({ map: poolT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }), pools = [];
  const lamp = (x, z, h = 4.2) => { g.cyl(dark, .05, .08, h, x, 0, z, 8); g.add(lampM, new THREE.SphereGeometry(.2, 14, 10), x, h + .12, z); pools.push([x, z, h * 1.8]); };
  for (let x = -48; x <= 48; x += 12) { lamp(x, 29.2, 5.4); lamp(x + 6, 42.6, 5.4); }
  for (const s of [-1, 1]) { lamp(s * 5.6, 13, 3); lamp(s * 5.6, 22, 3); lamp(s * 16.5, 12, 3); lamp(s * 16.5, -10, 3); lamp(s * 9 - 2, -20, 3); }
  pools.push([0, 10, 10], [-8, 8.800, 7], [8, 8.800, 7]);
  const pi = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), poolM, pools.length);
  pools.forEach(([x, z, s], i) => { O.position.set(x, .13, z); O.rotation.set(0, 0, 0); O.scale.set(s, 1, s); O.updateMatrix(); pi.setMatrixAt(i, O.matrix); }); yard.add(pi);
  for (const s of [-1, 1]) { g.box(ledSoft, 8.42, .05, .04, s * 10, .1, 20.22); g.box(ledSoft, .04, .05, 5.4, s * 10 - s * 4.22, .1, 17.5); }
  g.flush(yard);
  // fasadni pastdan yorituvchi nur
  const washT = canvasTex(64, 256, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h, u = Math.abs(x / w - .5) * 2, a = v ** 2.4 * Math.max(0, 1 - u ** 1.6); im.data.set([255, 200, 125, a * 235], (y * w + x) * 4); } c.putImageData(im, 0, 0); }, { repeat: false });
  const washM = new THREE.MeshBasicMaterial({ map: washT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }), wl = [];
  for (const s of [-1, 1]) { for (const x of [11.75, 8.05]) wl.push([s * x, 6.83, 0]); for (const z of [-5.7, -1.3, 3, 6.1]) wl.push([s * 12.33, z, s * Math.PI / 2]); for (const x of [11.4, 7.3, 2.4]) wl.push([s * x, -6.83, Math.PI]); }
  const wi = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, 13), washM, wl.length); wl.forEach(([x, z, r], i) => { O.position.set(x, G + 6.5, z); O.rotation.set(0, r, 0); O.scale.set(1, 1, 1); O.updateMatrix(); wi.setMatrixAt(i, O.matrix); }); house.add(wi);

  /* mashinalar */
  const head = glow('#fff2d0', 5, .1), tail = glow('#ff3020', 3, .1), tyre = mat('#15161c', .9), cg = mat('#1a2236', .1, .6);
  const car = (color) => { const c = new Batch(), p = mat(color, .28, .45), q = new THREE.Group(); c.soft(p, 4.3, .62, 1.8, 0, .32, 0, .2); c.soft(cg, 2.3, .58, 1.58, -.2, .86, 0, .26); c.soft(p, 1.7, .08, 1.42, -.2, 1.4, 0, .03); for (const x of [-1.35, 1.35]) for (const z of [-.8, .8]) c.add(tyre, new THREE.CylinderGeometry(.34, .34, .24, 16).rotateX(Math.PI / 2), x, .34, z); for (const z of [-.6, .6]) { c.box(head, .06, .14, .38, 2.14, .6, z); c.box(tail, .06, .13, .38, -2.14, .62, z); } c.flush(q); return q; };
  const paint = ['#f2f4f7', '#1d2430', '#8f98a8', '#27408f', '#b8322a', '#f2f4f7', '#c9ccd2'];
  for (let i = 0; i < 9; i++) for (const x of [24.6, 38]) if (rnd() > .35 && i < 8) { const c = car(paint[(rnd() * 7) | 0]); c.position.set(x, .03, -3.5 + i * 3); c.rotation.y = x > 30 ? 0 : Math.PI; yard.add(c); }
  const cars = []; for (let i = 0; i < 8; i++) { const c = car(paint[i % 7]), d = i % 2 ? 1 : -1; c.rotation.y = d > 0 ? 0 : Math.PI; c.position.set(-150 + i * 40, .03, 35.700 + d * 2.7); c.traverse(o => o.castShadow = false); yard.add(c); cars.push({ c, d, v: rr(8, 12) }); }

  /* shahar */
  const cb = new Batch(), kinds = [['#cfc9c0', '#ffca7a'], ['#a9b1c2', '#ffd99a'], ['#b8aa9f', '#ffc070'], ['#7f8dab', '#ffe0ae']].map(([w, l]) => { const [m, e] = cityTex(w, l), q = mat('#fff', .75, 0, { map: m, emissiveMap: e, emissive: '#fff', emissiveIntensity: 0, tile: 25.6 }); m.repeat.set(1, .8); e.repeat.set(1, .8); N.push([q, .62, 0]); return q; });
  for (let i = -8; i <= 8; i++) for (let j = -9; j <= 6; j++) {
    const x = i * 34 + rr(-6, 6), z = j * 34 + rr(-6, 6), r = Math.hypot(x, z);
    if (r < 122 || (z > 0 && z < 142 && Math.abs(x) < 120) || Math.abs(z - 36) < 24 || rnd() < .12) continue;
    const far = r > 185, h = 3.2 * Math.round(far ? (rnd() < .25 ? rr(14, 23) : rr(5, 12)) : rr(3, 8)), w = rr(13, 25), d = rr(12, 20), m = kinds[(rnd() * 4) | 0];
    cb.box(m, w, h, d, x, 0, z); cb.box(roofM, w + .8, .7, d + .8, x, h, z); if (rnd() > .5) cb.box(white, 4, 2.6, 4, x, h, z);
  }
  const city = new THREE.Group(); cb.flush(city, { cast: false }); scene.add(city);
  // uzoqdagi tog'lar
  const mt = new THREE.BufferGeometry(), v = [], ix = []; const n = 220;
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, back = Math.max(0, -Math.sin(a) + .35), h = back * (16 + 16 * Math.abs(Math.sin(a * 9.1)) + 10 * Math.abs(Math.sin(a * 23.7 + 1)) + 5 * Math.abs(Math.sin(a * 61))); v.push(Math.cos(a) * 520, -2, Math.sin(a) * 520, Math.cos(a) * 520, h * 1.5, Math.sin(a) * 520); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  mt.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); mt.setIndex(ix); const mtM = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }); scene.add(new THREE.Mesh(mt, mtM));

  /* tanlangan qavat */
  const hits = []; for (let f = 1; f <= FLOORS; f++) { const h = f === 1 ? G : FH, m = new THREE.Mesh(new THREE.BoxGeometry(25, h, 15.4)); m.position.set(0, floorY(f) + h / 2, 1); m.userData.f = f; m.visible = false; m.updateMatrixWorld(); hits.push(m); }
  const mark = () => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ffd37a', transparent: true, opacity: .1, depthWrite: false })); const ln = new Batch(), lm = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc23d').multiplyScalar(1.5) }); for (const e of [-.5, .5]) { for (const y of [-.5, .5]) { ln.box(lm, 1, .02, .004, 0, y - .01, e); ln.box(lm, .003, .02, 1, e, y - .01, 0); } for (const c of [-.5, .5]) ln.box(lm, .003, 1, .004, e, -.5, c); } ln.flush(m, { cast: false, receive: false }); m.visible = false; scene.add(m); return m; };
  const place = (m, f) => { m.visible = !!f; if (f) { const h = f === 1 ? G : FH; m.scale.set(25.3, h, 16); m.position.set(0, floorY(f) + h / 2 - .1, .95); } };

  return {
    house, hits, hover: mark(), pick: mark(), place,
    setNight(k, m) { for (const [q, n, d] of N) q.emissiveIntensity = d + (n - d) * k; poolM.opacity = k * .75; washM.opacity = k * .5; mtM.color.set(m.fog).lerp(new THREE.Color(m.mid), .45); signM.color.setScalar(.95 + .5 * k); },
    tick(dt) { for (const { c, d, v } of cars) { c.position.x += d * v * dt; if (Math.abs(c.position.x) > 158) c.position.x = -d * 158; } }
  };
}
let LEAF; const leafM = () => LEAF ??= mat('#5b8a3f', 1);
