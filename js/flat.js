// Xonadon rejalari va ularni yig'ish. Har bir reja o'z koordinatasida: x 0..10, z 0..D, fasad z=D tomonda
import * as THREE from 'three';
import { Batch, wall, rnd, rr, reseed, sunMark } from './kit.js';
import { makeDecor } from './decor.js';
import * as F from './furniture.js';
const { H } = F, Q = Math.PI / 2;
// devor tomonlari: orqasi shu devorda turgan buyum qayoqqa qaraydi
const S = 0, E = Q, N = Math.PI, W = -Q;

const PLANS = {
  A: { D: 7, pos: [-12, -.5], rot: 0, core: 1, accent: 'navyW', pal: k => ({ sofa: k.cream, pillow1: k.mustard, pillow2: k.navy, chair: k.mustard, cab: k.navyW, cabTop: k.walnut, wood: k.oak, head: k.cream, throw: k.navy, arm: k.cream }),
    front: [[.8, 3.4], [5, 9.2, 0]], side: [[4.6, 6.2]], balcony: [5, 9.2],
    walls: [['x', 2.8, 0, 10, [[3.1, 4], [7, 8.6, 2.4]]], ['z', 4.2, 0, 7, [[3.7, 4.6]]], ['z', 6.8, 0, 2.8, [[.9, 1.7]]]], bath: [4.26, 6.74, 0, 2.74],
    coves: [[4.26, 10, 2.86, 7], [0, 4.14, 2.86, 7]], spots: [[1.2, 1.5], [3, 1.5], [5, .9], [6, 1.9], [8.4, 1.4]],
    rooms: [['Mehmonxona', [8.05, 2.75, 6.9, 5.8], [4.2, 10, 2.8, 7]], ['Oshxona', [7.1, 5.6, 5.4, 3.2], [4.2, 6.9, 2.8, 4.6]], ['Yotoqxona', [3.75, 6.5, 1.4, 3.8], [0, 4.2, 2.8, 7]], ['Garderob', [3.6, 2.35, 1.4, .4], [0, 4.2, 0, 2.8]], ['Hammom', [6.45, 2.45, 4.9, .7, -.2], [4.2, 6.8, 0, 2.8]], ['Balkon', [6.7, 7.55, 7.7, 10.8], [4, 10, 7.05, 9]]],
    lights: [[7, 5.2, 7.5, 7, 1], [2.2, 5.1, 5.5, 5.2, 1], [5.5, 1.5, 4, 3.2], [8.6, 1.5, 3.5, 3.4], [2.1, 1.6, 3.5, 3.4]],
    items: [[9.32, 5.6, W, 'sofa', 2.3], [7.05, 5.6, 0, 'coffeeTable', 0, 0], [7, 5.55, Q, 'rug', 0, 0, 3.1, 2.1], [4.26, 5.75, E, 'tvWall', 2.3], [9.55, 6.6, 0, 'floorLamp'], [4.62, 6.77, 0, 'plant'], [9.2, 3.75, 0, 'dining', [0, -2]], [5.55, 2.86, S, 'kitchen'],
      [1.52, 2.86, S, 'bed'], [4.14, 5.75, W, 'dresser'], [.62, 6.35, 2.36, 'armchair'], [10, 5.6, W, 'art', .95, .7, 1.65], [2, 0, S, 'wardrobe', 4], [1.7, 1.75, 0, 'ottoman'], [.75, 2.74, N, 'mirror'], [5.25, .01, S, 'tub'], [4.27, 2, E, 'vanity'], [5.75, 2.73, N, 'toilet'], [10, 1.35, W, 'entrance'], [7.8, 0, S, 'closet', 1.7]],
    mould: [[10, 3.65, W, 1.3], [10, 5.6, W, 2.2], [4.14, 5.75, W, 1.8], [10, 2.4, W, .6]], wash: [[10, 3.7, W], [10, 5.05, W], [10, 6.2, W], [4.14, 5.2, W], [4.14, 6.3, W], [.7, 2.86, S], [2.4, 2.86, S], [0, 3.6, E], [0, 6.55, E], [10, .4, W], [10, 2.35, W]] },

  B: { D: 6, pos: [-2, -.5], rot: Math.PI, core: 0, accent: 'taupe', pal: k => ({ sofa: k.navy, pillow1: k.mustard, pillow2: k.cream, chair: k.navy, cab: k.walnut, cabTop: k.white, wood: k.walnut, head: k.smoke, throw: k.mustard, arm: k.mustard }),
    front: [[1.6, 4.2], [6.4, 8.6]], side: [[2.1, 4.3]],
    walls: [['x', 2.4, 0, 5.6, [[.6, 2.5, 2.4]]], ['z', 5.6, 0, 6, [[2.85, 3.65]]], ['z', 3.2, 0, 2.4, [[.8, 1.6]]], ['x', 1.9, 5.6, 10, [[5.8, 6.6]]]], bath: [3.26, 5.54, 0, 2.34],
    coves: [[0, 5.54, 2.46, 6], [5.66, 10, 1.96, 6]], spots: [[1.5, 1.2], [6.5, 1.2], [9, 1.2], [4.2, 1.3]],
    rooms: [['Mehmonxona', [1.5, 2.3, 3.2, 5.2], [0, 5.6, 2.4, 6]], ['Oshxona', [2.0, 5.3, 3.9, 2.7], [2.7, 5.6, 2.4, 3.6]], ['Yotoqxona', [6.05, 5.7, 8.7, 2.9], [5.6, 10, 1.9, 6]], ['Garderob', [6.0, 1.6, 8.6, .4], [5.6, 10, 0, 1.9]], ['Hammom', [3.55, 1.45, 5.0, .9, -.22], [3.2, 5.6, 0, 2.4]]],
    lights: [[2.8, 4.4, 7, 6.6, 1], [7.8, 4.1, 5.5, 5.2, 1], [4.4, 1.3, 3.6, 3], [1.6, 1.3, 3.5, 3.4], [7.8, 1.2, 3.4, 3.2]],
    items: [[.12, 4.83, E, 'sofa', 2], [2.15, 4.83, 0, 'coffeeTable', 0, 0], [2.3, 4.83, Q, 'rug', 0, 0, 2.2, 2.2], [5.54, 4.85, W, 'tvWall', 2.2], [3.85, 2.46, S, 'kitchen'], [2.9, 3.08, 0, 'bar'], [.35, 3.3, 0, 'floorLamp'],
      [8.35, 1.96, S, 'bed'], [5.66, 4.75, E, 'dresser'], [9.2, 5.2, -2.36, 'armchair'], [7.75, 0, S, 'wardrobe', 4], [10, 1.3, W, 'mirror'], [4.45, .01, S, 'tub'], [5.53, 1.72, W, 'vanity'], [3.95, 2.33, N, 'toilet'], [0, 1.2, E, 'entrance'], [2.1, 0, S, 'closet', 1.7]],
    mould: [[0, 4.6, E, 2.5], [0, 2.9, E, .6], [5.66, 4.75, E, 1.8]], wash: [[0, 4.2, E], [0, 5.4, E], [5.54, 4, W], [5.54, 5.7, W], [7.2, 1.96, S], [9.4, 1.96, S], [5.66, 4.3, E], [5.66, 5.3, E], [10, 5.2, W], [0, 2.1, E]] },

  C: { D: 8, pos: [2, -1.5], rot: 0, core: 0, accent: 'navyW', pal: k => ({ sofa: k.smoke, pillow1: k.clay, pillow2: k.cream, chair: k.clay, cab: k.white, cabTop: k.oak, wood: k.oak, head: k.navy, throw: k.clay, arm: k.clay }),
    front: [[.8, 5, 2], [6.6, 9.2]], side: [[1.3, 3.1], [5.6, 7.2]], balcony: [.8, 5],
    walls: [['x', 3.6, 0, 10, [[.5, 2.7, 2.4]]], ['z', 5.4, 3.6, 8, [[4.5, 5.35]]], ['z', 3.4, 1.4, 3.6, []], ['x', 1.4, 3.4, 6.4, [[4.5, 5.3]]], ['z', 6.4, 0, 3.6, [[.3, 1.15]]]], bath: [3.46, 6.34, 1.46, 3.54],
    coves: [[0, 5.34, 3.66, 8], [5.46, 10, 3.66, 8], [6.46, 10, 0, 3.54]], spots: [[1.7, 1.2], [1.7, 2.8], [4.8, .7], [4.2, 2.3], [5.6, 2.3]],
    rooms: [['Mehmonxona', [1.5, 3.4, 3.1, 6.9], [0, 5.4, 3.6, 8]], ['Oshxona', [2.0, 6.6, 4.0, 3.9], [2.7, 5.4, 3.6, 5.2]], ['Yotoqxona', [6.0, 7.65, 8.7, 4.8], [5.4, 10, 3.6, 8]], ['Bolalar xonasi', [6.75, .75, 8.8, 2.6], [6.4, 10, 0, 3.6]], ['Hammom', [4.35, 1.75, 5.6, 2.9, -.24], [3.4, 6.4, 1.4, 3.6]], ['Balkon', [2.7, 8.55, 3.2, 11.8], [0, 6, 8.05, 10]]],
    lights: [[2.8, 6.1, 7.5, 7, 1], [7.8, 5.9, 5.5, 5.4, 1], [8.2, 1.8, 4.5, 4], [4.9, 2.4, 3.6, 3], [1.7, 1.8, 4, 4]],
    items: [[.12, 6.45, E, 'sofa', 2.3], [2.3, 6.45, 0, 'coffeeTable', 0, 0], [2.35, 6.45, Q, 'rug', 0, 0, 2.8, 2.1], [5.34, 6.68, W, 'tvWall', 2.2], [.45, 4.75, 0, 'floorLamp'], [3.75, 5.2, 0, 'dining', [2.2, -.9]], [4.08, 3.66, S, 'kitchen'],
      [8.42, 3.66, S, 'bed'], [6.12, 3.66, S, 'closet', 1.3], [5.46, 6.7, E, 'dresser'], [9.2, 7.2, -2.36, 'armchair'], [8.6, 3.54, N, 'kidBed'], [8.95, 0, S, 'desk', 1.6], [6.46, 2.35, E, 'closet', 1.2], [8.1, 1.65, 0, 'roundRug', .75],
      [4.95, 3.53, N, 'tub', -1], [6.33, 2.08, W, 'vanity'], [3.47, 2.05, E, 'toilet'], [0, .9, E, 'entrance'], [3.34, 2.55, W, 'closet', 1.6], [0, 2.6, E, 'consoleTable'], [0, 6.45, E, 'art', 1.25, .9, 1.65]],
    mould: [[0, 6.45, E, 2.6], [0, 4.4, E, 1.1], [5.46, 6.7, E, 1.8]], wash: [[0, 5.6, E], [0, 7.3, E], [5.34, 5.8, W], [5.34, 7.5, W], [7.2, 3.66, S], [9.5, 3.66, S], [5.46, 6.2, E], [5.46, 7.2, E], [0, 2.1, E], [0, 3.1, E]] },

  D: { D: 5, pos: [12, -1.5], rot: Math.PI, core: 1, accent: 'taupe', pal: k => ({ sofa: k.mustard, pillow1: k.navy, pillow2: k.cream, chair: k.navy, cab: k.navyW, cabTop: k.white, wood: k.walnut, head: k.cream, throw: k.navy, arm: k.navy }),
    front: [[1.4, 3.6], [5.8, 8.4]], side: [[1.3, 3.3]],
    walls: [['z', 5.2, 0, 5, [[2.35, 3.2]]], ['x', 2.2, 5.2, 10, [[8.5, 9.7, 2.4]]], ['z', 7.6, 0, 2.2, [[.7, 1.5]]]], bath: [5.26, 7.54, 0, 2.14],
    coves: [[0, 5.14, 0, 5], [5.26, 10, 2.26, 5]], spots: [[6.4, 1.2], [8.8, 1.2]],
    rooms: [['Yashash xonasi', [4.6, 3.3, 1.5, 1.9], [0, 5.2, 0, 5]], ['Oshxona', [9.5, 4.55, 6.7, 3.0], [5.2, 10, 2.2, 5]], ['Hammom', [7.3, 1.1, 5.7, 1.0, -.24], [5.2, 7.6, 0, 2.2]]],
    lights: [[2.6, 3.2, 7.5, 6.5, 1], [7.7, 3.7, 6, 5.5, 1], [6.4, 1.2, 3.6, 3], [8.8, 1.2, 3.5, 3.2]],
    items: [[1.6, 0, S, 'bed'], [4.27, 0, S, 'closet', 1.65], [1.95, 2.8, 0, 'slatScreen', 1.9], [.12, 4.03, E, 'sofa', 1.5], [1.95, 4.05, 0, 'coffeeTable', 0, 0], [2, 4.05, Q, 'rug', 0, 0, 1.8, 2], [5.14, 4.13, W, 'tvWall', 1.6, .8],
      [7.1, 2.26, S, 'kitchen'], [6.7, 4.15, 0, 'dining', [1.57, -1.57]], [9.6, 4.65, 0, 'plant'], [10, 3.6, W, 'art', 1.1, .8, 1.65], [6.3, .01, S, 'tub', -1], [5.27, 1.55, E, 'vanity'], [6.8, 2.13, N, 'toilet'], [10, 1.1, W, 'entrance'], [8.75, 0, S, 'closet', 1.6]],
    mould: [[10, 3.6, W, 2.2], [0, 4.2, E, 1.3]], wash: [[10, 3.1, W], [10, 4.1, W], [.3, 0, S], [2.9, 0, S], [0, 3.9, E], [5.14, 3.45, W], [5.14, 4.8, W], [10, 1.9, W]] }
};

