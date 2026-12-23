// Zincir 1 — Domino spirali: bir bilye, sarmal boyunca ~150 domino, tam ortada zil.
import { THREE, TAU, chamferCyl, roundBox, clamp, lerp, ss, backOut } from '../studio.js';
import { TEMA, orb, renk, top3, V3, supur, torna, cift } from '../parca.js';
import { dunya, kutu, ky } from '../fizik.js';
const H = 1.1, W = 0.56, K = 0.15, AR = 0.47, R0 = 4.5, R1 = 1.75, PIT = 0.98, DUR = 11.5;
// eşit aralıklı spiral noktaları (dıştan içe)
const NK = []; { let a = 0, r = R0; while (r > R1) { NK.push([r * Math.cos(a), r * Math.sin(a), a]); const da = AR / r; a += da; r = R0 - PIT * a / TAU; } }
// merkeze doğru içe kıvrılan son taşlar + zilin yeri
let yn = Math.atan2(NK[NK.length - 1][1] - NK[NK.length - 2][1], NK[NK.length - 1][0] - NK[NK.length - 2][0]); for (let k = 0; k < 5; k++) { yn += 0.36; const [x, z] = NK[NK.length - 1]; NK.push([x + AR * Math.cos(yn), z + AR * Math.sin(yn), 0]); }
const ZL = [NK[NK.length - 1][0] + 1.02 * Math.cos(yn + 0.1), NK[NK.length - 1][1] + 1.02 * Math.sin(yn + 0.1)];
const N = NK.length, yon = i => { const p = NK[Math.max(0, i - 1)], q = NK[Math.min(N - 1, i + 1)]; return Math.atan2(q[1] - p[1], q[0] - p[0]); };
const S = { d: [] }; const RP = { a: [NK[0][0] - 0.2, 2.5, -4.1], b: [NK[0][0], 0.62, -0.75] };
export default {
  dur: DUR, fps: 30, fov: 26, motionBlur: 3, floorY: -0.3, ...TEMA.lacivert, arka: 0.7, exposure: 0.95,
  light: { key: 2.7, keyPos: [5, 12, 5], shadowR: 8 }, dof: { aperture: 0.0005, maxblur: 0.006 },
  fizik: { g: -34, dur: DUR, sim(D) {
    D.ekle({ tip: 's', p: [0, -0.15, 0], sekil: [kutu(14, 0.3, 14)], sur: 0.6, ses: 'domino' });
    NK.forEach(([x, z], i) => D.ekle({ ad: 'd' + i, tip: 'd', p: [x, H / 2, z], q: ky(-yon(i)), sekil: [kutu(K, H, W)], ro: 1, sur: 0.22, sek: 0.05, ses: 'domino', onc: 1, f: 0.8 + 0.7 * i / N, sg: 0.9, uyku: true }));
    const L = Math.hypot(RP.b[1] - RP.a[1], RP.b[2] - RP.a[2]), e = Math.atan2(RP.b[1] - RP.a[1], RP.b[2] - RP.a[2]);
    D.ekle({ tip: 's', p: RP.a.map((v, i) => (v + RP.b[i]) / 2), q: { x: Math.sin(-e / 2), y: 0, z: 0, w: Math.cos(-e / 2) }, sekil: [{ k: 'kutu', h: [0.4, 0.05, L / 2] }, { k: 'kutu', h: [0.04, 0.2, L / 2], p: [-0.4, 0.15, 0] }, { k: 'kutu', h: [0.04, 0.2, L / 2], p: [0.4, 0.15, 0] }], sur: 0.5 });
    D.top = D.ekle({ ad: 'top', tip: 'd', p: [RP.a[0], RP.a[1] + 0.45, RP.a[2] + 0.35], sekil: [{ k: 'top', r: 0.3 }], ro: 3, sur: 0.5, ses: 'knock', onc: 2, ccd: true, uyku: true });
    D.bekle(0.5, () => { D.top.b.wakeUp(); D.ses('tick', { f: 0.7 }); }); D.bekle(0.62, () => D.ses('roll', { d: 0.75, g: 0.8 }));
    D.zil = D.ekle({ ad: 'zil', tip: 's', p: [ZL[0], 0, ZL[1]], sekil: [{ k: 'sil', r: 0.62, h: 1.1, p: [0, 0.55, 0] }], ses: null });
    D.temas = (a, b, dv, D) => { if ((a.ad === 'zil' || b.ad === 'zil') && !D.olay.zil) { D.olay.zil = D.t; D.ses('bell', { g: 1.2 }); D.ses('knock', { g: 0.5, f: 1.6 }); D.ses('chime', { g: 0.6, t: D.t + 0.3 }); } };
  } },
  rapor(D) { const son = D.ad['d' + (N - 1)].kay; console.log('N', N, 'zil konum', ZL.map(v => v.toFixed(2)), 'en yakın taş', Math.min(...NK.slice(0, -2).map(p => Math.hypot(p[0] - ZL[0], p[1] - ZL[1]))).toFixed(2), 'zil', D.olay.zil, 'düşme', [0, 20, 60, 100, N - 1].map(i => dus(D, i).toFixed(2)).join(' ')); },
  cam(t) {
    const D = S.D; let i = 0; while (i < N - 1 && S.dt[i] < t) i++; // dalga başı (yumuşatılmış)
    const f = x => { let q = 0; while (q < N - 1 && S.dt[q] < x) q++; const a = q ? S.dt[q - 1] : 0, u = clamp((x - a) / Math.max(1e-3, S.dt[q] - a)), P = NK[Math.max(0, q - 1)], Q = NK[q]; return [lerp(P[0], Q[0], u), lerp(P[1], Q[1], u)]; };
    let hx = 0, hz = 0; for (let k = -6; k <= 6; k++) { const p = f(t + k * 0.09); hx += p[0] / 13; hz += p[1] / 13; } const g = 0.62 * (1 - ss((t - S.dt[N - 1] + 2.4) / 2.2));
    return orb({ tg: [hx * g, 0.3, hz * g], az: [[0, 0.75], [DUR, -0.5]], el: [[0, 0.5], [2.4, 0.62], [7, 1.0], [DUR, 1.02]], d: [[0, 21], [2.0, 23], [6, 35], [9, 40], [DUR, 43]] }, t);
  },
  async build(ctx) {
    const { mesh, group, M } = ctx, D = S.D = await dunya(this.fizik); S.dt = NK.map((_, i) => dus(D, i)); for (let i = 1; i < N; i++) S.dt[i] = Math.max(S.dt[i], S.dt[i - 1] + 1e-3);
    const tb = M.wood.clone(); tb.color.set(0x4a3a30); tb.clearcoat = 0.25; tb.map = tb.map.clone(); tb.map.repeat.set(0.09, 0.09); tb.map.offset.set(0.5, 0.5); const m = mesh(chamferCyl(5.6, 0.3, 0.1, 160), M.wood); m.position.y = -0.15; m.material = renk(M.blackSteel, 0x23262d);
    const g = roundBox(K, H, W, 0.05); NK.forEach((_, i) => { D.ad['d' + i].g = mesh(g, renk(M.plWhite, new THREE.Color().setHSL((0.58 + 0.85 * i / N) % 1, 0.88, 0.42), { clearcoat: 0.3 })); });
    D.top.g = mesh(top3(0.3), M.chrome); const L = Math.hypot(RP.b[1] - RP.a[1], RP.b[2] - RP.a[2]), e = Math.atan2(RP.b[1] - RP.a[1], RP.b[2] - RP.a[2]), r = group(); r.position.set(...RP.a.map((v, i) => (v + RP.b[i]) / 2)); r.rotation.x = -e; mesh(roundBox(0.8, 0.1, L, 0.03), M.gold, r); for (const s of [-1, 1]) mesh(roundBox(0.08, 0.4, L, 0.03), M.gold, r).position.set(s * 0.4, 0.15, 0); for (const [z, h] of [[-3.5, 2.05], [-1.6, 0.98]]) mesh(chamferCyl(0.12, h, 0.02, 24), M.gunmetal).position.set(RP.a[0] + 0.05, h / 2, z);
    const z = S.z = group(); z.position.set(ZL[0], 0, ZL[1]); mesh(chamferCyl(0.72, 0.4, 0.08, 64), M.plBlack, z).position.y = 0.2; const dm = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI / 2; dm.push([0.66 * Math.cos(a), 0.42 + 0.6 * Math.sin(a)]); } mesh(torna(dm, 72, false), cift(M.gold), z); mesh(chamferCyl(0.07, 0.14, 0.02, 24), M.chrome, z).position.y = 1.06;
    S.b = group(); S.b.position.set(ZL[0], 1.0, ZL[1]); mesh(chamferCyl(0.035, 1.7, 0.01, 16), M.chrome, S.b).position.y = 0.85; S.fl = mesh(new THREE.PlaneGeometry(1.1, 0.65, 20, 3), new THREE.MeshPhysicalMaterial({ color: 0xe8372c, side: THREE.DoubleSide, roughness: 0.55 }), S.b); S.fl.position.set(0.56, 1.35, 0); S.fp = S.fl.geometry.attributes.position.array.slice();
  },
  update(t) { const D = S.D; D.oyna(t); const x = t - (D.olay.zil ?? 99); S.z.rotation.z = x > 0 ? 0.05 * Math.sin(x * 60) * Math.exp(-x / 0.3) : 0; S.b.visible = x > 0.25; S.b.scale.setScalar(Math.max(0.01, backOut(clamp((x - 0.25) / 0.45), 2))); const pa = S.fl.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const q = S.fp[i * 3] + 0.55; pa.array[i * 3 + 2] = Math.sin(q * 5 - t * 8) * 0.1 * q; } pa.needsUpdate = true; S.fl.geometry.computeVertexNormals(); },
  sfx() { return { dur: DUR, ev: S.D.sesler(90), beds: [{ kind: 'room', a: 0, b: DUR }] }; },
};
function dus(D, i) { const k = D.ad['d' + i].kay; for (let n = 0; n < k.length / 7; n++) { const x = k[n * 7 + 3], z = k[n * 7 + 5]; if (1 - 2 * (x * x + z * z) < 0.96) return n / 120; } return D.dur; }
