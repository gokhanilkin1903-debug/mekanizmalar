// Metronome: an inverted pendulum with a sliding weight; a spring-driven escape wheel kicks the anchor once per swing (the tick); higher weight = slower tempo
import { THREE, TAU, ss, clamp, fade, cylZ, cylY, gearGeo } from '../engine.js';

const DURATION = 46, A = 0.42, YE = -0.55, ZE = -0.2, NE = 15, YB = YE - 0.665;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const lin = (x, T) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const [a, va] = T[i - 1], [b, vb] = T[i]; return va + (vb - va) * (x - a) / (b - a); } return T[T.length - 1][1]; };
const BPM_OF = [[0.95, 208], [1.6, 120], [2.5, 60], [2.75, 40]];
const YW = [[0, 1.6], [24.3, 1.6], [28.2, 2.5], [28.7, 2.5], [32.6, 1.0], [33.2, 1.0], [35.5, 1.6], [46, 1.6]];
const WIND = [[15.2, 0], [19.0, 1]];
const DT = 1 / 240, PH = [0];
for (let i = 1; i <= DURATION / DT + 10; i++) PH.push(PH[i - 1] + Math.PI * lin(kf(i * DT, YW), BPM_OF) / 60 * DT);
const look = t => { const x = clamp(t, 0, DURATION) / DT, i = Math.floor(x), f = x - i; return PH[i] + (PH[i + 1] - PH[i]) * f; };
function kinAt(t) {
  const ph = look(t), n = Math.floor(ph / Math.PI), fr = ph / Math.PI - n, yw = kf(t, YW);
  return { t, ph, th: A * Math.sin(ph), n, fr, yw, bpm: Math.round(lin(yw, BPM_OF)), esc: (n + ss(clamp(fr / 0.12))) * TAU / NE / 2, wind: kf(t, WIND) };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
const onRod = (k, y, z = 0.06) => [-y * Math.sin(k.th), y * Math.cos(k.th), z];

function scaleTex() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 2048; const g = cv.getContext('2d');
  g.fillStyle = '#e9e3d4'; g.fillRect(0, 0, 256, 2048);
  g.fillStyle = '#1b2233'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '700 64px Inter, Arial, sans-serif';
  for (const b of [40, 60, 80, 100, 120, 160, 208]) {
    const y = lin(b, BPM_OF.map(([a, c]) => [c, a]).reverse()), py = 2048 * (2.85 - y) / 2.0;
    g.fillRect(150, py - 4, 106, 8); g.fillText(String(b), 140, py);
  }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}