function build(scene, k, id) {
  reseed(31 + id.charCodeAt(0));
  const L = PLANS[id], D = L.D, root = new THREE.Group(), b = new Batch(), solid = [], curtains = [], lights = [], P = L.pal(k), lines = [];
  root.visible = false; root.rotation.y = L.rot; scene.add(root);
  const m4 = new THREE.Matrix4(), v = new THREE.Vector3();
  let holder = root;
  const c = { b, k, P, put: m => holder.add(m), S: (x0, x1, z0, z1) => { const X = [], Z = []; for (const x of [x0, x1]) for (const z of [z0, z1]) { v.set(x, 0, z).applyMatrix4(m4); X.push(v.x); Z.push(v.z); } solid.push([Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]); } };
  const at = (x, z, r, fn) => { m4.makeRotationY(r).setPosition(x, 0, z); b.at = m4; holder = new THREE.Group(); holder.position.set(x, 0, z); holder.rotation.y = r; root.add(holder); fn(); if (!holder.children.length) root.remove(holder); holder = root; b.at = null; };

  /* devorlar */
  const open = ([p, q, y0 = .12]) => [p, q, y0 ? .12 : 0, 2.7], sx = L.core ? 0 : 10; // sx: tashqi yon devor
  const front = L.front.map(([p, q, o]) => ({ p, q, y0: L.balcony?.[0] === p ? 0 : .12, open: L.balcony?.[0] === p ? o : -1 })), side = L.side.map(([p, q]) => ({ p, q, y0: .12, open: -1 }));
  const holes = w => w.map(o => [o.p, o.q, o.y0, 2.7]);
  b.box(k.floor, 10, .2, D, 5, -.2, D / 2); b.box(k.ceil, 10.6, .3, D + (L.balcony ? 2.1 : .6), 5, H, L.balcony ? D / 2 + .75 : D / 2);
  wall(b, k.paint, 'x', D + .15, -.3, 10.3, 0, H, .3, holes(front)); wall(b, k.paint, 'x', -.06, 0, 10, 0, H, .12, [], solid);
  wall(b, k[L.accent], 'z', sx ? 10.15 : -.15, 0, D, 0, H, .3, holes(side), solid); wall(b, k.paint, 'z', sx ? -.06 : 10.06, 0, D, 0, H, .12, [], solid);
  solid.push(sx ? [9.98, 10.3, 0, D] : [-.3, .02, 0, D]);
  for (const [ax, at0, p, q, hs] of L.walls) {
    const h3 = hs.map(([a, z, h = 2.15]) => [a, z, 0, h]); wall(b, k.paint, ax, at0, p, q, 0, H, .12, h3, solid); wall(b, k.plinth, ax, at0, p, q, 0, .08, .145, h3);
    let s = p; for (const [a, z, , h] of h3) { lines.push([ax, at0, s, a]); s = z; for (const e of [a - .03, z + .03]) ax === 'x' ? b.box(k.walnut, .1, h + .06, .17, e, 0, at0) : b.box(k.walnut, .17, h + .06, .1, at0, 0, e); ax === 'x' ? b.box(k.walnut, z - a + .12, .07, .17, (a + z) / 2, h, at0) : b.box(k.walnut, .17, .07, z - a + .12, at0, h, (a + z) / 2); } lines.push([ax, at0, s, q]);
  }
  for (const [ax, at0, p, q] of [['x', .006, 0, 10], ['z', sx ? .006 : 9.994, 0, D]]) wall(b, k.plinth, ax, at0, p, q, 0, .08, .012);
  { // hammom kafeli: eshik o'rni ichki devorlardan olinadi
    const [x0, x1, z0, z1] = L.bath; b.box(k.marble, x1 - x0, .012, z1 - z0, (x0 + x1) / 2, 0, (z0 + z1) / 2);
    const hole = (ax, w, p, q) => (L.walls.find(u => u[0] === ax && Math.abs(u[1] - w) < .09)?.[4] ?? []).filter(h => h[1] > p && h[0] < q).map(([a, z, h = 2.15]) => [a, z, 0, h]);
    for (const z of [z0, z1]) wall(b, k.marble, 'x', z + (z === z0 ? .008 : -.008), x0, x1, 0, H, .016, hole('x', z, x0, x1)); for (const x of [x0, x1]) wall(b, k.marble, 'z', x + (x === x0 ? .008 : -.008), z0, z1, 0, H, .016, hole('z', x, z0, z1));
  }
  /* derazalar va pardalar: devor ichkarisidan, +z xona tomonga */
  const windowAt = (o, x, z, r, flip) => at(x, z, r, () => {
    const w = o.q - o.p, h = 2.7 - o.y0, n = Math.max(2, Math.round(w / 1.4)), pw = w / n, op = o.open < 0 ? -1 : flip ? n - 1 - o.open : o.open;
    for (let i = 0; i <= n; i++) b.box(k.black, .06, h, .09, Math.min(Math.max(-w / 2 + i * pw, -w / 2 + .03), w / 2 - .03), o.y0, -.2); b.box(k.black, w, .06, .09, 0, 2.64, -.2); if (o.y0) { b.box(k.black, w, .06, .09, 0, o.y0, -.2); b.box(k.marble, w, .03, .34, 0, .1, -.1); }
    for (let i = 0; i < n; i++) if (i !== op) { b.box(k.glass, pw, h, .02, -w / 2 + pw * (i + .5), o.y0, -.2); c.S(-w / 2 + pw * i, -w / 2 + pw * (i + 1), -.4, .02); }
    const half = w / 2 + .22, shut = half + .03, rest = Math.min(.5, w * .19);
    for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(1, 2.66, 90, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + .5) * Math.PI * 22) * .035); g.translate(-s * .5, 0, 0); g.computeVertexNormals(); const m = new THREE.Mesh(g, k.curtainM); m.position.set(s * half, 1.35, .13); m.scale.x = rest; m.castShadow = true; holder.add(m); curtains.push([m, rest, shut]); }
  });
  for (const o of front) windowAt(o, (o.p + o.q) / 2, D, N, true); for (const o of side) windowAt(o, sx, (o.p + o.q) / 2, sx ? W : E);
  { let s = 0; for (const o of front) { solid.push([s, o.p, D - .02, D + .3]); s = o.q; } solid.push([s, 10, D - .02, D + .3]); }
  if (L.balcony) { // balkon
    const [p, q] = L.balcony, sx = L.front.find(f => f[0] === p)[2] ? p + 1.45 : q - .7, m = (p + q) / 2, w = q - p + .2, z = D + .3;
    for (let i = 0; i < 12; i++) b.box(k.walnut, w, .05, .122, m, -.06, z + i * .13); b.box(k.black, w, .12, 1.6, m, -.2, D + .95);
    for (const e of [p - .52, q + .52]) b.box(k.stoneX, .28, H + .3, 1.95, e, -.2, D + 1.18); b.box(k.glass, w + .5, 1, .02, m, 0, D + 1.52); b.box(k.gold, w + .55, .05, .06, m, 1.03, D + 1.52);
    b.soft(k.oak, .55, .1, .52, sx, .38, D + .85, .03); b.soft(k.cream, .52, .08, .5, sx, .47, D + .85, .03); b.soft(k.oak, .55, .5, .07, sx, .45, D + 1.1, .03); b.box(k.oak, .45, .38, .42, sx, 0, D + .85);
    b.box(k.black, .7, .36, .3, p + .45, -.02, D + 1.25); for (let i = 0; i < 16; i++) b.add(k.leaf, new THREE.IcosahedronGeometry(rr(.09, .16), 1), p + .45 + rr(-.32, .32), .45 + rr(-.06, .16), D + 1.25 + rr(-.1, .1));
    solid.push([sx - .35, sx + .4, D + .45, D + 1.3], [p, p + .85, D + 1, D + 1.45], [p - .4, q + .4, D + 1.42, D + 1.7], [p - .6, p - .1, D, D + 1.7], [q + .1, q + .6, D, D + 1.7]);
  }
  /* shift */
  const disc = (x, z) => { b.cyl(k.white, .075, .075, .02, x, H - .02, z, 20); b.cyl(k.lampM, .055, .055, .012, x, H - .03, z, 20); };
  for (const [x0, x1, z0, z1] of L.coves) { const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, t = .32; for (const s of [-1, 1]) { b.box(k.ceil, w, .1, t, cx, H - .1, cz + s * (d - t) / 2); b.box(k.ceil, t, .1, d, cx + s * (w - t) / 2, H - .1, cz); b.box(k.stripM, w - 2 * t, .025, .02, cx, H - .045, cz + s * (d / 2 - t - .015)); b.box(k.stripM, .02, .025, d - 2 * t, cx + s * (w / 2 - t - .015), H - .045, cz); for (const e of [-1, 1]) disc(cx + s * w * .27, cz + e * d * .27); } }
  for (const [x, z] of L.spots) disc(x, z);

  /* jihozlar, molding va devor nurlari */
  for (const [x, z, r, name, ...arg] of L.items) at(x, z, r, () => F[name](c, ...arg));
  for (const [x, z, r, w] of L.mould) at(x, z, r, () => { const t = .028; for (const [y0, y1] of [[.16, .85], [.95, 2.5]]) { b.box(k.paint, w, t, .022, 0, y0, .008); b.box(k.paint, w, t, .022, 0, y1 - t, .008); for (const s of [-1, 1]) b.box(k.paint, t, y1 - y0, .022, s * (w - t) / 2, y0, .008); } });
  const wg = new THREE.PlaneGeometry(1.15, 2.1); for (const [x, z, r] of L.wash) at(x, z, r, () => { const m = new THREE.Mesh(wg, k.scM); m.position.set(0, H - 1.17, .026); c.put(m); });
  b.flush(root);

  for (const [x, z, i, d, shadow] of L.lights) { const l = new THREE.PointLight(shadow ? '#ffd09c' : '#ffe6c2', i, d, 1.8); l.position.set(x, 2.3, z); l.userData.i = i; if (shadow) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -.004; l.shadow.normalBias = .05; l.shadow.radius = 5; l.shadow.autoUpdate = false; } root.add(l); lights.push(l); }

  const seg = lines.map(([ax, w, p, q]) => ax === 'x' ? `M${p} ${w}H${q}` : `M${w} ${p}V${q}`).join(''), bal = L.balcony ? `<path d="M${L.balcony[0]} ${D}v1.500H${L.balcony[1]}V${D}" stroke-width=".07"/>` : '';
  const plan = `<svg viewBox="-.3 -.3 10.6 ${D + (L.balcony ? 2.2 : .6)}" fill="none" stroke="#aebcec" stroke-width=".13"><path d="M0 0h10v${D}H0z${seg}"/>${bal}<g id="me"><circle r=".32" fill="#f5b81c" stroke="none"/><path d="M-.75 -1.25L0 0L.75 -1.25" fill="#f5b81c" fill-opacity=".45" stroke="none"/></g></svg>`;
  const rooms = L.rooms.map(([name, [x, z, tx, tz, pitch = -.11], rect]) => ({ name, x, z, yaw: Math.atan2(x - tx, z - tz), pitch, rect }));
  // yurish: odam radiusi 0,2 m. Boshlanish nuqtasi tor joyda bo'lsa, eng yaqin bo'sh joyga suriladi
  const maxZ = L.balcony ? D + 1.2 : D - .25, r0 = .2, blocked = (x, z) => x < .25 || x > 9.75 || z < .25 || z > maxZ || solid.some(([a, e, f, g]) => x > a - r0 && x < e + r0 && z > f - r0 && z < g + r0);
  for (const o of rooms) { let best = 0; for (let d = 0; d < 1 && !best; d += .03) for (let a = 0; a < 6.28 && !best; a += .3) { const x = o.x + Math.cos(a) * d, z = o.z + Math.sin(a) * d; if (!blocked(x, z)) best = [x, z]; } if (best) [o.x, o.z] = best; }
  const co = Math.cos(L.rot);
  return {
    id, root, solid, lights, curtains, plan, rooms, D, rot: L.rot, maxZ, blocked, north: L.rot !== 0,
    toWorld: (x, z) => [L.pos[0] + co * x, L.pos[1] + co * z],
    roomAt: (x, z) => { let r = -1; rooms.forEach(({ rect: [a, e, f, g] }, i) => { if (x >= a && x <= e && z >= f && z <= g) r = i; }); return r; },
    setHeight(y) { root.position.set(L.pos[0], y, L.pos[1]); root.updateMatrixWorld(true); }
  };
}

