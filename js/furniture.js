// Mebellar. Kelishuv: orqasi z=0 devorda, old tomoni +z ga qaraydi, x=0 - o'rtasi.
// c = { b: Batch, k: materiallar, P: xonadon palitrasi, S: to'siq qo'shish, put: alohida mesh qo'shish }
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rnd, rr } from './kit.js';

export const H = 2.8;
const pick = a => a[(rnd() * a.length) | 0];

export function sofa({ b, k, P, S }, L = 2.3) {
  const m = P.sofa, n = L > 1.8 ? 2 : 1, w = (L - .28) / n;
  b.soft(m, L, .3, .95, 0, .12, .57, .06); b.soft(m, L, .62, .24, 0, .22, .14, .1);
  for (const s of [-1, 1]) { b.soft(m, .2, .5, .95, s * (L / 2 - .02), .12, .57, .08); for (const z of [.2, .94]) b.box(k.walnut, .06, .12, .06, s * (L / 2 - .15), 0, z); }
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w; b.soft(m, w - .02, .17, .68, x, .41, .74, .07); b.soft(m, w - .02, .42, .2, x, .55, .32, .09); }
  for (const s of [-1, 1]) b.add(s > 0 ? P.pillow1 : P.pillow2, new RoundedBoxGeometry(.44, .44, .18, 4, .085), s * (L / 2 - .5), .78, .52, 0, -.3);
  S(-L / 2 - .1, L / 2 + .1, -.03, 1.07);
}
export function coffeeTable({ b, k, S }, x, z) {
  b.cyl(k.walnut, .5, .5, .05, x, .36, z, 40); b.cyl(k.gold, .025, .025, .36, x, 0, z); b.cyl(k.gold, .3, .3, .02, x, 0, z, 32);
  b.cyl(k.ceramic, .1, .07, .06, x + .1, .41, z - .05); b.box(k.cream, .22, .03, .3, x - .12, .41, z + .12, .3); b.box(k.navy, .2, .03, .27, x - .12, .44, z + .12, .1);
  S(x - .45, x + .45, z - .45, z + .45);
}
export function rug({ k, put }, x, z, w, d, plain) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), plain ? k.rugPlain : k.rugM); m.position.set(x, .012, z); m.receiveShadow = true; put(m); }
export function tvWall({ b, k, P, S, put }, L = 2.3, s = 1) {
  b.box(P.wood, L, H - .1, .06, 0, 0, .03); const n = Math.round(L / .096); for (let i = 0; i < n; i++) b.box(P.wood, .045, H - .1, .035, -L / 2 + (i + .5) * L / n, 0, .075);
  b.soft(k.white, L - .2, .36, .4, 0, .2, .28, .02); b.box(P.wood, L - .18, .03, .42, 0, .56, .28); b.box(k.stripM, L - .3, .02, .02, 0, .17, .13); S(-L / 2, L / 2, 0, .53);
  b.box(k.marble, 1.95 * s, 1.5, .03, 0, .6, .105); for (const e of [-1, 1]) { b.box(k.gold, .012, 1.5, .035, e * .98 * s, .6, .108); b.box(k.stripM, .012, 1.5, .012, e * s, .6, .102); }
  b.box(k.black, 1.5 * s, .86 * s, .05, 0, 1.35 - .43 * s, .13); const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.44 * s, .8 * s), k.tvM); tv.position.set(0, 1.35, .162); put(tv);
  const px = -L / 2 + .3; b.cyl(k.pot, .09, .07, .2, px, .59, .28); for (let i = 0; i < 9; i++) b.add(k.leaf, new THREE.SphereGeometry(.09, 8, 6).scale(.45, 1.7, .2), px + rr(-.08, .08), .92 + rr(-.05, .08), .28 + rr(-.08, .08), rnd() * 6, rr(-.5, .5));
}
export function floorLamp({ b, k, S }) { b.cyl(k.gold, .15, .15, .02, 0, 0, 0, 28); b.cyl(k.gold, .012, .012, 1.55, 0, 0, 0); b.cyl(k.lampM, .13, .2, .28, 0, 1.45, 0, 28); S(-.2, .2, -.2, .2); }
export function plant({ b, k, S }) { b.cyl(k.pot, .2, .15, .38, 0, 0, 0, 24); b.cyl(k.walnut, .012, .015, .9, 0, .35, 0, 6); for (let i = 0; i < 20; i++) b.add(k.leaf, new THREE.SphereGeometry(.15, 10, 6).scale(.5, 1.5, .12), rr(-.18, .18), .85 + rr(-.35, .55), rr(-.16, .12), rnd() * 6, rr(-.7, .7)); S(-.2, .2, -.2, .2); }
export function chair({ b, k, P }, x, z, r) {
  const v = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), put = (m, w, h, d, px, y, pz) => { v.set(px, 0, pz).applyAxisAngle(Y, r); b.soft(m, w, h, d, x + v.x, y, z + v.z, .035, r); };
  put(P.chair, .44, .08, .44, 0, .42, 0); put(P.chair, .44, .42, .07, 0, .52, .2); for (const i of [-.17, .17]) for (const j of [-.17, .17]) put(k.walnut, .035, .42, .035, i, 0, j);
}
export function dining(c, chairs = [0, Math.PI]) { // r - stul stolning qaysi tomonida
  const { b, k, S } = c;
  b.cyl(k.white, .48, .48, .035, 0, .72, 0, 40); b.cyl(k.gold, .04, .04, .72, 0, 0, 0); b.cyl(k.gold, .25, .28, .02, 0, 0, 0, 32); S(-.42, .42, -.42, .42);
  for (const r of chairs) chair(c, Math.sin(r) * .6, Math.cos(r) * .6, r);
  b.cyl(k.ceramic, .06, .08, .2, .05, .755, 0); for (let i = 0; i < 6; i++) b.add(k.mustard, new THREE.SphereGeometry(.04, 8, 6), .05 + rr(-.07, .07), 1.04 + rr(-.04, .07), rr(-.07, .07));
  b.cyl(k.black, .006, .006, .95, 0, H - .95, 0, 6); b.add(k.gold, new THREE.SphereGeometry(.2, 28, 12, 0, 6.3, 0, 1.57), 0, 1.72, 0); b.add(k.lampM, new THREE.SphereGeometry(.07, 14, 10), 0, 1.74, 0);
}
export function kitchen({ b, k, P, S }) { // 2,45 m
  b.box(P.cab, 2.45, .84, .58, 0, .06, .31); b.box(k.marble, 2.5, .04, .62, 0, .9, .32); b.box(k.marble, 2.45, .55, .02, 0, .94, .02); b.box(P.cabTop, 2.45, .72, .34, 0, 1.49, .18); b.box(k.stripM, 2.4, .015, .03, 0, 1.475, .29);
  for (let i = 0; i < 4; i++) { const x = -1.225 + .6125 * i; if (i < 3) { b.box(k.black, .008, .8, .01, x + .6125, .08, .605); b.box(k.gold, .008, .72, .01, x + .6125, 1.49, .353); } b.box(k.gold, .22, .015, .025, x + .306, .82, .615); }
  b.box(k.black, .56, .01, .48, .7, .94, .31); b.box(k.steel, .5, .01, .38, -.55, .938, .31); b.add(k.steel, new THREE.TorusGeometry(.09, .013, 8, 20, Math.PI), -.55, 1.2, .19, Math.PI / 2); b.cyl(k.steel, .013, .013, .26, -.55, .94, .1); b.cyl(k.gold, .1, .09, .13, .8, .95, .24); b.box(k.oak, .25, .32, .02, .05, .95, .07);
  S(-1.25, 1.25, 0, .64);
}
export function bar({ b, k, P, S }) { // oshxona oroli va ikki baland stul (chap tomonda)
  b.box(P.cab, .5, 1.0, .9, 0, 0, .45); b.box(k.marble, .62, .04, .98, -.04, 1.0, .47); S(-.35, .27, 0, .97);
  for (const z of [.25, .72]) { b.cyl(k.gold, .14, .15, .02, -.62, 0, z, 24); b.cyl(k.gold, .02, .02, .68, -.62, 0, z); b.cyl(P.chair, .18, .17, .07, -.62, .68, z, 28); }
  for (const z of [.22, .74]) { b.cyl(k.black, .006, .006, .9, 0, H - .9, z, 6); b.cyl(k.gold, .05, .075, .16, 0, H - 1.04, z, 24); b.add(k.lampM, new THREE.SphereGeometry(.05, 14, 10), 0, H - 1.04, z); }
}
export function bed({ b, k, P, S, put }) {
  b.box(k.walnut, 2.98, 1.42, .05, 0, 0, .03); for (let i = 0; i < 14; i++) b.soft(P.head, .204, 1.0, .09, (i - 6.5) * .2085, .38, .09, .04); b.box(k.gold, 2.98, .014, .1, 0, 1.4, .06); b.box(k.stripM, 2.9, .016, .03, 0, 1.425, .04);
  b.soft(k.walnut, 1.9, .24, 2.1, 0, .08, 1.12, .03); b.soft(k.linen, 1.82, .24, 2.02, 0, .3, 1.12, .09); b.soft(k.linen, 1.94, .13, 1.45, 0, .47, 1.44, .06); b.soft(P.throw, 1.98, .06, .62, 0, .57, 1.79, .03);
  for (const s of [-1, 1]) { b.add(k.linen, new THREE.SphereGeometry(.5, 24, 14).scale(.72, .2, .44), s * .44, .64, .4, 0, .35); b.add(s > 0 ? P.pillow1 : P.pillow2, new THREE.SphereGeometry(.5, 20, 12).scale(.42, .15, .36), s * .4, .74, .66, 0, .9); }
  S(-1, 1, 0, 2.2);
  for (const x of [-1.27, 1.27]) { b.soft(k.oak, .42, .42, .4, x, .08, .26, .02); b.box(k.gold, .16, .014, .02, x, .3, .47); b.cyl(k.gold, .006, .006, H - 1.32, x, 1.32, .26, 6); b.cyl(k.gold, .05, .05, .07, x, 1.26, .26, 24); b.add(k.lampM, new THREE.SphereGeometry(.095, 24, 16), x, 1.17, .26); b.cyl(k.ceramic, .035, .03, .1, x, .5, .2); S(x - .23, x + .23, 0, .48); }
  rug({ k, put }, .1, 2.09, 2.7, 1.5, true);
}
export function art({ b, k, put }, w, h, y, x = 0) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), k.artM); p.position.set(x, y, .04); put(p); b.box(k.gold, w + .05, h + .05, .03, x, y - h / 2 - .025, .02); }
export function dresser(c) { const { b, k, S } = c; b.soft(k.oak, 1.3, .5, .42, 0, .15, .24, .02); for (const s of [-1, 1]) b.box(k.gold, .2, .014, .02, s * .32, .4, .46); b.cyl(k.pot, .08, .06, .16, .45, .65, .24); S(-.68, .68, 0, .5); art(c, 1.25, .9, 1.6); }
export function armchair({ b, k, P, S }) { b.soft(P.arm, .72, .2, .7, 0, .26, 0, .08); b.soft(P.arm, .72, .5, .16, 0, .4, -.27, .07); b.box(k.walnut, .4, .26, .4, 0, 0, 0); S(-.32, .32, -.32, .32); }
export function wardrobe({ b, k, S }, n = 4) { // ochiq kiyim javoni, har bo'lagi 0,97 m
  const W = n * .97, cl = [k.navy, k.cream, k.mustard, k.linen, k.smoke, k.clay, k.black];
  b.box(k.oak, W + .04, H - .2, .04, 0, 0, .02); for (let i = 0; i <= n; i++) b.box(k.oak, .035, 2.4, .55, -W / 2 + i * .97, 0, .3); for (const y of [.1, 2.0, 2.38]) b.box(k.oak, W, .03, .55, 0, y, .3);
  for (let i = 0; i < n; i++) { const x = -W / 2 + i * .97;
    if (i === n - 2) for (const y of [.5, .9, 1.3, 1.65]) { b.box(k.oak, .94, .025, .53, x + .485, y, .3); for (let j = 0; j < 3; j++) b.soft(pick(cl), .25, rr(.1, .24), .34, x + .2 + j * .29, y + .025, .3, .03); }
    else { b.box(k.gold, .94, .022, .022, x + .485, 1.85, .3); for (let j = 0; j < 10; j++) { const l = rr(.75, 1.15); b.soft(pick(cl), .05, l, .4, x + .1 + j * .085, 1.82 - l, .3, .02); } }
    for (let j = 0; j < 2; j++) b.soft(j ? k.cream : k.navyW, .38, .24, .38, x + .26 + j * .45, 2.05, .3, .02); b.box(k.stripM, .9, .012, .02, x + .485, 1.985, .55); }
  S(-W / 2, W / 2, 0, .62);
}
export function ottoman({ b, k, S }) { b.soft(k.cream, .95, .42, .5, 0, .04, 0, .08); S(-.5, .5, -.25, .25); }
export function mirror({ b, k }) { b.box(k.gold, .72, 1.75, .03, 0, .35, .025); b.box(k.mirror, .66, 1.69, .012, 0, .38, .043); }
export function closet({ b, k, P, S }, L = 1.7) { b.box(P.cab, L, 2.45, .5, 0, 0, .26); const n = Math.max(2, Math.round(L / .56)); for (let i = 1; i < n; i++) b.box(k.gold, .008, 2.35, .01, -L / 2 + i * L / n, .05, .515); S(-L / 2, L / 2, 0, .55); }
export function entrance({ b, k }) { b.box(k.walnut, .95, 2.15, .05, 0, 0, .02); b.box(k.gold, .15, .03, .06, .33, 1, .07); for (const s of [-1, 1]) b.box(k.walnut, .08, 2.25, .08, s * .53, 0, .02); b.box(k.walnut, 1.14, .08, .08, 0, 2.17, .02); b.box(k.cream, .8, .012, .55, 0, 0, .5); }
export function consoleTable({ b, k, S }) { b.box(k.marble, .95, .03, .3, 0, .82, .16); for (const s of [-1, 1]) b.box(k.gold, .02, .82, .26, s * .43, 0, .16); b.add(k.gold, new THREE.CylinderGeometry(.36, .36, .02, 48).rotateX(Math.PI / 2), 0, 1.6, .015); b.add(k.mirror, new THREE.CylinderGeometry(.34, .34, .02, 48).rotateX(Math.PI / 2), 0, 1.6, .022); b.cyl(k.ceramic, .05, .07, .22, .3, .85, .16); S(-.5, .5, 0, .33); }
export function tub({ b, k, S }, side = 1) {
  const g = new THREE.LatheGeometry([[0, .1], [.3, .1], [.36, .13], [.43, .4], [.47, .56], [.485, .58], [.465, .585], [.41, .42], [.33, .2], [0, .17]].map(p => new THREE.Vector2(...p)), 48).scale(1.72, 1, .82);
  b.add(k.ceramic, g, 0, 0, .5); b.cyl(k.gold, .018, .018, .95, side * .92, 0, .45); b.add(k.gold, new THREE.CylinderGeometry(.014, .014, .3), side * .78, .93, .45, 0, 0, Math.PI / 2); S(-.92, .92, 0, .95);
}
export function vanity({ b, k, S }) {
  b.soft(k.oak, 1.15, .42, .46, 0, .4, .24, .02); b.box(k.marble, 1.18, .04, .48, 0, .82, .25); b.add(k.ceramic, new THREE.SphereGeometry(.21, 28, 12, 0, 6.3, 1.57, 1.57).scale(1, .62, 1), 0, .99, .26); b.cyl(k.gold, .012, .012, .3, 0, .86, .07); b.add(k.gold, new THREE.CylinderGeometry(.011, .011, .15), 0, 1.15, .14, 0, Math.PI / 2);
  b.add(k.stripM, new THREE.CylinderGeometry(.43, .43, .015, 48).rotateX(Math.PI / 2), 0, 1.62, .025); b.add(k.mirror, new THREE.CylinderGeometry(.4, .4, .02, 48).rotateX(Math.PI / 2), 0, 1.62, .04); S(-.6, .6, 0, .52);
}
export function toilet({ b, k, S }) { b.box(k.white, .5, 1.05, .1, 0, 0, .06); b.soft(k.ceramic, .36, .3, .52, 0, .14, .34, .12); b.soft(k.white, .37, .03, .5, 0, .44, .35, .012); b.box(k.gold, .18, .1, .01, 0, .85, .115); S(-.28, .28, 0, .64); }
// bolalar xonasi
export function kidBed({ b, k, P, S }) { // uzun tomoni devor bo'ylab
  b.soft(k.white, 2.06, .3, 1.0, 0, .08, .55, .04); b.soft(k.linen, 1.98, .2, .92, 0, .36, .55, .08); b.soft(k.navy, 1.35, .08, .98, .3, .52, .56, .035); b.soft(k.white, .07, .95, 1.0, -1.05, .05, .55, .03); b.add(k.linen, new THREE.SphereGeometry(.5, 20, 12).scale(.42, .2, .66), -.72, .62, .55, 0, 0, -.25);
  b.add(k.mustard, new THREE.SphereGeometry(.17, 20, 14), .55, .76, .3); b.add(k.clay, new THREE.SphereGeometry(.12, 18, 12), .82, .71, .36); S(-1.1, 1.05, 0, 1.08);
  // devordagi quyosh naqshi
  b.add(k.mustard, new THREE.CylinderGeometry(.52, .52, .02, 48, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), 0, 1.35, .014); for (let i = 0; i < 7; i++) { const a = Math.PI * (i + .5) / 7; b.add(k.mustard, new RoundedBoxGeometry(.26, .06, .02, 2, .009), Math.cos(a) * .8, 1.35 + Math.sin(a) * .8, .014, 0, 0, a); } b.box(k.navyW, 2, .05, .02, 0, 1.27, .014);
}
export function desk(c, L = 1.6) { const { b, k, S } = c; b.box(k.oak, L, .04, .6, 0, .72, .31); for (const s of [-1, 1]) b.box(k.white, .04, .72, .56, s * (L / 2 - .02), 0, .31); b.box(k.white, .4, .5, .5, L / 2 - .24, .2, .3); b.box(k.black, .5, .31, .02, -.1, .86, .2); b.box(k.black, .16, .1, .1, -.1, .76, .2); b.cyl(k.gold, .06, .06, .02, -.62, .76, .22); b.cyl(k.gold, .008, .008, .34, -.62, .76, .22); b.cyl(k.lampM, .05, .1, .12, -.62, 1.08, .22, 24);
  for (const y of [1.5, 1.85]) { b.box(k.oak, L, .03, .24, 0, y, .13); let x = -L / 2 + .08; while (x < L / 2 - .12) { const w = rr(.03, .06), h = rr(.17, .26); if (rnd() > .18) b.box(pick([k.navy, k.mustard, k.clay, k.cream, k.smoke, k.white]), w, h, .16, x, y + .03, .13); x += w + .006; } } chair(c, -.1, .85, 0); S(-L / 2, L / 2, 0, .62); }
export function roundRug({ b, k }, r) { b.cyl(k.cream, r, r, .014, 0, 0, 0, 56); b.add(k.mustard, new THREE.TorusGeometry(r - .1, .02, 4, 64).rotateX(Math.PI / 2).scale(1, .3, 1), 0, .014, 0); }
export function slatScreen({ b, P, S }, L) { const n = Math.round(L / .11); b.box(P.wood, L, .05, .09, 0, 0, 0); b.box(P.wood, L, .05, .09, 0, H - .05, 0); for (let i = 0; i <= n; i++) b.box(P.wood, .035, H - .1, .075, -L / 2 + i * L / n, .05, 0); S(-L / 2, L / 2, -.05, .05); }
