// Zincir 2 — Minik domino devi devirir: her taş bir öncekinin 1,3 katı; sonuncusu gonga çarpar.
import { THREE, TAU, chamferCyl, roundBox, clamp, lerp, ss } from '../studio.js';
import { TEMA, orb, renk, top3, V3, torna, cift } from '../parca.js';
import { dunya, kutu } from '../fizik.js';
const N = 13, Q = 1.3, H0 = 0.34, DUR = 10.5, B = [], S = {}; { let z = 6.6; for (let i = 0; i < N; i++) { const h = H0 * Q ** i; B.push({ h, w: h * 0.52, k: h * 0.13, z }); z -= h * 0.13 / 2 + h * 0.5 + h * Q * 0.13 / 2; } }
const SON = B[N - 1], GZ = SON.z - SON.h * 0.86, GY = 5.6, GR = 3.1;
export default {
  dur: DUR, fps: 30, fov: 30, motionBlur: 3, floorY: 0, ...TEMA.bordo, arka: 0.7, exposure: 0.95, floorSize: 110, floorCenter: [0, -8],
  light: { key: 2.7, keyPos: [9, 16, 9], target: [0, 2, -7], shadowR: 20 }, dof: { aperture: 0.00025, maxblur: 0.005 },
  fizik: { g: -46, dur: DUR, sim(D) {
    D.ekle({ tip: 's', p: [0, -0.5, 0], sekil: [kutu(80, 1, 80)], sur: 0.8, ses: 'thud', sg: 0.5 });
    B.forEach((b, i) => D.ekle({ ad: 'd' + i, tip: 'd', p: [0, b.h / 2, b.z], sekil: [kutu(b.w, b.h, b.k)], sur: 0.35, sek: 0.02, uyku: true }));
    D.top = D.ekle({ ad: 'top', tip: 'd', p: [0, 0.71, 8.1], sekil: [{ k: 'top', r: 0.13 }], ro: 4, sur: 0.5, uyku: true });
    const e = Math.atan2(0.55, 1.35); D.ekle({ tip: 's', p: [0, 0.27, 7.62], q: { x: Math.sin(e / 2) * -1, y: 0, z: 0, w: Math.cos(e / 2) }, sekil: [{ k: 'kutu', h: [0.2, 0.03, 0.75] }] });
    D.bekle(1.0, () => { D.top.b.wakeUp(); D.ses('roll', { d: 0.5, g: 0.35 }); });
    D.ekle({ ad: 'gong', tip: 's', p: [0, GY, GZ], sekil: [{ k: 'kutu', h: [GR * 0.8, GR * 0.8, 0.12] }] });
    D.temas = (a, b, dv, D) => { const ia = a.ad?.[0] === 'd' ? +a.ad.slice(1) : -1, ib = b.ad?.[0] === 'd' ? +b.ad.slice(1) : -1; const gg = a.ad === 'gong' || b.ad === 'gong';
      if (gg && !D.olay.gong) { D.olay.gong = D.t; D.ses('bell', { g: 1.6, f: 0.2 }); D.ses('bell', { g: 0.8, f: 0.333 }); D.ses('thud', { g: 1.2, f: 0.7 }); D.ses('clack', { g: 0.6, f: 0.5 }); }
      else if (ia >= 0 && ib >= 0) { const k = 'v' + Math.max(ia, ib); if (!D.olay[k]) { D.olay[k] = D.t; const i = Math.max(ia, ib), f = 1.7 * 0.84 ** i; D.ses('domino', { g: 0.5 + 0.05 * i, f }); if (i > 5) D.ses('knock', { g: 0.1 * (i - 4), f: 1.6 * 0.86 ** (i - 5) }); if (i > 8) D.ses('thud', { g: 0.2 * (i - 8), f: 1.3 * 0.9 ** (i - 8) }); } }
    };
  } },
  rapor(D) { console.log(JSON.stringify(D.olay)); },
  cam(t) { const o = S.D.olay, x = t - (o.gong ?? 99), sar = x > 0 ? 0.16 * Math.exp(-x / 0.22) : 0; const c = orb({ tg: [[0, [0, 0.35, 6.9]], [1.4, [0, 0.35, 6.5]], [2.6, [0, 1.6, 3.0]], [4.1, [0, 3.6, -6]], [5.6, [0, 4.6, -11]], [DUR, [0, 4.8, -11.5]]], az: [[0, 0.85], [3.9, 0.62], [5.8, 0.5], [DUR, 0.36]], el: [[0, 0.24], [3.9, 0.2], [DUR, 0.18]], d: [[0, 6.5], [1.4, 7.5], [2.6, 18], [4.1, 38], [5.8, 50], [DUR, 54]] }, t); c.pos[0] += sar * Math.sin(t * 71); c.pos[1] += sar * Math.sin(t * 93); return c; },
  async build(ctx) {
    const { mesh, group, M } = ctx, D = S.D = await dunya(this.fizik);
    B.forEach((b, i) => { const g = roundBox(b.w, b.h, b.k, b.h * 0.035, 5), r = group(); mesh(g, renk(M.plWhite, new THREE.Color().setHSL(0.13 - 0.13 * i / (N - 1), 0.82, lerp(0.56, 0.45, i / N)), { clearcoat: 0.7 }), r); // çizgi + noktalar
      for (const s of [-1, 1]) { const c = mesh(roundBox(b.w * 0.74, b.h * 0.014, 0.01 * b.h, 0.004 * b.h), M.plWhite, r); c.position.z = s * (b.k / 2); for (const [x, y] of i % 2 ? [[-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]] : [[-1, 1], [1, -1], [0, 0]]) for (const u of [-1, 1]) { const n = mesh(chamferCyl(b.h * 0.034, b.h * 0.012, b.h * 0.003, 24, 'z'), M.plWhite, r); n.position.set(x * b.w * 0.26, u * b.h * 0.25 + y * b.h * 0.12, s * b.k / 2); } } D.ad['d' + i].g = r; });
    D.top.g = mesh(top3(0.13, 36), M.chrome); const e = Math.atan2(0.55, 1.35), rp = mesh(roundBox(0.4, 0.06, 1.5, 0.02), M.gold); rp.position.set(0, 0.27, 7.62); rp.rotation.x = -e;  mesh(chamferCyl(0.05, 0.4, 0.01, 16), M.gunmetal).position.set(0, 0.2, 8.0);
    // gong + çerçeve
    const f = GZ - 0.05; for (const s of [-1, 1]) { mesh(chamferCyl(0.28, 10.4, 0.05, 40), M.plRed).position.set(s * 4.1, 5.2, f); mesh(roundBox(1.4, 0.5, 2.6, 0.12), M.blackSteel).position.set(s * 4.1, 0.25, f); mesh(top3(0.42), M.gold).position.set(s * 4.1, 10.6, f); } mesh(chamferCyl(0.25, 8.6, 0.05, 40, 'x'), M.plRed).position.set(0, 10.0, f);
    S.g = group(); S.g.position.set(0, 10.0, f); for (const s of [-1, 1]) mesh(chamferCyl(0.045, 2.0, 0.01, 12), M.steel, S.g).position.set(s * 1.4, -1.0, 0); const pr = [[0, 0.22], [0.75, 0.2], [0.95, 0.05], [2.75, 0.05], [2.95, -0.05], [3.1, -0.3], [3.02, -0.3], [2.85, -0.12], [2.7, -0.03], [0.9, -0.03], [0.7, 0.1], [0, 0.12]]; const gg = mesh(torna(pr, 128, false), cift(M.gold), S.g); gg.rotation.x = Math.PI / 2; gg.position.y = GY - 10.0;
  },
  update(t) { S.D.oyna(t); const x = t - (S.D.olay.gong ?? 99); S.g.rotation.x = x > 0 ? 0.24 * Math.sin(x * 3.6) * Math.exp(-x / 2.2) + 0.012 * Math.sin(x * 120) * Math.exp(-x / 0.5) : 0; },
  sfx() { return { dur: DUR, ev: S.D.sesler(60), beds: [{ kind: 'room', a: 0, b: DUR }], wet: 0.3 }; },
};
