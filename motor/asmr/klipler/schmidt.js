// Döngü 13 — Schmidt kavraması: üç disk, 12 kol; çıkış mili dönerken yukarı aşağı gezer, dönüş hiç aksamaz.
import { THREE, TAU, chamferCyl, roundBox, boltGeo, extrudeShape } from '../studio.js';
import { TEMA, orb, disk, kolShape, renk } from '../parca.js';
const RD = 2.15, RP = 1.6, LK = 1.75, Z = [2.3, 0, -2.3], NK = 6, S = { d: [], k: [[], []] }, TUR = 2;
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 4, floorY: -4.6, ...TEMA.bordo, arka: 1.0, on: 0.6, exposure: 1.02,
  light: { key: 2.6, keyPos: [-6, 10, 9], shadowR: 9 }, dof: { aperture: 0.0002, maxblur: 0.004 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0.1, -0.3, 0], az: 0.72 + 0.1 * Math.sin(u), el: 0.24 + 0.04 * Math.cos(u), d: 41 }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx, del = [...Array(NK).keys()].map(i => [RP * Math.cos(i * TAU / NK), RP * Math.sin(i * TAU / NK), 0.17]), ic = [...Array(NK).keys()].map(i => [1.0 * Math.cos((i + 0.5) * TAU / NK), 1.0 * Math.sin((i + 0.5) * TAU / NK), 0.27]);
    const mt = [M.anoBlue, M.gold, M.anoRed]; Z.forEach((z, i) => { const g = group(); g.position.z = z; mesh(extrudeShape(disk(RD, [...del, ...ic, ...(i === 1 ? [[0, 0, 0.45]] : [])]), 0.4, { bevel: 0.05, curve: 96 }), mt[i], g); if (i !== 1) { const s = i ? -1 : 1; mesh(chamferCyl(0.36, 3.2, 0.05, 64, 'z'), M.chrome, g).position.z = s * 1.75; mesh(chamferCyl(0.62, 0.5, 0.06, 64, 'z'), mt[i], g).position.z = s * 0.4; mesh(roundBox(0.12, 0.3, 0.9, 0.03), M.gold, g).position.set(0, 0.34, s * 2.6); } S.d.push(g); });
    const kg = extrudeShape(kolShape(LK, 0.3, 0.3, 0.12, 0.12, 0.6), 0.18, { bevel: 0.03, curve: 32 }); for (let f = 0; f < 2; f++) for (let i = 0; i < NK; i++) { const k = group(); mesh(kg, M.brushed, k); for (const x of [0, LK]) { mesh(chamferCyl(0.12, 1.75, 0.02, 24, 'z'), M.chrome, k).position.set(x, 0, x ? -0.62 : 0.62); const b = mesh(boltGeo(0.17, 0.1), M.gold, k); b.rotation.x = Math.PI / 2; b.position.set(x, 0, x ? 0.15 : -0.15); } S.k[f].push(k); }
    // yataklar: giriş sabit, çıkış kızakta
    const yt = (z, kiz) => { const g = group(); mesh(extrudeShape(disk(0.85, [[0, 0, 0.38]]), 0.6, { bevel: 0.05, curve: 64 }), M.gunmetal, g); mesh(chamferCyl(0.6, 0.66, 0.03, 64, 'z'), M.gold, g).scale.set(1, 1, 1); g.position.z = z; if (kiz) for (const s of [-1, 1]) { mesh(chamferCyl(0.13, 7.6, 0.03, 32), M.chrome).position.set(s * 1.05, -0.75, z); mesh(roundBox(0.5, 0.9, 0.62, 0.08), M.gunmetal, g).position.set(s * 1.0, 0, 0); } else mesh(roundBox(1.2, 4.2, 0.6, 0.08), M.gunmetal, g).position.y = -2.5; return g; };
    S.y0 = yt(4.2, false); S.y1 = yt(-4.2, true); mesh(roundBox(4.6, 0.35, 10.2, 0.12), M.blackSteel).position.set(0, -4.4, 0);
  },
  update(t) {
    const u = t / 6 * TAU, th = u * TUR, cA = [0, 0], cC = [0, -0.25 + 1.55 * Math.sin(u)], dy = cC[1] / 2, w = Math.sqrt(LK * LK - dy * dy), cB = [w * 0.999, dy], c = [cA, cB, cC];
    S.d.forEach((g, i) => { g.position.x = c[i][0]; g.position.y = c[i][1]; g.rotation.z = th; }); S.y1.position.y = cC[1];
    for (let f = 0; f < 2; f++) S.k[f].forEach((k, i) => { const a = th + i * TAU / NK, p = c[f], q = c[f + 1]; k.position.set(p[0] + RP * Math.cos(a), p[1] + RP * Math.sin(a), (Z[f] + Z[f + 1]) / 2); k.rotation.z = Math.atan2(q[1] - p[1], q[0] - p[0]); });
  },
  sfx() { const ev = []; for (let k = 0; k < 24; k++) ev.push({ t: k * 0.25, type: 'tick', g: 0.38, f: 0.6 + 0.12 * (k % 3), p: 0.5 * Math.sin(k * TAU / 12) }); for (let k = 0; k < 4; k++) ev.push({ t: k * 1.5, type: 'clack', g: 0.5, f: 0.8 + 0.1 * (k % 2), p: k % 2 ? 0.3 : -0.3 }, { t: k * 1.5, type: 'whoosh', d: 1.3, g: 0.35 }); return { dur: 6, loop: true, bed: 'whir', ev }; },
};
