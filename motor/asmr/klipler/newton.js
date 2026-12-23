// Zincir 6 — Newton beşiği domino dizisini başlatır: çarpma karşıya geçer, dominolar masayı dolaşır, zil çalar.
import { THREE, TAU, chamferCyl, roundBox, clamp, ss, backOut } from '../studio.js';
import { TEMA, orb, renk, top3, V3, torna, cift } from '../parca.js';
import { dunya, kutu, ky } from '../fizik.js';
const RB = 0.5, L = 4.4, YP = 5.1, G = 30, W0 = Math.sqrt(G / L), A0 = 0.72, T0 = 0.8, DUR = 9.5, NT = 5, X = i => (i - 2) * 2 * RB - 0.9, S = { b: [], ip: [] }, T1 = T0 + Math.PI / 2 / W0, YT = Math.PI / W0;
const aci = (i, t) => { if (i > 0 && i < NT - 1) { const x = t - T1; return x < 0 ? 0 : 0.012 * Math.sin(x * W0) * (1 - Math.exp(-x)); } if (t < T0) return i === 0 ? -A0 : 0; if (t < T1) return i === 0 ? -A0 * Math.cos((t - T0) * W0) : 0; const x = (t - T1) / YT, k = Math.floor(x), f = x - k, s = 0.9 ** (k + 1); return k % 2 === 0 ? (i === NT - 1 ? A0 * s * Math.sin(f * Math.PI) : 0) : (i === 0 ? -A0 * s * Math.sin(f * Math.PI) : 0); };
// domino yolu: yön açısı (xz düzleminde), dönüş yayları
const NK = [], H = 1.3, AR = 0.56; { let x = X(4) + 1.95, z = 0, y = 0; const it = (n, d) => { for (let i = 0; i < n; i++) { NK.push([x, z, y]); y += d; x += AR * Math.cos(y); z += AR * Math.sin(y); } }; const Q = TAU / 20; it(2, 0); it(5, Q); it(1, 0); it(5, Q); it(13, 0); it(5, -Q); it(5, -Q); it(13, 0); NK.y = y; NK.zl = [x + 0.5 * Math.cos(y), z + 0.5 * Math.sin(y)]; }
const N = NK.length;
export default {
  dur: DUR, fps: 30, fov: 26, motionBlur: 4, floorY: -0.42, ...TEMA.petrol, arka: 0.7, exposure: 0.98,
  light: { key: 2.7, keyPos: [5, 12, 7], target: [0.5, 1, 3], shadowR: 11.5 }, dof: { aperture: 0.0003, maxblur: 0.004 },
  fizik: { g: -32, dur: DUR, sim(D) {
    D.ekle({ tip: 's', p: [0, -0.2, 3], sekil: [kutu(24, 0.4, 24)], sur: 0.6, ses: 'domino' });
    NK.forEach(([x, z, y], i) => D.ekle({ ad: 'd' + i, tip: 'd', p: [x, H / 2, z], q: ky(-(i ? (y + NK[i - 1][2]) / 2 : y)), sekil: [kutu(0.18, H, 0.66)], sur: 0.22, sek: 0.05, ses: 'domino', onc: 1, f: 0.75 + 0.5 * i / N, uyku: true }));
    const k = D.ekle({ ad: 'k', tip: 'k', p: [X(4), YP - L, 0], sekil: [{ k: 'top', r: RB }], ses: 'domino' }); D.her = t => { const a = aci(4, t + 1 / 240); k.b.setNextKinematicTranslation({ x: X(4) + L * Math.sin(a), y: YP - L * Math.cos(a), z: 0 }); };
    D.ekle({ ad: 'zil', tip: 's', p: [NK.zl[0], 0.55, NK.zl[1]], sekil: [{ k: 'sil', r: 0.62, h: 1.1 }] }); D.temas = (a, b) => { if ((a.ad === 'zil' || b.ad === 'zil') && !D.olay.zil) { D.olay.zil = D.t; D.ses('bell', { g: 1.2 }); D.ses('chime', { t: D.t + 0.3, g: 0.6 }); } };
  } },
  rapor(D) { console.log('N', N, JSON.stringify(D.olay), 'zil yeri', NK.zl, 'x sınır', Math.min(...NK.map(p => p[0])), Math.max(...NK.map(p => p[0]))); },
  cam(t) { const z = S.D.olay.zil ?? 8; return orb({ tg: [[0, [-1.6, 2.7, 0]], [T1, [-0.6, 2.4, 0]], [T1 + 0.7, [0.8, 1.9, 0.3]], [z - 0.2, [0.7, 1.5, 3.0]], [DUR, [0.5, 1.8, 2.6]]], az: [[0, -0.42], [T1 + 0.7, 0.28], [z, -0.15], [DUR, -0.4]], el: [[0, 0.16], [T1 + 0.7, 0.3], [z, 0.58], [DUR, 0.5]], d: [[0, 27], [T1 + 0.7, 28], [z, 47], [DUR, 50]] }, t); },
  async build(ctx) {
    const { mesh, group, M } = ctx, D = S.D = await dunya(this.fizik);
    const tb = mesh(roundBox(14.4, 13.2, 0.4, 0.8), renk(M.blackSteel, 0x262a31)); tb.rotation.x = -Math.PI / 2; tb.position.set(0.5, -0.2, 3.4);
    const CX = X(2), GX = 2.9; for (const z of [-1.3, 1.3]) { for (const s of [-1, 1]) mesh(chamferCyl(0.11, YP + 0.1, 0.03, 32), M.gold).position.set(CX + s * GX, YP / 2, z); mesh(chamferCyl(0.11, 2 * GX + 0.2, 0.03, 32, 'x'), M.gold).position.set(CX, YP + 0.1, z); } for (const s of [-1, 1]) { mesh(chamferCyl(0.09, 2.6, 0.02, 24, 'z'), M.gold).position.set(CX + s * GX, YP + 0.1, 0); mesh(chamferCyl(0.28, 0.14, 0.03, 32), M.gold).position.set(CX + s * GX, 0.05, 1.3); mesh(chamferCyl(0.28, 0.14, 0.03, 32), M.gold).position.set(CX + s * GX, 0.05, -1.3); }
    const len = Math.hypot(L, 1.3), ig = new THREE.CylinderGeometry(0.016, 0.016, len, 8); for (let i = 0; i < NT; i++) { const g = group(); g.position.set(X(i), YP, 0); mesh(top3(RB, 72), M.chrome, g).position.y = -L; for (const s of [-1, 1]) { const m = mesh(ig, M.steel, g); m.position.set(0, -L / 2, s * 0.65); m.rotation.x = -s * Math.atan2(1.3, L); } S.b.push(g); }
    // tutucu kol
    S.tt = group(); const hx = X(0) + L * Math.sin(-A0) - RB, hy = YP - L * Math.cos(A0); S.tt.position.set(hx - 0.9, hy - 1.4, 0); mesh(roundBox(0.2, 1.75, 0.3, 0.06), M.anoRed, S.tt).position.set(0.78, 0.95, 0); mesh(roundBox(0.95, 0.2, 0.3, 0.06), M.anoRed, S.tt).position.set(0.4, 0.05, 0); mesh(chamferCyl(0.16, 0.5, 0.03, 32, 'z'), M.chrome, S.tt); mesh(roundBox(0.35, hy - 1.4, 0.5, 0.06), M.gunmetal).position.set(hx - 0.9, (hy - 1.4) / 2, -0.5);
    const g = roundBox(0.18, H, 0.66, 0.06); NK.forEach((_, i) => { D.ad['d' + i].g = mesh(g, renk(M.plWhite, new THREE.Color().setHSL(0.5 - 0.5 * i / N, 0.82, 0.45), { clearcoat: 0.3 })); });
    const z = S.z = group(); z.position.set(NK.zl[0], 0, NK.zl[1]); mesh(chamferCyl(0.72, 0.4, 0.08, 64), M.plBlack, z).position.y = 0.2; const dm = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI / 2; dm.push([0.66 * Math.cos(a), 0.42 + 0.6 * Math.sin(a)]); } mesh(torna(dm, 72, false), cift(M.gold), z); mesh(chamferCyl(0.07, 0.14, 0.02, 24), M.chrome, z).position.y = 1.06;
  },
  update(t) { const D = S.D; D.oyna(t); S.b.forEach((b, i) => { b.rotation.z = aci(i, t); }); S.tt.rotation.z = 1.25 * ss((t - T0 + 0.04) / 0.16); const x = t - (D.olay.zil ?? 99); S.z.rotation.z = x > 0 ? 0.05 * Math.sin(x * 60) * Math.exp(-x / 0.3) : 0; },
  sfx() { const ev = S.D.sesler(80); ev.push({ t: T0 - 0.02, type: 'snap', g: 0.7, f: 0.8 }); for (let k = 0; T1 + k * YT < DUR; k++) ev.push({ t: T1 + k * YT, type: 'ding', g: 0.4 * 0.93 ** k, f: 1.7, p: k % 2 ? 0.3 : -0.3 }, { t: T1 + k * YT, type: 'tick', g: 1.0 * 0.93 ** k, f: 0.8 }); return { dur: DUR, ev, beds: [{ kind: 'room', a: 0, b: DUR }] }; },
};
