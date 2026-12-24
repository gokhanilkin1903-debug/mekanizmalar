// Döngü 16 — Bilye merdiveni: basamaklar sırayla kalkıp iner, bilyeler adım adım yukarı çıkar, raydan geri akar.
import { THREE, TAU, chamferCyl, roundBox, ss, mod, lerp, clamp } from '../studio.js';
import { TEMA, orb, renk, top3, V3, boru } from '../parca.js';
const N = 10, W = 0.82, H = 0.74, RB = 0.34, PER = 1.5, NB = 8, TOP = NB * PER, TM = N * PER / 2, X0 = -(N - 1) * W / 2, Y0 = 0.9, S = { b: [], s: [] };
const f = u => { u = mod(u, 1); return u < 0.3 ? -1 + 2 * ss(u / 0.3) : u < 0.5 ? 1 : u < 0.8 ? 1 - 2 * ss((u - 0.5) / 0.3) : -1; };
const ust = (k, t) => Y0 + k * H + H / 2 * f(t / PER - k / 2);
const xa = X0 + N * W, ya = Y0 + (N - 0.5) * H + RB, yb = Y0 - H / 2 + RB, xb = X0 - W, ZA = -1.9;
const YOL = new THREE.CatmullRomCurve3([[xa - W, ya, 0], [xa, ya, 0], [xa + 0.65, ya - 0.1, -0.35], [xa + 0.85, ya - 0.3, -0.95], [xa + 0.6, ya - 0.55, -1.6], [xa - 0.1, ya - 0.95, ZA], [lerp(xa, xb, 0.33), lerp(ya, yb, 0.4), ZA], [lerp(xa, xb, 0.66), lerp(ya, yb, 0.72), ZA], [xb + 0.4, yb + 0.95, ZA], [xb - 0.45, yb + 0.55, -1.6], [xb - 0.75, yb + 0.32, -0.95], [xb - 0.5, yb + 0.12, -0.3], [xb + 0.1, yb, 0], [X0, yb, 0]].map(p => V3(...p)), false, 'centripetal'); YOL.arcLengthDivisions = 800;
const TD = TOP - TM; // dönüş süresi
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 3, floorY: 0, ...TEMA.petrol, arka: 0.8, exposure: 1.0,
  light: { key: 2.6, keyPos: [-5, 13, 9], target: [0, 4, 0], shadowR: 9 }, dof: { aperture: 0.0002, maxblur: 0.004 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, 4.2, -0.6], az: -0.42 + 0.1 * Math.sin(u), el: 0.32 + 0.04 * Math.cos(u), d: 49 }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx, mt = [M.wood, renk(M.plWhite, 0xf2efe6)];
    for (let k = 0; k < N; k++) { const g = group(), h = Y0 + k * H + 0.4; mesh(roundBox(W - 0.03, h, 1.25, 0.05), mt[k % 2], g).position.y = -h / 2; mesh(roundBox(W - 0.03, 0.07, 1.27, 0.03), M.gold, g).position.y = -0.03; S.s.push(g); }
    for (const z of [-0.78, 0.78]) { const sh = new THREE.Shape(); sh.moveTo(X0 - W / 2 - 0.15, 0); sh.lineTo(X0 + (N - 0.5) * W + 0.15, 0); sh.lineTo(X0 + (N - 0.5) * W + 0.15, Y0 + (N - 1) * H - 0.75); sh.lineTo(X0 - W / 2 - 0.15, Y0 - 0.55); const m = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), z > 0 ? M.anoBlue : M.gunmetal); m.position.z = z - 0.06; }
    for (const s of [-1, 1]) mesh(boru(u => { const v = lerp(0.045, 0.965, u), p = YOL.getPointAt(v), q = YOL.getTangentAt(v), y = V3().crossVectors(V3(0, 1, 0), q).normalize(); return p.addScaledVector(y, s * 0.22).add(V3(0, -0.3, 0)); }, 0.055, 420, 12), M.chrome);
    for (const u of [0.13, 0.32, 0.5, 0.68, 0.86]) { const p = YOL.getPointAt(u), h = p.y - 0.36; mesh(chamferCyl(0.08, h, 0.02, 24), M.brushed).position.set(p.x, h / 2, p.z); mesh(roundBox(0.12, 0.08, 0.6, 0.03), M.gold).position.set(p.x, h, p.z); }
    mesh(roundBox(N * W + 3.4, 0.24, 4.2, 0.1), M.blackSteel).position.set(0, -0.1, -0.7);
    const C = [0xe8443a, 0xf6c22e, 0x2f9be6, 0x35b56a]; for (let i = 0; i < NB; i++) S.b.push(mesh(top3(RB, 48), renk(M.plWhite, C[i % 4])));
  },
  update(t) {
    S.s.forEach((s, k) => { s.position.set(X0 + k * W, ust(k, t), 0); });
    S.b.forEach((b, i) => { const a = mod(t + i * PER, TOP); if (a < TM) { const k = Math.floor(a / (PER / 2)), q = (a / (PER / 2) - k), u = ss(clamp((q - 0.6) / 0.4)); if (k === N - 1) { b.position.set(X0 + k * W + u * 0, ust(k, t) + RB, 0); } else b.position.set(X0 + (k + u) * W, ust(k, t) + RB, 0); b.rotation.z = -(b.position.x) / RB; }
      else { const u = (a - TM) / TD, v = clamp(0.35 * u + 0.65 * (u < 0.12 ? u * u / 0.24 : u > 0.9 ? 0.89 - (1 - u) ** 2 / 0.2 : u - 0.06) / 0.89); const p = YOL.getPointAt(v); b.position.copy(p); b.rotation.z = p.x / RB; } });
  },
  sfx() { const ev = [], P = [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5]; for (let j = 0; j < 8; j++) { const t = j * PER / 2; ev.push({ t: (t + 0.225 * 1) % 6, type: 'knock', g: 0.5, f: 1.1 + 0.15 * (j % 2), p: j % 2 ? 0.2 : -0.2 }, { t: (t + PER * 0.47) % 6, type: 'tick', g: 0.6, f: 1.1 }, { t: (t + PER * 0.47) % 6, type: 'marimba', g: 0.32, f: P[(j * 3) % 8] * 0.75 }, { t, type: 'slide', d: 0.45, g: 0.5 }); } for (let j = 0; j < 4; j++) ev.push({ t: j * PER, type: 'roll', d: 1.4, g: 0.35, p: 0.3 }, { t: (j * PER + 0.1) % 6, type: 'ding', g: 0.1, f: 1.8, p: 0.5 }); return { dur: 6, loop: true, bed: 'room', ev }; },
};
