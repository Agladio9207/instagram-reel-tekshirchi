// A turdagi namuna xonadon (2 xonali, 10 x 7 m). x: g'arbdan sharqqa, z: ichkaridan fasadga
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Batch, mat, canvasTex, speckle, wall, rnd, rr, reseed, sunMark } from './kit.js';

export const H = 2.8;
export const ROOMS = [ // nomi, x, z, qarash burchagi (yaw), egilish
  ['Mehmonxona', 8.05, 2.75, 2.78, -.1], ['Oshxona', 7.1, 5.6, .62, -.1], ['Yotoqxona', 3.75, 6.5, .72, -.14],
  ['Garderob', 3.6, 2.35, .85, -.08], ['Hammom', 6.45, 2.45, .72, -.2], ['Balkon', 6.7, 7.55, Math.PI + .3, -.1]
];
export const PLAN = `<svg viewBox="-.3 -.3 10.6 9.2" fill="none" stroke="#aebcec" stroke-width=".13"><path d="M0 0h10v7H0zM0 2.8h3.1M4 2.8h3M8.6 2.8H10M4.200 0v3.700M4.200 4.600V7M6.800 0v.9M6.800 1.700v1.100"/><path d="M5 7v1.500h4.200V7" stroke-width=".07"/><g id="me"><circle r=".32" fill="#f5b81c" stroke="none"/><path d="M-.75 -1.25L0 0L.75 -1.25" fill="#f5b81c" fill-opacity=".45" stroke="none"/></g></svg>`;

