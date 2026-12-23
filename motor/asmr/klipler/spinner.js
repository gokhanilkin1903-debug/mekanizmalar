// Montaj 7 — Stres çarkı: gövde, dört rulman, ağırlıklar, kapaklar… sonra tek dokunuşla uzun dönüş.
import { THREE, TAU, chamferCyl, extrudeShape, clamp } from '../studio.js';
import { TEMA, orb, torna, Montaj, top3, disk, cift, delik } from '../parca.js';
const D = 2.35, RO = 1.0, DUR = 13.5, RUN = 8.6, S = { r: [], k: [] }, mo = new Montaj();
const w = t => { const x = Math.max(0, t - RUN); const T = 0.35; return x < T ? 21 * x * x / (2 * T) : 21 * T / 2 + 21 * 14 * (1 - Math.exp(-(x - T) / 14)); };
function govde() { // üç lob + merkez, yumuşak birleşim (metaball sınırı)
  const pts = [], f = (x, y) => { let s = (1.42 ** 2) / (x * x + y * y + 1e-9) * 0.9; for (let k = 0; k < 3; k++) { const a = Math.PI / 2 + k * TAU / 3; s += (1.42 ** 2) / ((x - D * Math.cos(a)) ** 2 + (y - D * Math.sin(a)) ** 2 + 1e-9) * 0.9; } return s; };
  for (let i = 0; i < 480; i++) { const a = i / 480 * TAU; let lo = 0.5, hi = 6; for (let q = 0; q < 44; q++) { /* dıştan içe ilk eşik */ } let r = 6; while (r > 0.5 && f(r * Math.cos(a), r * Math.sin(a)) < 1.32) r -= 0.02; lo = r; hi = r + 0.02; for (let q = 0; q < 20; q++) { const m = (lo + hi) / 2; f(m * Math.cos(a), m * Math.sin(a)) < 1.32 ? hi = m : lo = m; } pts.push(new THREE.Vector2(lo * Math.cos(a), lo * Math.sin(a))); }
  const s = new THREE.Shape(pts); s.holes.push(delik(0, 0, RO)); for (let k = 0; k < 3; k++) { const a = Math.PI / 2 + k * TAU / 3; s.holes.push(delik(D * Math.cos(a), D * Math.sin(a), RO)); } return s; }
export default {
  dur: DUR, fps: 30, fov: 24, motionBlur: 6, shutter: 0.8, floorY: -1.0, ...TEMA.lacivert, exposure: 1.06,
  light: { key: 2.7, keyPos: [5, 12, 5], shadowR: 8 }, dof: { aperture: 0.0004, maxblur: 0.005 },
  cam: t => orb({ tg: [[0, [0, 0.1, 0]], [DUR, [0, 0.1, 0]]], az: [[0, 0.55], [DUR, -0.35]], el: [[0, 0.72], [8, 0.9], [DUR, 1.08]], d: [[0, 34], [6, 35], [DUR, 38]] }, t),
  build(ctx) {
    const { mesh, group, M } = ctx;
    S.ay = group(); mesh(chamferCyl(1.4, 0.3, 0.08, 96), M.blackSteel, S.ay).position.y = -0.85; mesh(chamferCyl(0.42, 0.7, 0.04, 48), M.chrome, S.ay).position.y = -0.4;
    S.g = group(); const go = mesh(extrudeShape(govde(), 0.62, { bevel: 0.12, seg: 5, curve: 48 }), M.anoTeal, S.g); go.rotation.x = -Math.PI / 2;
    const dis = torna([[RO - 0.01, 0.29], [RO - 0.01, -0.29], [0.78, -0.29], [0.78, 0.29], [RO - 0.01, 0.29]], 96), ic = torna([[0.43, -0.29], [0.43, 0.29], [0.6, 0.29], [0.6, -0.29], [0.43, -0.29]], 72), kon = [[0, 0]]; for (let k = 0; k < 3; k++) { const a = Math.PI / 2 + k * TAU / 3; kon.push([D * Math.cos(a), -D * Math.sin(a)]); }
    kon.forEach(([x, z], i) => { const g = group(i ? S.g : undefined); g.position.set(x, 0, z); const d = group(g); mesh(dis, cift(M.steel), d); const c = group(g); mesh(ic, cift(M.steel), c); for (let k = 0; k < 8; k++) { const b = mesh(top3(0.115, 24), M.chrome, c); b.position.set(0.69 * Math.cos(k * TAU / 8), 0.12, 0.69 * Math.sin(k * TAU / 8)); } mesh(torna([[0.6, 0.0], [0.6, 0.04], [0.78, 0.04], [0.78, 0.0]], 64), cift(M.gold), c); g.userData = { d, c }; S.r.push(g);
      const kp = group(i ? S.g : undefined); kp.position.set(x, 0.3, z); mesh(torna([[0, 0.2], [0.62, 0.2], [0.74, 0.12], [0.76, 0.02], [0.42, 0.0], [0.42, -0.4], [0, -0.4]], 72), i ? M.anoOrange : M.gold, kp); mesh(torna([[0.0, 0.205], [0.42, 0.205], [0.46, 0.23], [0.5, 0.205]], 64), i ? M.plWhite : M.anoRed, kp); S.k.push(kp); });
    mo.ekle(S.ay, 0.2, 0.9, [0, 5, 0], { ses: 'agir' }); mo.ekle(S.r[0], 1.3, 1.95, [0, 5, 0], { ses: 'klak', sp: 5 }); mo.ekle(S.g, 2.3, 3.05, [0, 5.5, 0], { ses: 'agir', sp: 2.1, f: 1.2 });
    [1, 2, 3].forEach((i, n) => mo.ekle(S.r[i], 3.4 + n * 0.62, 4.0 + n * 0.62, [0, 5, 0], { ses: 'klak', f: 1.05 + 0.12 * n, sp: 6, p: [0, -0.5, 0.5][n] })); [1, 2, 3].forEach((i, n) => mo.ekle(S.k[i], 5.6 + n * 0.38, 6.1 + n * 0.38, [0, 4, 0], { ses: 'cit', f: 1 + 0.12 * n, sp: 3, p: [0, -0.5, 0.5][n], w: 0.2 })); mo.ekle(S.k[0], 7.2, 7.85, [0, 5, 0], { ses: 'klak', f: 0.9, sp: 4 });
  },
  update(t) { mo.guncelle(t); const a = w(t); S.g.rotation.y += a; S.r[0].userData.d.rotation.y = a; S.r[0].userData.c.rotation.y = 0; },
  sfx() { const ev = mo.sesler(); ev.push({ t: RUN - 0.02, type: 'whoosh', d: 0.9, g: 1.2 }, { t: RUN, type: 'tick', g: 0.8 }); return { dur: DUR, ev, beds: [{ kind: 'ruzgar', a: RUN + 0.1, b: DUR, g: 1.3, f: 10, fi: 0.5, fo: 0.5 }, { kind: 'whir', a: RUN, b: DUR, g: 1.0, fi: 0.5, fo: 0.5 }, { kind: 'room', a: 0, b: DUR }] }; },
};
