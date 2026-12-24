// Zincir 23 — Tahterevalli sarmalı: her bilye düştüğü tahterevallinin öbür ucundakini havaya fırlatır, 11 basamak aşağı.
import { THREE, TAU, chamferCyl, roundBox, ss, clamp, lerp } from '../studio.js';
import { TEMA, orb, renk, top3, V3, torna, cift, konfeti } from '../parca.js';
const N = 11, R = 3.7, DY = 0.95, DT = 0.86, G = 21, HA = 1.0, LK = 1.18, TL = 0.3, RB = 0.3, FL = 0.07, T0 = 1.35, S = { s: [], b: [] }, th = k => -0.5 + k * DT, yk = k => 6.6 - k * DY;
const uc = (k, s, yuk) => V3(R * Math.sin(th(k)) + s * LK * Math.cos(th(k)), yk(k) + 0.62 + (yuk ? 1 : -1) * LK * Math.sin(TL) + RB + 0.1, R * Math.cos(th(k)) - s * LK * Math.sin(th(k)));
const FIR = [...Array(N).keys()].map(k => { const a = uc(k, 1, true), b = k < N - 1 ? uc(k + 1, -1, true) : V3(0, -4.1 + RB, 0), h = k < N - 1 ? HA : 1.7, tu = Math.sqrt(2 * h / G), td = Math.sqrt(2 * (h + a.y - b.y) / G); return { a, b, h, tu, T: tu + td }; });
const TI = [T0]; for (let k = 0; k < N; k++) TI.push(TI[k] + FL + FIR[k].T); const TS = TI[N], DUR = Math.round((TS + 2.6) * 2) / 2;
const uc2 = (k, u) => { const { a, b, tu } = FIR[k]; return V3(lerp(a.x, b.x, u / FIR[k].T), a.y + G * tu * u - 0.5 * G * u * u, lerp(a.z, b.z, u / FIR[k].T)); };
export default {
  dur: DUR, fps: 30, fov: 26, motionBlur: 3, floorY: -4.6, ...TEMA.mor, arka: 0.8, exposure: 1.0,
  light: { key: 2.6, keyPos: [-7, 13, 9], target: [0, 1, 0], shadowR: 11 }, dof: { aperture: 0.0002, maxblur: 0.004 }, bloom: { strength: 0.3, radius: 0.6, threshold: 0.92 },
  rapor() { console.log('atış', TI.map(v => v.toFixed(2)).join(' '), 'DUR', DUR); },
  cam(t) { const e = ss((t - TS + 0.6) / 1.4), k = clamp((t - T0) / (TI[N - 1] - T0)), q = k * (N - 1); return orb({ tg: [0, lerp(yk(q) + 0.2 + 0.6 * k, 1.0, e), 0], az: th(q) * 0.96 + 0.15 + 0.35 * e, el: lerp(0.3, 0.24, e), d: lerp(lerp(24, 30, ss(t / 2)), 47, e) }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx; mesh(chamferCyl(0.75, 12.2, 0.1, 96), renk(M.gunmetal, 0x4a4560, { roughness: 0.45 })).position.y = 1.6; mesh(chamferCyl(1.0, 0.4, 0.1, 96), M.gold).position.y = 7.8; mesh(top3(0.6, 64), M.chrome).position.y = 8.45; mesh(chamferCyl(4.9, 0.45, 0.12, 160), M.blackSteel).position.y = -4.45;
    for (let k = 0; k < N; k++) { const g = group(); g.position.set(R * Math.sin(th(k)), yk(k), R * Math.cos(th(k))); g.rotation.y = th(k); mesh(roundBox(0.34, 0.2, R - 0.6, 0.06), M.gunmetal, g).position.z = -(R - 0.6) / 2; mesh(chamferCyl(0.42, 0.24, 0.05, 48), M.gunmetal, g); for (const z of [-0.36, 0.36]) mesh(roundBox(0.24, 0.66, 0.1, 0.04), M.gold, g).position.set(0, 0.35, z); mesh(chamferCyl(0.09, 0.9, 0.02, 24, 'z'), M.chrome, g).position.y = 0.62; const b = group(g); b.position.y = 0.62; mesh(roundBox(2 * LK + 0.62, 0.11, 0.58, 0.05), M.wood, b); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.23, 0.045, 12, 48).rotateX(Math.PI / 2), M.gold, b).position.set(s * LK, 0.08, 0); const e = new THREE.MeshStandardMaterial({ color: 0x15181d, emissive: new THREE.Color().setHSL(k / N * 0.9, 0.95, 0.52), emissiveIntensity: 0 }); mesh(roundBox(0.46, 0.12, 0.08, 0.03), e, g).position.set(0, 0.0, 0.42); S.s.push({ b, e }); }
    // sıfırıncı bilye: tepeden bırakılır; 1..N: uçta bekleyenler
    for (let k = 0; k <= N; k++) S.b.push(mesh(top3(RB, 48), k ? renk(M.plWhite, new THREE.Color().setHSL((k - 1) / N * 0.9, 0.85, 0.5)) : M.chrome)); const h = uc(0, -1, true); S.k = group(); S.k.position.set(h.x, h.y + 3.2, h.z); for (const s of [-1, 1]) { const c = group(S.k); mesh(roundBox(0.1, 0.5, 0.3, 0.04), M.anoRed, c).position.set(s * (RB + 0.06), 0, 0); c.userData.s = s; } mesh(roundBox(0.9, 0.16, 0.4, 0.05), M.gunmetal, S.k).position.y = 0.42;
    // ortadaki büyük düğme (kolonun önünde)
    S.d = group(); const son = FIR[N - 1].b; S.d.position.set(son.x, -4.22, son.z);
    S.kf = konfeti(ctx, 240, -4.15, { p: [0, 1.5, 0], v: 13, g: 6 });
  },
  update(t) {
    S.s.forEach(({ b, e }, k) => { const u = clamp((t - TI[k]) / FL), x = t - TI[k] - FL, y = t - TS - 0.2 - k * 0.07; b.rotation.z = -TL * 1 + 2 * TL * ss(u) + (x > 0 ? 0.09 * Math.exp(-x * 9) * Math.sin(x * 38) : 0); e.emissiveIntensity = t > TI[k] ? 1.1 + 4 * Math.exp(-(t - TI[k]) / 0.2) + (y > 0 ? 3 * Math.max(0, Math.sin(y * 8)) * Math.exp(-y * 0.8) : 0) : 0; });
    // rotation.z>0 → +x ucu kalkar: başlangıçta +x ucu aşağıda
    const h0 = uc(0, -1, true), td0 = Math.sqrt(2 * 3.2 / G); S.k.children.forEach(c => { if (c.userData.s) c.position.x = c.userData.s * 0.22 * ss((t - T0 + td0 + 0.05) / 0.08); });
    S.b.forEach((m, i) => { // i. bilye: i=0 tepeden; i≥1: (i-1). tahtanın +ucu
      const ata = i ? TI[i - 1] + FL : T0 - td0, var_ = i ? FIR[i - 1].T : td0; if (t < ata) { if (!i) m.position.set(h0.x, h0.y + 3.2, h0.z); else m.position.copy(uc(i - 1, 1, false)).lerp(uc(i - 1, 1, true), ss((t - TI[i - 1]) / FL)); return; }
      const u = t - ata; if (u < var_) { if (i) m.position.copy(uc2(i - 1, u)); else m.position.set(h0.x, h0.y + 3.2 - 0.5 * G * u * u, h0.z); m.rotation.set(u * 9, 0, u * 7); return; }
      if (i < N) { const v = t - TI[i]; m.position.copy(uc(i, -1, true)).lerp(uc(i, -1, false), ss(v / FL)); const z = v - FL; if (z > 0 && z < 0.34) m.position.y += 4 * 0.14 * (z / 0.34) * (1 - z / 0.34); } else { const z = t - TS, r = Math.min(2.6, 3.0 * (1 - Math.exp(-z * 1.4))), b = FIR[N - 1].b, a = th(N - 1) + 0.9; m.position.set(b.x + r * Math.sin(a) * 0, b.y + (z < 0.5 ? 4 * 0.5 * (z / 0.5) * (1 - z / 0.5) : 0), b.z); } });
    S.kf(t - TS);
  },
  sfx() { const ev = [{ t: T0 - 0.6, type: 'tick', g: 0.8 }], P = [2, 1.875, 1.667, 1.5, 1.333, 1.25, 1.125, 1, 0.833, 0.75, 0.667]; for (let k = 0; k < N; k++) { const t = TI[k], p = 0.4 * Math.sin(k * DT); ev.push({ t, type: 'knock', g: 1, f: 0.9 + 0.03 * k, p }, { t, type: 'marimba', g: 0.6, f: P[k] * 0.75, p }, { t: t + FL, type: 'clack', g: 0.5, f: 1, p }, { t: t + FL, type: 'whoosh', d: 0.4, g: 0.35, p }, { t: t + FL + 0.34, type: 'knock', g: 0.25, f: 1.2, p }); } ev.push({ t: TS, type: 'boom', g: 0.8 }, { t: TS, type: 'bell', g: 0.8 }, { t: TS + 0.05, type: 'chime', g: 0.9 }, { t: TS, type: 'balon', g: 0.5 }); return { dur: DUR, ev, beds: [{ kind: 'room', a: 0, b: DUR }], wet: 0.26 }; },
};
