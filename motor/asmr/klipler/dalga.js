// Döngü 1 — Dalga masası: 11 mil, 77 eksantrik; her çubuk bir kamın üstünde, tepedeki bilyeler halka halka dalgalanır.
import { THREE, TAU, chamferCyl, roundBox, extrudeShape, gearGeo, boltGeo } from '../studio.js';
import { TEMA, orb, kavra, delik, cokgen, renk, top3 } from '../parca.js';
const NX = 7, NZ = 11, DX = 1.0, DZ = 1.2, E = 0.34, RC = 0.44, PER = 3, NG = 24, MG = DZ / NG;
const X = i => (i - (NX - 1) / 2) * DX, Z = j => (j - (NZ - 1) / 2) * DZ, faz = (i, j) => -0.95 * Math.hypot(X(i), Z(j) * 0.92);
const S = { ek: [], rod: [], g: [] };
const h = (i, j, t) => E * Math.sin(t / PER * TAU + faz(i, j));
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 3, floorY: -1.3, ...TEMA.lacivert, exposure: 1.08,
  light: { key: 2.6, keyPos: [6, 12, 5], shadowR: 11 }, dof: { aperture: 0.0004, maxblur: 0.005 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, 0.4, 0.4], az: 0.36 + 0.1 * Math.sin(u), el: 0.74 + 0.04 * Math.cos(u), d: 53 }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx, W = NX * DX + 0.6, D = NZ * DZ + 0.8;
    const pl = cokgen([[-W / 2, -D / 2], [W / 2, -D / 2], [W / 2, D / 2], [-W / 2, D / 2]]);
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) pl.holes.push(delik(X(i), Z(j), 0.15));
    const p = mesh(extrudeShape(pl, 0.22, { bevel: 0.03, seg: 2, curve: 10 }), M.blackSteel); p.rotation.x = -Math.PI / 2; p.position.y = 1.75;
    const taban = mesh(roundBox(W + 1.4, D + 0.6, 0.3, 0.3), M.blackSteel); taban.rotation.x = -Math.PI / 2; taban.position.y = -1.13;
    for (const s of [-1, 1]) { const yan = mesh(roundBox(D, 1.15, 0.18, 0.12), M.brushed); yan.rotation.y = Math.PI / 2; yan.position.set(s * (W / 2 + 0.05), -0.4, 0); for (const z of [-1, 1]) { const c = mesh(chamferCyl(0.13, 2.7, 0.03), M.chrome); c.position.set(s * (W / 2 - 0.2), 0.4, z * (D / 2 - 0.2)); const b = mesh(boltGeo(0.2, 0.12), M.gold); b.position.set(s * (W / 2 - 0.2), 1.92, z * (D / 2 - 0.2)); } }
    const eg = chamferCyl(RC, 0.4, 0.04, 40, 'x'), rg = chamferCyl(0.11, 2.1, 0.02, 20), fg = chamferCyl(0.3, 0.1, 0.03, 28), bg = top3(0.36, 40), mg = chamferCyl(0.12, W + 1.0, 0.02, 20, 'x'), gg = gearGeo(NG, MG, 0.3, { hole: 0.11 }); gg.rotateY(Math.PI / 2);
    for (let j = 0; j < NZ; j++) {
      const yon = j % 2 ? -1 : 1, mil = group(); mil.position.set(0, 0, Z(j)); mil.userData.yon = yon; S.g.push(mil); mesh(mg, M.chrome, mil);
      const dg = group(); dg.position.set(W / 2 + 0.42, 0, Z(j)); mesh(gg, j % 2 ? M.steel : M.brass, dg); S.ek.push(dg);
      for (let i = 0; i < NX; i++) {
        const c = mesh(eg, j % 2 ? M.brass : M.copper, mil); // eksantrik merkezinin yüksekliği = E·sin(ωt+φ)
        const a = Math.PI / 2 * (1 - yon) + yon * faz(i, j); c.position.set(X(i), E * Math.sin(yon > 0 ? faz(i, j) : a - 0 * a), -E * Math.cos(yon > 0 ? faz(i, j) : a) * 1);
        const r = group(); r.position.set(X(i), 0, Z(j)); mesh(fg, M.steel, r).position.y = 0.05; mesh(rg, M.chrome, r).position.y = 1.1;
        const k = Math.hypot(X(i), Z(j)) / 7, col = new THREE.Color().setHSL(0.53 + 0.42 * k, 0.75, 0.52); mesh(bg, renk(M.plWhite, col), r).position.y = 2.35; r.userData = { i, j }; S.rod.push(r);
      }
    }
  },
  update(t) {
    const w = t / PER * TAU;
    // mil j: rotation.x = -yon·w (y yükseklik: a açısı z ekseninden ölçülür)
    S.g.forEach(m => { m.rotation.x = m.userData.yon * w; });
    let a = 0; const pit = TAU / NG; S.ek.forEach((d, j) => { d.rotation.x = (j % 2 ? -1 : 1) * w + (j % 2 ? pit / 2 : 0); });
    S.rod.forEach(r => { r.position.y = h(r.userData.i, r.userData.j, t) + RC; });
  },
  sfx() {
    const ev = []; for (let k = 0; k < 2; k++) for (let j = 0; j < 7; j++) ev.push({ t: k * PER + j * PER / 7, type: 'tick', g: 0.22 + 0.1 * (j % 2), f: 0.6 + 0.08 * j, p: (j % 3 - 1) * 0.4 }, { t: k * PER + j * PER / 7, type: 'slide', d: PER / 7, g: 0.35, p: (j % 3 - 1) * 0.5 });
    for (let k = 0; k < 2; k++) for (let j = 0; j < 4; j++) ev.push({ t: k * PER + j * PER / 4, type: 'marimba', g: 0.32, f: [1, 1.25, 1.5, 1.875][j], p: j * 0.3 - 0.45 });
    return { dur: 6, loop: true, bed: 'whir', ev };
  },
};
