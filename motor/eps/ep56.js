// Stapler: pressing the head closes the magazine, the driver blade pushes the front staple through the paper, the anvil curls the legs, a spring feeds the next one
import { THREE, TAU, ss, clamp, fade, setRod, helixGeo } from '../engine.js';

const DURATION = 46, HX = -1.6, HY = 0.36, FX = 1.5, SPC = 0.07, NS = 12, LEG = 0.25, ZL = 0.25, BMAX = 0.11, YC0 = 0.44;
const lin = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * (t - a) / (b - a); } return K[K.length - 1][1]; };
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const PK = [[0, 0], [1.0, 0], [1.35, 1], [1.7, 2], [2.3, 2], [2.7, 0], [15.2, 0], [17.6, 1], [19.6, 1], [23.9, 1.63], [24.1, 1.63], [28.3, 2], [29.0, 2], [30.4, 0], [39.8, 0], [40.2, 1], [40.5, 2], [40.9, 2], [41.3, 0], [46, 0]];
const FIRE = [2.3, 29.0, 40.9];
const ZP = [[0, 0], [3.0, 0], [3.8, -0.9], [31.0, -0.9], [31.8, -1.8], [46, -1.8]];
function kinAt(t) {
  const P = lin(t, PK), d = clamp(P - 1, 0, 1), fired = FIRE.filter(f => t >= f).length;
  const feed = FIRE.reduce((a, f) => a + clamp((t - f - 0.4) / 0.6, 0, 1), 0);
  const crown = YC0 - 0.3 * d, b = clamp(-(crown - LEG), 0, BMAX);
  return { t, P, d, fired, feed, crown, b, zp: lin(t, ZP), am: 0.14 * (1 - clamp(P, 0, 1)), ah: 0.2 * (1 - clamp(P, 0, 1)) - 0.3 * d / (FX - HX) };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
function makeStaple(mat) {
  const g = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.03, 2 * ZL + 0.03), mat); g.add(crown);
  g.userData.legs = [-1, 1].map(sz => { const up = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1, 0.03), mat), lo = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1, 0.03), mat); g.add(up); g.add(lo); return { sz, up, lo }; });
  return g;
}
function bendStaple(g, b) {
  for (const { sz, up, lo } of g.userData.legs) {
    const z = sz * ZL, yb = -(LEG - b), phi = (b / BMAX) * Math.PI / 2;
    setRod(up, [0, 0, z], [0, yb, z]);
    if (b > 0.003) { lo.visible = true; setRod(lo, [0, yb, z], [0, yb - b * Math.cos(phi), z - sz * b * Math.sin(phi)]); } else lo.visible = false;
  }
}

