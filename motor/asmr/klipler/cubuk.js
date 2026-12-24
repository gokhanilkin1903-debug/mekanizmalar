// Zincir 12 — Çubuk patlaması: birbirine geçmiş 120 gergin tahta çubuk; ucu bırakılınca dalga gibi havalanır.
import { THREE, TAU, chamferCyl, roundBox, clamp, lerp, ss, s5, extrudeShape, mod } from '../studio.js';
import { TEMA, orb, renk, top3, V3, konfeti } from '../parca.js';
const DUR = 11, N = 120, T0 = 1.6, HIZ = 27, G = 17, LC = 2.5, WC = 0.4, TH = 0.09, S = { c: [] }; let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
// yılankavi yol (x,z): üç bacak + dönüşler
const YOL = (() => { const p = [], X = 3.0, R = 1.75, z0 = -4.9; const it = (fn, L) => { const n = Math.round(L / 0.02); for (let i = 0; i < n; i++) p.push(fn(i / n)); }; for (let k = 0; k < 4; k++) { const y = z0 + k * 2 * R, s = k % 2 ? -1 : 1; it(u => [s * lerp(-X, X, u), y, s > 0 ? 0 : Math.PI], 2 * X); if (k < 3) it(u => { const a = -Math.PI / 2 + u * Math.PI; return [s * (X + R * Math.cos(a)), y + R + R * Math.sin(a), s > 0 ? u * Math.PI : Math.PI - u * Math.PI]; }, Math.PI * R); } return p; })();
const Q = i => YOL[Math.min(YOL.length - 1, Math.round((i + 0.5) / N * (YOL.length - 1)))];
const qE = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
const C = [...Array(N).keys()].map(i => { const [x, z, a] = Q(i), t = T0 + i / HIZ, yan = i % 2 ? 1 : -1, vy = 7.2 + 3.4 * rnd(), vx = (rnd() - 0.5) * 3.6 + Math.sin(a) * yan * 1.3, vz = (rnd() - 0.5) * 3.6 + Math.cos(a) * yan * 1.3, y0 = TH / 2 + 0.05 + (i % 2) * 0.09, son = 0.05 + 0.13 * rnd(), T = (vy + Math.sqrt(vy * vy + 2 * G * (y0 - son))) / G; return { x, z, a, yan, t, vx, vy, vz, y0, son, T, q0: qE(0, -a + yan * 0.85, yan * 0.05), eks: V3(rnd() - 0.5, (rnd() - 0.5) * 0.4, rnd() - 0.5).normalize(), w: (rnd() < 0.5 ? -1 : 1) * (7 + 9 * rnd()), q1: qE((rnd() - 0.5) * 0.1, rnd() * TAU, (rnd() - 0.5) * 0.08 + (rnd() < 0.5 ? 0 : Math.PI)) }; });
const TS = C[N - 1].t + 0.12, qd = new THREE.Quaternion();
export default {
  dur: DUR, fps: 30, fov: 27, motionBlur: 4, floorY: 0, floorSize: 110, ...TEMA.mor, arka: 0.3, exposure: 0.9,
  bloom: { strength: 0.12, radius: 0.5, threshold: 0.95 }, light: { key: 1.7, keyPos: [-6, 14, 7], target: [0, 1, 0], shadowR: 12 }, dof: { aperture: 0.0002, maxblur: 0.003 },
  cam: t => orb({ tg: [[0, [-1.8, 0.4, -4.4]], [T0, [-1.4, 0.6, -4.4]], [T0 + 1.3, [0.4, 1.4, -2.6]], [TS - 0.6, [0, 1.6, 0.4]], [TS + 1, [0, 1.6, 0.8]], [DUR, [0, 0.4, 0.6]]], az: [[0, -0.55], [T0 + 1.3, -0.25], [TS, 0.2], [DUR, 0.35]], el: [[0, 0.42], [T0 + 1.3, 0.5], [TS, 0.6], [DUR, 0.82]], d: [[0, 15], [T0, 16.5], [T0 + 1.3, 31], [TS - 0.6, 42], [DUR, 43]] }, t),
  build(ctx) {
    const { mesh, group, M } = ctx, s = new THREE.Shape(), l = LC / 2 - WC / 2; s.absarc(l, 0, WC / 2, -Math.PI / 2, Math.PI / 2, false); s.absarc(-l, 0, WC / 2, Math.PI / 2, 1.5 * Math.PI, false); s.closePath(); const g = extrudeShape(s, TH, { bevel: 0.02, seg: 2, curve: 14 }); g.rotateX(-Math.PI / 2);
    C.forEach((c, i) => { c.g = mesh(g, renk(M.plWhite, new THREE.Color().setHSL((0.98 + 0.86 * i / N) % 1, 0.85, 0.42), { clearcoat: 0.1, roughness: 0.65, envMapIntensity: 0.6 })); });
    // başlangıç mandalı
    S.m = group(); const [x, z] = Q(0); S.m.position.set(x - 0.9, 0, z); mesh(roundBox(0.7, 0.5, 0.9, 0.08), M.anoRed, S.m).position.y = 0.25; S.k = group(S.m); S.k.position.set(0, 0.5, 0); mesh(chamferCyl(0.12, 1.0, 0.03, 24, 'z'), M.chrome, S.k); mesh(roundBox(1.5, 0.12, 0.42, 0.05), M.gold, S.k).position.x = 0.5;
    // sondaki topuz: son çubuk konfeti kapsülünü açar
    const e = Q(N - 1); S.t = group(); S.t.position.set(e[0] - 1.3, 0, e[1]); mesh(chamferCyl(0.55, 0.9, 0.08, 64), M.gold, S.t).position.y = 0.45; mesh(chamferCyl(0.45, 0.04, 0.01, 64), M.plBlack, S.t).position.y = 0.91; S.kp = mesh(chamferCyl(0.6, 0.14, 0.05, 64), M.anoRed, S.t); S.kf = konfeti(ctx, 240, 0.03, { p: [e[0] - 1.3, 1.0, e[1]], v: 12, g: 7 });
  },
  update(t) {
    C.forEach(c => { const x = t - c.t, g = c.g; if (x < 0) { const on = Math.exp(x * 9) * 0.55; g.position.set(c.x, c.y0 + on, c.z); g.quaternion.copy(c.q0); qd.setFromAxisAngle(V3(Math.sin(c.a), 0, Math.cos(c.a)), on * 0.6 * c.yan); g.quaternion.premultiply(qd); return; }
      const y0 = c.y0 + 0.55, T = (c.vy + Math.sqrt(c.vy * c.vy + 2 * G * (y0 - c.son))) / G, u = Math.min(x, T), f = 1 - ss((x - T) / 0.35) * 0; g.position.set(c.x + c.vx * u, y0 + c.vy * u - G * u * u / 2, c.z + c.vz * u); const s = x - T; if (s > 0) { const b = 0.24; g.position.y = c.son + (s < b ? 0.5 * G * 0.55 * s * (b - s) * 4 : 0); g.position.x += c.vx * 0.12 * (1 - Math.exp(-s * 7)); g.position.z += c.vz * 0.12 * (1 - Math.exp(-s * 7)); }
      qd.setFromAxisAngle(c.eks, c.w * Math.min(x, T)); g.quaternion.copy(c.q0).premultiply(qd); g.quaternion.slerp(c.q1, ss((x - T * 0.72) / (T * 0.28 + 0.1))); });
    S.k.rotation.z = 1.9 * ss((t - T0 + 0.08) / 0.1); const y = t - TS; S.kp.position.set(y > 0 ? 2.2 * Math.min(y, 1.35) : 0, y > 0 ? Math.max(0.08, 0.98 + 11 * y - 8.6 * y * y) : 0.98, y > 0 ? 1.2 * Math.min(y, 1.35) : 0); S.kp.rotation.z = y > 0 && S.kp.position.y > 0.09 ? y * 9 : 0; S.kf(y);
  },
  sfx() { const ev = [{ t: T0 - 1.0, type: 'strain', d: 0.9, g: 0.35 }, { t: T0 - 0.04, type: 'snap', g: 1, f: 0.8 }, { t: T0, type: 'whoosh', d: 1.4, g: 0.6 }]; C.forEach((c, i) => { ev.push({ t: c.t, type: 'tus', g: 0.55, f: 0.85 + 0.35 * i / N, p: c.x / 6 }, { t: c.t + c.T + 0.05, type: 'domino', g: 0.3, f: 1.1 + 0.4 * ((i * 7) % 5) / 5, p: c.x / 6 }); }); ev.push({ t: TS, type: 'balon', g: 0.8 }, { t: TS, type: 'puf', g: 0.8 }, { t: TS + 0.2, type: 'chime', g: 0.9 }); return { dur: DUR, ev, beds: [{ kind: 'room', a: 0, b: DUR }], wet: 0.24 }; },
};
