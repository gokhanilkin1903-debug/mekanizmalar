// Montaj 4 — Cırcır mekanizması: testere dişli çark, iki tırnak, yaylar, kol… sonra tık tık tık.
import { THREE, TAU, chamferCyl, roundBox, boltGeo, extrudeShape, clamp, s5, mod, ss } from '../studio.js';
import { TEMA, orb, yatik, disk, cokgen, kolShape, Montaj, yay, V3, top3 } from '../parca.js';
const N = 24, P = TAU / N, RT = 2.35, RD = 1.98, DUR = 13, RUN = 7.8, TUR = 1.15, S = {}, mo = new Montaj(), GEN = 4 * P; // her strok 4 diş
const testere = () => { const o = []; for (let k = 0; k < N; k++) { const a = k * P; o.push([RT * Math.cos(a), RT * Math.sin(a)], [RT * Math.cos(a + 0.025), RT * Math.sin(a + 0.025)]); for (let j = 1; j <= 8; j++) { const f = j / 8, b = a + 0.025 + (P - 0.03) * f, r = RT - (RT - RD) * f; o.push([r * Math.cos(b), r * Math.sin(b)]); } } return cokgen(o, [[0, 0, 0.42], ...[0, 1, 2, 3, 4, 5].map(i => [1.2 * Math.cos(i * TAU / 6), 1.2 * Math.sin(i * TAU / 6), 0.33])]); };
// kol açısı: ileri strok (çarkı iter) + geri strok (tırnak dişlerin üstünden atlar)
const kol = t => { const x = Math.max(0, t - RUN) / TUR, k = Math.floor(x), f = x - k; return f < 0.5 ? s5(f / 0.5) * GEN : (1 - s5((f - 0.5) / 0.5)) * GEN; };
const cark = t => { const x = Math.max(0, t - RUN) / TUR, k = Math.floor(x), f = x - k; return k * GEN + (f < 0.5 ? s5(f / 0.5) : 1) * GEN; };
// tırnak kalkması: çarkın yerel yarıçapı (a: diş içindeki bağıl konum, dik yüzden itibaren)
const kalk = q => { const f = mod(q, P) / P; return RT - (RT - RD) * f; };
export default {
  dur: DUR, fps: 30, fov: 24, motionBlur: 3, floorY: -0.6, ...TEMA.bordo, exposure: 1.1,
  light: { key: 2.8, keyPos: [5, 12, 5], shadowR: 8 }, dof: { aperture: 0.0004, maxblur: 0.005 },
  cam: t => orb({ tg: [[0, [0, 0.2, 0.5]], [DUR, [0.2, 0.2, 1.3]]], az: [[0, 0.65], [DUR, -0.25]], el: [[0, 0.75], [DUR, 1.08]], d: [[0, 44], [6, 46], [DUR, 50]] }, t),
  build(ctx) {
    const { mesh, M } = ctx, g0 = yatik(ctx), gr = (x, y, z = 0) => { const g = ctx.group(g0); g.position.set(x, y, z); return g; };
    S.tb = gr(0, -1.0); mesh(roundBox(6.6, 10.4, 0.35, 0.6), M.blackSteel, S.tb).position.z = -0.4; for (const [x, y] of [[-2.8, -4.7], [2.8, -4.7], [-2.8, 4.7], [2.8, 4.7]]) { const b = mesh(boltGeo(0.18, 0.12), M.gold, S.tb); b.rotation.x = Math.PI / 2; b.position.set(x, y, -0.17); } mesh(chamferCyl(0.4, 1.6, 0.05, 48, 'z'), M.chrome, S.tb).position.set(0, 1.0, 0.45); mesh(chamferCyl(0.8, 0.12, 0.04, 48, 'z'), M.brushed, S.tb).position.set(0, 1.0, -0.17);
    S.c = gr(0, 0); mesh(extrudeShape(testere(), 0.45, { bevel: 0.03, seg: 2, curve: 24 }), M.gold, S.c).position.z = 0.13; mesh(chamferCyl(0.7, 0.62, 0.05, 48, 'z'), M.gold, S.c).position.z = 0.15;
    // tırnak: pivot (0,0), ucu (LT,0) — dişin dik yüzüne dayanır
    const LT = 1.6, tr = () => cokgen([[-0.32, -0.26], [0.1, -0.33], [LT - 0.35, -0.2], [LT, -0.02], [LT - 0.06, 0.07], [0.2, 0.33], [-0.2, 0.33], [-0.38, 0.05]], [[0, 0, 0.13]]); S.LT = LT;
    // sabit tırnak: ucu üst sağda; çark CCW döner, dik yüz geri dönüşü engeller
    S.t1 = gr(0, 0, 0.13); mesh(extrudeShape(tr(), 0.36, { bevel: 0.04 }), M.anoTeal, S.t1); mesh(chamferCyl(0.13, 0.7, 0.02, 24, 'z'), M.chrome, S.t1).position.z = 0.05;
    S.k = gr(0, 0, 0); mesh(extrudeShape(kolShape(3.35, 0.72, 0.42, 0.4, 0, 0.75), 0.24, { bevel: 0.04, curve: 40 }), M.anoRed, S.k).position.z = 0.62; { const s = mesh(roundBox(3.2, 0.62, 0.24, 0.25), M.anoRed, S.k); s.position.set(4.35, 0, 0.62); } mesh(chamferCyl(0.33, 1.5, 0.08, 48, 'z'), M.plBlack, S.k).position.set(5.45, 0, 1.4); mesh(top3(0.42), M.chrome, S.k).position.set(5.45, 0, 2.2);
    S.t2 = gr(0, 0, 0.13); mesh(extrudeShape(tr(), 0.36, { bevel: 0.04 }), M.anoBlue, S.t2); mesh(chamferCyl(0.13, 1.0, 0.02, 24, 'z'), M.chrome, S.t2).position.z = 0.25;
    S.s = gr(0, 0, 0.82); mesh(boltGeo(0.55, 0.22), M.chrome, S.s).rotation.x = Math.PI / 2; mesh(chamferCyl(0.68, 0.08, 0.02, 48, 'z'), M.brushed, S.s).position.z = -0.08;
    // sabit tırnak yayı
    S.y1 = gr(0, 0, 0.13); S.ym = mesh(yay(0.13, 0.03, 7, 1, 26), M.chrome, S.y1); S.tak = gr(0, 0, -0.05); mesh(roundBox(0.4, 0.5, 0.6, 0.06), M.gunmetal, S.tak).position.z = 0.1;
    const kur = (al) => { al = Math.round(al / P) * P - 0.02; // uç noktası al açısında, tırnak dişe teğet
      const tip = [RD * Math.cos(al), RD * Math.sin(al)], yon = al + Math.PI / 2 + 0.5; return { al, tip, yon, piv: [tip[0] - LT * Math.cos(yon), tip[1] - LT * Math.sin(yon)] }; };
    S.K1 = kur(1.95); S.K2 = kur(-1.35); // uç, dik yüzün arkasında
    // çark CCW (+) döndüğü için tahrik tırnağı ileri iter; dik yüzler −yönlü olduğundan çark aynalanır
    const A = (g, a, b, d, o) => mo.ekle(g, a, b, d, { ek: 'z', ...o }); this.yer(0);
    A(S.tb, 0.3, 1.0, [0, 0, 6], { ses: 'agir' }); A(S.c, 1.4, 2.1, [0, 0, 6], { ses: 'klak', sp: 3, f: 0.85 }); A(S.t1, 2.5, 3.1, [2, 2, 3], { ses: 'cit', f: 1.1, p: 0.3 }); A(S.tak, 3.35, 3.8, [3, 2, 3], { ses: 'klak', f: 1.4, p: 0.3 }); A(S.y1, 4.0, 4.5, [1, 2, 3], { ses: 'tik', f: 1.2, p: 0.3 }); A(S.t2, 4.75, 5.3, [-3, 0, 3], { ses: 'cit', f: 1.25, p: -0.4 }); A(S.k, 5.5, 6.2, [0, 0, 6], { ses: 'klak', f: 0.9, sp: 1 }); A(S.s, 6.4, 7.3, [0, 0, 4], { ses: 'vida', sp: 14, vida: 0.4 });
  },
  yer(t) { // tırnakların geometrik konumu
    const LT = S.LT, th = cark(t), ko = kol(t), r1 = kalk(S.K1.al - th), r2 = kalk(S.K2.al + ko - th);
    const kon = (K, r, d) => { const c = Math.cos(d), s = Math.sin(d), pv = [K.piv[0] * c - K.piv[1] * s, K.piv[0] * s + K.piv[1] * c], Rp = Math.hypot(...pv), f = Math.atan2(-pv[1], -pv[0]), q = Math.acos(clamp((Rp * Rp + LT * LT - r * r) / (2 * Rp * LT), -1, 1)); return { pv, a: f - q }; };
    const a = kon(S.K1, r1, 0), b = kon(S.K2, r2, ko); S.a = a; S.b = b; S.t1.position.set(...a.pv, 0.13); S.t1.rotation.z = a.a; S.t2.position.set(...b.pv, 0.13); S.t2.rotation.z = b.a; S.c.rotation.z = th; S.k.rotation.z = S.kol0 ?? (S.kol0 = Math.atan2(b.pv[1], b.pv[0]));
    const u = [a.pv[0] + 0.75 * Math.cos(a.a) - 0.27 * -Math.sin(a.a) * -1, a.pv[1] + 0.75 * Math.sin(a.a) + 0.27 * Math.cos(a.a)], tk = S.tk ?? (S.tk = [u[0] - 0.95 * Math.sin(a.a), u[1] + 0.95 * Math.cos(a.a)]); S.tak.position.set(tk[0] - 0.2 * Math.sin(a.a) * 0, tk[1], -0.05); S.y1.position.set(...u, 0.13); S.y1.rotation.z = Math.atan2(tk[1] - u[1], tk[0] - u[0]) - Math.PI / 2; S.ym.scale.y = Math.hypot(tk[0] - u[0], tk[1] - u[1]);
  },
  update(t) { if (t < RUN) { this.yer(0); mo.guncelle(t); } else { mo.guncelle(t); this.yer(t); S.k.rotation.z = S.kol0 + kol(t); } },
  sfx() { const ev = mo.sesler(); let k1 = 0; for (let t = RUN; t < DUR; t += 1 / 1000) { const a = Math.floor((cark(t) + 1e-6) / P), b = Math.floor((cark(t) - kol(t) + 1e-6) / P); if (S._a !== undefined && a > S._a) ev.push({ t, type: 'clack', g: 0.6, f: 1.25, p: 0.25 }, { t, type: 'tick', g: 0.5, f: 0.9, p: 0.25 }); if (S._b !== undefined && b > S._b) ev.push({ t, type: 'snap', g: 0.6, f: 1.2, p: -0.25 }); S._a = a; S._b = b; } S._a = S._b = undefined; for (let k = 0; RUN + (k + 0.5) * TUR < DUR; k++) ev.push({ t: RUN + (k + 0.5) * TUR - 0.02, type: 'latch', g: 0.35, f: 1.2 }); return { dur: DUR, ev, beds: [{ kind: 'room', a: 0, b: DUR }] }; },
};
