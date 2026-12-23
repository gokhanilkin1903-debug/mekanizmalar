// Zincir 3 — Olasılık tahtası: kapak açılır, 150 bilye rastgele seker, çan eğrisi kendiliğinden oluşur.
import { THREE, TAU, chamferCyl, roundBox, clamp, s5, ss } from '../studio.js';
import { TEMA, orb, renk, top3, V3, boru } from '../parca.js';
import { dunya, kutu } from '../fizik.js';
const DX = 0.74, SAT = 10, RB = 0.135, RP = 0.085, NB = 132, DUR = 13, YT = 4.2, NK = 11, BINY = -6.6, BH = 4.3, NEY = 5.55, S = {};
const PIM = []; for (let r = 0; r < SAT; r++) for (let k = 0; k <= r + 2; k++) PIM.push([(k - (r + 2) / 2) * DX, YT - r * DX * 0.72]);
const DUV = []; for (let k = 0; k <= NK; k++) DUV.push((k - NK / 2) * DX);
let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
// hazneden çıkan her bilye: her sırada bir pime çarpar, yazı-tura gibi sağa/sola seker, kutusunda sıraya girer
const HOP = 0.135, UST = RP + RB;
function hesapla(D) {
  sd = 77; const cik = []; for (let i = 0; i < NB; i++) { const k = D.ad['b' + i].kay; let n = 0; while (n < k.length / 7 && k[n * 7 + 1] > YT + 0.62) n++; if (n < k.length / 7) cik.push([n, i]); } cik.sort((a, b) => a[0] - b[0]);
  const dol = Array(NK).fill(0); let onceki = -1, son = 0; D.sayi = dol;
  for (const [n0, i] of cik) {
    const K = D.ad['b' + i].kay, t0 = Math.max(n0 / 120, onceki + 0.052); onceki = t0; const zz = (rnd() - 0.5) * 0.22, x0 = K[n0 * 7], y0 = K[n0 * 7 + 1];
    // düğümler: [t, x, y] — aralarda parabol
    const Dg = [[n0 / 120, x0, y0], [t0 + HOP * 0.8, 0.02 * (rnd() - 0.5), YT + UST]]; let x = 0, T = t0 + HOP * 0.8; for (let r = 0; r < SAT; r++) { D.ev.push({ t: T, type: 'pin', g: 0.2 + 0.1 * rnd(), f: 0.75 + 0.07 * r, p: x / 7 }); x += (rnd() < 0.5 ? -0.5 : 0.5) * DX; T += HOP * (0.94 + 0.12 * rnd()); Dg.push([T, x + (rnd() - 0.5) * 0.05, r < SAT - 1 ? YT - (r + 1) * DX * 0.72 + UST : YT - SAT * DX * 0.72 + UST]); }
    const b = clamp(Math.round(x / DX) + (NK - 1) / 2, 0, NK - 1), m = dol[b]++, kat = Math.floor(m / 2), yan = (m % 2 ? 1 : -1) * (kat % 2 ? -1 : 1), fx = (b - (NK - 1) / 2) * DX + yan * (DX / 2 - 0.03 - RB), fy = BINY + RB + kat * RB * 1.93, L = Dg[Dg.length - 1], v0 = 4, h = L[2] - fy, g = 26, td = (-v0 + Math.sqrt(v0 * v0 + 2 * g * Math.max(0.01, h))) / g; const ti = L[0] + td; son = Math.max(son, ti);
    D.ev.push({ t: ti, type: kat ? 'pin' : 'knock', g: 0.32, f: kat ? 0.55 : 1.8, p: fx / 7 });
    for (let n = n0; n < K.length / 7; n++) { const t = n / 120; let X, Y; if (t < L[0]) { let q = 0; while (q < Dg.length - 2 && t > Dg[q + 1][0]) q++; const A = Dg[q], B = Dg[q + 1], d = B[0] - A[0], u = clamp((t - A[0]) / d); X = A[1] + (B[1] - A[1]) * u; Y = A[2] + (B[2] - A[2]) * u + 0.5 * 26 * d * d * u * (1 - u) * 1.15; }
      else if (t < ti) { const u = t - L[0]; X = L[1] + (fx - L[1]) * clamp(u / Math.min(td, 0.3)); Y = L[2] - v0 * u - 0.5 * g * u * u; } else { const u = t - ti; X = fx; Y = fy + (u < 0.16 ? 4 * 0.09 * (u / 0.16) * (1 - u / 0.16) : 0); }
      K[n * 7] = X; K[n * 7 + 1] = Y; K[n * 7 + 2] = zz * clamp((t - n0 / 120) / 0.1); }
  }
  D.olay.son = son; D.ev.push({ t: son + 0.35, type: 'chime', g: 1.0 });
}
export default {
  dur: DUR, fps: 30, fov: 26, motionBlur: 3, floorY: -7.2, ...TEMA.petrol, on: 0.6, exposure: 0.98,
  light: { key: 2.5, keyPos: [-4, 8, 13], shadowR: 11 }, dof: { aperture: 0.0002, maxblur: 0.003 },
  fizik: { g: -26, dur: DUR, sim(D) {
    sd = 5; const s = [kutu(9.4, 0.3, 1, [0, BINY - 0.15, 0]), kutu(0.2, 15, 1, [-NK / 2 * DX - 0.1, 0, 0]), kutu(0.2, 15, 1, [NK / 2 * DX + 0.1, 0, 0])]; DUV.slice(1, -1).forEach(x => s.push(kutu(0.06, BH, 1, [x, BINY + BH / 2, 0]))); D.ekle({ tip: 's', sekil: s, sur: 0.2, sek: 0.25, ses: 'knock', sg: 0.4, f: 1.7 });
    D.ekle({ ad: 'pim', tip: 's', sekil: PIM.map(([x, y]) => ({ k: 'sil', r: RP, h: 1, p: [x, y, 0], eks: 'z' })), sur: 0.05, sek: 0.2, grup: 0x0001ffff, ses: 'pin', sg: 0.85, f: 1.1, onc: 2 });
    for (const q of [-1, 1]) D.ekle({ tip: 's', p: [q * 1.93, NEY + 1.15, 0], r: q * 0.62, sekil: [kutu(3.9, 0.12, 1)], sur: 0.02, sek: 0.1 });
    D.kp = D.ekle({ ad: 'kapak', tip: 'k', p: [0, NEY + 0.0, 0], sekil: [kutu(1.1, 0.1, 1)] });
    let n = 0; for (let r = 0; n < NB; r++) { const y = NEY + 0.35 + r * RB * 1.85, w = Math.min(3.6, 0.42 + (y - NEY) * 1.4), a = Math.max(1, Math.floor((2 * w - 0.5) / (2 * RB * 1.04))); for (let k = 0; k < a && n < NB; k++, n++) D.ekle({ ad: 'b' + n, tip: 'd', duz: true, p: [(k - (a - 1) / 2) * 2 * RB * 1.04 + (rnd() - 0.5) * 0.02, y, 0], sekil: [{ k: 'top', r: RB }], ro: 1, sur: 0.02, sek: 0.2, sonum: 0.25, ses: null }); }
    D.bekle(1.0, () => { D.olay.ac = D.t; D.ses('latch', { g: 0.8 }); }); D.her = t => { const u = clamp((t - 1.0) / 0.18); D.kp.b.setNextKinematicTranslation({ x: 1.6 * u, y: NEY, z: 0 }); };
    D.bitti = hesapla;
  }, isi: 1.2 },
  rapor(D) { console.log('kutular', D.sayi.join(' '), 'toplam', D.sayi.reduce((a, b) => a + b), 'son', D.olay.son); },
  cam: t => orb({ tg: [[0, [0, 6.0, 0]], [1.4, [0, 5.4, 0]], [4.2, [0, 1.6, 0]], [7.5, [0, 0.1, 0]], [DUR, [0, 0, 0]]], az: [[0, 0.42], [DUR, -0.22]], el: [[0, 0.12], [DUR, 0.05]], d: [[0, 19], [1.4, 21], [4.2, 34], [7.5, 44], [DUR, 44]] }, t),
  async build(ctx) {
    const { mesh, group, M } = ctx, D = S.D = await dunya(this.fizik), WW = NK * DX + 0.4;
    const ar = mesh(roundBox(WW + 0.5, 16.4, 0.3, 0.3), renk(M.plBlack, 0x10191c, { clearcoat: 0.3, roughness: 0.5 })); ar.position.set(0, 0.7, -0.42);
    for (const q of [-1, 1]) { mesh(roundBox(0.24, 16.4, 0.8, 0.08), M.gold).position.set(q * (NK / 2 * DX + 0.14), 0.7, -0.1); const h = mesh(roundBox(3.9, 0.12, 0.7, 0.04), M.brushed); h.position.set(q * 1.93, NEY + 1.15, 0); h.rotation.z = q * 0.62; } mesh(roundBox(WW + 0.7, 0.4, 1.3, 0.1), M.gold).position.set(0, BINY - 0.2, -0.05); mesh(roundBox(WW + 0.5, 0.24, 0.8, 0.08), M.gold).position.set(0, 8.85, -0.1);
    const pg = chamferCyl(RP, 0.62, 0.02, 20, 'z'); PIM.forEach(([x, y]) => { mesh(pg, M.chrome).position.set(x, y, 0.02); }); DUV.slice(1, -1).forEach(x => { mesh(roundBox(0.06, BH, 0.6, 0.02), M.brushed).position.set(x, BINY + BH / 2, 0); });
    S.kp = mesh(roundBox(1.4, 0.1, 0.7, 0.03), M.anoRed); D.kp.g = S.kp;
    const sg = Math.sqrt(SAT) / 2 * DX, tepe = 0.246 * NB / 2 * RB * 1.93 + RB, eg = boru(s => { const x = (s - 0.5) * NK * DX * 0.98; return V3(x, BINY + 0.12 + tepe * Math.exp(-x * x / (2 * sg * sg)), -0.24); }, 0.035, 200, 8); (S.eg = mesh(eg, new THREE.MeshStandardMaterial({ color: 0x331a00, emissive: 0xffa53a, emissiveIntensity: 1.3 }))).castShadow = false;
    const bg = top3(RB, 28), pal = [0xf26a4b, 0xf5c542, 0x2fb3a5, 0x3d7bd9, 0xf3efe6].map(c => renk(M.plWhite, c)); for (let i = 0; i < NB; i++) D.ad['b' + i].g = mesh(bg, pal[i % 5]);
  },
  update(t) { S.D.oyna(t); const x = t - S.D.olay.son - 0.35; S.eg.material.emissiveIntensity = x > 0 ? 1.2 + 3.5 * Math.exp(-x / 0.5) + 1.2 : 0.7; },
  sfx() { return { dur: DUR, ev: S.D.sesler(70), beds: [{ kind: 'room', a: 0, b: DUR }], wet: 0.18 }; },
};