export function makeFlats(scene, envMap) {
  const k = makeDecor(envMap), made = {}, tg = k.tvC.getContext('2d');
  let cur = null, on = 1, tvOn = true, shut = 0, shutTo = 0, tvAt = 0;
  const drape = () => { const e = shut * shut * (3 - 2 * shut); for (const [m, a, z] of cur.curtains) m.scale.x = a + (z - a) * e; };
  return {
    get cur() { return cur; }, get light() { return on; }, get tv() { return tvOn; }, get curtain() { return shutTo; },
    enter(id, y) { cur = made[id] ??= build(scene, k, id); cur.setHeight(y); cur.root.visible = true; shut = shutTo = 0; drape(); this.setLight(true); this.setTv(true); return cur; },
    exit() { if (cur) cur.root.visible = false; cur = null; },
    setLight(v) { on = v ? 1 : 0; for (const l of cur.lights) l.intensity = l.userData.i * on; k.scM.opacity = on * .5; k.lampM.emissiveIntensity = on ? 2.6 : 0; k.stripM.emissiveIntensity = on ? 2.4 : 0; },
    ambient(day) { for (const m of k.mats) m.envMapIntensity = (m === k.mirror ? 2.2 : 1) * (.05 + .26 * day + .12 * on); },
    setTv(v) { tvOn = v; k.tvM.color.set(v ? '#fff' : '#0b0d14'); },
    setCurtain(v) { shutTo = v ? 1 : 0; },
    refresh() { for (const l of cur?.lights ?? []) if (l.castShadow) l.shadow.needsUpdate = true; },
    tick(dt, t) {
      let moved = false;
      if (Math.abs(shut - shutTo) > .002) { shut += Math.sign(shutTo - shut) * Math.min(Math.abs(shutTo - shut), dt / 1.4); drape(); moved = true; }
      if (tvOn && t - tvAt > .08) { tvAt = t; const q = (t * .1) % 1, g = tg.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, '#0a1030'); g.addColorStop(1, '#2a4aa8'); tg.fillStyle = g; tg.fillRect(0, 0, 640, 360); tg.globalAlpha = Math.min(1, q * 6, (1 - q) * 8); sunMark(tg, 320, 195 + (1 - Math.min(1, q * 4)) * 60, 58); tg.fillStyle = '#fff'; tg.font = '800 54px Inter, sans-serif'; tg.textAlign = 'center'; tg.fillText('Isfar Qurilish', 320, 305); tg.globalAlpha = 1; k.tvT.needsUpdate = true; }
      return moved;
    }
  };
}
