// Montaj 12 — Kasa kapısı: çerçeve, kapak, 8 sürgü, 8 pinyon, büyük çark, dümen… sonra sürgüler aynı anda kilitlenir.
import { THREE, TAU, chamferCyl, roundBox, boltGeo, extrudeShape, gearGeo, gearShape, ss, s5, clamp, lerp, mod } from '../studio.js';
import { TEMA, orb, disk, kavra, renk, cokgen, torna, cift, Montaj, tikler } from '../parca.js';
const DUR = 14.5, NB = 8, m = 0.13, NA = 40, NP = 12, D = (NA + NP) * m / 2, rp = NP * m / 2, p = Math.PI * m, RK = 4.35, S = { b: [], p: [] }, mo = new Montaj(), RUN = 10.0, STR = 1.35, L = 1.87, SB = 1.75;
const donus = t => { const top = -STR / rp * NP / NA; return top * (s5((t - RUN) / 1.5) - s5((t - RUN - 2.0) / 0.9) * 0 ); };
export default {
  dur: DUR, fps: 30, fov: 26, motionBlur: 3, floorY: -6.4, ...TEMA.komur, arka: 0.9, on: 0.9, exposure: 1.0,
  light: { key: 2.7, keyPos: [-5, 9, 12], shadowR: 9 }, dof: { aperture: 0.0002, maxblur: 0.004 },
  cam: t => orb({ tg: [[0, [0, 0, 0]], [RUN, [0, 0, 0.3]], [DUR, [0, 0, 0.3]]], az: [[0, -0.55], [6, -0.2], [RUN, 0.35], [DUR, 0.55]], el: [[0, 0.22], [RUN, 0.12], [DUR, 0.18]], d: [[0, 50], [RUN, 46], [DUR, 48]] }, t),
  build(ctx) {
    const { mesh, group, M } = ctx;
    S.c = group(); const cs = disk(5.6); cs.holes.push(new THREE.Path().absarc(0, 0, 4.5, 0, TAU, true)); mesh(extrudeShape(cs, 1.5, { bevel: 0.08, curve: 128 }), M.gunmetal, S.c).position.z = 0.1; for (let i = 0; i < NB; i++) { const a = i * TAU / NB + TAU / 16, b = mesh(boltGeo(0.2, 0.14), M.gold, S.c); b.rotation.x = Math.PI / 2; b.position.set(5.05 * Math.cos(a), 5.05 * Math.sin(a), 0.92); }
    for (const s of [-1, 1]) mesh(roundBox(1.0, 1.4, 2.2, 0.12), M.gunmetal, S.c).position.set(s * 3.6, -5.6, -0.1);
    S.k = group(); mesh(chamferCyl(RK, 0.7, 0.08, 160, 'z'), M.brushed, S.k).position.z = -0.35; mesh(new THREE.TorusGeometry(RK - 0.25, 0.06, 12, 160), M.gold, S.k).position.z = 0.01;
    // sürgü: yerel x radyal; dişler +y yanında, pinyon merkezi sürgü ekseninin üstünde
    const yb = 0.3, q = [[0, -yb], [L, -yb], [L, yb - 1.25 * m]], n0 = 14; for (let k = n0 - 1; k >= 0; k--) { const x = 0.06 + k * p; if (x + p > L) continue; q.push([x + 0.8 * p, yb - 1.25 * m], [x + 0.62 * p, yb + m], [x + 0.38 * p, yb + m], [x + 0.2 * p, yb - 1.25 * m]); } q.push([0, yb - 1.25 * m]);
    const bg = extrudeShape(cokgen(q), 0.5, { bevel: 0.03, seg: 2, curve: 4 });
    for (let i = 0; i < NB; i++) { const a = i * TAU / NB, g = group(), ic = group(g); g.rotation.z = a; g.position.z = 0.32; const kay = -(rp + yb); mesh(bg, M.chrome, ic); mesh(chamferCyl(0.3, 1.15, 0.06, 48, 'x'), M.chrome, ic).position.set(L + 0.3, -0.02, 0); ic.position.y = kay; for (const x of [2.45, 3.75]) mesh(roundBox(0.28, 0.95, 0.72, 0.06), M.anoRed, g).position.set(x + 0.15, kay, 0.02); S.b.push({ g, ic }); }
    for (let i = 0; i < NB; i++) { const a = i * TAU / NB, g = group(); g.position.set(D * Math.cos(a), D * Math.sin(a), 0.32); mesh(gearGeo(NP, m, 0.42, { hole: 0.14 }), M.gold, g); mesh(chamferCyl(0.15, 0.8, 0.03, 24, 'z'), M.chrome, g); S.p.push(g); }
    S.a = group(); S.a.position.z = 0.32; mesh(gearGeo(NA, m, 0.42, { hole: 0.5, spokes: 6 }), M.anoBlue, S.a);
    S.d = group(); S.d.position.z = 1.45; mesh(chamferCyl(0.42, 2.3, 0.06, 64, 'z'), M.chrome, S.d).position.z = -0.4; mesh(chamferCyl(0.75, 0.55, 0.1, 64, 'z'), M.gold, S.d); mesh(new THREE.TorusGeometry(1.9, 0.13, 20, 120), M.chrome, S.d); for (let i = 0; i < 5; i++) { const a = i * TAU / 5, k = mesh(chamferCyl(0.12, 2.3, 0.04, 24, 'x'), M.chrome, S.d); k.rotation.z = a; k.position.set(1.15 * Math.cos(a), 1.15 * Math.sin(a), 0); mesh(chamferCyl(0.2, 0.55, 0.08, 32, 'x'), M.anoRed, S.d).position.set(2.45 * Math.cos(a), 2.45 * Math.sin(a), 0); S.d.children[S.d.children.length - 1].rotation.z = a; }
    mo.ekle(S.c, 0.2, 1.0, [0, 0, 8], { ek: 'z', ses: 'agir', f: 0.7 }); mo.ekle(S.k, 1.3, 2.1, [0, 0, 8], { ek: 'z', sp: 1.5, ses: 'agir', f: 0.85 });
    S.b.forEach((b, i) => mo.ekle(b.g, 2.4 + i * 0.3, 2.95 + i * 0.3, [2.2 * Math.cos(i * TAU / NB), 2.2 * Math.sin(i * TAU / NB), 3.5], { ek: 'x', ses: 'klak', f: 0.85 + 0.05 * i, p: 0.6 * Math.cos(i * TAU / NB), w: 0.15 }));
    S.p.forEach((b, i) => mo.ekle(b, 5.4 + i * 0.2, 5.8 + i * 0.2, [0, 0, 4], { ek: 'x', ses: 'cit', f: 0.9 + 0.07 * i, p: 0.6 * Math.cos(i * TAU / NB), w: 0.1 })); mo.ekle(S.a, 7.45, 8.15, [0, 0, 6], { ek: 'z', sp: 2, ses: 'klak', f: 0.8 }); mo.ekle(S.d, 8.55, 9.35, [0, 0, 7], { ek: 'z', sp: -3, ses: 'agir', f: 1.1 });
  },
  update(t) {
    mo.guncelle(t); const f = donus(t); if (t > 8.2) S.a.rotation.z = f; if (t > 9.4) S.d.rotation.z = f * 1.0; const f0 = t > 8.2 ? f : 0;
    S.b.forEach(({ ic }, i) => { const a = i * TAU / NB, r = kavra(NA, f0, NP, a), r0 = kavra(NA, 0, NP, a), pP = TAU / NP; if (S.p[i]) S.p[i].rotation.z = r; const yol = -f0 * NA / NP * rp, dl = a - Math.PI / 2, fA = mod((dl - r0) / pP, 1), dis0 = D - fA * p, bos = SB + 0.06; // diş merkezinin radyal konumu → sürgüdeki boşluğa oturt
      const kay = mod(dis0 - bos + p / 2, p) - p / 2; ic.position.x = SB - 0.02 + kay + yol; });
  },
  sfx() { const ev = [...mo.sesler(), { t: RUN, type: 'turn', d: 1.5, g: 1.1 }, ...tikler(t => -donus(t), RUN, DUR, TAU / NA, t => ({ t, type: 'tick', g: 0.45, f: 0.9 })), { t: RUN + 1.32, type: 'boom', g: 0.55, f: 1.3 }, { t: RUN + 1.32, type: 'latch', g: 1.1, f: 0.7 }, { t: RUN + 1.35, type: 'thud', g: 1.1, f: 0.8 }, { t: RUN + 1.9, type: 'chime', g: 0.6 }]; for (let i = 0; i < NB; i++) ev.push({ t: RUN + 1.3 + i * 0.008, type: 'clack', g: 0.5, f: 0.7 + 0.04 * i, p: 0.6 * Math.cos(i * TAU / NB) }); return { dur: DUR, ev, beds: [{ kind: 'whir', a: RUN, b: RUN + 1.5, g: 1, fi: 0.4, fo: 0.2 }, { kind: 'room', a: 0, b: DUR }] }; },
};
