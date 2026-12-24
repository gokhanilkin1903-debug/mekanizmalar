// Zincir 17 — Domino çiçeği: ortaya düşen tek bilye 180 beyaz dominoyu dışa doğru devirir, gizli renkler açılır.
import { THREE, TAU, chamferCyl, roundBox, clamp, ss } from '../studio.js';
import { TEMA, orb, renk, top3, torna, V3 } from '../parca.js';
import { dunya, kutu, ky } from '../fizik.js';
const DUR = 7.2, NS = 20, NR = 9, R0 = 1.75, DR = 0.56, H = 0.98, T = 0.13, RB = 0.62, TD = 1.35, S = {}, ran = j => R0 + j * DR, gen = r => 2 * (r - T) * Math.tan(Math.PI / NS) - 0.05;
export default {
  dur: DUR, fps: 30, fov: 26, motionBlur: 3, floorY: 0, floorSize: 110, ...TEMA.mor, arka: 0.3, exposure: 0.8, bloom: { strength: 0.12, radius: 0.5, threshold: 0.95 },
  light: { key: 1.35, keyPos: [-6, 14, 7], target: [0, 0, 0], shadowR: 10 }, dof: { aperture: 0.0002, maxblur: 0.003 },
  fizik: { g: -11, dur: DUR, sim(D) {
    D.ekle({ tip: 's', p: [0, -0.5, 0], sekil: [kutu(60, 1, 60)], sur: 0.8, ses: 'domino', f: 0.7 }); D.it = [];
    for (let s = 0; s < NS; s++) { const a = s * TAU / NS, q = ky(a); D.it.push({ a, c: D.ekle({ tip: 'k', p: [0, -3, 0], q, sekil: [kutu(0.36, 0.3, 0.3)], sur: 0.2 }) }); for (let j = 0; j < NR; j++) { const r = ran(j); D.ekle({ ad: `d${s}_${j}`, tip: 'd', p: [r * Math.sin(a), H / 2 + 0.001, r * Math.cos(a)], q, sekil: [kutu(gen(r), H, T)], sur: 0.3, sek: 0.02, ro: 1 / gen(r), ses: 'domino', onc: 1, sg: 0.6, f: 1.5 - 0.09 * j, uyku: true }); } }
    D.her = t => { const u = ss((t - TD) / 0.32), r = 0.95 + 0.62 * u; D.it.forEach(({ a, c }) => c.b.setNextKinematicTranslation({ x: r * Math.sin(a), y: 0.68, z: r * Math.cos(a) })); };
    D.bekle(TD, () => { D.ses('thud', { g: 1, f: 0.9 }); D.ses('boom', { g: 0.5, f: 1.5 }); D.ses('clack', { g: 0.7 }); });
  } },
  rapor(D) { let n = 0, son = 0; for (let s = 0; s < NS; s++) for (let j = 0; j < NR; j++) { const k = D.ad[`d${s}_${j}`].kay, m = k.length - 7; if (k[m + 1] < 0.6 * H / 2 + 0.05) n++; for (let q = 0; q < k.length / 7; q++) if (k[q * 7 + 1] < 0.35) { son = Math.max(son, q / 120); break; } } console.log('devrilen', n, '/', NS * NR, 'son', son); },
  cam: t => orb({ tg: [[0, [0, 0.8, 0]], [TD, [0, 0.8, 0]], [4, [0, 0, 0]], [DUR, [0, 0, 0]]], az: [[0, 0.6], [TD, 0.4], [4.4, 0.05], [DUR, -0.35]], el: [[0, 0.4], [TD, 0.52], [4.0, 1.2], [DUR, 1.38]], d: [[0, 30], [TD, 34], [4.0, 60], [DUR, 56]] }, t),
  async build(ctx) {
    const { mesh, group, M } = ctx, D = S.D = await dunya(this.fizik);
    // merkez: bilye çanağı, 20 itici
    mesh(chamferCyl(0.72, 0.45, 0.08, 80), M.blackSteel).position.y = 0.22; S.c = group(); mesh(torna([[0, 0.02], [0.5, 0.1], [0.66, 0.24], [0.8, 0.24], [0.86, 0.16], [0.86, 0], [0, 0]], 96), M.gold, S.c); D.it.forEach(({ c }) => { c.g = group(); mesh(roundBox(0.2, 0.24, 0.5, 0.05), M.chrome, c.g); mesh(roundBox(0.1, 0.1, 0.9, 0.03), M.brushed, c.g).position.z = -0.4; });
    S.b = mesh(top3(RB, 72), M.chrome);
    for (let j = 0; j < NR; j++) { const w = gen(ran(j)), ge = roundBox(w, H, T, 0.04, 3), n = ge.attributes.normal, I = ge.index ? [...ge.index.array] : [...Array(n.count).keys()], ar = [], on = []; for (let q = 0; q < I.length; q += 3) (I.slice(q, q + 3).every(v => n.getZ(v) < -0.9) ? ar : on).push(I[q], I[q + 1], I[q + 2]); ge.setIndex([...on, ...ar]); ge.clearGroups(); ge.addGroup(0, on.length, 0); ge.addGroup(on.length, ar.length, 1);
      for (let s = 0; s < NS; s++) { const c = new THREE.Color().setHSL((0.95 + 0.075 * j + (s % 2 ? 0.045 : 0)) % 1, 0.86, s % 2 ? 0.42 : 0.34); D.ad[`d${s}_${j}`].g = mesh(ge, [M.plWhite, renk(M.plWhite, c, { clearcoat: 0, roughness: 0.85, envMapIntensity: 0.55 })]); } }
  },
  update(t) { S.D.oyna(t); const u = t - TD, g = 24, h = 0.86 + RB - 0.12; const cy = 0.62 - 0.28 * ss(u / 0.12); S.c.position.y = cy; const y0 = cy + 0.1 + RB; let y = y0; if (u < 0) y = 0.62 + 0.1 + RB + 0.5 * g * u * u; else { let v = u - 0.12, A = 1.3, P = 0.62; for (let i = 0; i < 5; i++) { if (v < 0) break; if (v < P) { y = y0 + 4 * A * (v / P) * (1 - v / P); break; } v -= P; A *= 0.3; P *= 0.55; } } S.b.position.set(0, Math.min(y, 16), 0); },
  sfx() { const ev = S.D.sesler(150), P = [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5, 3]; ev.push({ t: TD - 0.8, type: 'whoosh', d: 0.8, g: 0.6 }, { t: TD + 0.74, type: 'ding', g: 0.3 }, { t: TD + 1.08, type: 'ding', g: 0.15 }); for (let j = 0; j < NR; j++) ev.push({ t: TD + 0.35 + j * 0.2, type: 'marimba', g: 0.45, f: P[j] * 0.5 }); ev.push({ t: 3.75, type: 'chime', g: 0.8 }); [1, 1.25, 1.5, 2].forEach((f, i) => ev.push({ t: 3.75 + i * 0.12, type: 'cam', g: 0.4, f })); return { dur: DUR, ev, beds: [{ kind: 'room', a: 0, b: DUR }], wet: 0.26 }; },
};
