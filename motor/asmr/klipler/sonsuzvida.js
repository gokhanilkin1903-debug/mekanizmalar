// Montaj 5 — Sonsuz vida redüktörü: gövde, rulmanlar, vida, çark, kapak kolu… 30:1.
import { THREE, TAU, chamferCyl, roundBox, boltGeo, extrudeShape, gearGeo, cyl } from '../studio.js';
import { TEMA, orb, torna, supur, V3, Montaj, kalkis, tikler, disk, top3, cift } from '../parca.js';
const N = 30, m = 0.2, RW = N * m / 2, RV = 0.55, P = Math.PI * m, ZV = RW + RV, DUR = 13.5, RUN = 8.4, S = { r: [], v: [] }, mo = new Montaj(), w = t => kalkis(t, RUN, 15, 1.3);
export default {
  dur: DUR, fps: 30, fov: 24, motionBlur: 4, floorY: -1.25, ...TEMA.haki, exposure: 1.1,
  light: { key: 2.7, keyPos: [5, 12, 6], shadowR: 9 }, dof: { aperture: 0.0004, maxblur: 0.005 },
  cam: t => orb({ tg: [[0, [0, 0, 0.6]], [DUR, [0.7, 0.2, 0.9]]], az: [[0, -0.7], [DUR, 0.45]], el: [[0, 0.7], [DUR, 0.92]], d: [[0, 48], [5, 47], [DUR, 52]] }, t),
  build(ctx) {
    const { mesh, group, M } = ctx;
    S.g = group(); const tb = mesh(roundBox(7.8, 9.2, 0.35, 0.5), M.anoBlue, S.g); tb.rotation.x = -Math.PI / 2; tb.position.set(0, -1.05, 0.55); mesh(chamferCyl(0.4, 1.8, 0.05), M.chrome, S.g).position.y = -0.2; mesh(chamferCyl(0.95, 0.4, 0.06, 64), M.anoBlue, S.g).position.y = -0.7;
    for (const s of [-1, 1]) { const y = mesh(extrudeShape(disk(0.95, [[0, 0, 0.72]]), 0.45, { bevel: 0.05, curve: 48 }), M.anoBlue, S.g); y.rotation.y = Math.PI / 2; y.position.set(s * 2.9, 0, ZV); mesh(roundBox(0.45, 0.6, 1.5, 0.08), M.anoBlue, S.g).position.set(s * 2.9, -0.85, ZV); for (const z of [-3.6, 4.7]) mesh(boltGeo(0.2, 0.14), M.gold, S.g).position.set(s * 3.45, -0.82, z); }
    for (const s of [-1, 1]) { const g = group(); g.position.set(s * 2.9, 0, ZV); const a = new THREE.LatheGeometry([[0.36, -0.2], [0.36, 0.2], [0.7, 0.2], [0.7, -0.2], [0.36, -0.2]].map(p => new THREE.Vector2(...p)), 64).toNonIndexed(); a.computeVertexNormals(); a.rotateZ(Math.PI / 2); mesh(a, cift(M.gold), g); for (let i = 0; i < 8; i++) mesh(top3(0.1, 20), M.chrome, g).position.set(s * 0.17, 0.53 * Math.cos(i * TAU / 8), 0.53 * Math.sin(i * TAU / 8)); S.r.push(g); }
    // vida: sağ yön helis, x ekseni boyunca
    S.v = group(); S.v.position.set(0, 0, ZV); const tur = 6, r0 = RV - 1.2 * m, r1 = RV + 0.95 * m, hp = 0.5 * P; const h = supur([[0, -hp * 0.62], [r1 - r0 + 0.02, -hp * 0.3], [r1 - r0 + 0.02, hp * 0.3], [0, hp * 0.62]], 420, s => { const a = (s - 0.5) * tur * TAU, c = Math.min(1, Math.min(s, 1 - s) * 14), r = r0 - 0.02 - (1 - c) * (r1 - r0); return { p: V3(a / TAU * P, r * Math.cos(a), r * Math.sin(a)), u: V3(0, Math.cos(a), Math.sin(a)), v: V3(1, 0, 0) }; });
    mesh(h, cift(M.steel), S.v); mesh(chamferCyl(r0, 4.2, 0.03, 48, 'x'), M.steel, S.v); mesh(chamferCyl(0.35, 8.0, 0.05, 48, 'x'), M.chrome, S.v).position.x = 0.5;
    S.c = group(); const cg = mesh(gearGeo(N, m, 0.7, { hole: 0.41, spokes: 6, rimW: 0.4, hubR: 1.0 }), M.gold, S.c); cg.rotation.x = -Math.PI / 2; mesh(chamferCyl(0.8, 0.95, 0.06, 64), M.gold, S.c).position.y = 0.02;
    // faz: vida dişi (kavrama tarafı −z, a=−π/2 → x=−P/4) çarkta boşluğa gelmeli; çark temas yönü +z (şekilde −y, açı −π/2)
    S.f0 = -Math.PI / 2 + (-P / 4) / RW + TAU / N / 2;
    S.pl = group(); S.pl.position.y = 0.62; mesh(chamferCyl(0.62, 0.16, 0.04, 48), M.brushed, S.pl); mesh(boltGeo(0.42, 0.3), M.chrome, S.pl).position.y = 0.2;
    S.ok = group(); S.ok.position.y = 0.5; const o = mesh(roundBox(3.3, 0.5, 0.16, 0.12), M.anoRed, S.ok); o.rotation.x = -Math.PI / 2; o.position.x = 1.1; mesh(top3(0.32), M.plWhite, S.ok).position.set(2.45, 0.3, 0);
    S.h = group(); S.h.position.set(4.35, 0, ZV); const ko = mesh(roundBox(0.24, 2.2, 0.6, 0.08), M.anoRed, S.h); ko.position.y = 0.8; mesh(chamferCyl(0.5, 0.35, 0.05, 40, 'x'), M.anoRed, S.h); mesh(chamferCyl(0.26, 1.3, 0.1, 40, 'x'), M.plBlack, S.h).position.set(0.75, 1.65, 0);
    mo.ekle(S.g, 0.3, 1.0, [0, 6, 0], { ses: 'agir', f: 0.85 }); mo.ekle(S.r[0], 1.35, 1.9, [-4, 0, 0], { ek: 'x', sp: 4, ses: 'cit', p: -0.6 }); mo.ekle(S.r[1], 1.85, 2.4, [4, 0, 0], { ek: 'x', sp: 4, ses: 'cit', f: 1.12, p: 0.6 });
    mo.ekle(S.v, 2.7, 3.7, [9, 0, 0], { ek: 'x', sp: 10, ses: 'klak' }); mo.ekle(S.c, 4.0, 4.75, [0, 6, 0], { sp: 2.2, ses: 'agir', f: 1.1 }); mo.ekle(S.ok, 5.0, 5.5, [0, 5, 0], { sp: 2, ses: 'cit' }); mo.ekle(S.pl, 5.65, 6.6, [0, 4, 0], { sp: 15, vida: 0.4, ses: 'vida' }); mo.ekle(S.h, 6.9, 7.6, [5, 0, 0], { ek: 'x', sp: 2, ses: 'klak', f: 0.9, p: 0.6 });
  },
  update(t) { mo.guncelle(t); const a = w(t); S.v.rotation.x -= a; S.h.rotation.x -= a; // diş x yönünde +P·a/2π ilerler
    const c = a / N; S.c.rotation.y += S.f0 + c; S.ok.rotation.y += -0.6 + c; },
  sfx() { return { dur: DUR, ev: [...mo.sesler(), ...tikler(w, RUN, DUR, TAU / 2, (t, k) => ({ t, type: 'tick', g: 0.22, f: 0.8 + 0.3 * (k % 2), p: k % 2 ? 0.4 : -0.4 })), { t: RUN, type: 'slide', d: 4.8, g: 0.7 }], beds: [{ kind: 'whir', a: RUN, b: DUR, g: 1.2, fi: 1.3, fo: 0.4 }, { kind: 'room', a: 0, b: DUR }] }; },
};
