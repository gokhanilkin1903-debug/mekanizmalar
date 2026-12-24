// Zincir 13 — Mıknatıslı hızlandırıcı: her durakta mıknatıs bilyeyi çeker, ucundaki bilye daha hızlı fırlar; sonunda kutu kulesi uçar.
import { THREE, TAU, chamferCyl, roundBox, clamp, lerp, ss } from '../studio.js';
import { TEMA, orb, renk, top3, V3, torna, cift } from '../parca.js';
import { dunya, kutu } from '../fizik.js';
const DUR = 10.5, RB = 0.34, Y = 1.35, KM = 0.9, NS = 6, ARA = 4.6, Z0 = 13, ZM = k => Z0 - 2.6 - k * ARA, S = { b: [], m: [] };
// v[k]: k. durağa varış hızı
const IV = [0.95, 0.78, 0.6, 0.44, 0.3], V = [1.6, ...IV.map(q => (ARA - KM - 6 * RB) / q), 15], T = [0.75 + (2.6 - KM / 2 - RB) / V[0]]; IV.forEach(q => T.push(T[T.length - 1] + q));
const ZT = ZM(NS - 1) - 6.4, TV = T[NS - 1] + (ZM(NS - 1) - KM / 2 - 5 * RB - (ZT + 1.6)) / V[NS]; // serbest bırakılış
const KT = []; { const n = 5, w = 0.92, h = 1.12; for (let r = 0; r < n; r++) for (let i = 0; i < n - r; i++) KT.push([(i - (n - r - 1) / 2) * w, 0.75 + h / 2 + r * h, r]); }
export default {
  dur: DUR, fps: 30, fov: 27, motionBlur: 4, floorY: 0, floorSize: 120, floorCenter: [0, -6], ...TEMA.lacivert, arka: 0.6, exposure: 1.0,
  light: { key: 2.7, keyPos: [-8, 14, 6], target: [0, 1, -4], shadowR: 20 }, dof: { aperture: 0.0002, maxblur: 0.003 }, bloom: { strength: 0.32, radius: 0.6, threshold: 0.9 },
  fizik: { g: -22, dur: DUR, sim(D) {
    D.ekle({ tip: 's', p: [0, -0.5, 0], sekil: [kutu(80, 1, 80)], sur: 0.7, ses: 'clack', f: 0.7 }); D.ekle({ tip: 's', p: [0, 0.375, ZT], sekil: [kutu(5.4, 0.75, 1.4)], sur: 0.6, ses: 'knock' }); D.ekle({ tip: 's', p: [0, 4, ZT - 7], sekil: [kutu(26, 12, 0.5)], sur: 0.5 });
    KT.forEach(([x, y, r], i) => D.ekle({ ad: 'k' + i, tip: 'd', p: [x, y, ZT], sekil: [{ k: 'sil', r: 0.44, h: 1.1 }], ro: 0.25, sur: 0.5, sek: 0.25, sonum: 0.15, ses: 'clack', onc: 1, sg: 0.9, f: 1.2 + 0.1 * r, uyku: true }));
    const b = D.ekle({ ad: 'b', tip: 'd', p: [0, Y, ZT + 1.6], sekil: [{ k: 'top', r: RB }], ro: +(globalThis.process?.env?.RO ?? 16), sur: 0.4, sek: 0.3, ses: 'clack', onc: 2, f: 0.8, sg: 1, uyku: true, ccd: true }); D.bekle(TV - 0.05, () => KT.forEach((_, i) => D.ad['k' + i].b.wakeUp())); D.bekle(TV, () => { b.b.wakeUp(); b.b.setLinvel({ x: 0.3, y: +(globalThis.process?.env?.VY ?? 5), z: -V[NS] * 1.15 }, true); });
    D.temas = (a, c) => { const n = [a.ad, c.ad]; if (!D.olay.vur && n.includes('b') && n.some(q => q?.[0] === 'k')) { D.olay.vur = D.t; D.ses('boom', { g: 0.8, f: 1.3 }); D.ses('crack', { g: 0.5 }); } };
  } },
  rapor(D) { let n = 0; KT.forEach((q, i) => { const k = D.ad['k' + i].kay, m = k.length - 7; if (Math.hypot(k[m] - q[0], k[m + 1] - q[1], k[m + 2] - ZT) > 0.5) n++; }); console.log(JSON.stringify(D.olay), 'hızlar', V.map(v => v.toFixed(1)).join(' '), 'anlar', T.map(v => v.toFixed(2)).join(' '), 'TV', TV.toFixed(2), 'uçan kutu', n, '/', KT.length); },
  cam(t) { const v = S.D.olay.vur ?? TV; return orb({ tg: [[0, [0, 1.2, Z0 - 2]], [T[0], [0, 1.2, ZM(0) - 1]], [T[2], [0, 1.2, ZM(2) - 1.4]], [v, [0, 2.2, ZT + 1.5]], [DUR, [0, 2.0, ZT - 0.6]]], az: [[0, 0.75], [T[1], 0.95], [v, 0.62], [DUR, 0.2]], el: [[0, 0.3], [v, 0.24], [DUR, 0.26]], d: [[0, 14], [T[1], 17], [v, 27], [v + 1.6, 33], [DUR, 36]] }, t); },
  async build(ctx) {
    const { mesh, group, M } = ctx, D = S.D = await dunya(this.fizik), uz = Z0 + 0.8 - (ZM(NS - 1) - 3.2), zc = Z0 + 0.8 - uz / 2;
    mesh(roundBox(1.5, 0.22, uz, 0.06), M.blackSteel).position.set(0, Y - RB - 0.22, zc); for (const s of [-1, 1]) mesh(roundBox(0.12, 0.34, uz, 0.04), M.gold).position.set(s * 0.44, Y - RB + 0.05, zc); for (let z = Z0; z > ZM(NS - 1) - 3; z -= 3.6) mesh(chamferCyl(0.22, Y - RB - 0.3, 0.04, 32), M.gunmetal).position.set(0, (Y - RB - 0.3) / 2, z - 0.6);
    for (let k = 0; k < NS; k++) { const g = group(); g.position.set(0, Y, ZM(k)); const c = new THREE.Color().setHSL(0.58 - 0.58 * k / (NS - 1), 0.9, 0.5); mesh(roundBox(0.95, 0.95, KM, 0.07), M.chrome, g); const e = new THREE.MeshStandardMaterial({ color: c.clone().multiplyScalar(0.25), emissive: c, emissiveIntensity: 0.35 }); mesh(roundBox(1.04, 1.04, 0.3, 0.05), e, g); mesh(roundBox(1.25, 0.2, 1.1, 0.05), M.gunmetal, g).position.y = -0.52; S.m.push(e); for (let j = 0; j < 3; j++) { const b = mesh(top3(RB, 48), M.chrome); S.b.push({ b, k, j }); } }
    S.il = mesh(top3(RB, 48), M.chrome); D.ad.b.g = mesh(top3(RB, 48), M.chrome);
    S.tt = group(); S.tt.position.set(0, Y + 0.45, Z0 - 0.42); mesh(roundBox(0.7, 0.14, 0.2, 0.04), M.anoRed, S.tt); mesh(roundBox(0.14, 0.9, 0.14, 0.03), M.anoRed, S.tt).position.y = -0.3;
    mesh(roundBox(5.4, 0.75, 1.4, 0.08), M.wood).position.set(0, 0.375, ZT); const kg = torna([[0, -0.55], [0.38, -0.55], [0.44, -0.48], [0.44, 0.48], [0.38, 0.55], [0.34, 0.5], [0, 0.5]], 48), R = [0xe8443a, 0xf08a2c, 0xf6c22e, 0x2fb36a, 0x2f7fe6]; KT.forEach(([x, y, r], i) => { const g = group(); mesh(kg, M.brushed, g); mesh(new THREE.CylinderGeometry(0.447, 0.447, 0.8, 48, 1, true), renk(M.anoRed, R[r]), g); D.ad['k' + i].g = g; });
  },
  update(t) {
    const D = S.D; D.oyna(t); D.ad.b.g.visible = t >= TV; const ye = (z0, z1, t0, t1) => { const u = clamp((t - t0) / (t1 - t0)); return lerp(z0, z1, u * 0.8 + 0.2 * u ** 4); };
    // ilk bilye
    const z0 = Z0, zv = ZM(0) + KM / 2 + RB; S.il.position.set(0, Y, t < 0.75 ? z0 : ye(z0, zv, 0.75, T[0])); S.il.rotation.x = -S.il.position.z / RB; S.tt.position.y = Y + 0.45 + 0.7 * ss((t - 0.55) / 0.15);
    S.b.forEach(({ b, k, j }) => { const dz = ZM(k) - KM / 2 - RB - j * 2 * RB; let z = dz; b.visible = true; if (j === 2 && t > T[k]) { if (k < NS - 1) z = ye(dz, ZM(k + 1) + KM / 2 + RB, T[k], T[k + 1]); else { z = dz - (t - T[k]) * V[NS]; b.visible = t < TV; } } b.position.set(0, Y, z); b.rotation.x = -z / RB; });
    S.m.forEach((e, k) => { const x = t - T[k]; e.emissiveIntensity = x > 0 ? 0.9 + 4 * Math.exp(-x / 0.18) : 0.35; });
  },
  sfx() { const ev = S.D.sesler(120), P = [1, 1.125, 1.25, 1.5, 1.667, 2]; ev.push({ t: 0.6, type: 'tick', g: 0.8 }, { t: 0.75, type: 'roll', d: T[0] - 0.75, g: 0.7 }); T.forEach((t, k) => { ev.push({ t, type: 'ding', g: 0.35, f: 0.9 * P[k] }, { t, type: 'clack', g: 0.95, f: 1 + 0.12 * k }, { t, type: 'snap', g: 0.6, f: 1 + 0.1 * k }, { t, type: 'whoosh', d: Math.max(0.25, (T[k + 1] ?? TV) - t), g: 0.25 + 0.07 * k }); }); ev.push({ t: (S.D.olay.vur ?? TV) + 2.6, type: 'chime', g: 0.6 }); return { dur: DUR, ev, beds: [{ kind: 'room', a: 0, b: DUR }] }; },
};
