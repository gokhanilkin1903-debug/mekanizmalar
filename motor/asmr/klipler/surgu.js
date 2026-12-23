// Döngü 4 — Hiçbir şey yapmayan makine: üç sürgü kesişen kanallarda birbirine çarpmadan akar.
import { THREE, TAU, chamferCyl, roundBox, boltGeo, extrudeShape } from '../studio.js';
import { TEMA, orb, yatik, disk, cokgen, kolShape, top3 } from '../parca.js';
const r = 1.75, PER = 3, W = 0.62, RB = 4.75, RHO = 3.6, S = { s: [] }, a = [0, TAU / 6, TAU / 3];
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 4, floorY: -0.75, ...TEMA.bordo, exposure: 1.08,
  light: { key: 2.7, keyPos: [5, 12, 4], shadowR: 8 }, dof: { aperture: 0.0004, maxblur: 0.005 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, 0, 0.1], az: 0.25 + 0.12 * Math.sin(u), el: 1.1 + 0.04 * Math.cos(u), d: 47 }, t); },
  build(ctx) {
    const { mesh, M } = ctx, g = yatik(ctx), k = 3.4 + 0.75, pts = [];
    for (let i = 0; i < 6; i++) { const t = i * TAU / 6, u = [Math.cos(t), Math.sin(t)], v = [-u[1], u[0]], q = W / 2; for (let j = 0; j <= 10; j++) { const b = -Math.PI / 2 + Math.PI * j / 10; const x = k - q + q * Math.cos(b), y = q * Math.sin(b); pts.push(new THREE.Vector2(x * u[0] + y * v[0], x * u[1] + y * v[1])); } const m = t + TAU / 12; pts.push(new THREE.Vector2(W * Math.cos(m), W * Math.sin(m))); }
    const s = disk(RB); s.holes.push(new THREE.Path(pts.reverse()));
    const ust = M.wood.clone(); ust.color.set(0xc98a55); ust.map = ust.map.clone(); ust.map.repeat.set(0.09, 0.09); ust.map.offset.set(0.5, 0.5); mesh(extrudeShape(s, 0.5, { bevel: 0.05, curve: 128 }), ust, g).position.z = -0.25;
    mesh(chamferCyl(RB + 0.12, 0.26, 0.06, 128, 'z'), M.gold, g).position.z = -0.6; mesh(chamferCyl(RB - 0.3, 0.1, 0.02, 128, 'z'), M.blackSteel, g).position.z = -0.44;
    [M.anoRed, M.anoTeal, M.gold].forEach((m, i) => { const q = ctx.group(g); q.rotation.z = a[i]; const b = mesh(roundBox(1.15, W - 0.05, 0.42, 0.14), m, q); b.position.z = -0.17; S.s.push(q); });
    S.kol = ctx.group(g);
    // eşkenar üçgen kol + tutamak kolu
    for (let i = 0; i < 3; i++) { const p = [Math.cos(2 * a[i]) * r, Math.sin(2 * a[i]) * r], q = [Math.cos(2 * a[(i + 1) % 3]) * r, Math.sin(2 * a[(i + 1) % 3]) * r], L = Math.hypot(q[0] - p[0], q[1] - p[1]); const m = mesh(extrudeShape(kolShape(L, 0.36, 0.36, 0, 0), 0.16, { bevel: 0.03, curve: 32 }), M.brushed, S.kol); m.position.set(...p, 0.2 + i * 0.002); m.rotation.z = Math.atan2(q[1] - p[1], q[0] - p[0]);
      mesh(chamferCyl(0.24, 0.5, 0.04, 40, 'z'), M.chrome, S.kol).position.set(...p, 0.22); const b = mesh(boltGeo(0.13, 0.1), M.gold, S.kol); b.rotation.x = Math.PI / 2; b.position.set(...p, 0.5); }
    const u = mesh(extrudeShape(kolShape(RHO - r, 0.36, 0.3), 0.16, { bevel: 0.03, curve: 32 }), M.brushed, S.kol); u.position.set(r, 0, 0.206);
    mesh(chamferCyl(0.09, 0.9, 0.02, 24, 'z'), M.chrome, S.kol).position.set(RHO, 0, 0.5); mesh(top3(0.42), M.plRed, S.kol).position.set(RHO, 0, 1.15);
  },
  update(t) { const th = t / PER * TAU; S.s.forEach((q, i) => { const d = 2 * r * Math.cos(th - a[i]); q.position.set(d * Math.cos(a[i]), d * Math.sin(a[i]), 0); }); S.kol.position.set(r * Math.cos(th), r * Math.sin(th), 0); S.kol.rotation.z = -th; },
  sfx() { const ev = []; for (let k = 0; k < 12; k++) { const t = k * PER / 6; ev.push({ t, type: 'knock', g: 0.45, f: [1, 1.2, 1.4][k % 3], p: [-0.5, 0, 0.5][k % 3] }, { t, type: 'slide', d: PER / 6 * 1.3, g: 0.75, p: [0.4, -0.4, 0][k % 3] }, { t: t + PER / 12, type: 'tick', g: 0.2, f: 0.7 }); } return { dur: 6, loop: true, bed: 'whir', ev }; },
};
