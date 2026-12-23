// Montaj 3 — Mekanik saat: ana plaka, zemberek kasası, çark dizisi, eşapman, balans… ve tik tak.
import { THREE, TAU, chamferCyl, roundBox, extrudeShape, gearShape, clamp, s5 } from '../studio.js';
import { TEMA, orb, yatik, disk, kolShape, cokgen, kavra, Montaj, tikler, boru, V3, delik } from '../parca.js';
const m = 0.1, DUR = 14.5, RUN = 10.4, VUR = 0.25, S = { q: [] }, mo = new Montaj();
const pol = (c, a, d) => [c[0] + d * Math.cos(a * TAU / 360), c[1] + d * Math.sin(a * TAU / 360)];
const B = [-2.2, 1.95], C = pol(B, -40, 2.4), T = pol(C, 40, 2.0), F = pol(T, -65, 1.9), E = pol(F, -120, 1.8), Pl = pol(E, 197, 1.45), Ba = [-2.0, -2.35], LV = [0.1, 0.32, 0.54, 0.78];
// [konum, büyük diş, seviye, pinyon diş, pinyon seviyesi, malzeme, sonraki yön°]
const CK = [[B, 38, 0, 0, 0, 'gold', -40], [C, 32, 1, 10, 0, 'copper', 40], [T, 30, 2, 8, 1, 'gold', -65], [F, 28, 0, 8, 2, 'copper', -120], [E, 0, 2, 8, 0, 'steel', 0]];
const vurus = t => { const x = Math.max(0, t - RUN) / VUR, k = Math.floor(x); return k + s5(clamp((x - k) * 3.2)); };
const kac = t => vurus(t) * TAU / 30;
export default {
  dur: DUR, fps: 30, fov: 24, motionBlur: 3, floorY: -0.45, ...TEMA.petrol, exposure: 1.1,
  light: { key: 2.8, keyPos: [5, 12, 5], shadowR: 7 }, dof: { aperture: 0.0004, maxblur: 0.005 },
  cam: t => orb({ tg: [[0, [0, 0.2, 0]], [DUR, [0, 0.2, 0]]], az: [[0, 0.7], [DUR, -0.35]], el: [[0, 0.75], [DUR, 1.12]], d: [[0, 46], [6, 43], [10, 44], [DUR, 49]] }, t),
  build(ctx) {
    const { mesh, M } = ctx, g0 = yatik(ctx); S.g0 = g0; const gr = (x, y) => { const g = ctx.group(g0); g.position.set(x, y, 0); return g; };
    const altin = M.brushed.clone(); altin.color.set(0xb9bcc4); const ruby = M.plRed;
    S.pl = gr(0, 0); mesh(extrudeShape(disk(5.05, [[3.4, -3.0, 0.16], [-4.4, 0, 0.16], [0.5, 4.5, 0.16]]), 0.3, { bevel: 0.06, curve: 128 }), altin, S.pl).position.z = -0.2; mesh(extrudeShape(disk(5.25, [[0, 0, 5.05]]), 0.42, { bevel: 0.06, curve: 128 }), M.gold, S.pl).position.z = -0.2;
    for (const p of [B, C, T, F, E, Pl, Ba]) { mesh(chamferCyl(0.2, 0.1, 0.03, 36, 'z'), ruby, S.pl).position.set(...p, -0.03); mesh(chamferCyl(0.26, 0.06, 0.02, 36, 'z'), M.gold, S.pl).position.set(...p, -0.03); }
    // perlaj deseni: küçük daireler
    let rot = 0, oran = 1; const ac = []; ac[4] = 1; for (let i = 3; i >= 0; i--) ac[i] = -ac[i + 1] * CK[i + 1][3] / CK[i][1]; S.or = ac;
    let faz = 0; CK.forEach(([p, n, l, pn, pl, mt, yon], i) => {
      const g = gr(...p); if (n) mesh(extrudeShape(gearShape(n, m, { hole: 0.08, spokes: i ? 5 : 0, rimW: 0.16, hubR: 0.32 }), 0.12, { bevel: 0.018, seg: 1, curve: 16 }), M[mt], g).position.z = LV[l];
      if (i === 0) { mesh(chamferCyl(1.45, 0.34, 0.06, 80, 'z'), M.gold, g).position.z = 0.28; mesh(chamferCyl(0.4, 0.2, 0.05, 48, 'z'), M.chrome, g).position.z = 0.5; const y = mesh(new THREE.BoxGeometry(0.5, 0.1, 0.06), M.blackSteel, g); y.position.z = 0.6; }
      if (pn) mesh(extrudeShape(gearShape(pn, m, { hole: 0.06 }), 0.16, { bevel: 0.012, seg: 1, curve: 8 }), M.steel, g).position.z = LV[pl];
      if (i === 4) { const s = [], nt = 15, ro = 1.0; for (let k = 0; k < nt; k++) { const a = k * TAU / nt; s.push([0.76 * Math.cos(a), 0.76 * Math.sin(a)], [ro * Math.cos(a + 0.16), ro * Math.sin(a + 0.16)], [ro * Math.cos(a + 0.21), ro * Math.sin(a + 0.21)], [0.78 * Math.cos(a + 0.25), 0.78 * Math.sin(a + 0.25)]); } const q = cokgen(s); for (let k = 0; k < 4; k++) q.holes.push(delik(0.45 * Math.cos(k * TAU / 4), 0.45 * Math.sin(k * TAU / 4), 0.2)); mesh(extrudeShape(q, 0.1, { bevel: 0.012, seg: 1 }), M.steel, g).position.z = LV[2]; }
      mesh(chamferCyl(0.09, 0.95, 0.02, 24, 'z'), M.chrome, g).position.z = 0.42; g.rotation.z = faz; S.q.push(g); g.userData.f = faz; if (n) faz = kavra(n, faz, CK[i + 1][3], yon * TAU / 360);
    });
    // çapa (palet)
    S.pa = gr(...Pl); const yo = Math.atan2(E[1] - Pl[1], E[0] - Pl[0]); S.yo = yo; const an = cokgen([[-0.75, -0.07], [-0.1, -0.13], [0.35, -0.85], [0.62, -0.8], [0.5, -0.68], [0.2, -0.05], [0.2, 0.05], [0.5, 0.68], [0.62, 0.8], [0.35, 0.85], [-0.1, 0.13], [-0.75, 0.07]]); mesh(extrudeShape(an, 0.1, { bevel: 0.015, seg: 1 }), M.anoBlue, S.pa).position.z = LV[2]; for (const s of [-1, 1]) { const r = mesh(roundBox(0.12, 0.26, 0.12, 0.02), ruby, S.pa); r.position.set(0.58, s * 0.78, LV[2]); } mesh(chamferCyl(0.07, 0.8, 0.02, 20, 'z'), M.chrome, S.pa).position.z = 0.4;
    // balans + saç yayı
    S.ba = gr(...Ba); mesh(extrudeShape(disk(1.55, [[0, 0, 1.33]]), 0.16, { bevel: 0.03, curve: 96 }), M.gold, S.ba).position.z = 0.98; for (const a of [0, TAU / 4]) { const k = mesh(roundBox(2.8, 0.16, 0.1, 0.03), M.gold, S.ba); k.rotation.z = a; k.position.z = 0.98; } for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + 0.13, v = mesh(chamferCyl(0.07, 0.14, 0.02, 16, 'x'), M.chrome, S.ba); v.rotation.z = a; v.position.set(1.62 * Math.cos(a), 1.62 * Math.sin(a), 0.98); }
    mesh(boru(s => { const a = s * 7 * TAU, r = 0.18 + 0.62 * s; return V3(r * Math.cos(a), r * Math.sin(a), 0); }, 0.018, 600, 6), M.anoBlue, S.ba).position.z = 1.16; mesh(chamferCyl(0.1, 1.2, 0.02, 24, 'z'), M.chrome, S.ba).position.z = 0.62;
    // köprü: balans köprüsü + çark köprüsü
    const kop = (g, a, b, w, z) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = mesh(extrudeShape(kolShape(L, w, w * 0.8, 0, 0), 0.16, { bevel: 0.04, curve: 32 }), altin, g); k.position.set(0, 0, z); k.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); mesh(chamferCyl(w * 0.75, z + 0.05, 0.03, 40, 'z'), altin, g).position.z = z / 2 - 0.03; const r = mesh(chamferCyl(0.17, 0.12, 0.03, 32, 'z'), ruby, g); r.position.set(b[0] - a[0], b[1] - a[1], z + 0.07); mesh(chamferCyl(0.24, 0.1, 0.02, 32, 'z'), M.gold, g).position.set(b[0] - a[0], b[1] - a[1], z + 0.06); };
    const Kb = [-4.35, -1.3]; S.k1 = gr(...Kb); kop(S.k1, Kb, Ba, 0.42, 1.36); const Kc = [3.6, 2.6]; S.k2 = gr(...Kc); kop(S.k2, Kc, T, 0.4, 1.0); S.k3 = S.k2; { const k = mesh(extrudeShape(kolShape(Math.hypot(F[0] - Kc[0], F[1] - Kc[1]), 0.38, 0.3), 0.158, { bevel: 0.04, curve: 32 }), altin, S.k2); k.position.z = 1.0; k.rotation.z = Math.atan2(F[1] - Kc[1], F[0] - Kc[0]); const r = mesh(chamferCyl(0.17, 0.12, 0.03, 32, 'z'), ruby, S.k2); r.position.set(F[0] - Kc[0], F[1] - Kc[1], 1.07); }
    const vida = (p, z) => { const g = gr(...p); g.position.z = z; mesh(chamferCyl(0.22, 0.16, 0.03, 36, 'z'), M.anoBlue, g); const y = mesh(new THREE.BoxGeometry(0.4, 0.06, 0.05), M.blackSteel, g); y.position.z = 0.07; return g; }; S.v1 = vida(Kb, 1.5); S.v2 = vida(Kc, 1.14);
    const A = (g, a, b, d, o) => mo.ekle(g, a, b, d, { ek: 'z', ...o }), Y = [0, 0, 5];
    A(S.pl, 0.3, 1.0, [0, 0, 6], { ses: 'agir', sp: 0.8 }); S.q.forEach((g, i) => A(g, 1.4 + i * 0.75, 2.0 + i * 0.75, Y, { ses: i ? 'cit' : 'klak', sp: 3, f: 0.85 + i * 0.12, p: g.position.x / 5 })); A(S.pa, 5.25, 5.8, Y, { ses: 'cit', f: 1.4 }); A(S.k2, 6.1, 6.7, [2, 1, 4], { ses: 'klak', f: 1.1 }); A(S.v2, 6.8, 7.5, [0, 0, 3], { ses: 'vida', sp: 14, vida: 0.35 }); A(S.ba, 7.7, 8.4, Y, { ses: 'cit', sp: 4, f: 1.1 }); A(S.k1, 8.6, 9.2, [-2, 0, 4], { ses: 'klak', f: 1.2 }); A(S.v1, 9.3, 10.0, [0, 0, 3], { ses: 'vida', sp: 14, vida: 0.35, f: 1.15 });
  },
  update(t) { mo.guncelle(t); const e = -kac(t); S.q.forEach((g, i) => { g.rotation.z += e * S.or[i]; }); const x = Math.max(0, t - RUN) / VUR; S.pa.rotation.z += S.yo + (t > RUN ? 0.13 * (Math.floor(x) % 2 ? 1 - 2 * s5(clamp((x % 1) * 4)) : -1 + 2 * s5(clamp((x % 1) * 4))) : -0.13); S.ba.rotation.z += t > RUN ? Math.min(1, (t - RUN) / 0.8) * 2.3 * Math.sin(x * Math.PI) : 0; },
  sfx() { const ev = mo.sesler(); for (let k = 0; RUN + k * VUR < DUR - 0.05; k++) ev.push({ t: RUN + k * VUR, type: 'tick', g: 0.95, f: k % 2 ? 0.85 : 1.1, p: k % 2 ? 0.15 : -0.15 }, { t: RUN + k * VUR + 0.03, type: 'pin', g: 0.35, f: k % 2 ? 0.9 : 1.15 }); return { dur: DUR, ev, beds: [{ kind: 'room', a: 0, b: DUR }] }; },
};
