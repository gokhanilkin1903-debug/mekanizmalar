// Mechanical bathroom scale: the platform presses a lever, the lever tip moves 3x farther and stretches a spring until the spring force balances the load; a rack on the tip turns a pinion and the dial
import { THREE, TAU, ss, clamp, fade, cylZ, cylY, gearGeo, helixGeo, setRod } from '../engine.js';

const DURATION = 46, PV = [-1.2, 0.25], TX = 1.07, KX = -0.5, SX = 0.85, LL = TX - PV[0], KD = 0.0025, PR = 0.07, KA = KD / PR, PC = [1.0, 0.55], DZ = 0.72;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const PK = [[0, 0], [0.5, 0], [0.95, 1], [3.7, 1], [4.2, 0], [15.4, 0], [19.0, 1], [46, 1]];
function kinAt(t) {
  const p = kf(t, PK); let kg = 80 * p;
  if (t > 0.95 && t < 4.2) kg += 22 * Math.exp(-(t - 0.95) * 3) * Math.sin((t - 0.95) * 14);
  const dt = KD * kg;
  return { t, p, kg, dt, la: -dt / LL, dp: dt * (KX - PV[0]) / LL, ds: dt * (SX - PV[0]) / LL, dial: dt / PR, show: t < 4.3 || (t > 14.9) };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;

function dialTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const g = cv.getContext('2d'), c = 512;
  g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = '#1b2233'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 70px Inter, Arial, sans-serif';
  for (let n = 0; n <= 150; n += 2) {
    const a = Math.PI / 2 + n * KA, big = n % 10 === 0;
    g.save(); g.translate(c + 455 * Math.cos(a), c - 455 * Math.sin(a)); g.rotate(Math.PI / 2 - a); g.fillStyle = n % 50 === 0 ? '#c8202a' : '#1b2233'; g.fillRect(-(big ? 5 : 2.5), -(big ? 32 : 16), big ? 10 : 5, big ? 64 : 32); g.restore();
    if (n % 20 === 0) { g.save(); g.translate(c + 360 * Math.cos(a), c - 360 * Math.sin(a)); g.rotate(Math.PI / 2 - a); g.fillStyle = '#1b2233'; g.fillText(String(n), 0, 0); g.restore(); }
  }
  g.font = '700 60px Inter, Arial, sans-serif'; g.fillStyle = '#7a8194'; g.fillText('kg', c, c + 170);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}

