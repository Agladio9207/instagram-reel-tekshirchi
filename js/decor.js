// Xonadonlar uchun umumiy teksturalar va materiallar (bir marta yaratiladi)
import * as THREE from 'three';
import { mat, canvasTex, speckle, rnd, rr, reseed } from './kit.js';

export function makeDecor(envMap) {
  reseed(23);
  const mats = [];
  const M = (c, r, m = 0, o = {}) => { const q = mat(c, r, m, { envMap, envMapIntensity: .5, ...o }); mats.push(q); return q; };
  const floorT = canvasTex(1024, 1024, (g, w, h) => {
    const u = w / 16, tone = {}; g.fillStyle = '#3a2414'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const t = (x - y + 32) % 8, H = t < 4, first = H ? t === 0 : t === 7; if (!first) continue; const v = rr(-20, 16), W = H ? u * 4 : u, D = H ? u : u * 4;
      for (const ax of [0, -w]) for (const ay of [0, -h]) { const X = x * u + ax, Y = y * u + ay; g.save(); g.beginPath(); g.rect(X + .8, Y + .8, W - 1.6, D - 1.6); g.clip(); g.fillStyle = `rgb(${163 + v},${122 + v},${84 + v})`; g.fillRect(X, Y, W, D); let sd = x * 31 + y * 17; for (let k = 0; k < 13; k++) { sd = (sd * 73 + 41) % 997; const q = sd / 997; g.strokeStyle = `rgba(74,42,20,${.06 + q * .16})`; g.lineWidth = .6 + q * 1.6; g.beginPath(); if (H) { const yy = Y + u * (k + .5) / 13; g.moveTo(X, yy); g.bezierCurveTo(X + W * .3, yy + q * 5, X + W * .6, yy - q * 5, X + W, yy + 2); } else { const xx = X + u * (k + .5) / 13; g.moveTo(xx, Y); g.bezierCurveTo(xx + q * 5, Y + D * .3, xx - q * 5, Y + D * .6, xx + 2, Y + D); } g.stroke(); } g.restore(); } }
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
  const taupe = M('#8b7a69', .88), clay = M('#a5654a', .9, 0, { map: clothT, tile: .3 }), smoke = M('#5d6478', .9, 0, { map: clothT, tile: .3 }), curtainM = M('#d8ccb8', .95, 0, { side: THREE.DoubleSide });
  const rugM = M('#fff', 1, 0, { map: rugT }), rugPlain = M('#cfc6b6', 1, 0, { map: clothT });
  const artT = canvasTex(512, 384, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#14214f'); q.addColorStop(.55, '#6a5f9c'); q.addColorStop(.8, '#f5a94a'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(w * .5, h * .72, 62, Math.PI, 0); g.fill(); [['#3b4a8a', .72, 40], ['#22336f', .8, 30], ['#0f1a45', .89, 22]].forEach(([c, y, a], k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * y - Math.abs(Math.sin(x * .011 * (k + 1) + k)) * a); g.lineTo(w, h); g.fill(); }); }, { repeat: false });
  const artM = M('#fff', .7, 0, { map: artT });
  const scT = canvasTex(128, 256, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h, u = (x / w - .5) * 2, r = .2 + .85 * Math.sqrt(v), a = Math.max(0, 1 - (u / r) ** 2) * Math.exp(-v * 3.1) * Math.min(1, v * 14); im.data.set([255, 214, 150, a * 210], (y * w + x) * 4); } g.putImageData(im, 0, 0); }, { repeat: false });
  const scM = new THREE.MeshBasicMaterial({ map: scT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .5 });
  const tvC = document.createElement('canvas'); tvC.width = 640; tvC.height = 360;
  const tvT = new THREE.CanvasTexture(tvC); tvT.colorSpace = THREE.SRGBColorSpace;
  const tvM = new THREE.MeshBasicMaterial({ map: tvT, toneMapped: false });
  return { mats, paint, navyW, ceil, floor, marble, oak, walnut, white, navy, cream, linen, mustard, gold, black, steel, ceramic, leaf, pot, mirror, plinth, stoneX, glass, lampM, stripM, taupe, clay, smoke, curtainM, rugM, rugPlain, artM, scM, tvC, tvT, tvM };
}