export function buildFlat(scene, envMap) {
  reseed(23);
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  const solid = [], b = new Batch(), mats = [];
  const M = (c, r, m = 0, o = {}) => { const q = mat(c, r, m, { envMap, envMapIntensity: .5, ...o }); mats.push(q); return q; };

  const floorT = canvasTex(1024, 1024, (g, w, h) => {
    const u = w / 16, tone = {}; g.fillStyle = '#3a2414'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const t = (x - y + 32) % 8, H = t < 4, first = H ? t === 0 : t === 7; if (!first) continue; const v = rr(-20, 16), W = H ? u * 4 : u, D = H ? u : u * 4;
      for (const ax of [0, -w]) for (const ay of [0, -h]) { const X = x * u + ax, Y = y * u + ay; g.save(); g.beginPath(); g.rect(X + .8, Y + .8, W - 1.6, D - 1.6); g.clip(); g.fillStyle = `rgb(${163 + v},${122 + v},${84 + v})`; g.fillRect(X, Y, W, D); let sd = x * 31 + y * 17; for (let k = 0; k < 13; k++) { sd = (sd * 73 + 41) % 997; const q = sd / 997; g.strokeStyle = `rgba(74,42,20,${.06 + q * .16})`; g.lineWidth = .6 + q * 1.6; g.beginPath(); if (H) { const yy = Y + u * (k + .5) / 13; g.moveTo(X, yy); g.bezierCurveTo(X + W * .3, yy + q * 5, X + W * .6, yy - q * 5, X + W, yy + 2); } else { const xx = X + u * (k + .5) / 13; g.moveTo(xx, Y); g.bezierCurveTo(xx + q * 5, Y + D * .3, xx - q * 5, Y + D * .6, xx + 2, Y + D); } g.stroke(); } g.restore(); } }
    for (let c = 0; c < 0; c++) { let y = -rnd() * 500; while (y < h) { const l = rr(420, 720), v = rr(-16, 16); g.fillStyle = `rgb(${176 + v},${128 + v},${86 + v})`; g.fillRect(c * 128, y, 128, l); g.save(); g.beginPath(); g.rect(c * 128, y, 128, l); g.clip(); for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(90,52,26,${rr(.05, .2)})`; g.lineWidth = rr(.6, 2.2); const x = c * 128 + rnd() * 128, a = rr(2, 9); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + a, y + l * .3, x - a, y + l * .6, x + a * .5, y + l); g.stroke(); } g.restore(); g.fillStyle = 'rgba(45,25,12,.7)'; g.fillRect(c * 128, y, 128, 2); y += l; } }
  }); floorT.rotation = Math.PI / 4;
  const marbleT = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#ece9e4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(${120 + rnd() * 40},${115 + rnd() * 30},115,${rr(.05, .24)})`; g.lineWidth = rr(.8, 6); g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += rr(-40, 120); y += rr(-30, 90); g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(150,145,138,.8)'; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.strokeRect(0, i * 512, w, 512); g.beginPath(); g.moveTo(512, 0); g.lineTo(512, h); g.stroke(); }
  });
  const clothT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 128; i++) { g.fillStyle = `rgba(60,60,80,${rr(.02, .13)})`; g.fillRect(i * 2, 0, 1, h); g.fillRect(0, i * 2, w, 1); } });
  const rugT = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#e6dfd2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1d2d68'; g.lineWidth = 9; g.strokeRect(24, 24, w - 48, h - 48); g.lineWidth = 2.5; g.strokeRect(40, 40, w - 80, h - 80); g.strokeStyle = '#c4933a'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(w / 2, h * .72, 30 + i * 24, Math.PI, 0); g.stroke(); } speckle(g, w, h, 9000, ['rgba(255,255,255,.12)', 'rgba(60,50,40,.09)']); }, { repeat: false });

  const paint = M('#ddd4c6', .9), navyW = M('#16224f', .5, .1), ceil = M('#efeae1', .95), floor = M('#fff', .36, 0, { map: floorT, tile: 1.55 }), marble = M('#fff', .16, 0, { map: marbleT, tile: 1.6 });
  const oak = M('#8a5c38', .5), walnut = M('#4a2e1d', .42), white = M('#f4f3f0', .35), navy = M('#1c2b62', .8, 0, { map: clothT, tile: .3 }), cream = M('#d9cfbe', .95, 0, { map: clothT, tile: .3 }), linen = M('#fbfaf8', .95, 0, { map: clothT, tile: .4 }), mustard = M('#d79d2c', .9, 0, { map: clothT, tile: .3 });
  const gold = M('#d6a548', .28, .95), black = M('#16181f', .35, .3), steel = M('#c6cbd2', .22, .95), ceramic = M('#ffffff', .08), leaf = M('#3f7a3a', .75), pot = M('#d8d2c8', .8), mirror = M('#dfe6ee', .02, 1, { envMapIntensity: 1 }), plinth = M('#ddd4c6', .6), stoneX = M('#e8e0d3', .85);
  const glass = new THREE.MeshStandardMaterial({ color: '#cfe0f2', roughness: .03, metalness: .2, transparent: true, opacity: .12, depthWrite: false, envMap, envMapIntensity: .5 });
  const lampM = new THREE.MeshStandardMaterial({ color: '#fff4de', emissive: '#ffd9a0', emissiveIntensity: 1 }), stripM = new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#ffcf87', emissiveIntensity: 1 });

  /* karkas */
  b.box(floor, 10, .2, 7, 5, -.2, 3.5); b.box(marble, 2.6, .012, 2.8, 5.5, 0, 1.4); for (let i = 0; i < 12; i++) b.box(walnut, 4.4, .05, .122, 7.1, -.06, 7.3 + i * .13); b.box(black, 4.4, .12, 1.6, 7.1, -.2, 7.95);
  b.box(ceil, 10.6, .3, 9.1, 5, H, 4.15);
  const W1 = [.8, 3.4, .12, 2.7], W2 = [5, 9.2, 0, 2.7], W3 = [4.6, 6.2, .12, 2.7];
  wall(b, paint, 'x', 7.15, -.3, 10.3, 0, H, .3, [W1, W2]); solid.push([6.62, 9.4, 6.95, 7.35]); // o'ng oyna yopiq
  wall(b, paint, 'x', -.06, 0, 10, 0, H, .12, [], solid); wall(b, navyW, 'z', -.15, 0, 7, 0, H, .3, [W3], solid); wall(b, paint, 'z', 10.06, 0, 7, 0, H, .12, [], solid);
  wall(b, paint, 'x', 2.8, 0, 10, 0, H, .12, [[3.1, 4, 0, 2.15], [7, 8.6, 0, 2.4]], solid);
  wall(b, paint, 'z', 4.2, 0, 7, 0, H, .12, [[3.7, 4.6, 0, 2.15]], solid); wall(b, paint, 'z', 6.8, 0, 2.74, 0, H, .12, [[.9, 1.7, 0, 2.15]], solid);
  solid.push([0, 5, 6.98, 7.3], [9.2, 10, 6.98, 7.3], [4.7, 9.5, 8.42, 8.6], [4.7, 5.05, 7.3, 8.6], [9.15, 9.5, 7.3, 8.6]);
  // hammom kafeli
  wall(b, marble, 'x', .008, 4.26, 6.74, 0, H, .016); wall(b, marble, 'x', 2.732, 4.26, 6.74, 0, H, .016); wall(b, marble, 'z', 4.268, .02, 2.72, 0, H, .016); wall(b, marble, 'z', 6.732, .02, 2.72, 0, H, .016, [[.9, 1.7, 0, 2.15]]);
  // eshik va deraza romlari
  const trim = (axis, c, p, q, h) => { for (const a of [p - .03, q + .03]) axis === 'x' ? b.box(walnut, .1, h + .06, .17, a, 0, c) : b.box(walnut, .17, h + .06, .1, c, 0, a); axis === 'x' ? b.box(walnut, q - p + .12, .07, .17, (p + q) / 2, h, c) : b.box(walnut, .17, .07, q - p + .12, c, h, (p + q) / 2); };
  trim('x', 2.8, 3.1, 4, 2.15); trim('x', 2.8, 7, 8.6, 2.4); trim('z', 4.2, 3.7, 4.6, 2.15); trim('z', 6.8, .9, 1.7, 2.15);
  const win = (axis, c, [p, q, y0, y1], n, skip = -1) => { const w = (q - p) / n, B = (a, y, l, h) => axis === 'x' ? b.box(black, l, h, .09, a, y, c) : b.box(black, .09, h, l, c, y, a); for (let i = 0; i <= n; i++) B(p + Math.min(Math.max(i * w, .03), q - p - .03), y0, .06, y1 - y0); B((p + q) / 2, y1 - .06, q - p, .06); if (y0) B((p + q) / 2, y0, q - p, .06); for (let i = 0; i < n; i++) if (i !== skip) axis === 'x' ? b.box(glass, w, y1 - y0, .02, p + w * (i + .5), y0, c) : b.box(glass, .02, y1 - y0, w, c, y0, p + w * (i + .5)); };
  win('x', 7.2, W1, 2); win('x', 7.2, W2, 3, 0); win('z', -.2, W3, 2);
  b.box(marble, 2.6, .03, .34, 2.1, .1, 7.1); b.box(marble, .34, .03, 1.6, -.1, .1, 5.4);
  for (const [w, d, x, z] of [[4, .02, 2, 2.87], [5.7, .02, 9.8 - 2.85 + .1, 0], [.02, 2.3, 4.27, 5.8], [.02, 4.1, 9.99, 4.9], [2.2, .02, 5.3, 2.87], [3.1, .02, 8.4, .01]]) b.box(plinth, w, .08, d, x, 0, z);
  // shift: yashirin yorug'lik chizig'i
  const cove = (x0, x1, z0, z1) => { const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, t = .32; for (const s of [-1, 1]) { b.box(ceil, w, .1, t, cx, H - .1, cz + s * (d - t) / 2); b.box(ceil, t, .1, d, cx + s * (w - t) / 2, H - .1, cz); b.box(stripM, w - 2 * t, .025, .02, cx, H - .045, cz + s * (d / 2 - t - .015)); b.box(stripM, .02, .025, d - 2 * t, cx + s * (w / 2 - t - .015), H - .045, cz); } };
  cove(4.26, 10, 2.86, 7); cove(0, 4.14, 2.86, 7);
  const spots = [[5.3, 3.9], [8.8, 3.9], [5.3, 6.2], [8.8, 6.2], [.9, 3.8], [3.3, 3.8], [.9, 6.2], [3.3, 6.2], [1.2, 1.5], [3, 1.5], [5, .9], [6, 1.9], [8.4, 1.4]];
  for (const [x, z] of spots) { b.cyl(white, .075, .075, .02, x, H - (z > 2.86 ? .02 : .02), z, 20); b.cyl(lampM, .055, .055, .012, x, H - .03, z, 20); }

  /* mehmonxona */
  const S = (x0, x1, z0, z1) => solid.push([x0, x1, z0, z1]);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 2.1).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), M('#fff', 1, 0, { map: rugT })); rug.position.set(7, .012, 5.55); rug.receiveShadow = true; root.add(rug);
  b.soft(cream, .95, .3, 2.3, 8.75, .12, 5.6, .06); b.soft(cream, .24, .62, 2.3, 9.18, .22, 5.6, .1); for (const s of [-1, 1]) { b.soft(cream, .95, .5, .2, 8.75, .12, 5.6 + s * 1.13, .08); b.soft(cream, .68, .17, 1.0, 8.58, .41, 5.6 + s * .51, .07); b.soft(cream, .2, .42, 1.0, 9.0, .55, 5.6 + s * .51, .09); }
  b.add(mustard, new RoundedBoxGeometry(.18, .44, .44, 4, .085), 8.8, .78, 4.95, 0, 0, .3); b.add(navy, new RoundedBoxGeometry(.18, .44, .44, 4, .085), 8.8, .78, 6.25, 0, 0, .3); for (const x of [8.38, 9.12]) for (const z of [4.6, 6.6]) b.box(walnut, .06, .12, .06, x, 0, z); S(8.25, 9.35, 4.35, 6.85);
  b.cyl(walnut, .5, .5, .05, 7.05, .36, 5.6, 40); b.cyl(gold, .025, .025, .36, 7.05, 0, 5.6); b.cyl(gold, .3, .3, .02, 7.05, 0, 5.6, 32); b.cyl(ceramic, .1, .07, .06, 7.1, .41, 5.5); b.box(cream, .22, .03, .3, 6.9, .41, 5.72, .3); b.box(navy, .2, .03, .27, 6.9, .44, 5.72, .1); S(6.6, 7.5, 5.15, 6.05);
  b.box(oak, .06, H - .1, 2.3, 4.3, 0, 5.75); for (let i = 0; i < 24; i++) b.box(oak, .035, H - .1, .045, 4.345, 0, 4.67 + i * .094); // reyka panel
  b.soft(white, .4, .36, 2.1, 4.55, .2, 5.75, .02); b.box(oak, .42, .03, 2.12, 4.55, .56, 5.75); S(4.2, 4.8, 4.65, 6.85); b.box(stripM, .02, .02, 2, 4.4, .17, 5.75);
  b.cyl(pot, .09, .07, .2, 4.55, .59, 6.55); for (let i = 0; i < 9; i++) b.add(leaf, new THREE.SphereGeometry(.09, 8, 6).scale(.45, 1.7, .2), 4.55 + rr(-.08, .08), .92 + rr(-.05, .08), 6.55 + rr(-.08, .08), rnd() * 6, rr(-.5, .5));
  b.box(marble, .03, 1.5, 1.95, 4.375, .6, 5.7); for (const s of [-1, 1]) { b.box(gold, .035, 1.5, .012, 4.378, .6, 5.7 + s * .98); b.box(stripM, .012, 1.5, .012, 4.372, .6, 5.7 + s * 1.0); } b.box(black, .05, .86, 1.5, 4.4, .92, 5.7);
  const tvC = document.createElement('canvas'); tvC.width = 640; tvC.height = 360; const tvT = new THREE.CanvasTexture(tvC); tvT.colorSpace = THREE.SRGBColorSpace;
  const tvM = new THREE.MeshBasicMaterial({ map: tvT, toneMapped: false }), tv = new THREE.Mesh(new THREE.PlaneGeometry(1.44, .8), tvM); tv.rotation.y = Math.PI / 2; tv.position.set(4.432, 1.35, 5.7); root.add(tv);
  // torsher va o'simlik
  b.cyl(gold, .15, .15, .02, 9.55, 0, 6.65, 28); b.cyl(gold, .012, .012, 1.55, 9.55, 0, 6.65); b.cyl(lampM, .13, .2, .28, 9.55, 1.45, 6.65, 28); S(9.3, 9.9, 6.4, 7);
  b.cyl(pot, .2, .15, .38, 4.62, 0, 4.42 + 2.35, 24);
  // ovqat stoli
  b.cyl(white, .48, .48, .035, 9.25, .72, 3.72, 40); b.cyl(gold, .04, .04, .72, 9.25, 0, 3.72); b.cyl(gold, .25, .28, .02, 9.25, 0, 3.72, 32); S(8.85, 9.8, 3.35, 4.15);
  const chair = (x, z, r) => { const c = new THREE.Vector3(), put = (m, w, h, d, px, y, pz) => { c.set(px, 0, pz).applyAxisAngle(new THREE.Vector3(0, 1, 0), r); b.soft(m, w, h, d, x + c.x, y, z + c.z, .035, r); }; put(mustard, .44, .08, .44, 0, .42, 0); put(mustard, .44, .42, .07, 0, .52, .2); for (const i of [-.17, .17]) for (const j of [-.17, .17]) put(walnut, .035, .42, .035, i, 0, j); };
  chair(9.3, 4.28, 0); chair(8.6, 3.55, -1.55 + Math.PI * 0); b.cyl(ceramic, .06, .08, .2, 9.3, .755, 3.7); for (let i = 0; i < 6; i++) b.add(mustard, new THREE.SphereGeometry(.04, 8, 6), 9.3 + rr(-.07, .07), 1.04 + rr(-.04, .07), 3.7 + rr(-.07, .07));
  b.cyl(black, .006, .006, .95, 9.25, H - .95, 3.72, 6); b.add(gold, new THREE.SphereGeometry(.2, 28, 12, 0, 6.3, 0, 1.57), 9.25, 1.72, 3.72); b.add(lampM, new THREE.SphereGeometry(.07, 14, 10), 9.25, 1.74, 3.72);
  // oshxona
  b.box(navyW, 2.45, .84, .58, 5.55, .06, 3.17); b.box(marble, 2.5, .04, .62, 5.55, .9, 3.18); b.box(marble, 2.45, .55, .02, 5.55, .94, 2.88); b.box(walnut, 2.45, .72, .34, 5.55, 1.49, 3.04); b.box(stripM, 2.4, .015, .03, 5.55, 1.475, 3.15);
  for (let i = 0; i < 4; i++) { const x = 4.32 + .61 * i; b.box(black, .008, .8, .01, x + .61, .08, 3.465); b.box(gold, .22, .015, .025, x + .32, .82, 3.475); b.box(gold, .008, .72, .01, x + .61, 1.49, 3.213); }
  b.box(black, .56, .01, .48, 6.25, .94, 3.17); b.box(steel, .5, .01, .38, 5.0, .938, 3.17); b.add(steel, new THREE.TorusGeometry(.09, .013, 8, 20, Math.PI), 5, 1.2, 3.05, Math.PI / 2); b.cyl(steel, .013, .013, .26, 5, .94, 2.96); b.cyl(gold, .1, .09, .13, 6.35, .95, 3.1); b.box(oak, .25, .32, .02, 5.6, .95, 2.93); S(4.2, 6.8, 2.8, 3.5);

  /* yotoqxona */
  b.box(walnut, 2.98, 1.42, .05, 1.52, 0, 2.89); for (let i = 0; i < 14; i++) b.soft(cream, .204, 1.0, .09, .115 + i * .2085 + .05, .38, 2.95, .04); b.box(gold, 2.98, .014, .1, 1.52, 1.4, 2.92); b.box(stripM, 2.9, .016, .03, 1.52, 1.425, 2.9);
  b.soft(walnut, 1.9, .24, 2.1, 1.55, .08, 3.98, .03); b.soft(linen, 1.82, .24, 2.02, 1.55, .3, 3.98, .09); b.soft(linen, 1.94, .13, 1.45, 1.55, .47, 4.3, .06); b.soft(navy, 1.98, .06, .62, 1.55, .57, 4.65, .03); for (const s of [-1, 1]) { b.add(linen, new THREE.SphereGeometry(.5, 24, 14).scale(.72, .2, .44), 1.55 + s * .44, .64, 3.26, 0, .35); b.add(s > 0 ? mustard : navy, new THREE.SphereGeometry(.5, 20, 12).scale(.42, .15, .36), 1.55 + s * .4, .74, 3.52, 0, .9); } S(.55, 2.55, 2.8, 5.05);
  for (const x of [.28, 2.82]) { b.soft(oak, .44, .42, .4, x, .08, 3.12, .02); b.box(gold, .16, .014, .02, x, .3, 3.33); b.cyl(gold, .006, .006, H - 1.32, x, 1.32, 3.12, 6); b.cyl(gold, .05, .05, .07, x, 1.26, 3.12, 24); b.add(lampM, new THREE.SphereGeometry(.095, 24, 16), x, 1.17, 3.12); b.cyl(ceramic, .035, .03, .1, x, .5, 3.05); } S(0, .5, 2.8, 3.35); S(2.55, 3.05, 2.8, 3.35);
  const rug2 = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.8).rotateX(-Math.PI / 2), M('#cfc6b6', 1, 0, { map: clothT })); rug2.position.set(1.7, .01, 4.95); rug2.receiveShadow = true; root.add(rug2);
  const artT = canvasTex(512, 384, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#14214f'); q.addColorStop(.55, '#6a5f9c'); q.addColorStop(.8, '#f5a94a'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(w * .5, h * .72, 62, Math.PI, 0); g.fill(); [['#3b4a8a', .72, 40], ['#22336f', .8, 30], ['#0f1a45', .89, 22]].forEach(([c, y, a], k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * y - Math.abs(Math.sin(x * .011 * (k + 1) + k)) * a); g.lineTo(w, h); g.fill(); }); }, { repeat: false });
  const art = (w, h, x, y, z, r) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M('#fff', .7, 0, { map: artT })); p.position.set(x, y, z); p.rotation.y = r; root.add(p); const s = Math.abs(Math.sin(r)) > .5; b.box(gold, s ? .03 : w + .05, h + .05, s ? w + .05 : .03, x - Math.sin(r) * .02, y - h / 2 - .025, z - Math.cos(r) * .02); };
  art(1.25, .9, 4.1, 1.6, 5.75, -Math.PI / 2); art(.95, .7, 9.96, 1.65, 5.6, -Math.PI / 2);
  b.soft(oak, .42, .5, 1.3, 3.9, .15, 5.75, .02); for (let i = 0; i < 2; i++) b.box(gold, .02, .014, .2, 3.68, .4, 5.43 + i * .64); b.cyl(pot, .08, .06, .16, 3.9, .65, 6.2); S(3.65, 4.2, 5.05, 6.45);
  b.soft(cream, .72, .2, .7, .62, .26, 6.35, .08, .7); b.soft(cream, .72, .5, .16, .45, .4, 6.55, .07, .7 + Math.PI / 2 * 0); b.box(walnut, .4, .26, .4, .62, 0, 6.35, .7); S(.15, 1.05, 5.95, 6.95);

  /* garderob */
  const clothes = [navy, cream, mustard, linen, M('#7d8299', .95), M('#8c4a3a', .95), black];
  b.box(oak, 4, H - .2, .04, 2, 0, .02); for (let i = 0; i <= 4; i++) b.box(oak, .035, 2.4, .55, .06 + i * .97, 0, .3); for (const y of [.1, 2.0, 2.38]) b.box(oak, 3.9, .03, .55, 2, y, .3);
  for (let i = 0; i < 4; i++) { const x0 = .06 + i * .97; if (i === 2) { for (const y of [.5, .9, 1.3, 1.65]) { b.box(oak, .94, .025, .53, x0 + .485, y, .3); for (let k = 0; k < 3; k++) b.soft(clothes[(rnd() * 7) | 0], .25, rr(.1, .24), .34, x0 + .2 + k * .29, y + .025, .3, .03); } } else { b.box(gold, .94, .022, .022, x0 + .485, 1.85, .3); for (let k = 0; k < 10; k++) { const l = rr(.75, 1.15); b.soft(clothes[(rnd() * 7) | 0], .05, l, .4, x0 + .1 + k * .085, 1.82 - l, .3, .02); } } for (let k = 0; k < 2; k++) b.soft(k ? cream : navyW, .38, .24, .38, x0 + .26 + k * .45, 2.05, .3, .02); b.box(stripM, .9, .012, .02, x0 + .485, 1.985, .55); }
  S(0, 4.1, 0, .62); b.soft(cream, .95, .42, .5, 1.7, .04, 1.75, .08); S(1.2, 2.2, 1.5, 2.0); b.box(gold, .72, 1.75, .03, .75, .35, 2.72); b.box(mirror, .66, 1.69, .012, .75, .38, 2.7);

  /* hammom */
  const tub = new THREE.LatheGeometry([[.0, .1], [.3, .1], [.36, .13], [.43, .4], [.47, .56], [.485, .58], [.465, .585], [.41, .42], [.33, .2], [0, .17]].map(p => new THREE.Vector2(...p)), 48).scale(1.72, 1, .82); b.add(ceramic, tub, 5.25, 0, .5); b.cyl(gold, .018, .018, .95, 6.2, 0, .45); b.add(gold, new THREE.CylinderGeometry(.014, .014, .3), 6.06, .93, .45, 0, 0, Math.PI / 2); S(4.26, 6.25, 0, .95);
  b.soft(oak, .46, .42, 1.15, 4.5, .4, 2.0, .02); b.box(marble, .48, .04, 1.18, 4.51, .82, 2.0); b.add(ceramic, new THREE.SphereGeometry(.21, 28, 12, 0, 6.3, 1.57, 1.57).scale(1, .62, 1), 4.52, .99, 2.0); b.cyl(gold, .012, .012, .3, 4.33, .86, 2.0); b.add(gold, new THREE.CylinderGeometry(.011, .011, .15), 4.4, 1.15, 2.0, 0, 0, Math.PI / 2); S(4.2, 4.8, 1.35, 2.65);
  b.add(stripM, new THREE.CylinderGeometry(.43, .43, .015, 48).rotateZ(Math.PI / 2), 4.285, 1.62, 2.0); b.add(mirror, new THREE.CylinderGeometry(.4, .4, .02, 48).rotateZ(Math.PI / 2), 4.3, 1.62, 2.0);
  b.soft(ceramic, .36, .3, .52, 5.75, .14, 2.42, .12); b.soft(white, .37, .03, .5, 5.75, .44, 2.41, .012); b.box(white, .5, 1.05, .1, 5.75, 0, 2.68); b.box(gold, .18, .1, .01, 5.75, .85, 2.62); S(5.45, 6.05, 2.1, 2.74);
  b.box(gold, .5, .02, .02, 6.4, 1.25, 2.66); b.soft(navy, .4, .62, .035, 6.4, .66, 2.66, .01);

  /* dahliz */
  b.box(walnut, .05, 2.15, .95, 9.98, 0, 1.35); b.box(gold, .06, .03, .15, 9.93, 1, 1.7); b.box(walnut, .08, 2.25, .08, 9.98, 0, .82); b.box(walnut, .08, 2.25, .08, 9.98, 0, 1.88);
  b.box(navyW, 1.7, 2.45, .5, 7.8, 0, .26); for (let i = 1; i < 3; i++) b.box(gold, .008, 2.35, .01, 6.95 + i * .567, .05, .515); S(6.8, 8.7, 0, .55); b.box(cream, .6, .012, .8, 9.5, 0, 1.35);

  /* balkon */
  b.box(stoneX, .28, H + .3, 1.95, 4.48, -.2, 8.2 - .02); b.box(stoneX, .28, H + .3, 1.95, 9.72, -.2, 8.18); b.box(glass, 4.9, 1.0, .02, 7.1, 0, 8.52); b.box(gold, 4.95, .05, .06, 7.1, 1.03, 8.52);
  b.soft(oak, .55, .1, .52, 8.5, .38, 7.85, .03); b.soft(cream, .52, .08, .5, 8.5, .47, 7.85, .03); b.soft(oak, .55, .5, .07, 8.5, .45, 8.1, .03); b.box(oak, .45, .38, .42, 8.5, 0, 7.85); S(8.15, 8.9, 7.45, 8.3);
  b.box(black, .7, .36, .3, 5.45, -.02, 8.25); for (let i = 0; i < 16; i++) b.add(leaf, new THREE.IcosahedronGeometry(rr(.09, .16), 1), 5.45 + rr(-.32, .32), .45 + rr(-.06, .16), 8.25 + rr(-.1, .1)); S(5.05, 5.85, 8, 8.45);
  // devor ramkalari (molding)
  const mould = (axis, c, p, q, y0, y1) => { const t = .028, B = (a, y, l, h) => axis === 'x' ? b.box(paint, l, h, .022, a, y, c) : b.box(paint, .022, h, l, c, y, a); B((p + q) / 2, y0, q - p, t); B((p + q) / 2, y1 - t, q - p, t); B(p + t / 2, y0, t, y1 - y0); B(q - t / 2, y0, t, y1 - y0); };
  for (const [p, q] of [[3, 4.35], [4.5, 6.7]]) mould('z', 9.99, p, q, .95, 2.5), mould('z', 9.99, p, q, .16, .85);
  mould('z', 4.13, 4.85, 6.65, .95, 2.5); mould('z', 4.13, 4.85, 6.65, .16, .85); mould('x', 2.87, .15, 2.95, 1.62, 2.5); mould('z', 9.99, 2.05, 2.7, .16, 2.5); mould('z', 9.99, .1, .7, .16, 2.5);
  b.flush(root);
  // devordagi yumshoq nur dog'lari
  const scT = canvasTex(128, 256, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h, u = (x / w - .5) * 2, r = .2 + .85 * Math.sqrt(v), a = Math.max(0, 1 - (u / r) ** 2) * Math.exp(-v * 3.1) * Math.min(1, v * 14); im.data.set([255, 214, 150, a * 210], (y * w + x) * 4); } g.putImageData(im, 0, 0); }, { repeat: false });
  const scM = new THREE.MeshBasicMaterial({ map: scT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .5 });
  for (const [x, z, r] of [[9.975, 3.7, -1], [9.975, 5.05, -1], [9.975, 6.2, -1], [4.115, 5.2, -1], [4.115, 6.3, -1], [.7, 2.885, 0], [2.4, 2.885, 0], [.012, 3.6, 1], [.012, 6.55, 1], [9.975, .4, -1], [9.975, 2.35, -1], [4.375, 4.95, 1], [4.375, 6.5, 1]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.1), scM); m.position.set(x, H - 1.17, z); m.rotation.y = r * Math.PI / 2; root.add(m); }
  // zinapoyasiz fikus
  const fb = new Batch(); for (let i = 0; i < 20; i++) fb.add(leaf, new THREE.SphereGeometry(.15, 10, 6).scale(.5, 1.5, .12), 4.62 + rr(-.18, .18), .85 + rr(-.35, .55), 6.77 + rr(-.16, .1), rnd() * 6, rr(-.7, .7)); fb.cyl(walnut, .012, .015, .9, 4.62, .35, 6.77, 6); fb.flush(root); S(4.4, 4.85, 6.6, 7);

  /* pardalar */
  const curtains = [], cloth = M('#d8ccb8', .95, 0, { side: THREE.DoubleSide });
  const curtain = (axis, c, p, q, h, closedW, side) => { const w = 1, g = new THREE.PlaneGeometry(w, h, 90, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin((P.getX(i) + .5) * Math.PI * 22) * .035); g.translate(side > 0 ? -.5 : .5, 0, 0); g.computeVertexNormals(); const m = new THREE.Mesh(g, cloth); m.position.set(axis === 'x' ? (side > 0 ? q : p) : c, h / 2 + .02, axis === 'x' ? c : (side > 0 ? p : q)); if (axis === 'z') m.rotation.y = Math.PI / 2; m.castShadow = true; root.add(m); curtains.push([m, .5, closedW]); };
  curtain('x', 6.86, .55, 3.65, 2.66, 1.56, -1); curtain('x', 6.86, .55, 3.65, 2.66, 1.56, 1); curtain('x', 6.86, 4.95, 9.35, 2.66, 2.2, -1); curtain('x', 6.86, 4.95, 9.35, 2.66, 2.2, 1); curtain('z', .1, 4.4, 6.4, 2.66, 1.02, -1); curtain('z', .1, 4.4, 6.4, 2.66, 1.02, 1);
  for (const m of curtains) m[0].scale.x = m[1];

  /* chiroqlar */
  const L = (c, i, x, y, z, d, shadow) => { const l = new THREE.PointLight(c, i, d, 1.8); l.position.set(x, y, z); l.userData.i = i; if (shadow) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -.004; l.shadow.normalBias = .05; l.shadow.radius = 5; l.shadow.autoUpdate = false; } root.add(l); return l; };
  const lights = [L('#ffd3a0', 7.5, 7, 2.3, 5.2, 7, true), L('#ffcd98', 5.5, 2.2, 2.25, 5.1, 5.2, true), L('#fff0da', 4, 5.5, 2.35, 1.5, 3.2), L('#ffe2b8', 3.5, 8.6, 2.35, 1.5, 3.4), L('#ffe2b8', 3.5, 2.1, 2.35, 1.6, 3.4)];
  const tg = tvC.getContext('2d'); let on = 1, tvOn = true, cur = 0, curTo = 0, tvAt = 0;

  return {
    root, solid, lights,
    get light() { return on; }, get tv() { return tvOn; }, get curtain() { return curTo; },
    setLight(v) { on = v ? 1 : 0; for (const l of lights) l.intensity = l.userData.i * on; scM.opacity = on * .5; lampM.emissiveIntensity = on ? 2.6 : 0; stripM.emissiveIntensity = on ? 2.4 : 0; },
    ambient(day, tint) { for (const m of mats) m.envMapIntensity = (m === mirror ? 2.2 : 1) * (.05 + .26 * day + .12 * on); },
    setTv(v) { tvOn = v; tvM.color.set(v ? '#fff' : '#0b0d14'); },
    setCurtain(v) { curTo = v ? 1 : 0; },
    refresh() { for (const l of lights) if (l.castShadow) l.shadow.needsUpdate = true; },
    tick(dt, t) {
      let moved = false;
      if (Math.abs(cur - curTo) > .002) { cur += Math.sign(curTo - cur) * Math.min(Math.abs(curTo - cur), dt / 1.4); const e = cur * cur * (3 - 2 * cur); for (const [m, a, c] of curtains) m.scale.x = a + (c - a) * e; moved = true; }
      if (tvOn && t - tvAt > .08) { tvAt = t; const k = (t * .1) % 1, q = tg.createLinearGradient(0, 0, 0, 360); q.addColorStop(0, '#0a1030'); q.addColorStop(1, '#2a4aa8'); tg.fillStyle = q; tg.fillRect(0, 0, 640, 360); const up = Math.min(1, k * 4), sy = 215 + (1 - up) * 60; tg.globalAlpha = Math.min(1, k * 6, (1 - k) * 8); sunMark(tg, 320, sy - 20, 58); tg.fillStyle = '#fff'; tg.font = '800 54px Inter, sans-serif'; tg.textAlign = 'center'; tg.fillText('Isfar Qurilish', 320, 305); tg.globalAlpha = 1; tvT.needsUpdate = true; }
      return moved;
    }
  };
}