export default {
  id: '60',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: -20, el: 12, dist: 9, target: [0, 0.6, 0] },
  cam: [
    [0, -8, 8, 9.5, 0, 0.9, 0], [4.3, -25, 12, 9.5, 0, 0.5, 0], [10.9, -35, 14, 9.5, 0, 0.5, 0],
    [14.6, -118, 24, 5.2, 0, -1.0, -0.5], [19.4, -132, 28, 5.2, 0, -1.0, -0.5],
    [19.9, -30, 8, 3.4, 0, -0.45, 0], [23.9, -18, 6, 3.4, 0, -0.45, 0],
    [24.4, -15, 8, 8.5, 0, 1.1, 0], [28.4, -5, 8, 8.5, 0, 1.1, 0], [28.9, 8, 10, 8.5, 0, 1.0, 0], [32.9, 20, 12, 8.5, 0, 1.0, 0],
    [35.2, -20, 14, 9.5, 0, 0.6, 0], [38.2, -15, 14, 9.5, 0, 0.6, 0], [39.6, -20, 20, 10, 0, -0.6, 0], [46.3, 20, 24, 10, 0, -0.6, 0],
  ],
  floorY: -1.95,
  text: {
    tr: { hook: 'Metronom tempoyu<br>nasıl tutar?', hookSub: 'Sarkaç ve eşapman', labels: ['Sarkaç', 'Kayar ağırlık', 'Alt ağırlık', 'Çapa', 'Eşapman çarkı', 'Zemberek'],
      c1: 'Sarkaç, kayar ağırlık<br>ve bir eşapman', c2: 'Ağırlık ne kadar <b>yukarıda</b><br>tempo o kadar yavaş',
      s1: pill('#2f7fe0', '1 · Zembereği kur') + '<br>Yay enerjiyi depolar', s2: pill('#e8a33a', '2 · Çark çapayı iter') + '<br>Her geçişte bir tik',
      s3: pill('#3fbf80', '3 · Ağırlık yukarı') + '<br>Salınım yavaşlar', s4: pill('#7b5fd6', '4 · Ağırlık aşağı') + '<br>Tempo hızlanır',
      fbig: '1815', fsub: 'Johann Maelzel patentini aldı;<br>Beethoven ilk kullananlardandı', uses: ['Müzik dersleri', 'Piyano çalışması', 'Davul pratiği', 'Dans provaları'] },
    en: { hook: 'How does a<br>metronome keep time?', hookSub: 'Pendulum and escapement', labels: ['Pendulum', 'Sliding weight', 'Bottom weight', 'Anchor', 'Escape wheel', 'Mainspring'],
      c1: 'A pendulum, a sliding weight<br>and an escapement', c2: 'The <b>higher</b> the weight<br>the slower the beat',
      s1: pill('#2f7fe0', '1 · Wind the spring') + '<br>It stores the energy', s2: pill('#e8a33a', '2 · The wheel kicks') + '<br>One tick per swing',
      s3: pill('#3fbf80', '3 · Weight up') + '<br>The swing slows down', s4: pill('#7b5fd6', '4 · Weight down') + '<br>The tempo speeds up',
      fbig: '1815', fsub: 'Johann Maelzel patented it;<br>Beethoven was an early user', uses: ['Music lessons', 'Piano practice', 'Drum practice', 'Dance rehearsals'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#c9d3e6', mat: 'steel', at: [880, 330], p: k => onRod(k, 0.55) },
    { c: '#ffcf5c', mat: 'gold', at: [200, 330], p: k => onRod(k, k.yw + 0.1, 0.12) },
    { c: '#e8a35a', mat: 'bronze', at: [200, 1150], p: k => onRod(k, -1.05, 0.2) },
    { c: '#b79cff', mat: 'purple', at: [880, 760], p: k => onRod(k, -0.18, -0.2) },
    { c: '#7fb0ff', mat: 'blue', at: [880, 1150], p: [0.32, YE - 0.05, ZE] },
    { c: '#ff6b6b', mat: 'red', at: [200, 760], p: [-0.42, YB, -0.55] },
  ],
  counters: [
    { label: { tr: 'En yavaş', en: 'Slowest' }, c: '#3fbf80', fn: () => '40 BPM' },
    { label: { tr: 'En hızlı', en: 'Fastest' }, c: '#ff6b6b', fn: () => '208 BPM' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 11.1, 33.0, 0.4); if (o < 0.01) return '';
    let s = `<g opacity="${o}"><rect x="140" y="200" width="280" height="150" rx="26" fill="rgba(14,20,34,0.85)" stroke="#ffcf5c" stroke-width="4"/>`;
    s += `<text x="280" y="248" text-anchor="middle" font-size="30" fill="#ffcf5c" font-weight="700">TEMPO</text><text x="280" y="320" text-anchor="middle" font-size="64" fill="#fff" font-weight="800">${k.bpm}<tspan font-size="30" fill="#c9d3e6"> BPM</tspan></text>`;
    const cur = ((k.n % 4) + 4) % 4, flash = 1 - clamp(k.fr / 0.35);
    for (let i = 0; i < 4; i++) { const on = i === cur, r = on ? 30 + 10 * flash : 26; s += `<circle cx="${520 + i * 110}" cy="275" r="${r}" fill="${on ? (i === 0 ? '#ff6b6b' : '#ffcf5c') : 'rgba(14,20,34,0.85)'}" stroke="${i === 0 ? '#ff6b6b' : '#ffcf5c'}" stroke-width="4" opacity="${on ? 0.6 + 0.4 * flash : 1}"/>`; }
    return s + '</g>';
  },
  sfxEvents() {
    const ev = []; let pn = null;
    for (let t = 0.02; t < DURATION; t += 1 / 240) { const n = Math.floor(look(t) / Math.PI); if (pn !== null && n !== pn) ev.push(n % 4 === 0 ? { t, type: 'note', a: 0.25, f: 1760 } : { t, type: 'tick', a: 0.6 }); if (pn !== null && n !== pn && n % 4 === 0) ev.push({ t, type: 'tick', a: 0.6 }); pn = n; }
    for (let t = 15.3; t < 19; t += 0.25) ev.push({ t, type: 'tick', a: 0.2 });
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const base = M(new THREE.BoxGeometry(2.2, 0.3, 1.7), mats.dark); base.position.set(0, -1.8, -0.2); scene.add(base);
    const plate = M(new THREE.BoxGeometry(0.34, 1.95, 0.08), mats.dark); plate.position.set(0, -0.68, -0.85); scene.add(plate);
    const ax = M(cylZ(0.035, 0.9, 12), mats.steel); ax.position.set(0, 0, -0.4); scene.add(ax);
    // pendulum
    S.pend = new THREE.Group(); scene.add(S.pend);
    const up = M(cylY(0.03, 2.95, 12), mats.steel); up.position.y = 1.47; S.pend.add(up);
    const lo = M(cylY(0.03, 1.1, 12), mats.steel); lo.position.y = -0.55; S.pend.add(lo);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 2.0), new THREE.MeshStandardMaterial({ map: scaleTex(), roughness: 0.7 })); sc.position.set(0, 1.85, 0.04); S.pend.add(sc);
    const bob = M(cylZ(0.24, 0.2, 40), mats.bronze); bob.position.set(0, -1.05, 0.06); S.pend.add(bob);
    S.w = M(new THREE.BoxGeometry(0.42, 0.22, 0.2), mats.gold); S.w.position.z = 0.1; S.pend.add(S.w);
    // anchor (rides with the pendulum, behind it)
    const anc = new THREE.Group(); anc.position.z = ZE; S.pend.add(anc);
    const hub = M(cylZ(0.07, 0.08, 16), mats.purple); anc.add(hub);
    for (const s of [-1, 1]) {
      const arm = M(new THREE.BoxGeometry(0.06, 0.3, 0.06), mats.purple); arm.position.set(s * 0.12, -0.11, 0); arm.rotation.z = s * 0.75; anc.add(arm);
      const pal = M(new THREE.BoxGeometry(0.05, 0.08, 0.06), mats.purple); pal.position.set(s * 0.23, -0.21, 0); anc.add(pal);
    }
    // escape wheel + pinion, spring barrel
    S.esc = new THREE.Group(); S.esc.position.set(0, YE, ZE); scene.add(S.esc);
    S.esc.add(M(gearGeo(NE, 0.045, 0.06, 0.04), mats.blue));
    const pn = M(gearGeo(8, 0.035, 0.07, 0.03), mats.gold); pn.position.z = -0.12; S.esc.add(pn);
    const ea = M(cylZ(0.03, 0.7, 10), mats.steel); ea.position.z = -0.3; S.esc.add(ea);
    S.bar = new THREE.Group(); S.bar.position.set(0, YB, -0.32); scene.add(S.bar);
    S.bar.add(M(gearGeo(30, 0.035, 0.07, 0.05), mats.gold));
    const drum = M(cylZ(0.42, 0.28, 48), mats.red); drum.position.z = -0.23; S.bar.add(drum);
    const sp = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 6, 48), mats.steel); sp.position.z = -0.38; S.spr = sp; S.bar.add(sp);
    S.key = new THREE.Group(); S.key.position.set(0, YB, -0.9); scene.add(S.key);
    const ks = M(cylZ(0.04, 0.55, 10), mats.red); ks.position.z = 0.0; S.key.add(ks);
    const kw = M(new THREE.BoxGeometry(0.5, 0.16, 0.05), mats.red); kw.position.z = -0.3; S.key.add(kw);
  },
  update(k) {
    S.pend.rotation.z = k.th;
    S.w.position.y = k.yw;
    S.esc.rotation.z = -k.esc;
    S.bar.rotation.z = k.esc * 8 / 30;
    S.key.rotation.z = -k.wind * TAU * 2;
    S.spr.scale.setScalar(1.15 - 0.3 * k.wind);
  },
};
