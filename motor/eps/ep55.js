// Music box: a wound spring turns a pinned drum; each pin lifts a comb tooth and lets it ring; an air-brake fan keeps the speed steady
import { THREE, TAU, ss, clamp, fade, cylX, gearGeo } from '../engine.js';

const DURATION = 46, NT = 12, RD = 0.5, YD = 0.6, XL = -1.15, DX = 0.2, PSI0 = -0.1;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const W = TAU / 12;                                     // one drum turn = 12 s
const SP = [[0, 1], [14.7, 1], [15.3, 0], [19.2, 0], [19.8, 1], [46, 1]];
const WIND = [[0, 0], [15.4, 0], [19.0, 1], [46, 1]];
const DT = 1 / 240, TH = [0];
for (let i = 1; i <= DURATION / DT + 10; i++) TH.push(TH[i - 1] + W * kf(i * DT, SP) * DT);
const look = (A, t) => { const x = clamp(t, 0, DURATION) / DT, i = Math.floor(x), f = x - i; return A[i] + (A[i + 1] - A[i]) * f; };
// an original 24-step tune, one note per half second of drum travel
const TUNE = [0, 4, 7, 4, 9, 7, 4, 2, 5, 9, 11, 9, 7, 4, 5, 2, 0, 4, 7, 11, 9, 7, 4, 0];
const PINS = TUNE.map((n, j) => ({ tooth: n, a: -j * TAU / TUNE.length - 0.3 }));
const FREQ = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66, 1318.51, 1396.91, 1567.98];
const TL = i => 1.35 - 0.045 * i;                       // longer tooth = lower note
function toothLift(i, th) {
  let lift = 0;
  for (const p of PINS) {
    if (p.tooth !== i) continue;
    let psi = ((p.a + th - PSI0) % TAU + TAU) % TAU; if (psi > Math.PI) psi -= TAU;   // 0 = release point
    if (psi > -0.22 && psi <= 0) lift = Math.max(lift, (psi + 0.22) / 0.22 * 0.07);
    else if (psi > 0 && psi < 1.2) { const dt = psi / W; lift = Math.max(lift, Math.abs(0.035 * Math.exp(-dt * 4) * Math.cos(TAU * 6.5 * dt))); }
  }
  return lift;
}
function kinAt(t) { const th = look(TH, t), wind = kf(t, WIND); return { t, th, wind, sp: kf(t, SP), lifts: Array.from({ length: NT }, (_, i) => toothLift(i, th)) }; }
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;

