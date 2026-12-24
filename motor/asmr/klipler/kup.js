// Montaj 17 — Renkli küp bulmacası: 4×4×4 küp, her parça tam yerine düşer; son parça girince küp kusursuz kapanır.
import { THREE, TAU, chamferCyl, roundBox, ss, s5, clamp, mergeGeometries } from '../studio.js';
import { TEMA, orb, renk, konfeti, Montaj } from '../parca.js';
const K = 4, C = 1.12, S = { p: [], g: null }, mo = new Montaj();
// yukarıdan indirilebilir, boşluksuz rastgele bölme
const PAR = (() => { for (let sd = 3; sd < 60000; sd++) { let q = sd * 7919 + 13; const R = () => (q = (q * 16807) % 2147483647) / 2147483647, h = Array(K * K).fill(0), P = []; let ok = true; while (ok && h.some(v => v < K)) { const ac = h.map((v, i) => [v, i]).filter(a => a[0] < K).sort((a, b) => a[0] - b[0] || R() - 0.5), b = ac[0][1], p = [[b % K, h[b]++, Math.floor(b / K)]], hd = 4 + Math.floor(R() * 3); for (let n = 0; n < 40 && p.length < hd; n++) { const [x, y, z] = p[Math.floor(R() * p.length)], [dx, dy, dz] = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]][Math.floor(R() * 5)], a = x + dx, c = z + dz, e = y + dy; if (a < 0 || c < 0 || a >= K || c >= K || e >= K || h[c * K + a] !== e) continue; h[c * K + a]++; p.push([a, e, c]); } if (p.length < 4 || (new Set(p.map(v => v[1])).size === 1 && p.length > 4 && R() < 0.5)) ok = false; P.push(p); } if (ok && P.length >= 12 && P.length <= 14) return P; } throw new Error('bölme yok'); })();
const N = PAR.length, T0 = 0.7, AR = 0.66, SR = 0.52, BIT = T0 + (N - 1) * AR + SR, DUR = Math.round((BIT + 3.6) * 2) / 2;
export default {
  dur: DUR, fps: 30, fov: 26, motionBlur: 3, floorY: 0, ...TEMA.komur, arka: 0.9, exposure: 1.0,
  light: { key: 2.4, keyPos: [-6, 13, 8], shadowR: 8 }, dof: { aperture: 0.0002, maxblur: 0.004 },
  rapor() { console.log('parça', N, PAR.map(p => p.length).join(), 'DUR', DUR); },
  cam: t => orb({ tg: [[0, [0, 1.5, 0]], [BIT, [0, 2.6, 0]], [DUR, [0, 3.0, 0]]], az: [[0, 0.55], [BIT, 0.95], [DUR, 0.8]], el: [[0, 0.68], [BIT, 0.5], [DUR, 0.36]], d: [[0, 30], [BIT, 34], [DUR, 38]] }, t),
  build(ctx) {
    const { mesh, group, M } = ctx, RN = [0xe8443a, 0x2f7fe6, 0xf6c22e, 0x2fb36a, 0xf08a2c, 0x8e5be0, 0x22b5b5, 0xf06aa0, 0xf4f1ea, 0x9ccc3c, 0x3f51d9, 0xc0392b, 0x16a085, 0xe67e22];
    mesh(chamferCyl(4.1, 0.4, 0.12, 128), M.blackSteel).position.y = 0.2; S.t = group(); S.t.position.y = 0.42; mesh(roundBox(K * C + 0.5, 0.2, K * C + 0.5, 0.07), M.gold, S.t).position.y = 0.1; S.g = group(S.t); S.g.position.y = 0.2;
    PAR.forEach((p, i) => { const g = group(S.g), kume = new Set(p.map(String)), ge = [], ek = (w, h, d, x, y, z, r) => { const b = roundBox(w, h, d, r, 3); b.translate(x, y, z); ge.push(b); }; const X = v => (v - (K - 1) / 2) * C, Y = v => (v + 0.5) * C, q = C - 0.035;
      p.forEach(([x, y, z]) => { ek(q, q, q, X(x), Y(y), X(z), 0.09); for (const [a, b, c] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) if (kume.has(String([x + a, y + b, z + c]))) ek(a ? 0.34 : q - 0.012, b ? 0.34 : q - 0.012, c ? 0.34 : q - 0.012, X(x) + a * C / 2, Y(y) + b * C / 2, X(z) + c * C / 2, 0.075); });
      mesh(mergeGeometries(ge.map(b => b.index ? b.toNonIndexed() : b)), renk(M.plWhite, RN[i % 14], { clearcoat: 0.6 }), g); mo.ekle(g, T0 + i * AR, T0 + i * AR + SR, [0, 5.5, 0], { ek: 'x', ses: 'plastik', f: 0.75 + 0.05 * i }); });
    S.kf = konfeti(ctx, 200, 0.03, { p: [0, 5.5, 0], v: 9, g: 5 });
  },
  update(t) { mo.guncelle(t); const x = t - BIT; if (x > 0) { const s = 1 - 0.05 * Math.exp(-x * 9) * Math.sin(x * 40); S.g.scale.set(s, 1 / s, s); } S.t.rotation.y = x > 0.3 ? TAU * s5((x - 0.35) / 2.6) : 0; S.t.position.y = 0.42 + 0.7 * ss((x - 0.3) / 0.6) * (1 - ss((x - 2.45) / 0.5)); S.kf(x - 0.1); },
  sfx() { const ev = mo.sesler(), P = [1, 1.125, 1.25, 1.5, 1.667]; for (let i = 0; i < N; i++) ev.push({ t: T0 + i * AR + SR, type: 'marimba', g: 0.45, f: 0.5 * P[i % 5] * 2 ** Math.floor(i / 5) }); ev.push({ t: BIT, type: 'thud', g: 1 }, { t: BIT + 0.08, type: 'chime', g: 0.8 }, { t: BIT + 0.1, type: 'balon', g: 0.4 }, { t: BIT + 0.35, type: 'whoosh', d: 2.4, g: 0.5 }, { t: BIT + 2.9, type: 'knock', g: 0.8, f: 0.6 }, { t: BIT + 2.9, type: 'thud', g: 0.7 }); return { dur: DUR, ev, beds: [{ kind: 'room', a: 0, b: DUR }] }; },
};
