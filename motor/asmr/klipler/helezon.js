// Zincir 14 — Sarmal kule: dominolar basamak basamak yukarı tırmanır; tepedeki son taş bilyeyi cam borudan aşağı bırakır.
import { THREE, TAU, chamferCyl, roundBox, ss, clamp, lerp } from '../studio.js';
import { TEMA, orb, renk, top3, V3, torna, cift, konfeti } from '../parca.js';
import { dunya, kutu, ky } from '../fizik.js';
const DUR = 14, NT = 26, TUR = 3, N = NT * TUR, RR = 3.1, DY = 0.165, H = 1.15, W = 0.8, T = 0.17, Y0 = 0.5, A0 = 0.6, RB = 0.36, S = { b: [], d: [], t: [] };
const ac = k => A0 + k * TAU / NT, by = k => Y0 + Math.max(0, k) * DY, yer = (k, r = RR, y = 0) => [r * Math.sin(ac(k)), by(k) + y, r * Math.cos(ac(k))];
const YT = by(N) + 0.1;
export default {
  dur: DUR, fps: 30, fov: 27, motionBlur: 3, floorY: 0, floorSize: 110, ...TEMA.lacivert, arka: 0.7, exposure: 1.0,
  light: { key: 2.5, keyPos: [-7, 17, 10], target: [0, 5, 0], shadowR: 11 }, dof: { aperture: 0.0002, maxblur: 0.003 }, bloom: { strength: 0.25, radius: 0.6, threshold: 0.92 },
  fizik: { g: +(globalThis.process?.env?.GG ?? -60), dur: DUR, sim(D) {
    for (let k = -4; k <= N; k++) D.ekle({ tip: 's', p: yer(k, RR, -0.12), q: ky(ac(k)), sekil: [kutu(k < 0 ? 0.95 : 0.86, 0.24, 1.3)], sur: 0.7 });
    for (let k = 0; k < N; k++) D.ekle({ ad: 'd' + k, tip: 'd', p: yer(k, RR, H / 2 + 0.002), q: ky(ac(k)), sekil: [kutu(T, H, W)], sur: 0.25, sek: 0.02, ses: 'domino', onc: 1, sg: 0.8, f: 0.8 + 0.7 * k / N, uyku: true });
    const b = D.ekle({ ad: 'b', tip: 'k', p: yer(-4, RR, RB), sekil: [{ k: 'top', r: RB }], ses: 'knock' }); D.her = t => { const u = clamp((t - 0.7) / 1.0), k = -4 + 3.95 * u * u; const p = yer(k, RR, RB); b.b.setNextKinematicTranslation({ x: p[0], y: p[1], z: p[2] }); for (let i = 0; i < N; i++) { if (S.d[i]) continue; const q = D.ad['d' + i].b.rotation(), up = 1 - 2 * (q.x * q.x + q.z * q.z); if (up < 0.8) S.d[i] = D.t; } };
    D.bekle(0.7, () => { D.ses('tick', { f: 0.7 }); D.ses('roll', { d: 1, g: 0.8 }); }); D.bekle(1.62, () => D.ses('knock', { g: 1 }));
  } },
  rapor(D) { console.log('düşen', S.d.filter(Boolean).length, '/', N, 'ilk', S.d[0], 'son', S.d[N - 1]); },
  cam(t) { // dalgayı izle: yükseklik ve açı ilerlemeyle doğrusal, sonda bilyeyle birlikte aşağı
    const a = S.d[0], b = S.d[N - 1], u = clamp((t - a) / (b - a)), w = 0.6, e = u + 0, y = lerp(2.2, YT - 1.6, e), k = ss((t - S.t1 - 0.7) / 1.4), az = 0.55 + 5.6 * e + 0.12 * (t - a) * (u >= 1 ? 1 : 0) * 0 + 0.75 * k;
    return orb({ tg: [0, lerp(y, 6.0, k), 0], az, el: lerp(0.45, 0.22, k), d: lerp(lerp(24, 30, ss(u * 5)), 45, k) }, t); },
  async build(ctx) {
    const { mesh, group, M } = ctx, D = S.D = await dunya(this.fizik), st = roundBox(0.8, 0.2, 1.3, 0.05);
    for (let k = -4; k <= N; k++) { const g = group(); g.position.set(...yer(k, RR, -0.1)); g.rotation.y = ac(k); const m = k % 2 ? M.wood : renk(M.wood, 0xe2b27a); mesh(st, m, g); const kl = mesh(roundBox(0.12, 0.1, 2.0, 0.03), M.gunmetal, g); kl.position.set(0, -0.14, -1.2); const e = new THREE.MeshStandardMaterial({ color: 0x14181f, emissive: new THREE.Color().setHSL(0.58 + 0.5 * Math.max(0, k) / N, 0.95, 0.55), emissiveIntensity: 0 }); mesh(roundBox(0.7, 0.06, 0.05, 0.02), e, g).position.set(0, 0.02, 0.66); if (k >= 0) S.t[k] = e; }
    mesh(chamferCyl(1.15, 0.5, 0.1, 96), M.blackSteel).position.y = 0.2; for (let i = 0; i < 6; i++) { const a = i * TAU / 6, h = YT + 0.4; mesh(chamferCyl(0.07, h, 0.02, 20), M.gold).position.set(0.86 * Math.cos(a), h / 2, 0.86 * Math.sin(a)); } for (const y of [0.55, YT / 3, YT * 2 / 3, YT + 0.3]) { const r = mesh(new THREE.TorusGeometry(0.86, 0.08, 14, 80), M.gold); r.rotation.x = Math.PI / 2; r.position.y = y; }
    const cam = new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.16, roughness: 0.03, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.5 }), cb = mesh(new THREE.CylinderGeometry(0.62, 0.62, YT - 0.4, 64, 1, true), cam); cb.position.y = YT / 2 + 0.4; cb.castShadow = false; mesh(torna([[0.62, 0], [1.0, 0.55], [1.05, 0.55], [0.68, -0.06], [0.62, 0]], 80), cift(M.chrome)).position.y = YT + 0.25;
    for (let k = 0; k < N; k++) D.ad['d' + k].g = mesh(roundBox(T, H, W, 0.045), renk(M.plWhite, new THREE.Color().setHSL(0.58 + 0.5 * k / N, 0.8, 0.5))); D.ad.b.g = mesh(top3(RB, 48), M.chrome);
    S.tb = mesh(top3(0.42, 56), M.gold); S.yv = group(); const yp = yer(N, RR, 0); S.yv.position.set(yp[0], yp[1], yp[2]); S.yv.rotation.y = ac(N); mesh(torna([[0.2, 0], [0.34, 0.09], [0.38, 0.09], [0.38, 0], [0.2, 0]], 48), M.chrome, S.yv).position.y = 0.0;
    S.zl = mesh(torna([[0, 0.5], [0.3, 0.48], [0.45, 0.3], [0.52, 0.05], [0.6, 0], [0.55, 0]], 80), cift(M.chrome)); S.zl.position.y = 0.45; S.kf = konfeti(ctx, 260, 0.03, { p: [0, YT + 0.8, 0], v: 9, g: 5 });
    S.t1 = (S.d[N - 1] ?? 7) + 0.18;
  },
  update(t) {
    S.D.oyna(t); S.t.forEach((e, k) => { const x = t - (S.d[k] ?? 99); let v = x > 0 ? 0.7 + 3 * Math.exp(-x / 0.2) : 0; const y = t - S.t2; if (y > 0) v += 3.2 * Math.exp(-(((y * 9 - k * DY) / 1.1) ** 2)) + (y > 1.4 ? 0.9 : 0); e.emissiveIntensity = v; });
    // son bilye: oturduğu yuvadan huniye yuvarlanır, borudan düşer
    const p0 = V3(...yer(N, RR, 0.46)), p1 = V3(0, YT + 0.85, 0), a = t - S.t1, D1 = 0.95; if (a < 0) S.tb.position.copy(p0); else if (a < D1) { const u = a / D1, e = u * u * (1.6 - 0.6 * u); S.tb.position.lerpVectors(p0, p1, e); S.tb.position.y += 1.1 * 4 * u * (1 - u) * 0.6; } else { const b = a - D1, y = p1.y - 0.5 * 22 * b * b, yd = 1.35; if (y > yd) S.tb.position.set(0, y, 0); else { const td = Math.sqrt((p1.y - yd) / 11), v = b - td, q = 0.42; let h = 0, tt = v, A = 0.9, P = 0.55; for (let i = 0; i < 5; i++) { if (tt < P) { h = 4 * A * (tt / P) * (1 - tt / P); break; } tt -= P; A *= 0.35; P *= 0.6; } S.tb.position.set(0, yd + h, 0); } }
    S.zl.scale.setScalar(1 + 0.05 * Math.exp(-Math.max(0, t - S.t2) * 5) * (t > S.t2 ? 1 : 0)); S.kf(t - S.t2 - 1.3);
  },
  sfx() { const t2 = S.t2, ev = S.D.sesler(90), P = [1, 1.125, 1.25, 1.5, 1.667]; S.d.forEach((t, k) => { if (k % 3 === 0) ev.push({ t, type: 'marimba', g: 0.3, f: P[(k / 3) % 5] * 0.5 * 2 ** Math.floor(k / 3 / 13) }); }); ev.push({ t: S.t1, type: 'tick', g: 0.8 }, { t: S.t1, type: 'roll', d: 0.8, g: 0.5 }, { t: S.t1 + 0.95, type: 'whoosh', d: 1.05, g: 0.7 }, { t: t2, type: 'bell', g: 0.9 }, { t: t2, type: 'thud', g: 0.6 }, { t: t2 + 0.55, type: 'ding', g: 0.3 }, { t: t2 + 0.88, type: 'ding', g: 0.15 }, { t: t2 + 1.3, type: 'balon', g: 0.5 }, { t: t2 + 1.35, type: 'chime', g: 0.8 }); for (let i = 0; i < 13; i++) ev.push({ t: t2 + 0.05 + i * 0.11, type: 'cam', g: 0.25, f: P[i % 5] * 2 ** Math.floor(i / 5) * 0.75 }); return { dur: DUR, ev, beds: [{ kind: 'room', a: 0, b: DUR }], wet: 0.28 }; },
};
Object.defineProperty(S, 't2', { get: () => S.t1 + 0.95 + Math.sqrt((YT + 0.85 - 1.35) / 11) });