export default {
  id: '67',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: -25, el: 22, dist: 7, target: [0, 0.6, 0] },
  cam: [
    [0, 18, 20, 7.6, 0.35, 0.75, 0], [4.3, 35, 30, 7.4, 0.2, 0.5, 0], [10.9, 45, 32, 7.4, 0.2, 0.5, 0],
    [14.6, -12, 14, 5.2, -0.4, 0.6, 0], [19.4, -20, 16, 5.2, -0.4, 0.6, 0],
    [19.9, 150, 14, 4.2, 0.2, 0.4, 0], [23.9, 160, 14, 4.2, 0.2, 0.4, 0],
    [24.4, 172, 8, 2.8, 0.85, 0.4, 0], [28.4, 186, 8, 2.8, 0.85, 0.4, 0],
    [28.9, -62, 12, 2.9, 1.0, 0.5, 0.3], [32.9, -12, 6, 3.1, 1.0, 0.55, 0.7],
    [35.2, -25, 20, 7.2, -0.1, 0.7, 0], [38.2, -20, 20, 7.2, -0.1, 0.7, 0], [39.6, -25, 24, 7.8, -0.1, 0.1, 0], [46.3, 15, 28, 7.8, -0.1, 0.1, 0],
  ],
  floorY: -0.03,
  text: {
    tr: { hook: 'Baskül kilonu<br>nasıl ölçer?', hookSub: 'Kaldıraç ve yay', labels: ['Tabla', 'Kaldıraç', 'Yay', 'Kremayer', 'Pinyon', 'Kadran'],
      c1: 'Bir kaldıraç, bir yay<br>ve bir kadran', c2: 'Ağırlık yayı gerer,<br><b>gerilme kadranı çevirir</b>',
      s1: pill('#2f7fe0', '1 · Tablaya çık') + '<br>Tabla kaldıraca bastırır', s2: pill('#e8a33a', '2 · Kaldıraç büyütür') + '<br>Uç 3 kat fazla iner',
      s3: pill('#3fbf80', '3 · Yay dengeler') + '<br>Yay kuvveti = ağırlık', s4: pill('#7b5fd6', '4 · Kadran döner') + '<br>Kremayer pinyonu çevirir',
      fbig: 'F = k·x', fsub: 'Robert Hooke, 1678:<br>uzama kuvvetle orantılı', uses: ['Banyo tartıları', 'Bagaj kantarları', 'Dinamometreler', 'Mutfak tartıları'] },
    en: { hook: 'How does a<br>scale weigh you?', hookSub: 'Lever and spring', labels: ['Platform', 'Lever', 'Spring', 'Rack', 'Pinion', 'Dial'],
      c1: 'A lever, a spring<br>and a dial', c2: 'Weight stretches the spring,<br><b>the stretch turns the dial</b>',
      s1: pill('#2f7fe0', '1 · Step on') + '<br>The platform presses the lever', s2: pill('#e8a33a', '2 · The lever amplifies') + '<br>The tip moves 3× farther',
      s3: pill('#3fbf80', '3 · The spring balances') + '<br>Spring force = weight', s4: pill('#7b5fd6', '4 · The dial turns') + '<br>The rack turns the pinion',
      fbig: 'F = k·x', fsub: 'Robert Hooke, 1678: stretch<br>is proportional to force', uses: ['Bathroom scales', 'Luggage scales', 'Spring balances', 'Kitchen scales'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#9cc7ff', at: [200, 330], p: k => [-1.0, 0.68 - k.dp, 0.5] },
    { c: '#6fe0a4', mat: 'green', at: [200, 1150], p: k => [0, PV[1] - 1.2 * k.dt / LL, 0.06] },
    { c: '#b79cff', mat: 'purple', at: [880, 330], p: k => [SX, 0.45, 0] },
    { c: '#7fb0ff', mat: 'blue', at: [880, 1150], p: k => [TX + 0.03, 0.4 - k.dt, 0] },
    { c: '#e8a35a', mat: 'bronze', at: [200, 760], p: [PC[0], PC[1], 0.05] },
    { c: '#ffcf5c', mat: 'gold', at: [880, 760], p: [PC[0] + 0.3, PC[1] - 0.3, DZ] },
  ],
  counters: [
    { label: { tr: 'Kaldıraç oranı', en: 'Lever ratio' }, c: '#6fe0a4', fn: () => '×3' },
    { label: { tr: 'Kadran', en: 'Dial range' }, c: '#ffcf5c', fn: () => '0–150 kg' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 11.1, 33.0, 0.4); if (o < 0.01) return '';
    return `<g opacity="${o}"><rect x="365" y="200" width="350" height="150" rx="26" fill="rgba(14,20,34,0.85)" stroke="#ffcf5c" stroke-width="4"/><text x="540" y="248" text-anchor="middle" font-size="30" fill="#ffcf5c" font-weight="700">${ctx.L === 'tr' ? 'AĞIRLIK' : 'WEIGHT'}</text><text x="540" y="322" text-anchor="middle" font-size="64" fill="#fff" font-weight="800">${Math.round(Math.max(0, k.kg))}<tspan font-size="30" fill="#c9d3e6"> kg</tspan></text></g>`;
  },
  sfxEvents() {
    const ev = [{ t: 0.92, type: 'thump', a: 0.8 }, { t: 0.95, type: 'clunk', a: 0.4 }, { t: 15.5, type: 'whoosh', a: 0.15, len: 3.3 }, { t: 18.9, type: 'clunk', a: 0.35 }];
    for (let t = 15.6; t < 19; t += 0.2) ev.push({ t, type: 'tick', a: 0.1 });
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const base = M(new THREE.BoxGeometry(3.4, 0.06, 1.4), mats.dark); base.position.set(-0.1, 0, 0); scene.add(base);
    const pp = M(new THREE.BoxGeometry(0.1, 0.25, 0.3), mats.dark); pp.position.set(PV[0], 0.12, 0); scene.add(pp);
    S.lev = new THREE.Group(); S.lev.position.set(PV[0], PV[1], 0); scene.add(S.lev);
    const lb = M(new THREE.BoxGeometry(LL + 0.1, 0.07, 0.12), mats.green); lb.position.x = LL / 2; S.lev.add(lb);
    S.plat = new THREE.Group(); scene.add(S.plat);
    const top = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.06, 1.2), mats.glass); top.position.set(-0.15, 0.68, 0); S.plat.add(top);
    const ke = M(new THREE.BoxGeometry(0.06, 0.36, 0.1), mats.dark); ke.position.set(KX, 0.47, 0); S.plat.add(ke);
    const ke2 = M(new THREE.BoxGeometry(0.06, 0.36, 0.1), mats.dark); ke2.position.set(-1.5, 0.47, 0.45); S.plat.add(ke2);
    S.blk = M(new THREE.BoxGeometry(0.8, 0.55, 0.7), mats.bronze); scene.add(S.blk);
    // spring from a fixed bracket down to the lever
    const br = M(new THREE.BoxGeometry(0.08, 0.62, 0.08), mats.dark); br.position.set(SX, 0.31, 0.35); scene.add(br);
    const ba = M(new THREE.BoxGeometry(0.08, 0.06, 0.4), mats.dark); ba.position.set(SX, 0.62, 0.17); scene.add(ba);
    S.spr = M(helixGeo(0.05, 12, 0.012, 1), mats.purple); scene.add(S.spr);
    // rack on the lever tip, pinion + dial
    S.rack = new THREE.Group(); scene.add(S.rack);
    const rb = M(new THREE.BoxGeometry(0.05, 0.7, 0.08), mats.blue); rb.position.set(TX + 0.03, 0.6, 0); S.rack.add(rb);
    for (let i = 0; i < 16; i++) { const tt = M(new THREE.BoxGeometry(0.03, 0.02, 0.08), mats.blue); tt.position.set(TX - 0.005, 0.3 + i * 0.04, 0); S.rack.add(tt); }
    S.dial = new THREE.Group(); S.dial.position.set(PC[0], PC[1], 0); scene.add(S.dial);
    S.dial.add(M(gearGeo(10, 0.014, 0.06, 0.02), mats.bronze));
    const sh = M(cylZ(0.025, DZ, 10), mats.steel); sh.position.z = DZ / 2; S.dial.add(sh);
    const rim = M(cylZ(0.44, 0.05, 64), mats.gold); rim.position.z = DZ; S.dial.add(rim);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.42, 64), new THREE.MeshStandardMaterial({ map: dialTex(), roughness: 0.6 })); face.position.z = DZ + 0.027; S.dial.add(face);
    const nd = M(new THREE.ConeGeometry(0.04, 0.16, 3), mats.red); nd.rotation.z = Math.PI; nd.position.set(PC[0], PC[1] + 0.47, DZ + 0.05); scene.add(nd);
    const dp = M(new THREE.BoxGeometry(0.08, PC[1], 0.08), mats.dark); dp.position.set(PC[0], PC[1] / 2 - 0.04, 0.32); scene.add(dp);
  },
  update(k) {
    S.lev.rotation.z = k.la;
    S.plat.position.y = -k.dp;
    S.rack.position.y = -k.dt;
    S.dial.rotation.z = -k.dial;
    setRod(S.spr, [SX, 0.6, 0], [SX, PV[1] - k.ds + 0.04, 0]);
    S.blk.visible = k.p > 0.001 || (k.t > 14.9 && k.t < 33.2) || k.t > 33.2;
    S.blk.position.set(-0.4, 0.71 + 0.275 - k.dp + 0.9 * (1 - k.p), 0);
  },
};
