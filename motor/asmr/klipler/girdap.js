// Zincir 16 — Bilye girdabı: 24 bilye cam huninin içinde döne döne iner, döner oluk her birini kendi yuvasına bırakır; her yuva bir nota.
import { THREE, TAU, chamferCyl, roundBox, ss, clamp, lerp, mod } from '../studio.js';
import { TEMA, orb, renk, top3, V3, torna, cift, boru, supur, konfeti } from '../parca.js';
const DUR = 13, N = 24, RB = 0.27, R1 = 0.5, R0 = 3.9, AR = 0.15, T0 = 1.3, YH = 4.0, RT = 3.35, YT = 0.55, S = { b: [], y: [] };
const yh = r => YH + 1.75 * Math.log(r / R1), eg = r => 1.75 / r; // huni yüzeyi ve eğimi
// bilye yörüngesi tablosu: r azalır, açısal hız artar
const DT = 1 / 600, TB = []; { let r = R0, a = 0, t = 0; while (r > R1 + 0.02 && t < 9) { TB.push([r, a]); const w = 9.2 / Math.pow(r, 1.15); a += w * DT; r -= (0.4 + 0.55 * (1 - r / R0) + (r < 1.1 ? 0.5 : 0)) * DT; t += DT; } } const TH = TB.length * DT, TD = 0.42, TS = 0.5;
const VAR = i => T0 + 0.55 + i * AR + TH + TD + TS, AS = Math.PI * 0.5, slot = i => AS + i * TAU / N; // yuva açısı
const spin = t => slot((t - VAR(0)) / AR); // oluk açısı
const oluk = u => { const r = lerp(0.0, RT, u); return [r, YH - 1.55 - 1.45 * u ** 0.85]; }; // döner oluk profili
const BIT = VAR(N - 1);
export default {
  dur: DUR, fps: 30, fov: 26, motionBlur: 4, floorY: 0, ...TEMA.petrol, arka: 0.8, exposure: 1.0,
  light: { key: 2.6, keyPos: [-6, 15, 8], target: [0, 3, 0], shadowR: 9 }, dof: { aperture: 0.0002, maxblur: 0.004 }, bloom: { strength: 0.28, radius: 0.6, threshold: 0.92 },
  rapor() { console.log('huni süresi', TH.toFixed(2), 'tur', (TB[TB.length - 1][1] / TAU).toFixed(1), 'ilk varış', VAR(0).toFixed(2), 'son', BIT.toFixed(2)); },
  cam: t => orb({ tg: [[0, [0, 5.4, 0]], [3.5, [0, 5.2, 0]], [VAR(0), [0, 3.6, 0]], [BIT, [0, 3.2, 0]], [DUR, [0, 3.0, 0]]], az: [[0, 0.5], [VAR(0), 0.05], [DUR, -0.35]], el: [[0, 0.62], [3.5, 0.7], [VAR(0), 0.42], [BIT, 0.46], [DUR, 0.6]], d: [[0, 32], [3.5, 34], [VAR(0), 42], [DUR, 44]] }, t),
  build(ctx) {
    const { mesh, group, M } = ctx, cam = new THREE.MeshPhysicalMaterial({ color: 0xa8e4ff, transparent: true, opacity: 0.2, roughness: 0.04, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6, clearcoat: 1 }), pr = []; for (let i = 0; i <= 50; i++) { const r = R1 * (4.25 / R1) ** (i / 50); pr.push([r, yh(r)]); }
    const hu = mesh(torna([[R1, YH - 0.9], ...pr], 160, false), cam); hu.castShadow = false; for (const r of [0.8, 1.3, 2.0, 2.9]) { const h = mesh(new THREE.TorusGeometry(r, 0.018, 10, 160), M.chrome); h.rotation.x = Math.PI / 2; h.position.y = yh(r) - 0.02; }
    const ka = mesh(new THREE.TorusGeometry(4.27, 0.13, 18, 180), M.gold); ka.rotation.x = Math.PI / 2; ka.position.y = yh(4.25); const kb = mesh(new THREE.TorusGeometry(R1 + 0.06, 0.09, 16, 80), M.gold); kb.rotation.x = Math.PI / 2; kb.position.y = YH - 0.9;
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.78, h = yh(4.25); mesh(chamferCyl(0.1, h, 0.02, 28), M.gunmetal).position.set(4.42 * Math.cos(a), h / 2, 4.42 * Math.sin(a)); }
    // giriş oluğu: teğet rampa
    const g0 = V3(0, yh(R0) + RB + 0.05, R0), n = N * 2 * RB + 1.2; S.dir = V3(-1, 0.16, 0).normalize(); S.g0 = g0; for (const s of [-1, 1]) { const m = mesh(chamferCyl(0.06, 6.6, 0.02, 20, 'x'), M.gold), c = g0.clone().addScaledVector(S.dir, 3.5); m.position.set(c.x, c.y - 0.26, c.z + s * 0.18); m.rotation.z = -Math.atan(0.16); } for (const x of [1.2, 6.0]) { const c = g0.clone().addScaledVector(S.dir, x), h = c.y - 0.32; mesh(chamferCyl(0.09, h, 0.02, 24), M.gunmetal).position.set(c.x, h / 2, c.z); mesh(roundBox(0.14, 0.1, 0.6, 0.03), M.brushed).position.set(c.x, h, c.z); }
    S.kp = mesh(roundBox(0.1, 0.8, 0.6, 0.03), M.anoRed); { const c = g0.clone().addScaledVector(S.dir, 0.55 * 1.9 - RB - 0.1); mesh(roundBox(0.34, 0.95, 0.75, 0.06), M.gunmetal).position.set(c.x, c.y + 0.12, c.z + 0.85); } S.kp0 = g0.clone().addScaledVector(S.dir, 0.55 * 1.9 - RB - 0.1);
    // tepsi + yuvalar
    mesh(chamferCyl(4.55, 0.5, 0.1, 160), M.blackSteel).position.y = 0.25; mesh(new THREE.TorusGeometry(4.4, 0.08, 14, 160), M.gold).rotation.x = Math.PI / 2; mesh(chamferCyl(0.55, 0.6, 0.06, 64), M.brushed).position.y = 0.75;
    for (let i = 0; i < N; i++) { const a = slot(i), e = new THREE.MeshStandardMaterial({ color: 0x10151c, emissive: new THREE.Color().setHSL(i / N, 0.9, 0.55), emissiveIntensity: 0 }), g = group(); g.position.set(RT * Math.cos(a), 0.5, RT * Math.sin(a)); mesh(torna([[0.24, 0], [0.24, 0.05], [0.33, 0.15], [0.38, 0.15], [0.4, 0], [0.24, 0]], 40), M.chrome, g); const h = mesh(new THREE.TorusGeometry(0.37, 0.035, 10, 48), e, g); h.rotation.x = Math.PI / 2; h.position.y = 0.16; S.y.push(e); S.b.push(mesh(top3(RB, 44), renk(M.plWhite, new THREE.Color().setHSL(i / N, 0.85, 0.5)))); }
    S.o = group(); mesh(supur([[-0.34, 0.2], [-0.4, 0.2], [-0.32, -0.12], [0, -0.3], [0.32, -0.12], [0.4, 0.2], [0.34, 0.2], [0.26, -0.06], [0, -0.22], [-0.26, -0.06]].reverse(), 60, s => { const [r, y] = oluk(s * 0.86), [r2, y2] = oluk(s * 0.86 + 0.01), tg = V3(r2 - r, y2 - y, 0).normalize(); return { p: V3(r, y, 0), u: V3(0, 0, 1), v: V3(-tg.y, tg.x, 0) }; }), cift(M.anoOrange), S.o); mesh(chamferCyl(0.12, YH - 2.7, 0.03, 32), M.chrome, S.o).position.y = (YH - 1.0) / 2; mesh(chamferCyl(0.3, 0.3, 0.05, 48), M.gold, S.o).position.y = YH - 2.0; S.kf = konfeti(ctx, 200, 0.6, { p: [0, YH - 0.5, 0], v: 9, g: 5 });
  },
  update(t) {
    const acK = ss((t - T0 + 0.12) / 0.14); S.kp.position.copy(S.kp0); S.kp.position.y += 0.15; S.kp.position.z += 0.78 * acK;
    S.o.rotation.y = -(t < VAR(0) - TS ? spin(VAR(0) - TS) - 0.9 * (1 - ss((t - VAR(0) + TS + 1.6) / 1.6)) * 1 : t < BIT ? spin(t) : spin(BIT));
    S.b.forEach((b, i) => {
      const a = t - T0 - i * AR; // rampa: v=1.9/0.55 sabit akış; sıra kapak açılınca kayar
      const vr = 2 * RB / AR, d0 = 0.55 * 1.9 + i * 2 * RB, u = Math.max(0, t - T0); let s = d0 - (vr * u); s = u <= 0 ? d0 : s; const tg = T0 + d0 / vr, h = t - tg; // huniye giriş anı
      const V0 = VAR(i) - TH - TD - TS, kay = h; if (kay < 0) { b.position.copy(S.g0).addScaledVector(S.dir, s); b.rotation.z = -s / RB; return; }
      const k = kay * 1; if (k < TH) { const x = Math.min(k / DT, TB.length - 1.001), j = Math.floor(x), f = x - j, r = lerp(TB[j][0], TB[j + 1][0], f), an = lerp(TB[j][1], TB[j + 1][1], f), e = eg(r), c = 1 / Math.hypot(1, e), rr = r - RB * e * c, an2 = Math.PI / 2 - an; b.position.set(rr * Math.cos(an2), yh(r) + RB * c, rr * Math.sin(an2)); b.rotation.set(0, an, -an * 3); return; }
      const [rs, as] = TB[TB.length - 1], y0 = yh(rs) + 0.1, k2 = k - TH; if (k2 < TD) { const q = k2 / TD, an2 = Math.PI / 2 - as - q * 3.5, r = lerp(rs - RB * 0.95, 0.02, ss(q)); b.position.set(r * Math.cos(an2), lerp(y0, oluk(0)[1] + 0.12, 0.35 * q + 0.65 * q * q), r * Math.sin(an2)); return; }
      const k3 = k2 - TD, ti = tg + TH + TD + TS; if (k3 < TS) { const q = (k3 / TS) ** 1.25, [r, y] = oluk(Math.min(q, 0.86)), qa = spinB(t); if (q < 0.86) b.position.set(r * Math.cos(qa), y + 0.1, r * Math.sin(qa)); else { const w = (q - 0.86) / 0.14, an = slot(i), o = oluk(0.86); b.position.set(lerp(o[0], RT, w) * Math.cos(lerp(qa, an, w)), lerp(o[1] + 0.1, YT + RB + 0.06, w * w), lerp(o[0], RT, w) * Math.sin(lerp(qa, an, w))); } return; }
      const v = k3 - TS, hp = v < 0.16 ? 6 * v * (0.16 - v) * 2.2 : 0; b.position.set(RT * Math.cos(slot(i)), YT + RB + 0.06 + hp, RT * Math.sin(slot(i)));
    });
    S.y.forEach((e, i) => { const x = t - VAR(i), y = t - BIT - 0.5; e.emissiveIntensity = (x > 0 ? 0.8 + 3 * Math.exp(-x / 0.2) : 0) + (y > 0 ? 2.2 * Math.max(0, Math.cos(y * 7 - i * TAU / N * 2)) * Math.exp(-y * 0.4) : 0); }); S.kf(t - BIT - 0.5);
  },
  sfx() { const ev = [{ t: T0 - 0.05, type: 'latch', g: 0.8 }, { t: T0, type: 'roll', d: 3.5, g: 0.6 }], P = [1, 1.125, 1.25, 1.5, 1.667]; for (let i = 0; i < N; i++) { const t = VAR(i); ev.push({ t: T0 + 0.55 + i * AR, type: 'tick', g: 0.45, f: 1 + 0.02 * i, p: 0.3 }, { t: t - TS - TD, type: 'roll', d: 0.35, g: 0.25 }, { t: t - TS, type: 'knock', g: 0.3, f: 1.6 }, { t, type: 'marimba', g: 0.5, f: 0.5 * P[i % 5] * 2 ** Math.floor(i / 5) * 0.75, p: 0.6 * Math.cos(slot(i)) }, { t, type: 'ding', g: 0.12, f: 1 + 0.05 * i, p: 0.6 * Math.cos(slot(i)) }); } for (let k = 0; k < 40; k++) { const x = k / 40; ev.push({ t: T0 + 0.6 + TH * x + 0.8, type: 'whoosh', d: 0.5, g: 0.05 + 0.08 * x, p: 0.6 * Math.sin(TB[Math.floor(x * (TB.length - 1))][1]) }); } ev.push({ t: BIT + 0.5, type: 'balon', g: 0.5 }, { t: BIT + 0.5, type: 'chime', g: 0.9 }, { t: BIT + 0.52, type: 'bell', g: 0.5 }); return { dur: DUR, ev, beds: [{ kind: 'whir', a: T0 + 0.6, b: BIT - 0.6, g: 0.7, fi: 0.8, fo: 0.8 }, { kind: 'room', a: 0, b: DUR }], wet: 0.28 }; },
};
const spinB = t => t > BIT ? spin(BIT) : spin(t);
