// Döngü 8 — Açılır halka: 2×14 kırık makas kolu tek serbestlikle büyüyüp küçülür.
import { THREE, TAU, chamferCyl, extrudeShape, s5 } from '../studio.js';
import { TEMA, orb, yatik, kolShape, top3, renk } from '../parca.js';
const N = 14, A = TAU / N, p = 1.28, ca = Math.cos(A / 2), PER = 6, S = { a: [], b: [], ic: [], dis: [], ort: [] };
const rho = u => p * (1.13 + 2.55 * u), RM = p / Math.sin(A / 2);
const kok = q => { const d = Math.sqrt(Math.max(0, p * p - (q * Math.sin(A / 2)) ** 2)); return [q * ca - d, q * ca + d]; };
const ac = t => 0.5 - 0.5 * Math.cos(t / PER * TAU);
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 4, floorY: -0.35, ...TEMA.lacivert, exposure: 1.08,
  light: { key: 2.7, keyPos: [5, 12, 4], shadowR: 9 }, dof: { aperture: 0.0003, maxblur: 0.004 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, 0, 0.1], az: 0.2 + 0.16 * Math.sin(u), el: 1.0 + 0.05 * Math.cos(u), d: 47 }, t); },
  build(ctx) {
    const { mesh, M } = ctx, g = yatik(ctx); const kg = extrudeShape(kolShape(p, 0.2, 0.17, 0.08, 0.07), 0.11, { bevel: 0.025, seg: 2, curve: 20 });
    for (let i = 0; i < N; i++) for (const [l, m, z] of [['a', M.anoOrange, 0.075], ['b', M.brushed, -0.075]]) { const q = [mesh(kg, m, g), mesh(kg, m, g)]; q.forEach(x => x.position.z = z); S[l].push(q); }
    const pg = chamferCyl(0.12, 0.36, 0.03, 28, 'z');
    for (let i = 0; i < N; i++) { S.ort.push(mesh(chamferCyl(0.16, 0.36, 0.03, 28, 'z'), M.chrome, g)); S.ic.push(mesh(pg, M.gold, g)); const d = ctx.group(g); mesh(pg, M.gold, d); mesh(top3(0.3, 36), renk(M.plWhite, new THREE.Color().setHSL(i / N, 0.72, 0.52)), d).position.z = 0.42; S.dis.push(d); }
    S.cek = ctx.group(g); mesh(chamferCyl(0.62, 0.3, 0.08, 64, 'z'), M.gold, S.cek).position.z = -0.1; mesh(top3(0.42), M.chrome, S.cek).position.z = 0.35;
  },
  update(t) {
    const q = rho(ac(t)), [r1, r2] = kok(q), rot = 0.45 * Math.sin(t / PER * TAU) + 0; const at = (r, f) => [r * Math.cos(f), r * Math.sin(f)];
    for (let i = 0; i < N; i++) { const f = i * A + rot, E = at(q, f + A / 2), I0 = at(r1, f), I1 = at(r1, f + A), D0 = at(r2, f), D1 = at(r2, f + A);
      const yon = (m, P) => { m.position.x = E[0]; m.position.y = E[1]; m.rotation.z = Math.atan2(P[1] - E[1], P[0] - E[0]); };
      yon(S.a[i][0], I0); yon(S.a[i][1], D1); yon(S.b[i][0], D0); yon(S.b[i][1], I1); S.ort[i].position.set(...E, 0); S.ic[i].position.set(...I0, 0); S.dis[i].position.set(...D0, 0); }
  },
  sfx() { const ev = [{ t: 0.1, type: 'kesis', d: 2.7, g: 0.8, f: 0.8 }, { t: 3.1, type: 'kesis', d: 2.7, g: 0.8, f: 1.1 }, { t: 2.95, type: 'snap', g: 0.6, f: 1.2 }, { t: 5.95, type: 'clack', g: 0.7, f: 0.9 }]; for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, tt = Math.acos(1 - 2 * u) / TAU * PER; ev.push({ t: tt, type: 'tick', g: 0.3, f: 0.8 + 0.06 * i, p: Math.sin(i * 2) * 0.5 }, { t: 6 - tt, type: 'tick', g: 0.3, f: 0.8 + 0.06 * i, p: Math.cos(i * 2) * 0.5 }, { t: tt, type: 'marimba', g: 0.16, f: [1, 1.125, 1.25, 1.5, 1.6667][i % 5] * (1 + Math.floor(i / 5)) }); } return { dur: 6, loop: true, bed: 'room', ev }; },
};