export default {
  id: '55',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 20, el: 30, dist: 9, target: [-0.2, 0.5, 0.3] },
  cam: [
    [0, 30, 32, 9.5, -0.1, 1.1, 0.3], [4.3, 25, 34, 10, -0.2, 0.7, 0.2], [10.9, 15, 36, 10, -0.2, 0.7, 0.2],
    [14.6, -55, 25, 6.5, -1.2, 0.8, -0.6], [19.4, -40, 20, 6.5, -1.0, 0.8, -0.4], [23.9, 20, 30, 5.5, 0.1, 0.6, 0.6],
    [24.3, -80, 14, 4.6, 0.9, 0.75, 0.8], [28.4, -70, 18, 4.6, 0.9, 0.75, 0.8], [28.9, -50, 22, 4.8, -1.6, 1.2, 0], [32.9, -40, 18, 4.8, -1.6, 1.2, 0],
    [35.2, 25, 32, 10, -0.2, 1.3, 0.2], [38.2, 30, 34, 10, -0.2, 1.3, 0.2], [39.6, 35, 34, 10.5, -0.2, -0.3, 0.2], [46.3, 60, 38, 10.5, -0.2, -0.3, 0.2],
  ],
  floorY: -0.05,
  text: {
    tr: { hook: 'Müzik kutusu<br>nasıl çalar?', hookSub: 'Pimli silindir ve tarak', labels: ['Zemberek', 'Kurma kolu', 'Dişliler', 'Pimli silindir', 'Çelik tarak', 'Hava pervanesi'],
      c1: 'Bir yay, pimli bir silindir<br>ve çelik bir tarak', c2: 'Her pim, bir dişi<br><b>çeker ve bırakır</b>',
      s1: pill('#2f7fe0', '1 · Zembereği kur') + '<br>Yay enerjiyi depolar', s2: pill('#e8a33a', '2 · Silindir döner') + '<br>Yay dişlilerle silindiri çevirir',
      s3: pill('#3fbf80', '3 · Pim dişi kaldırır') + '<br>Bırakınca diş titreşip öter', s4: pill('#7b5fd6', '4 · Pervane frenler') + '<br>Hava direnci hızı sabit tutar',
      fbig: '1796', fsub: 'İlk müzik kutusunu İsviçreli saatçi<br>Antoine Favre yaptı', uses: ['Müzik kutuları', 'Latarnalar', 'Kurmalı oyuncaklar', 'Hatıra kutuları'] },
    en: { hook: 'How does a music<br>box play?', hookSub: 'Pinned drum and comb', labels: ['Mainspring', 'Winding key', 'Gear train', 'Pinned drum', 'Steel comb', 'Air-brake fan'],
      c1: 'A spring, a pinned drum<br>and a steel comb', c2: 'Each pin <b>lifts and drops</b><br>one tooth',
      s1: pill('#2f7fe0', '1 · Wind the spring') + '<br>It stores the energy', s2: pill('#e8a33a', '2 · The drum turns') + '<br>Gears pass the spring’s pull on',
      s3: pill('#3fbf80', '3 · A pin plucks a tooth') + '<br>Released, it rings', s4: pill('#7b5fd6', '4 · The fan brakes') + '<br>Air drag keeps the tempo steady',
      fbig: '1796', fsub: 'Swiss watchmaker Antoine Favre<br>made the first music box', uses: ['Music boxes', 'Barrel organs', 'Wind-up toys', 'Keepsake boxes'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ff6b6b', mat: 'red', at: [200, 330], p: [-1.45, YD + 0.3, -1.2] },
    { c: '#b79cff', mat: 'purple', at: [200, 760], p: [-1.95, YD, -1.2] },
    { c: '#ffcf5c', mat: 'gold', at: [880, 330], p: [-1.45, YD + 0.55, 0.1] },
    { c: '#e8a35a', mat: 'bronze', at: [880, 760], p: [0.5, YD + RD, 0] },
    { c: '#7fb0ff', mat: 'blue', at: [880, 1150], p: [0.3, YD - 0.1, 1.3] },
    { c: '#6fe0a4', mat: 'green', at: [200, 1150], p: [-1.85, YD + 0.9, 0] },
  ],
  counters: [
    { label: { tr: 'Tarak dişi', en: 'Comb teeth' }, c: '#7fb0ff', fn: () => '12' },
    { label: { tr: 'Bir tur', en: 'One turn' }, c: '#e8a35a', fn: (t, L) => (L === 'tr' ? '12 sn' : '12 s') },
  ],
  overlay(t, k, ctx) {
    let s = '';
    const o = fade(t, 24.1, 28.4, 0.3);
    if (o > 0.01) k.lifts.forEach((l, i) => { if (l > 0.012) { const [x, y] = ctx.project([XL + i * DX, YD - 0.05 + l, RD + 0.1]); s += `<g opacity="${o * clamp(l * 20, 0, 1)}"><text x="${x + 30}" y="${y - 60}" font-size="54" fill="#ffcf5c">♪</text></g>`; } });
    return s;
  },
  sfxEvents() {
    const ev = []; const prev = new Array(PINS.length).fill(null);
    for (let t = 0.02; t < DURATION; t += 1 / 240) {
      const th = look(TH, t);
      PINS.forEach((p, j) => { let psi = ((p.a + th - PSI0) % TAU + TAU) % TAU; if (psi > Math.PI) psi -= TAU; if (prev[j] !== null && prev[j] <= 0 && psi > 0 && psi < 0.5) ev.push({ t, type: 'note', a: 0.55, f: FREQ[p.tooth] }); prev[j] = psi; });
    }
    for (let t = 15.5; t < 19; t += 0.22) ev.push({ t, type: 'tick', a: 0.22 });
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const base = M(new THREE.BoxGeometry(3.8, 0.12, 3.4), mats.dark); base.position.set(-0.25, 0.0, 0.05); scene.add(base);
    for (const x of [-1.62, 1.4]) { const pl = M(new THREE.BoxGeometry(0.06, 0.62, 0.22), mats.dark); pl.position.set(x, 0.31, 0); scene.add(pl); }
    // pinned drum
    S.drum = new THREE.Group(); S.drum.position.set(0, YD, 0); scene.add(S.drum);
    const cyl = M(cylX(RD, 2.55, 64), mats.bronze); cyl.position.x = -0.05; S.drum.add(cyl);
    const ax = M(cylX(0.05, 3.2, 12), mats.steel); ax.position.x = -0.1; S.drum.add(ax);
    for (const p of PINS) { const pin = M(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 6), mats.steel); pin.position.set(XL + p.tooth * DX, (RD + 0.04) * Math.sin(p.a), (RD + 0.04) * Math.cos(p.a)); pin.rotation.x = Math.PI / 2 - p.a; S.drum.add(pin); }
    // drum gear + spring barrel + fan train
    S.dg = M(gearGeo(30, 0.04, 0.08, 0.05).center().rotateY(Math.PI / 2), mats.gold); S.dg.position.set(-1.45, YD, 0); scene.add(S.dg);
    S.barrel = new THREE.Group(); S.barrel.position.set(-1.45, YD, -1.18); scene.add(S.barrel);
    const bg = M(gearGeo(28, 0.04, 0.08, 0.05).center().rotateY(Math.PI / 2), mats.gold); S.barrel.add(bg);
    const bc = M(cylX(0.5, 0.45, 48), mats.red); bc.position.x = 0.3; S.barrel.add(bc);
    const sp = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 48).rotateY(Math.PI / 2), mats.steel); sp.position.x = 0.54; S.barrel.add(sp);
    S.spr = sp;
    S.key = new THREE.Group(); S.key.position.set(-1.9, YD, -1.18); scene.add(S.key);
    const ks = M(cylX(0.04, 0.5, 10), mats.purple); ks.position.x = 0.2; S.key.add(ks);
    const kw = M(new THREE.BoxGeometry(0.06, 0.5, 0.18), mats.purple); kw.position.x = -0.05; S.key.add(kw);
    S.pin1 = M(gearGeo(8, 0.04, 0.08, 0.03).center().rotateY(Math.PI / 2), mats.gold); S.pin1.position.set(-1.45, YD + 0.76, 0); scene.add(S.pin1);
    const fs = M(cylX(0.025, 0.6, 8), mats.steel); fs.position.set(-1.65, YD + 0.76, 0); scene.add(fs);
    S.fan = new THREE.Group(); S.fan.position.set(-1.9, YD + 0.76, 0); scene.add(S.fan);
    for (const s of [-1, 1]) { const b = M(new THREE.BoxGeometry(0.03, 0.34, 0.16), mats.green); b.position.y = s * 0.2; S.fan.add(b); }
    // comb: slanted base so teeth get shorter toward the high notes
    S.teeth = [];
    for (let i = 0; i < NT; i++) {
      const L = TL(i), x = XL + i * DX, g = new THREE.Group(); g.position.set(x, YD - 0.06, RD + 0.06 + L); scene.add(g);
      const tooth = M(new THREE.BoxGeometry(0.15, 0.04, L), mats.blue); tooth.position.z = -L / 2; g.add(tooth);
      S.teeth.push({ g, L });
      const blk = M(new THREE.BoxGeometry(DX, 0.22, 0.35), mats.blue); blk.position.set(x, YD - 0.04, RD + 0.06 + L + 0.15); scene.add(blk);
    }
  },
  update(k) {
    S.drum.rotation.x = -k.th;
    S.dg.rotation.x = -k.th;
    const bth = k.th * 30 / 28;
    S.barrel.rotation.x = bth - k.wind * 6;
    S.spr.scale.setScalar(0.8 + 0.2 * (1 - k.wind) + 0.15 * clamp(k.th / 20, 0, 1));
    S.key.rotation.x = -k.wind * 6 * 1.0;
    S.pin1.rotation.x = k.th * 30 / 8;
    S.fan.rotation.x = k.th * 30 / 8 * 6;
    S.teeth.forEach(({ g, L }, i) => { g.rotation.x = Math.atan2(k.lifts[i], L); });
  },
};
