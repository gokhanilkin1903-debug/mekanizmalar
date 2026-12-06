// Pull-back toy car: rolling back winds a spiral spring through a 32:8 gear pair; released, the spring drives the axle 4x faster; when spent, the pinion slides out of mesh and the car coasts
import { THREE, TAU, ss, clamp, fade, cylZ, gearGeo } from '../engine.js';

const DURATION = 46, RW = 0.3, AX = [-0.8, 0.8], DR = [-0.5, 0.7], GZ = -0.3;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const WK = [[0, 0], [0.3, 0], [1.5, 1], [1.8, 1], [2.6, 0], [15.2, 0], [19.3, 1], [19.8, 1], [23.8, 0.35], [24.1, 0.35], [28.3, 0], [46, 0]];
function xAt(t) {
  if (t < 4.35) { if (t < 1.8) return -1.2 * kf(t, WK); if (t < 2.6) return -1.2 * kf(t, WK); return 1.8 * (1 - Math.pow(1 - clamp((t - 2.6) / 1.4), 2)); }
  if (t < 28.6) return -1.5 * kf(t, WK);
  return 3.2 * (1 - Math.pow(1 - clamp((t - 28.6) / 4.0), 2));
}
function kinAt(t) {
  const x = xAt(t), w = kf(t, WK), eng = 1 - ss((t - 28.5) / 0.4) + (t < 4.35 ? 0 : 0);
  const wheel = -x / RW, frozen = -xAt(28.5) / RW;
  return { t, x, w, eng: t < 4.35 ? 1 : eng, wheel, drum: t < 28.5 || t < 4.35 ? -wheel * 8 / 32 : -frozen * 8 / 32 };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;

export default {
  id: '66',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: -25, el: 35, dist: 5.5, target: [-0.4, 0.4, 0] },
  cam: [
    [0, -20, 22, 8.8, 0, 0.5, 0], [4.3, -25, 28, 8.8, 0.4, 0.5, 0], [4.35, -25, 32, 7.2, -0.3, 0.5, 0], [10.9, -35, 36, 7.2, -0.3, 0.5, 0],
    [14.6, -25, 45, 4.4, -1.1, 0.45, 0], [19.4, -35, 48, 4.4, -1.4, 0.45, 0],
    [19.9, -10, 46, 3.2, -2.15, 0.5, 0], [23.9, -20, 48, 3.2, -1.15, 0.5, 0],
    [24.4, -30, 48, 2.7, -1.1, 0.5, 0], [28.4, -40, 50, 2.7, -0.65, 0.5, 0],
    [28.9, -5, 30, 7.2, 0.5, 0.5, 0], [32.9, -15, 28, 7.2, 3.0, 0.5, 0],
    [35.2, -20, 28, 8, 3.2, 0.5, 0], [38.2, -15, 28, 8, 3.2, 0.5, 0], [39.6, -20, 30, 8.5, 3.2, 0.0, 0], [46.3, 20, 34, 8.5, 3.2, 0.0, 0],
  ],
  floorY: 0,
  text: {
    tr: { hook: 'Çek-bırak araba<br>nasıl gider?', hookSub: 'Yay ve dişliler', labels: ['Tekerlekler', 'Arka aks', 'Aks pinyonu', 'Büyük dişli', 'Yay tamburu', 'Spiral yay'],
      c1: 'Bir yay, iki dişli<br>ve dört tekerlek', c2: 'Geri çekiş<br><b>yayda saklanır</b>',
      s1: pill('#2f7fe0', '1 · Geri çek') + '<br>Tekerlekler yayı kurar', s2: pill('#e8a33a', '2 · Bırak') + '<br>Yay büyük dişliyi çevirir',
      s3: pill('#3fbf80', '3 · Dişli oranı') + '<br>Pinyon 4 kat hızlı döner', s4: pill('#7b5fd6', '4 · Pinyon ayrılır') + '<br>Araba serbestçe kayar',
      fbig: '×4', fsub: 'Yayın her turu tekerleği<br>dört tur döndürür', uses: ['Oyuncak arabalar', 'Kurmalı oyuncaklar', 'Mutfak zamanlayıcıları', 'Saatler'] },
    en: { hook: 'How does a<br>pull-back car go?', hookSub: 'Spring and gears', labels: ['Wheels', 'Rear axle', 'Axle pinion', 'Big gear', 'Spring drum', 'Spiral spring'],
      c1: 'A spring, two gears<br>and four wheels', c2: 'Pulling back is<br><b>stored in the spring</b>',
      s1: pill('#2f7fe0', '1 · Pull back') + '<br>The wheels wind the spring', s2: pill('#e8a33a', '2 · Let go') + '<br>The spring turns the big gear',
      s3: pill('#3fbf80', '3 · Gear ratio') + '<br>The pinion spins 4× faster', s4: pill('#7b5fd6', '4 · The pinion slides free') + '<br>The car coasts on',
      fbig: '×4', fsub: 'Each turn of the spring<br>spins the wheels four times', uses: ['Toy cars', 'Wind-up toys', 'Kitchen timers', 'Clocks'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#9aa3b5', mat: 'dark', at: [200, 1150], p: k => [k.x + AX[1], RW, 0.63] },
    { c: '#c9d3e6', mat: 'steel', at: [200, 760], p: k => [k.x + AX[0], RW, -0.3] },
    { c: '#e8a35a', mat: 'bronze', at: [880, 1150], p: k => [k.x + AX[0] + 0.05, RW + 0.08, GZ] },
    { c: '#ffcf5c', mat: 'gold', at: [880, 760], p: k => [k.x + DR[0] + 0.3, DR[1] + 0.2, GZ] },
    { c: '#ff6b6b', mat: 'red', at: [880, 330], p: k => [k.x + DR[0] + 0.25, DR[1] + 0.1, -0.2] },
    { c: '#b79cff', mat: 'purple', at: [200, 330], p: k => [k.x + DR[0], DR[1] + 0.1, -0.03] },
  ],
  counters: [
    { label: { tr: 'Dişli oranı', en: 'Gear ratio' }, c: '#ffcf5c', fn: () => '32:8' },
    { label: { tr: 'Tekerlek / yay turu', en: 'Wheel / spring turn' }, c: '#6fe0a4', fn: () => '4' },
  ],
  overlay(t, k, ctx) {
    let s = '';
    const o = fade(t, 15.0, 33.0, 0.3);
    if (o > 0.01) {
      s += `<g opacity="${o}"><rect x="290" y="200" width="500" height="120" rx="26" fill="rgba(14,20,34,0.85)" stroke="#b79cff" stroke-width="4"/><text x="540" y="243" text-anchor="middle" font-size="28" fill="#b79cff" font-weight="700">${ctx.L === 'tr' ? 'YAYDAKİ ENERJİ' : 'SPRING ENERGY'}</text>`;
      s += `<rect x="330" y="265" width="420" height="30" rx="15" fill="#2a3346"/><rect x="330" y="265" width="${Math.max(30, 420 * k.w * k.w)}" height="30" rx="15" fill="#b79cff"/></g>`;
    }
    const o2 = fade(t, 19.8, 28.4, 0.3);
    if (o2 > 0.01) s += `<g opacity="${o2}"><rect x="365" y="340" width="350" height="64" rx="32" fill="#e0525a"/><text x="540" y="384" text-anchor="middle" font-size="32" fill="#fff" font-weight="800">${ctx.L === 'tr' ? 'AĞIR ÇEKİM' : 'SLOW MOTION'}</text></g>`;
    return s;
  },
  sfxEvents() {
    const ev = [{ t: 0.3, type: 'whoosh', a: 0.18, len: 1.2 }, { t: 2.6, type: 'whoosh', a: 0.35, len: 1.4 }, { t: 28.6, type: 'whoosh', a: 0.35, len: 3.5 }, { t: 28.55, type: 'tick', a: 0.6 }];
    for (let t = 15.3; t < 19.3; t += 0.12) ev.push({ t, type: 'tick', a: 0.12 });
    for (let t = 19.9; t < 28.3; t += 0.3) ev.push({ t, type: 'tick', a: 0.1 });
    for (let t = 0.4; t < 1.5; t += 0.08) ev.push({ t, type: 'tick', a: 0.1 });
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    S.car = new THREE.Group(); scene.add(S.car);
    const ch = M(new THREE.BoxGeometry(2.3, 0.06, 0.9), mats.dark); ch.position.set(0, 0.22, 0); S.car.add(ch);
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.75, 1.3), mats.glass); body.position.set(0, 0.72, 0); S.car.add(body);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 1.2), mats.glass); cab.position.set(-0.15, 1.32, 0); S.car.add(cab);
    S.wheels = []; S.axles = [];
    AX.forEach((ax, i) => {
      const a = new THREE.Group(); a.position.set(ax, RW, 0); S.car.add(a); S.axles.push(a);
      a.add(M(cylZ(0.035, 1.3, 12), mats.steel));
      for (const z of [-0.55, 0.55]) { const w = M(cylZ(RW, 0.16, 40), mats.dark); w.position.z = z; a.add(w); const h = M(cylZ(0.14, 0.17, 6), mats.steel); h.position.z = z; a.add(h); }
    });
    S.pin = M(gearGeo(8, 0.025, 0.06, 0.03), mats.bronze); S.pin.position.set(AX[0], RW, GZ); S.car.add(S.pin);
    S.drum = new THREE.Group(); S.drum.position.set(DR[0], DR[1], 0); S.car.add(S.drum);
    const g = M(gearGeo(32, 0.025, 0.06, 0.04), mats.gold); g.position.z = GZ; S.drum.add(g);
    const d = M(cylZ(0.3, 0.3, 40), mats.red); d.position.z = -0.08; S.drum.add(d);
    const sa = M(cylZ(0.035, 0.9, 10), mats.steel); S.drum.add(sa);
    const br = M(new THREE.BoxGeometry(0.12, 0.5, 0.06), mats.dark); br.position.set(DR[0], 0.45, -0.45); S.car.add(br);
    S.spr = new THREE.Mesh(new THREE.BufferGeometry(), mats.purple); S.spr.position.set(DR[0], DR[1], 0.08); S.car.add(S.spr);
  },
  update(k) {
    S.car.position.x = k.x;
    S.axles.forEach(a => { a.rotation.z = k.wheel; });
    S.pin.rotation.z = k.wheel; S.pin.position.z = GZ + 0.22 * (1 - k.eng);
    S.drum.rotation.z = k.drum;
    const turns = 2 + 2.5 * k.w, sp = [];
    for (let i = 0; i <= 160; i++) { const f = i / 160, r = 0.05 + 0.22 * f, a = k.drum - (1 - f) * turns * TAU; sp.push(new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), 0)); }
    S.spr.geometry.dispose(); S.spr.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), 240, 0.014, 5, false);
  },
};
