// Umbrella: the runner slides up the shaft, stretchers push the ribs open, a spring catch locks the runner
import { THREE, TAU, ss, clamp, fade, cylY, setRod } from '../engine.js';

const DURATION = 46, D2R = Math.PI / 180, N = 8, HY = 3.0, HR = 0.15, LR = 3.4, LSR = 1.4, LS = 1.489, CATCH = 1.92;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
// runner position as fraction 0 (closed) .. 1 (open, on the catch)
const RK = [[0, 0], [0.6, 0], [2.2, 1], [11.2, 1], [14.4, 0], [15.4, 0], [19.3, 0.45], [19.7, 0.45], [23.8, 0.85], [24.2, 0.85], [27.8, 1.0], [46, 1.0]];
const TAB = []; for (let d = 2; d <= 80; d += 0.25) { const p = d * D2R, xo = LSR * Math.sin(p), yr = HY - LSR * Math.cos(p); TAB.push([yr - Math.sqrt(LS * LS - xo * xo), p]); }
const Y_CLOSED = TAB.find(r => r[1] >= 4 * D2R)[0], Y_OPEN = CATCH + 0.0;
const psiOf = y => { for (let i = 1; i < TAB.length; i++) if (TAB[i][0] >= y) { const [a, pa] = TAB[i - 1], [b, pb] = TAB[i]; return pa + (pb - pa) * (y - a) / (b - a); } return TAB[TAB.length - 1][1]; };
function kinAt(t) {
  const f = kf(t, RK), yr = Y_CLOSED + (Y_OPEN - Y_CLOSED) * f, psi = psiOf(yr), latch = clamp((yr - (CATCH - 0.06)) / 0.06);
  return { t, f, yr, psi, latch, spin: 0.12 * t };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
const RINGS = 10;

export default {
  id: '46',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 14, dist: 21, target: [0, 0.2, 0] },
  cam: [
    [0, 30, 12, 21, 0, 0.6, 0], [4.3, 20, 16, 21, 0, 0.6, 0], [10.9, 12, 8, 20, 0, 0.4, 0],
    [14.6, 16, 6, 13, 0, 1.2, 0], [19.4, 10, 4, 11, 0, 1.8, 0], [23.9, 20, 18, 17, 0, 1.4, 0],
    [28.4, 14, -6, 7.5, 0, 1.9, 0], [32.9, 18, 10, 20, 0, 0.4, 0],
    [35.2, 20, 14, 21, 0, 0.8, 0], [38.2, 26, 16, 21, 0, 0.8, 0], [39.6, 30, 18, 24, 0, -2.0, 0], [46.3, 50, 22, 24, 0, -2.0, 0],
  ],
  floorY: -4.4,
  text: {
    tr: { hook: 'Şemsiye nasıl<br>açılır?', hookSub: 'Şemsiye mekanizması', labels: ['Teller', 'Destek çubukları', 'Kayar bilezik', 'Yaylı tırnak', 'Tepe göbeği', 'Kumaş'],
      c1: 'Teller, çubuklar<br>ve kayar bilezik', c2: 'Tek bilezik <b>tüm</b><br>telleri birden açar',
      s1: pill('#2f7fe0', '1 · Bileziği yukarı it') + '<br>Bilezik mil boyunca kayar', s2: pill('#e8a33a', '2 · Çubuklar teli iter') + '<br>Her çubuk bir teli dışa açar',
      s3: pill('#3fbf80', '3 · Kumaş gerilir') + '<br>Teller açılınca kumaş gerginleşir', s4: pill('#d6453d', '4 · Tırnak kilitler') + '<br>Yaylı tırnak bileziği tutar',
      fbig: '8 + 8', fsub: '8 tel ve 8 destek çubuğu:<br>hepsi tek bilezikten hareket alır', uses: ['Yağmur şemsiyeleri', 'Plaj şemsiyeleri', 'Katlanır çadırlar', 'Açılır anten reflektörleri'] },
    en: { hook: 'How does an umbrella<br>open?', hookSub: 'The umbrella mechanism', labels: ['Ribs', 'Stretchers', 'Runner', 'Spring catch', 'Top notch', 'Canopy'],
      c1: 'Ribs, stretchers<br>and a runner', c2: 'One runner opens<br><b>every</b> rib at once',
      s1: pill('#2f7fe0', '1 · Push the runner up') + '<br>It slides along the shaft', s2: pill('#e8a33a', '2 · Stretchers push') + '<br>Each one swings a rib out',
      s3: pill('#3fbf80', '3 · The canopy tightens') + '<br>Open ribs pull the fabric taut', s4: pill('#d6453d', '4 · The catch locks') + '<br>A spring catch holds the runner',
      fbig: '8 + 8', fsub: '8 ribs and 8 stretchers,<br>all driven by one runner', uses: ['Rain umbrellas', 'Beach umbrellas', 'Pop-up tents', 'Deployable antenna dishes'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#c9d1dc', mat: 'steel', at: [880, 330], p: k => { const a = k.spin; return [(HR + LR * 0.8 * Math.sin(k.psi)) * Math.cos(-a), HY - LR * 0.8 * Math.cos(k.psi), (HR + LR * 0.8 * Math.sin(k.psi)) * Math.sin(-a)]; } },
    { c: '#ffcf5c', mat: 'gold', at: [200, 760], p: k => { const a = k.spin + Math.PI, x = HR + LSR * 0.5 * Math.sin(k.psi); return [x * Math.cos(-a), (k.yr + HY - LSR * Math.cos(k.psi)) / 2, x * Math.sin(-a)]; } },
    { c: '#7fb0ff', mat: 'blue', at: [880, 1000], p: k => [0.2, k.yr, 0.15] },
    { c: '#ff6b6b', mat: 'red', at: [200, 1290], p: [0.12, CATCH - 0.2, 0.1] },
    { c: '#6fe0a4', mat: 'green', at: [200, 330], p: [0, HY + 0.15, 0.1] },
    { c: '#ff9d5a', mat: null, at: [880, 230], p: k => [0.6, HY - 0.5 * Math.cos(k.psi) + 0.2, 0.7] },
  ],
  counters: [
    { label: { tr: 'Tel', en: 'Ribs' }, c: '#c9d1dc', fn: () => '8' },
    { label: { tr: 'Destek çubuğu', en: 'Stretchers' }, c: '#ffcf5c', fn: () => '8' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 15.0, 24.0, 0.4); if (o < 0.01) return '';
    const [x0, y0] = ctx.project([0.55, k.yr - 0.9, 0.2]), [x1, y1] = ctx.project([0.55, k.yr - 0.1, 0.2]);
    return `<g opacity="${o}"><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1 + 24}" stroke="#ff9d3a" stroke-width="12" stroke-linecap="round"/><polygon points="${x1 - 22},${y1 + 28} ${x1 + 22},${y1 + 28} ${x1},${y1 - 4}" fill="#ff9d3a"/></g>`;
  },
  sfxEvents() {
    const ev = [{ t: 0.6, type: 'whoosh', a: 0.6, len: 1.7 }, { t: 11.3, type: 'whoosh', a: 0.35, len: 3.0 }, { t: 15.4, type: 'whoosh', a: 0.3, len: 3.8 }, { t: 19.7, type: 'whoosh', a: 0.3, len: 4.0 }];
    let prev = kinAt(0).latch; for (let t = 0.02; t < DURATION; t += 1 / 120) { const l = kinAt(t).latch; if (l > 0.9 && prev <= 0.9) ev.push({ t, type: 'clunk', a: 0.55 }); prev = l; }
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    S.u = new THREE.Group(); scene.add(S.u);
    const shaft = M(cylY(0.07, 6.8, 16), mats.steel); shaft.position.y = -0.3; S.u.add(shaft);
    const tip = M(new THREE.ConeGeometry(0.09, 0.5, 16), mats.steel); tip.position.y = HY + 0.55; S.u.add(tip);
    const notch = M(cylY(0.2, 0.3, 24), mats.green); notch.position.y = HY; S.u.add(notch);
    const handle = M(new THREE.TorusGeometry(0.45, 0.13, 12, 32, Math.PI), new THREE.MeshStandardMaterial({ color: 0x5a3a24, roughness: 0.6 })); handle.position.set(-0.45, -3.7, 0); handle.rotation.z = Math.PI; S.u.add(handle);
    const grip = M(cylY(0.15, 1.2, 20), new THREE.MeshStandardMaterial({ color: 0x5a3a24, roughness: 0.6 })); grip.position.y = -3.1; S.u.add(grip);
    S.runner = M(cylY(0.17, 0.4, 24), mats.blue); S.u.add(S.runner);
    S.catch = M(new THREE.BoxGeometry(0.12, 0.16, 0.08), mats.red); S.catch.position.set(0.1, CATCH - 0.28, 0); S.u.add(S.catch);
    S.ribs = []; S.str = [];
    for (let i = 0; i < N; i++) {
      const g = new THREE.Group(); g.rotation.y = -i * TAU / N; S.u.add(g);
      const rib = M(cylY(0.03, 1, 8), mats.steel); g.add(rib);
      const end = M(new THREE.SphereGeometry(0.06, 10, 8), mats.steel); g.add(end);
      const st = M(cylY(0.025, 1, 8), mats.gold); g.add(st);
      S.ribs.push({ rib, end }); S.str.push(st);
    }
    // canopy: per panel strip, positions updated per frame
    const nv = N * RINGS * 12, pos = new Float32Array(nv * 3), col = new Float32Array(nv * 3), ca = new THREE.Color(0xd6453d), cb = new THREE.Color(0x26324a);
    for (let v = 0; v < nv; v++) { const panel = Math.floor(v / (RINGS * 12)), c = panel % 2 ? cb : ca; col.set([c.r, c.g, c.b], v * 3); }
    S.cg = new THREE.BufferGeometry(); S.cg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); S.cg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    S.canopy = new THREE.Mesh(S.cg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })); S.canopy.castShadow = true; S.u.add(S.canopy);
  },
  update(k, t) {
    S.u.rotation.y = k.spin;
    S.runner.position.y = k.yr;
    S.catch.position.x = 0.04 + 0.08 * (k.f > 0.98 || k.f < 0.02 ? 1 : 0.2); S.catch.position.y = (k.f > 0.5 ? CATCH : Y_CLOSED) - 0.28;
    const ps = Math.sin(k.psi), pc = Math.cos(k.psi), H = [HR, HY], E = [HR + LR * ps, HY - LR * pc], R = [HR + LSR * ps, HY - LSR * pc];
    S.ribs.forEach(({ rib, end }) => { setRod(rib, [H[0], H[1], 0], [E[0], E[1], 0]); end.position.set(E[0], E[1], 0); });
    S.str.forEach(st => setRod(st, [0.17, k.yr + 0.15, 0], [R[0], R[1], 0]));
    // canopy panels between rib i and i+1, sag between ribs depends on openness
    const a = S.cg.attributes.position.array; let n = 0;
    const P = (i, j, mid) => { const th = (i + (mid ? 0.5 : 0)) * TAU / N, s = j / RINGS, sag = mid ? (0.18 + 0.25 * (1 - ps)) * s : 0, r = (HR + LR * s * ps) * (mid ? Math.cos(Math.PI / N) : 1), y = HY - LR * s * pc - sag; return [r * Math.cos(th), y, r * Math.sin(th)]; };
    for (let i = 0; i < N; i++) for (let j = 0; j < RINGS; j++) {
      const a0 = P(i, j), a1 = P(i, j + 1), b0 = P(i + 1, j), b1 = P(i + 1, j + 1), m0 = P(i, j, true), m1 = P(i, j + 1, true);
      for (const tri of [[a0, a1, m1], [a0, m1, m0], [m0, m1, b1], [m0, b1, b0]]) for (const p of tri) { a[n++] = p[0]; a[n++] = p[1]; a[n++] = p[2]; }
    }
    S.cg.setDrawRange(0, n / 3); S.cg.attributes.position.needsUpdate = true; S.cg.computeVertexNormals();
  },
};
