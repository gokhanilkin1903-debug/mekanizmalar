// Bicycle rear derailleur: the cable pulls a parallelogram sideways, the cage guides the chain onto a bigger sprocket; a spring pulls it back
import { THREE, TAU, ss, clamp, fade, cylZ, setRod, gearGeo } from '../engine.js';

const DURATION = 46, NG = 5, MOD = 0.056, TEETH = [32, 28, 24, 20, 17], DZ = 0.13, RG = 0.12, CL = 0.115, CZ0 = 0.26;
const RS = TEETH.map(n => n * MOD / 2), ZS = TEETH.map((_, i) => i * DZ);
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const GK = [[0, 4], [2.0, 4], [2.7, 3], [16.4, 3], [17.4, 2], [20.6, 2], [21.6, 1], [25.0, 1], [26.8, 0], [29.6, 0], [31.0, 3], [46, 3]];
const V = 1.1;                                          // chain speed (units/s)
const lerpA = (A, g) => { const i = clamp(Math.floor(g), 0, NG - 2), f = clamp(g - i, 0, 1); return A[i] + (A[i + 1] - A[i]) * f; };
function kinAt(t) {
  const g = kf(t, GK), R = lerpA(RS, g), z = lerpA(ZS, g), pull = (4 - g) / 4;
  const G = [0.12, -(R + 0.2 + RG)], T = [G[0] + 0.28, G[1] - 0.72];
  return { t, g, R, z, pull, G, T, s: V * t, gear: Math.round(g) };
}
function chainPath(k) {
  const pts = [], add = (x, y) => pts.push(new THREE.Vector3(x, y, 0));
  add(-3.6, 1.05); add(-2.4, 1.02); add(-1.2, k.R + 0.02);
  for (let a = 90; a >= -100; a -= 15) add(k.R * Math.cos(a * Math.PI / 180), k.R * Math.sin(a * Math.PI / 180));
  for (let a = 170; a <= 270; a += 25) add(k.G[0] + RG * Math.cos(a * Math.PI / 180), k.G[1] + RG * Math.sin(a * Math.PI / 180));
  for (let a = 20; a >= -160; a -= 30) add(k.T[0] + RG * Math.cos(a * Math.PI / 180), k.T[1] + RG * Math.sin(a * Math.PI / 180));
  add(-1.0, k.T[1] + 0.05); add(-2.4, -1.2); add(-3.6, -1.0);
  return new THREE.CatmullRomCurve3(pts, false, 'centripetal');
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
const chip = (x, y, c, a, b, w = 260) => `<rect x="${x - w / 2}" y="${y - 32}" width="${w}" height="62" rx="31" fill="rgba(14,20,34,.88)" stroke="${c}" stroke-width="3"/><text x="${x}" y="${y + 11}" font-size="30" font-weight="700" fill="#cfd6e4" text-anchor="middle">${a} <tspan fill="${c}" font-weight="800">${b}</tspan></text>`;
const B0 = [0.55, -0.35, 1.05];                         // fixed B-knuckle on the dropout

export default {
  id: '57',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 20, el: 10, dist: 8, target: [-0.3, -0.4, 0.3] },
  cam: [
    [0, 35, 12, 7, -0.2, -0.1, 0.3], [4.3, 25, 10, 7.5, -0.4, -0.4, 0.3], [10.9, 15, 10, 7.5, -0.4, -0.4, 0.3],
    [14.6, 55, 20, 5, 0.3, -0.6, 0.6], [19.4, 85, 18, 6.2, 0.2, -0.7, 0.4], [23.9, 95, 20, 6.2, 0.2, -0.7, 0.4],
    [24.3, 100, 16, 6.0, 0.2, -0.6, 0.35], [28.4, 75, 20, 6.0, 0.2, -0.6, 0.35], [32.9, 40, 12, 6, -0.2, -0.5, 0.3],
    [35.2, 25, 12, 7.5, -0.4, 0.1, 0.3], [38.2, 30, 14, 7.5, -0.4, 0.1, 0.3], [39.6, 35, 15, 8, -0.4, -1.3, 0.3], [46.3, 60, 18, 8, -0.4, -1.3, 0.3],
  ],
  floorY: -2.6,
  text: {
    tr: { hook: 'Bisiklet vitesi<br>nasıl değişir?', hookSub: 'Arka aktarıcı', labels: ['Vites dişlileri', 'Zincir', 'Paralelkenar', 'Makara kafesi', 'Vites teli', 'Geri çekme yayı'],
      c1: 'Dişliler, zincir ve<br>kayan bir paralelkenar', c2: 'Tel çeker, yay<br><b>geri iter</b>',
      s1: pill('#2f7fe0', '1 · Vites koluna bas') + '<br>Tel paralelkenarı çeker', s2: pill('#e8a33a', '2 · Kafes içe kayar') + '<br>Makaralar zinciri yönlendirir',
      s3: pill('#3fbf80', '3 · Zincir tırmanır') + '<br>Büyük dişli: hafif pedal', s4: pill('#7b5fd6', '4 · Teli bırak') + '<br>Yay kafesi küçük dişliye çeker',
      fbig: '≈ %98', fsub: 'Zincirli aktarma, pedal gücünün<br>neredeyse tamamını tekerleğe iletir', uses: ['Yol ve dağ bisikletleri', 'Şehir bisikletleri', 'Elektrikli bisikletler', 'Kargo bisikletleri'] },
    en: { hook: 'How does a bike<br>change gears?', hookSub: 'The rear derailleur', labels: ['Cassette', 'Chain', 'Parallelogram', 'Pulley cage', 'Shift cable', 'Return spring'],
      c1: 'Sprockets, a chain and<br>a sliding parallelogram', c2: 'The cable pulls,<br>the spring <b>pulls back</b>',
      s1: pill('#2f7fe0', '1 · Push the shifter') + '<br>The cable pulls the parallelogram', s2: pill('#e8a33a', '2 · The cage slides in') + '<br>The pulleys steer the chain',
      s3: pill('#3fbf80', '3 · The chain climbs') + '<br>Bigger sprocket: easier pedaling', s4: pill('#7b5fd6', '4 · Release the cable') + '<br>The spring pulls it to a smaller one',
      fbig: '≈ 98%', fsub: 'A chain drive passes almost all<br>of your pedal power to the wheel', uses: ['Road and mountain bikes', 'City bikes', 'E-bikes', 'Cargo bikes'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ffcf5c', mat: 'gold', at: [200, 330], p: [-0.3, 0.7, 0] },
    { c: '#c9d1dc', mat: 'steel', at: [200, 760], p: [-1.6, 0.98, 0.26] },
    { c: '#7fb0ff', mat: 'blue', at: [880, 330], p: k => [0.42, -0.6, (B0[2] + k.z) / 2 + 0.1] },
    { c: '#6fe0a4', mat: 'green', at: [880, 1150], p: k => [k.T[0], k.T[1], k.z + 0.06] },
    { c: '#ff6b6b', mat: 'red', at: [880, 760], p: [1.1, 0.2, 1.05] },
    { c: '#b79cff', mat: 'purple', at: [200, 1150], p: k => [0.38, -0.75, (B0[2] + k.z) / 2] },
  ],
  counters: [
    { label: { tr: 'Zincir adımı', en: 'Chain pitch' }, c: '#c9d1dc', fn: (t, L) => (L === 'tr' ? '12,7 mm' : '12.7 mm') },
    { label: { tr: 'Arka dişliler', en: 'Rear sprockets' }, c: '#ffcf5c', fn: () => '11–34' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 15.05, 33.0, 0.4); if (o < 0.01) return '';
    const en = ctx.L === 'en';
    return `<g opacity="${o}">${chip(540, 330, '#ffcf5c', en ? 'Sprocket' : 'Dişli', TEETH[k.gear] + (en ? ' teeth' : ' diş'), 300)}</g>`;
  },
  sfxEvents() {
    const ev = [{ t: 0.2, type: 'hum', a: 0.05, len: 45.6, f: 140 }]; let pg = 4;
    for (let t = 0.05; t < DURATION; t += 1 / 60) { const g = Math.round(kinAt(t).g); if (g !== pg) { ev.push({ t, type: 'clunk', a: 0.4 }, { t: t + 0.05, type: 'tick', a: 0.3 }); pg = g; } }
    for (let t = 0.3; t < DURATION; t += 0.31) ev.push({ t, type: 'tick', a: 0.04 });
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    S.cas = new THREE.Group(); scene.add(S.cas);
    TEETH.forEach((n, i) => { const g = M(gearGeo(n, MOD, 0.04, 0.12), mats.gold); g.geometry.center(); g.position.z = ZS[i]; S.cas.add(g); });
    const hub = M(cylZ(0.14, 0.9, 24), mats.steel); hub.position.z = 0.25; scene.add(hub);
    // frame: dropout, chainstay, seatstay
    const drop = M(new THREE.BoxGeometry(0.5, 0.5, 0.08), mats.dark); drop.position.set(0.15, -0.1, 0.85); scene.add(drop);
    const cs = M(new THREE.BoxGeometry(1, 0.12, 0.1), mats.dark); setRod(cs, [0, 0, 0.82], [-3.0, -0.3, 0.6]); scene.add(cs); cs.scale.set(1.3, cs.scale.y, 1.3);
    const ss2 = M(new THREE.BoxGeometry(0.11, 1, 0.09), mats.dark); setRod(ss2, [0, 0, 0.82], [-1.6, 2.4, 0.6]); scene.add(ss2);
    // chain (instanced plates)
    const n = 120; S.nLinks = n;
    S.inner = new THREE.InstancedMesh(new THREE.BoxGeometry(CL * 0.95, 0.075, 0.09), mats.steel, n); S.inner.castShadow = true; scene.add(S.inner);
    S.dummy = new THREE.Object3D();
    // derailleur
    S.bk = M(new THREE.BoxGeometry(0.22, 0.25, 0.16), mats.dark); S.bk.position.set(B0[0], B0[1], B0[2]); scene.add(S.bk);
    S.pk = M(new THREE.BoxGeometry(0.2, 0.22, 0.14), mats.dark); scene.add(S.pk);
    S.links = [0, 1].map(() => { const l = M(new THREE.BoxGeometry(0.07, 1, 0.07), mats.blue); scene.add(l); return l; });
    S.spr = M(new THREE.BoxGeometry(0.03, 1, 0.03), mats.purple); scene.add(S.spr);
    S.cable = M(new THREE.BoxGeometry(0.025, 1, 0.025), mats.red); scene.add(S.cable);
    S.housing = M(new THREE.BoxGeometry(0.06, 1, 0.06), mats.dark); scene.add(S.housing); setRod(S.housing, [1.2, 0.9, 1.05], [0.85, 0.25, 1.05]);
    S.cage = new THREE.Group(); scene.add(S.cage);
    S.pul = [0, 1].map(() => { const p = M(gearGeo(11, 0.022, 0.05, 0.03), mats.green); p.geometry.center(); scene.add(p); return p; });
    S.plates = [0, 1].map(() => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1, 0.02), mats.green); scene.add(p); return p; });
  },
  update(k) {
    S.cas.rotation.z = -k.s / k.R;
    const curve = chainPath(k), L = curve.getLength(), n = S.nLinks;
    const step = L / n, off = (k.s % step) / L;
    for (let i = 0; i < n; i++) {
      const u = ((i / n) + off) % 1, p = curve.getPointAt(u), tg = curve.getTangentAt(u);
      const z = k.z + (CZ0 - k.z) * clamp((-p.x - 0.6) / 2.8, 0, 1);
      S.dummy.position.set(p.x, p.y, z); S.dummy.rotation.set(0, 0, Math.atan2(tg.y, tg.x));
      S.dummy.scale.set(1, 1, i % 2 ? 1 : 0.75); S.dummy.updateMatrix(); S.inner.setMatrixAt(i, S.dummy.matrix);
    }
    S.inner.instanceMatrix.needsUpdate = true;
    // derailleur bodies
    const P = [k.G[0] + 0.18, k.G[1] + 0.28, k.z + 0.06];
    S.pk.position.set(P[0], P[1], P[2]);
    setRod(S.links[0], [B0[0] - 0.05, B0[1] + 0.05, B0[2]], [P[0] - 0.05, P[1] + 0.07, P[2]]);
    setRod(S.links[1], [B0[0] + 0.07, B0[1] - 0.08, B0[2]], [P[0] + 0.07, P[1] - 0.06, P[2]]);
    setRod(S.spr, [B0[0] + 0.01, B0[1] - 0.01, B0[2] - 0.04], [P[0], P[1], P[2] + 0.05]);
    setRod(S.cable, [0.85, 0.25, 1.05], [B0[0] + 0.1, B0[1] + 0.1 - 0.05 * k.pull, B0[2] - 0.05]);
    S.pul[0].position.set(k.G[0], k.G[1], k.z); S.pul[1].position.set(k.T[0], k.T[1], k.z);
    S.pul[0].rotation.z = -k.s / RG; S.pul[1].rotation.z = k.s / RG;
    for (const [i, dz] of [[0, 0.06], [1, -0.06]]) setRod(S.plates[i], [k.G[0], k.G[1] + 0.05, k.z + dz], [k.T[0], k.T[1] - 0.05, k.z + dz]);
    S.plates.forEach(p => p.scale.x = 1);
  },
};
