// Montaj 1 — Bilyalı rulman: dış bilezik, kafes, 9 bilye, iç bilezik, perçinler… sonra döner.
import { THREE, TAU, chamferCyl, roundBox, boltGeo, extrudeShape, cyl } from '../studio.js';
import { TEMA, orb, torna, top3, supur, V3, Montaj, kalkis, tikler, disk } from '../parca.js';
const N = 9, RP = 2.25, RB = 0.5, G = 0.53, DUR = 13.5, RUN = 9.3, S = { b: [], pc: [] }, mo = new Montaj();
const yiv = s => { const o = []; for (let i = 0; i <= 14; i++) { const y = 0.4 - 0.8 * i / 14; o.push([RP + s * Math.sqrt(G * G - y * y), y]); } return o; };
const kafes = s => supur([[-0.17, -0.03], [0.17, -0.03], [0.17, 0.03], [-0.17, 0.03]], 540, u => { const a = u * TAU, d = Math.abs(((a + TAU / N / 2) % (TAU / N)) - TAU / N / 2) * RP, q = RB + 0.05, y = d < q ? Math.sqrt(q * q - d * d) : 0; return { p: V3(RP * Math.cos(a), s * (Math.max(y, 0) + 0.035), RP * Math.sin(a)), u: V3(Math.cos(a), 0, Math.sin(a)), v: V3(0, 1, 0) }; }, { kapali: true });
export default {
  dur: DUR, fps: 30, fov: 24, motionBlur: 3, floorY: -0.95, ...TEMA.lacivert, exposure: 1.08,
  light: { key: 2.7, keyPos: [5, 12, 5], shadowR: 7 }, dof: { aperture: 0.0004, maxblur: 0.005 },
  cam: t => orb({ tg: [[0, [0, 0.4, 0]], [DUR, [0, 0.5, 0]]], az: [[0, 0.6], [DUR, -0.5]], el: [[0, 0.72], [7, 0.85], [DUR, 1.02]], d: [[0, 34], [5, 32], [DUR, 37]] }, t),
  build(ctx) {
    const { mesh, group, M } = ctx;
    const tb = mesh(chamferCyl(4.5, 0.3, 0.1, 128), M.blackSteel); tb.position.y = -0.78;
    const cs = m => { const c = m.clone(); c.side = THREE.DoubleSide; return c; };
    S.dis = group(); mesh(torna([[3.6, 0.62], [3.6, -0.62], [2.66, -0.62], [2.6, -0.56], ...yiv(1).reverse(), [2.6, 0.56], [2.66, 0.62], [3.6, 0.62]], 160), cs(M.brushed), S.dis);
    S.ka = group(); mesh(kafes(-1), cs(M.gold), S.ka);
    for (let i = 0; i < N; i++) { const a = i * TAU / N, g = group(); g.position.set(RP * Math.cos(a), 0, RP * Math.sin(a)); mesh(top3(RB, 64), M.chrome, g); S.b.push(g); }
    S.ic = group(); mesh(torna([[1.15, -0.62], [1.15, 0.62], [1.84, 0.62], [1.9, 0.56], ...yiv(-1), [1.9, -0.56], [1.84, -0.62], [1.15, -0.62]], 160), cs(M.brushed), S.ic);
    S.ku = group(); mesh(kafes(1), cs(M.gold), S.ku);
    for (let i = 0; i < N; i++) { const a = (i + 0.5) * TAU / N, g = group(); g.position.set(RP * Math.cos(a), 0.09, RP * Math.sin(a)); mesh(top3(0.085, 24), M.chrome, g); S.pc.push(g); }
    S.m = group(); mesh(chamferCyl(1.14, 2.2, 0.08, 96), M.anoRed, S.m).position.y = 0.3; mesh(chamferCyl(1.42, 0.3, 0.07, 96), M.anoRed, S.m).position.y = 0.8;
    for (let k = 0; k < 3; k++) { const a = k * TAU / 3, kol = mesh(roundBox(1.9, 0.3, 0.22, 0.1), M.anoRed, S.m); kol.rotation.y = a; kol.position.set(1.5 * Math.cos(a), 1.25, -1.5 * Math.sin(a)); mesh(top3(0.3, 40), M.gold, S.m).position.set(2.55 * Math.cos(a), 1.25, -2.55 * Math.sin(a)); } mesh(chamferCyl(0.62, 0.35, 0.08), M.chrome, S.m).position.y = 1.5;
    mo.ekle(S.dis, 0.35, 1.1, [0, 6, 0], { sp: 2, ses: 'agir' }); mo.ekle(S.ka, 1.4, 2.0, [0, 5, 0], { sp: 3, ses: 'cit', f: 1.2 });
    S.b.forEach((b, i) => { const a = i * TAU / N; mo.ekle(b, 2.3 + i * 0.27, 2.68 + i * 0.27, [0.6 * Math.cos(a), 4.5, 0.6 * Math.sin(a)], { ses: 'bilye', f: 0.8 + i * 0.07, p: 0.6 * Math.cos(a), w: 0.1 }); });
    mo.ekle(S.ic, 5.3, 5.95, [0, 5.5, 0], { sp: -2, ses: 'klak' }); mo.ekle(S.ku, 6.2, 6.75, [0, 4.5, 0], { sp: 2.8, ses: 'cit', f: 1.25 });
    S.pc.forEach((b, i) => mo.ekle(b, 6.85 + i * 0.1, 7.1 + i * 0.1, [0, 2, 0], { ses: 'tik', f: 1 + i * 0.05, k: 0.7, w: 0, p: 0.5 * Math.cos(i) })); mo.ekle(S.m, 8.15, 8.85, [0, 6, 0], { sp: 3, ses: 'agir', f: 1.2 });
  },
  update(t) { mo.guncelle(t); const w = kalkis(t, RUN, 9, 1.1), k = w * 0.4; S.ic.rotation.y += w; S.m.rotation.y += w; S.ka.rotation.y -= -k; S.ku.rotation.y += k;
    const c = Math.cos(k), s = Math.sin(k); if (t > RUN) { S.b.forEach((b, i) => { const a = i * TAU / N - k; b.position.x = RP * Math.cos(a); b.position.z = RP * Math.sin(a); }); S.pc.forEach((b, i) => { const a = (i + 0.5) * TAU / N - k; b.position.x = RP * Math.cos(a); b.position.z = RP * Math.sin(a); }); } },
  sfx() { return { dur: DUR, ev: [...mo.sesler(), { t: RUN, type: 'whoosh', d: 1.5, g: 0.6 }, ...tikler(x => kalkis(x, RUN, 9, 1.1), RUN, DUR, TAU / 3, (t, k) => ({ t, type: 'tick', g: 0.12, f: 1.5 + 0.2 * (k % 2), p: k % 2 ? 0.3 : -0.3 }))], beds: [{ kind: 'whir', a: RUN, b: DUR, g: 1.2, fi: 1.4, fo: 0.4 }, { kind: 'ruzgar', a: RUN + 0.3, b: DUR, g: 0.4, f: 4.3, fi: 1.5, fo: 0.4 }, { kind: 'room', a: 0, b: DUR }] }; },
};
