// Zincir 11 — Gizli resim: 300 beyaz domino devrilince arkalarındaki renkler dev bir gülen yüze dönüşür.
import { THREE, TAU, chamferCyl, roundBox, clamp } from '../studio.js';
import { TEMA, orb, renk, top3, V3 } from '../parca.js';
import { dunya, kutu, kz } from '../fizik.js';
const DUR = 11.5, NX = 15, NZ = 20, DX = 0.72, DZ = 0.6, H = 1.12, W = 0.66, T = 0.14, RB = 0.42, S = {};
const px = i => (i - (NX - 1) / 2) * DX, pz = j => -((NZ - 1) / 2) * DZ + j * DZ, ZP = pz(0) - 0.95;
// resim: gülen yüz (ekran oranı düzeltilmiş); j=0 arkada = resmin üstü
const boya = (i, j) => { const x = px(i) / 5.0, y = (pz(NZ - 1 - j) - 0.0) / 5.15, r = Math.hypot(x, y); if (r > 0.99) return 0x2f7fe6; if (Math.abs(Math.abs(x) - 0.36) < 0.13 && y > 0.12 && y < 0.55) return 0x17181c; const g = Math.hypot(x, y + 0.02); if (y < -0.12 && g > 0.5 && g < 0.735) return 0x17181c; if (Math.abs(Math.abs(x) - 0.72) < 0.1 && y < 0.1 && y > -0.12) return 0xf0644a; return 0xffc21f; };
export default {
  dur: DUR, fps: 30, fov: 27, motionBlur: 3, floorY: 0, floorSize: 110, ...TEMA.bordo, arka: 0.25, exposure: 0.86,
  bloom: { strength: 0.1, radius: 0.5, threshold: 0.95 }, light: { key: 1.55, keyPos: [-6, 14, 6], target: [0, 0, 0], shadowR: 11 }, dof: { aperture: 0.0002, maxblur: 0.003 },
  fizik: { g: +(globalThis.process?.env?.GG ?? -10), dur: DUR, sim(D) {
    D.ekle({ tip: 's', p: [0, -0.5, 0], sekil: [kutu(60, 1, 60)], sur: 0.7, ses: 'domino', f: 0.7 });
    const b = D.ekle({ ad: 'b', tip: 'k', p: [0, RB + 1.05, ZP - 3.4], sekil: [{ k: 'top', r: RB }], ses: 'knock' }); D.her = t => { const u = clamp((t - 0.6) / 0.75), z = ZP - 3.4 + 3.2 * u * u; b.b.setNextKinematicTranslation({ x: 0, y: RB + 0.95 * (1 - u) ** 1.2 + 0.1 + (u >= 1 ? 0 : 0), z }); };
    D.bekle(0.6, () => { D.ses('tick', { f: 0.7 }); D.ses('roll', { d: 0.75, g: 0.8 }); }); D.bekle(1.33, () => { D.ses('knock', { g: 1, f: 0.8 }); D.ses('thud', { g: 0.5 }); });
    D.ekle({ ad: 'pl', tip: 'd', p: [0, 0.75, ZP], sekil: [kutu(NX * DX + 0.1, 1.5, 0.2)], ro: 1.2, sur: 0.4, sek: 0.02, ses: 'domino', onc: 2, f: 0.45, sg: 1.2, uyku: true });
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) D.ekle({ ad: `d${j}_${i}`, tip: 'd', p: [px(i), H / 2, pz(j)], sekil: [kutu(W, H, T)], sur: +(globalThis.process?.env?.SU ?? 0.18), sek: 0.03, ses: 'domino', onc: 1, sg: 0.5, f: 0.85 + 0.035 * j, uyku: true });
  } },
  rapor(D) { let n = 0, son = 0; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = D.ad[`d${j}_${i}`].kay, m = k.length - 7; if (k[m + 1] < H * 0.42) n++; else console.log('ayakta', j, i, k[m + 1]); if (j === NZ - 1) for (let q = 0; q < k.length / 7; q++) if (k[q * 7 + 1] < H * 0.4) { son = Math.max(son, q / 120); break; } } console.log('devrilen', n, '/', NX * NZ, 'son', son); },
  cam: t => orb({ tg: [[0, [0, 0.8, -4.2]], [1.4, [0, 0.6, -3.2]], [4.2, [0, 0.2, 0.2]], [6.2, [0, 0, 0.1]], [DUR, [0, 0, 0.1]]], az: [[0, 0.55], [4.2, 0.12], [6.4, 0], [DUR, -0.06]], el: [[0, 0.32], [1.4, 0.42], [4.2, 0.95], [6.6, 1.4], [DUR, 1.44]], d: [[0, 21], [1.4, 25], [4.2, 38], [6.6, 44], [DUR, 42]] }, t),
  async build(ctx) {
    const { mesh, group, M } = ctx, D = S.D = await dunya(this.fizik); D.ad.b.g = mesh(top3(RB, 56), M.chrome);
    { const a = V3(0, 1.07, ZP - 3.9), b = V3(0, 0.1, ZP - 0.75), L = a.distanceTo(b), g = group(); g.position.copy(a).add(b).multiplyScalar(0.5); g.rotation.x = Math.atan2(a.y - b.y, b.z - a.z); mesh(roundBox(1.0, 0.1, L, 0.04), M.gold, g); for (const s of [-1, 1]) mesh(roundBox(0.07, 0.34, L, 0.03), M.gold, g).position.set(s * 0.5, 0.12, 0); mesh(roundBox(0.5, 1.0, 0.3, 0.05), M.gunmetal).position.set(0, 0.45, ZP - 3.4); }
    D.ad.pl.g = mesh(roundBox(NX * DX + 0.1, 1.5, 0.2, 0.05), M.wood);
    const ge = roundBox(W, H, T, 0.045, 3), be = M.plWhite, n = ge.attributes.normal, idx = ge.index; // −z yüzü renkli, gerisi beyaz: iki malzeme grubu
    const ar = [], on = [], I = idx ? [...idx.array] : [...Array(n.count).keys()]; for (let q = 0; q < I.length; q += 3) (I.slice(q, q + 3).every(v => n.getZ(v) < -0.9) ? ar : on).push(I[q], I[q + 1], I[q + 2]); ge.setIndex([...on, ...ar]); ge.clearGroups(); ge.addGroup(0, on.length, 0); ge.addGroup(on.length, ar.length, 1);
    const mt = {}; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const c = boya(i, j); mt[c] ??= renk(M.plWhite, c, { clearcoat: 0, roughness: 0.85, envMapIntensity: 0.55 }); D.ad[`d${j}_${i}`].g = mesh(ge, [be, mt[c]]); }
  },
  update(t) { S.D.oyna(t); },
  sfx() { const ev = S.D.sesler(170), P = [1, 1.25, 1.5, 2]; P.forEach((f, i) => ev.push({ t: 6.3 + i * 0.11, type: 'cam', g: 0.45, f, p: (i - 1.5) * 0.25 })); ev.push({ t: 6.75, type: 'chime', g: 0.7 }); return { dur: DUR, ev, beds: [{ kind: 'room', a: 0, b: DUR }], wet: 0.24 }; },
};