export default {
  id: '56',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 12, dist: 9, target: [0, 0.3, 0] },
  cam: [
    [0, 30, 20, 7.5, 0.6, 0.6, 0], [4.3, 20, 16, 8.5, 0, 0.4, 0], [10.9, 10, 14, 8.5, 0, 0.4, 0],
    [14.6, 25, 12, 5.5, 0.6, 0.4, 0], [19.4, 10, 6, 2.6, 1.5, 0.25, 0], [23.9, 4, 4, 2.6, 1.5, 0.2, 0],
    [24.3, 20, -12, 2.2, 1.5, 0.0, 0], [28.4, 35, -18, 2.2, 1.5, 0.0, 0], [28.9, -25, 18, 6, -0.2, 0.4, 0], [32.9, -35, 22, 6, -0.2, 0.4, 0],
    [35.2, 20, 18, 8.5, 0.2, 0.9, 0.3], [38.2, 25, 20, 8.5, 0.2, 0.9, 0.3], [39.6, 30, 22, 9, 0.2, -0.4, 0.3], [46.3, 55, 26, 9, 0.2, -0.4, 0.3],
  ],
  floorY: -0.2,
  text: {
    tr: { hook: 'Zımba teli<br>nasıl bükülür?', hookSub: 'Ofis zımbası', labels: ['Kafa', 'Bıçak', 'Zımba telleri', 'İtici yay', 'Örs', 'Menteşe'],
      c1: 'Bir kafa, bir bıçak,<br>tel şeridi ve örs', c2: 'Bıçak iter,<br><b>örs büker</b>',
      s1: pill('#2f7fe0', '1 · Kafaya bas') + '<br>Hazne kâğıda iner', s2: pill('#e8a33a', '2 · Bıçak teli iter') + '<br>Bacaklar kâğıdı deler',
      s3: pill('#3fbf80', '3 · Örs büker') + '<br>Oluklar bacakları içe kıvırır', s4: pill('#7b5fd6', '4 · Yay yenisini iter') + '<br>Sıradaki tel öne gelir',
      fbig: '2 mod', fsub: 'Örsü çevirince bacaklar dışa bükülür:<br>kolay sökülen geçici zımba', uses: ['Ofis zımbaları', 'Döşeme zımbaları', 'Karton kutu zımbaları', 'Ciltleme makineleri'] },
    en: { hook: 'How does a staple<br>get bent?', hookSub: 'The office stapler', labels: ['Head', 'Driver blade', 'Staple strip', 'Feed spring', 'Anvil', 'Hinge'],
      c1: 'A head, a driver,<br>a strip and an anvil', c2: 'The blade pushes,<br><b>the anvil bends</b>',
      s1: pill('#2f7fe0', '1 · Press the head') + '<br>The magazine meets the paper', s2: pill('#e8a33a', '2 · The blade drives') + '<br>The legs pierce the paper',
      s3: pill('#3fbf80', '3 · The anvil bends') + '<br>Its grooves curl the legs in', s4: pill('#7b5fd6', '4 · The spring feeds') + '<br>The next staple slides forward',
      fbig: '2 modes', fsub: 'Turn the anvil and the legs bend out:<br>an easy-to-remove temporary staple', uses: ['Office staplers', 'Upholstery staplers', 'Carton staplers', 'Bookbinding machines'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ff6b6b', mat: 'red', at: [200, 330], p: k => [0.2, HY + 0.45 + 0.2 * (1 - clamp(k.P, 0, 1)) * 1.6, 0.2] },
    { c: '#c9d1dc', mat: 'steel', at: [880, 330], p: k => [FX, k.crown + 0.2, 0.3] },
    { c: '#ffcf5c', mat: 'gold', at: [880, 760], p: k => [FX - 0.5, YC0 - 0.05 + 0.14 * (1 - clamp(k.P, 0, 1)) * 1.5, ZL] },
    { c: '#6fe0a4', mat: 'green', at: [200, 760], p: k => [-0.6, HY + 0.12 + 0.14 * (1 - clamp(k.P, 0, 1)) * 0.6, 0] },
    { c: '#7fb0ff', mat: 'blue', at: [880, 1150], p: [FX, -0.02, 0.35] },
    { c: '#b79cff', mat: 'purple', at: [200, 1150], p: [HX, HY, 0.35] },
  ],
  counters: [
    { label: { tr: 'Tel kalınlığı', en: 'Wire thickness' }, c: '#ffcf5c', fn: (t, L) => (L === 'tr' ? '≈ 0,5 mm' : '≈ 0.5 mm') },
    { label: { tr: 'Bacak boyu', en: 'Leg length' }, c: '#7fb0ff', fn: () => '6 mm' },
  ],
  overlay() { return ''; },
  sfxEvents() { return [{ t: 1.7, type: 'clunk', a: 0.7 }, { t: 2.6, type: 'tick', a: 0.3 }, { t: 17.6, type: 'tick', a: 0.3 }, { t: 21.5, type: 'clunk', a: 0.35 }, { t: 26.0, type: 'clunk', a: 0.6 }, { t: 29.6, type: 'tick', a: 0.35 }, { t: 40.5, type: 'clunk', a: 0.7 }, { t: 41.4, type: 'tick', a: 0.3 }]; },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const base = M(new THREE.BoxGeometry(3.0, 0.14, 0.9), mats.dark); base.position.set(-0.4, -0.07, 0); scene.add(base);
    const bfront = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, 0.9), mats.glass); bfront.position.set(FX - 0.05, -0.07, 0); scene.add(bfront);
    const anvil = M(new THREE.BoxGeometry(0.22, 0.02, 0.7), mats.blue); anvil.position.set(FX, -0.13, 0); scene.add(anvil);
    for (const sz of [-1, 1]) { const gr = M(new THREE.BoxGeometry(0.08, 0.04, 0.16), mats.blue); gr.position.set(FX, -0.1, sz * 0.17); scene.add(gr); }
    const post = M(new THREE.BoxGeometry(0.3, 0.36, 0.6), mats.purple); post.position.set(HX + 0.05, 0.18, 0); scene.add(post);
    const pin = M(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 14).rotateX(Math.PI / 2), mats.purple); pin.position.set(HX, HY, 0); scene.add(pin);
    // paper (slides sideways between staples) + fired staples ride with it
    S.paper = new THREE.Group(); scene.add(S.paper);
    const pm = new THREE.MeshStandardMaterial({ color: 0xf4f1e8, roughness: 0.9, transparent: true, opacity: 0.8 });
    const sheets = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.11, 2.6), pm); sheets.position.set(FX + 0.2, 0.055, 0.6); S.paper.add(sheets);
    // magazine group (rotates about the hinge)
    S.mag = new THREE.Group(); S.mag.position.set(HX, HY, 0); scene.add(S.mag);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(FX - HX + 0.12, 0.3, 0.62), mats.glass); ch.position.set((FX - HX + 0.12) / 2, YC0 - 0.15 - HY, 0); S.mag.add(ch);
    const rail = M(new THREE.BoxGeometry(FX - HX, 0.03, 0.1), mats.steel); rail.position.set((FX - HX) / 2, YC0 - 0.02 - HY, 0); S.mag.add(rail);
    S.staples = []; for (let i = 0; i < NS; i++) { const g = makeStaple(mats.gold); S.mag.add(g); S.staples.push(g); bendStaple(g, 0); }
    S.pusher = M(new THREE.BoxGeometry(0.1, 0.22, 0.4), mats.green); S.mag.add(S.pusher);
    S.spring = M(helixGeo(0.06, 14, 0.012, 1), mats.green); S.spring.geometry.rotateZ(Math.PI / 2); S.mag.add(S.spring);
    // head group
    S.head = new THREE.Group(); S.head.position.set(HX, HY, 0); scene.add(S.head);
    S.headMat = mats.red;
    const cap = M(new THREE.BoxGeometry(FX - HX + 0.3, 0.16, 0.72), mats.red); cap.position.set((FX - HX + 0.3) / 2 - 0.05, YC0 + 0.32 - HY, 0); S.head.add(cap);
    const nose = M(new THREE.BoxGeometry(0.22, 0.25, 0.72), mats.red); nose.position.set(FX - HX + 0.03, YC0 + 0.15 - HY, 0); S.head.add(nose);
    S.driver = M(new THREE.BoxGeometry(0.035, 0.32, 0.56), mats.steel); S.driver.position.set(FX - HX, YC0 + 0.17 - HY, 0); S.head.add(S.driver);
    S.fired = FIRE.map(() => { const g = makeStaple(mats.gold); scene.add(g); g.visible = false; return g; });
  },
  update(k, t) {
    S.mag.rotation.z = k.am; S.head.rotation.z = k.ah;
    S.paper.position.z = k.zp;
    // live strip inside the magazine (local coords, closed frame)
    S.staples.forEach((g, i) => {
      const slot = i - k.feed;                       // 0 = front position
      const active = i === k.fired && k.P > 1.0001;
      g.visible = i >= k.fired;
      g.position.set(FX - HX - slot * SPC, (active ? k.crown : YC0) - HY, 0);
      bendStaple(g, active ? k.b : 0);
    });
    const last = NS - 1 - k.feed;
    S.pusher.position.set(FX - HX - (last + 1) * SPC - 0.05, YC0 - 0.12 - HY, 0);
    const sx0 = 0.15, sx1 = FX - HX - (last + 1) * SPC - 0.1; S.spring.position.set((sx0 + sx1) / 2, YC0 - 0.12 - HY, 0); S.spring.scale.x = Math.max(0.05, sx1 - sx0);
    S.fired.forEach((g, j) => { g.visible = t >= FIRE[j]; if (g.visible) { g.position.set(FX, YC0 - 0.3, k.zp - lin(FIRE[j], ZP)); bendStaple(g, BMAX); } });
    S.headMat.transparent = true; S.headMat.opacity = 1 - 0.65 * Math.max(fade(t, 19.4, 28.5, 0.4), 0);
    S.headMat.depthWrite = S.headMat.opacity > 0.9;
  },
};
