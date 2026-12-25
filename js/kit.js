// Yordamchi vositalar: materiallar, teksturalar, geometriyani birlashtirish
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

let seed = 7;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const rr = (a, b) => a + (b - a) * rnd();
export const reseed = s => { seed = s; };

export function canvasTex(w, h, draw, { srgb = true, repeat = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
export const speckle = (g, w, h, n, colors, max = 2) => {
  for (let i = 0; i < n; i++) { g.fillStyle = colors[(rnd() * colors.length) | 0]; const s = rr(.6, max); g.fillRect(rnd() * w, rnd() * h, s, s); }
};
// tile = tekstura necha metrni qoplashi; berilsa, UV dunyo o'lchamida hisoblanadi
export function mat(color, roughness = .8, metalness = 0, extra = {}) {
  const { tile, ...o } = extra;
  const m = new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
  if (tile) m.userData.tile = tile;
  return m;
}

const box0 = new THREE.BoxGeometry(1, 1, 1);
export class Batch {
  constructor() { this.map = new Map(); }
  add(m, geo, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1)));
    if (this.at) g.applyMatrix4(this.at); // joriy blokning o'rni
    if (!this.map.has(m)) this.map.set(m, []);
    this.map.get(m).push(g);
    return this;
  }
  // markazi (x, z), osti y bo'lgan quti
  box(m, w, h, d, x, y, z, ry = 0) { return this.add(m, box0.clone().scale(w, h, d), x, y + h / 2, z, ry); }
  soft(m, w, h, d, x, y, z, r = .05, ry = 0) { return this.add(m, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.05, h / 2.05, d / 2.05)), x, y + h / 2, z, ry); }
  cyl(m, r1, r2, h, x, y, z, n = 20) { return this.add(m, new THREE.CylinderGeometry(r1, r2, h, n), x, y + h / 2, z); }
  flush(parent, { cast = true, receive = true } = {}) {
    for (const [m, list] of this.map) {
      const g = mergeGeometries(list, false);
      if (m.userData.tile) worldUV(g, m.userData.tile);
      const mesh = new THREE.Mesh(g, m);
      mesh.castShadow = cast && !m.transparent; mesh.receiveShadow = receive;
      parent.add(mesh);
    }
    this.map.clear();
  }
}
function worldUV(g, tile) {
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay > ax && ay > az) u.setXY(i, p.getX(i) / tile, p.getZ(i) / tile);
    else if (ax > az) u.setXY(i, p.getZ(i) / tile, p.getY(i) / tile);
    else u.setXY(i, p.getX(i) / tile, p.getY(i) / tile);
  }
}
// Teshiklari (deraza, eshik) bor devor. axis 'x' - x bo'ylab, z=c da; 'z' - z bo'ylab, x=c da
export function wall(b, m, axis, c, a0, a1, y, h, t, holes = [], hit) {
  const put = (p, q, y0, y1) => {
    if (q - p < .001 || y1 - y0 < .001) return;
    const mid = (p + q) / 2, l = q - p;
    axis === 'x' ? b.box(m, l, y1 - y0, t, mid, y + y0, c) : b.box(m, t, y1 - y0, l, c, y + y0, mid);
    if (hit && y0 < 1.5 && y1 > .3) hit.push(axis === 'x' ? [p, q, c - t / 2, c + t / 2] : [c - t / 2, c + t / 2, p, q]);
  };
  let at = a0;
  for (const [p, q, y0, y1] of [...holes].sort((u, v) => u[0] - v[0])) { put(at, p, 0, h); put(p, q, 0, y0); put(p, q, y1, h); at = q; }
  put(at, a1, 0, h);
}
export function sunMark(g, x, y, s) { // Isfar belgisi: quyosh chiqishi
  const gr = g.createLinearGradient(x - s, 0, x + s, 0); gr.addColorStop(0, '#5b86ff'); gr.addColorStop(1, '#f5b81c');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, s, Math.PI, 0); g.fill();
  g.strokeStyle = '#f5b81c'; g.lineWidth = s * .17; g.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const a = Math.PI + (i + .5) * Math.PI / 5; g.beginPath(); g.moveTo(x + Math.cos(a) * s * 1.35, y + Math.sin(a) * s * 1.35); g.lineTo(x + Math.cos(a) * s * 1.85, y + Math.sin(a) * s * 1.85); g.stroke(); }
  g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(x - s * 1.6, y + s * .42); g.lineTo(x + s * 1.6, y + s * .42); g.stroke();
}
