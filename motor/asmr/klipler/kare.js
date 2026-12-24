// Döngü 11 — Kare açan üçgen: Reuleaux üçgenleri kare yuvalarda dört kenara da değerek döner.
import { THREE, TAU, chamferCyl, roundBox, boltGeo, extrudeShape } from '../studio.js';
import { TEMA, orb, yatik, cokgen, renk, V2 } from '../parca.js';
const A = 2.7, AR = 3.35, KOL = 2, SAT = 3, S = { r: [] }, R3 = A / Math.sqrt(3);
const h = (f, u) => { let m = -9; for (let k = 0; k < 3; k++) { const a = f + k * TAU / 3, d = Math.abs(Math.atan2(Math.sin(u - a), Math.cos(u - a))), e = Math.abs(Math.atan2(Math.sin(u - a - Math.PI), Math.cos(u - a - Math.PI))), v = R3 * Math.cos(u - a); if (d <= Math.PI / 6 + 1e-6) m = Math.max(m, v); if (e <= Math.PI / 6 + 1e-6) m = Math.max(m, v + A); } return m; };
const mrk = f => [-(h(f, 0) - h(f, Math.PI)) / 2, -(h(f, Math.PI / 2) - h(f, -Math.PI / 2)) / 2];
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 4, floorY: -0.75, ...TEMA.petrol, exposure: 1.05,
  light: { key: 2.6, keyPos: [5, 12, 4], shadowR: 8 }, dof: { aperture: 0.0003, maxblur: 0.004 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, 0, 0.1], az: 0.22 + 0.1 * Math.sin(u), el: 1.12 + 0.05 * Math.cos(u), d: 45 }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx, g = yatik(ctx), w = KOL * AR / 2 + 0.35, H = SAT * AR / 2 + 0.35, c = 0.5, s = new THREE.Shape();
    s.moveTo(-w + c, -H); s.lineTo(w - c, -H); s.absarc(w - c, -H + c, c, -Math.PI / 2, 0); s.lineTo(w, H - c); s.absarc(w - c, H - c, c, 0, Math.PI / 2); s.lineTo(-w + c, H); s.absarc(-w + c, H - c, c, Math.PI / 2, Math.PI); s.lineTo(-w, -H + c); s.absarc(-w + c, -H + c, c, Math.PI, 1.5 * Math.PI);
    const renkler = [0xe8443a, 0xf08a2c, 0xf6c22e, 0x2fb36a, 0x2f7fe6, 0x8a5ad6], q = A / 2 + 0.03, B = 0.04;
    for (let j = 0; j < SAT; j++) for (let i = 0; i < KOL; i++) {
      const x = (i - (KOL - 1) / 2) * AR, y = ((SAT - 1) / 2 - j) * AR, e = q + B; s.holes.push(new THREE.Path([V2(x - e, y - e), V2(x - e, y + e), V2(x + e, y + e), V2(x + e, y - e)]));
      const k = group(g), pts = []; k.userData = { x, y, f: (i + j) % 2 ? 1 : -1, o: (i + 2 * j) * TAU / 18 };
      for (let v = 0; v < 3; v++) { const a = v * TAU / 3, cx = R3 * Math.cos(a + Math.PI / 3 + Math.PI), cy = R3 * Math.sin(a + Math.PI / 3 + Math.PI), a0 = Math.atan2(R3 * Math.sin(a) - cy, R3 * Math.cos(a) - cx); for (let n = 0; n < 40; n++) { const b = a0 + n / 40 * Math.PI / 3; pts.push(V2(cx + (A - B) * Math.cos(b), cy + (A - B) * Math.sin(b))); } }
      mesh(extrudeShape(cokgen(pts), 0.42, { bevel: B, seg: 3 }), renk(M.anoRed, renkler[j * 2 + i]), k).position.z = 0.02; mesh(chamferCyl(0.46, 0.2, 0.04, 64, 'z'), M.chrome, k).position.z = 0.26; const b = mesh(boltGeo(0.24, 0.16), M.gold, k); b.rotation.x = Math.PI / 2; b.position.z = 0.42; for (let v = 0; v < 3; v++) mesh(chamferCyl(0.1, 0.06, 0.02, 24, 'z'), M.plWhite, k).position.set(0.95 * Math.cos(v * TAU / 3), 0.95 * Math.sin(v * TAU / 3), 0.23); S.r.push(k);
    }
    mesh(extrudeShape(s, 0.5, { bevel: B, seg: 3 }), M.brushed, g); mesh(roundBox(2 * w - 0.2, 2 * H - 0.2, 0.2, 0.05), M.blackSteel, g).position.z = -0.36; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesh(chamferCyl(0.13, 0.06, 0.02, 32, 'z'), M.gold, g).position.set(a * (w - 0.27), b * (H - 0.27), 0.27);
  },
  update(t) { S.r.forEach(k => { const { x, y, f, o } = k.userData, a = f * t / 6 * TAU + o, [cx, cy] = mrk(a); k.position.set(x + cx, y + cy, 0); k.rotation.z = a; }); },
  sfx() { const ev = []; for (let k = 0; k < 24; k++) { const t = k * 0.25; ev.push({ t, type: k % 2 ? 'tick' : 'knock', g: k % 2 ? 0.35 : 0.5, f: [1, 1.12, 1.25, 1.5, 1.25, 1.12][k % 6] * (k % 2 ? 0.7 : 1), p: 0.5 * Math.sin(k * 2.1) }); if (k % 2 === 0) ev.push({ t, type: 'slide', d: 0.45, g: 0.55, p: k % 4 ? 0.4 : -0.4 }); } return { dur: 6, loop: true, bed: 'whir', ev }; },
};
