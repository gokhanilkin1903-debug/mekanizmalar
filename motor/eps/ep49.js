// Mechanical counter (odometer): digit drums on one axle; carry teeth + transfer pinions advance the next drum by one digit on every 9 → 0
import { THREE, TAU, clamp, fade, cylX, gearGeo } from '../engine.js';

const DURATION = 46, ND = 3, SP = 1.15, RD = 0.55, WD = 0.78, ZP = -0.67;
const XS = i => (1 - i) * SP;
const ROFF = TAU / 20;
const F = p => p;            // drum i: 0 = ones (right) … 3 = thousands (left)
const lin = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * (t - a) / (b - a); } return K[K.length - 1][1]; };
const CK = [[0, 60], [14.9, 85], [19.4, 89], [21.2, 89.15], [23.4, 90.6], [24.6, 98.6], [25.6, 98.85], [27.6, 100.05], [28.6, 100.1], [33.0, 103], [38.2, 103.4], [46, 124]];
const DUR = [[0, 0], [1, 1]];
function kinAt(t) {
  const c = lin(t, CK), d = [];
  for (let i = 0; i < ND; i++) { const p = 10 ** i, lo = c / p; if (i === 0) { d.push(lo); continue; } const below = c % p; d.push(Math.floor(lo) + clamp(below - (p - 1), 0, 1)); }
  return { t, c, d, show: d.map(v => Math.round(v) % 10) };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
const fmt = k => String(Math.floor(k.c + 1e-6) % 1000).padStart(3, '0');
const tag = (x, y, c, s, w = 220) => `<rect x="${x - w / 2}" y="${y - 34}" width="${w}" height="66" rx="33" fill="rgba(14,20,34,.88)" stroke="${c}" stroke-width="3"/><text x="${x}" y="${y + 12}" font-size="38" font-weight="800" letter-spacing="6" fill="#fff" text-anchor="middle">${s}</text>`;

function digitTexture() {
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#eef1f6'; g.fillRect(0, 0, 2048, 256);
  g.fillStyle = '#141a26'; g.font = '700 150px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let n = 0; n < 10; n++) { const x = (n + 0.5) * 204.8; g.save(); g.translate(x, 128); g.rotate(Math.PI / 2); g.fillText(String(n), 0, 8); g.restore(); g.fillStyle = '#c9cfdb'; g.fillRect(n * 204.8, 0, 3, 256); g.fillStyle = '#141a26'; }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}

export default {
  id: '49',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 10, dist: 12, target: [0, 0, 0] },
  cam: [
    [0, 0, 8, 12.5, 0.1, 1.2, 0], [4.3, -30, 20, 11.5, 0.1, 0.5, 0], [10.9, -40, 24, 11.5, 0.1, 0.5, 0],
    [14.6, 40, 15, 6.5, 1.6, 0.2, 0], [19.4, -150, 30, 6.5, 1.1, 0.2, -0.3], [23.9, -140, 32, 7, 1.0, 0.2, -0.3],
    [25.0, -25, 18, 10, 0, 0.6, 0], [28.4, -15, 14, 10, 0, 0.6, 0], [32.9, -125, 40, 8, 0.2, 0.2, -0.3],
    [35.2, -25, 18, 12.5, 0.1, 0.9, 0], [38.2, -30, 20, 12.5, 0.1, 0.9, 0], [39.6, -35, 22, 13, 0.1, -0.9, 0], [46.3, -60, 26, 13, 0.1, -0.9, 0],
  ],
  floorY: -1.25,
  text: {
    tr: { hook: 'Eski sayaçlar<br>nasıl sayar?', hookSub: 'Mekanik sayaç', labels: ['Giriş kolu', 'Birler tamburu', 'Onlar tamburu', 'Elde dişleri', 'Ara dişli', 'Ortak mil'],
      c1: 'Rakamlı tamburlar<br>ve küçük ara dişliler', c2: 'Her tambur, sağındakinden<br><b>10 kat yavaş</b> döner',
      s1: pill('#2f7fe0', '1 · Birler döner') + '<br>Her tık bir rakam ilerletir', s2: pill('#e8a33a', '2 · 9’dan 0’a geçiş') + '<br>Elde dişleri ara dişliyi iter',
      s3: pill('#3fbf80', '3 · Zincirleme elde') + '<br>099 → 100, hepsi birlikte', s4: pill('#7b5fd6', '4 · Geri kalanlar kilitli') + '<br>Ara dişli boşta tamburu tutar',
      fbig: '÷ 10', fsub: 'Her tambur bir sonrakini<br>tam 10 kat yavaşlatır', uses: ['Eski kilometre sayaçları', 'Su ve gaz sayaçları', 'Kaset çalar sayaçları', 'El sayaçları'] },
    en: { hook: 'How do old counters<br>count?', hookSub: 'The mechanical counter', labels: ['Input crank', 'Ones drum', 'Tens drum', 'Carry teeth', 'Transfer pinion', 'Shared axle'],
      c1: 'Numbered drums and<br>small transfer gears', c2: 'Each drum turns<br><b>10× slower</b> than the next',
      s1: pill('#2f7fe0', '1 · The ones drum turns') + '<br>Each click adds one digit', s2: pill('#e8a33a', '2 · From 9 to 0') + '<br>Carry teeth kick the pinion',
      s3: pill('#3fbf80', '3 · A chain of carries') + '<br>099 → 100, all at once', s4: pill('#7b5fd6', '4 · The rest stay locked') + '<br>Idle pinions hold the drums',
      fbig: '÷ 10', fsub: 'Each drum slows the next one<br>by exactly ten times', uses: ['Old car odometers', 'Water and gas meters', 'Tape deck counters', 'Hand tally counters'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ff6b6b', mat: 'red', at: [880, 330], p: F([XS(0) + WD / 2 + 0.55, 0.45, 0]) },
    { c: '#7fb0ff', mat: 'blue', at: [880, 1150], p: F([XS(0), -0.3, RD * 0.95]) },
    { c: '#6fe0a4', mat: 'green', at: [200, 1150], p: F([XS(1), -0.3, RD * 0.95]) },
    { c: '#ffcf5c', mat: 'gold', at: [880, 760], p: F([XS(0) - WD / 2, -RD * 0.7, -RD * 0.55]) },
    { c: '#b79cff', mat: 'purple', at: [200, 330], p: F([(XS(0) + XS(1)) / 2, 0, ZP]) },
    { c: '#c9d1dc', mat: 'steel', at: [200, 760], p: F([XS(ND - 1) - WD / 2 - 0.25, 0, 0]) },
  ],
  counters: [
    { label: { tr: 'Tambur', en: 'Drums' }, c: '#7fb0ff', fn: () => '3' },
    { label: { tr: 'En büyük sayı', en: 'Max count' }, c: '#6fe0a4', fn: () => '999' },
  ],
  overlay(t, k) {
    const o = fade(t, 11.1, 33.0, 0.4);
    return o > 0.01 ? `<g opacity="${o}">${tag(540, 330, '#ffcf5c', fmt(k))}</g>` : '';
  },
  sfxEvents() {
    const ev = []; let prev = Math.floor(kinAt(0).c);
    for (let t = 0.02; t < DURATION; t += 1 / 120) { const k = kinAt(t), n = Math.floor(k.c); if (n !== prev) { ev.push({ t, type: n % 10 === 0 ? 'clunk' : 'tick', a: n % 10 === 0 ? 0.45 : 0.22 }); prev = n; } }
    return ev.filter((e, i, a) => i === 0 || e.t - a[i - 1].t > 0.07 || e.type === 'clunk');
  },
  build(ctx) {
    const { mats } = ctx, scene = new THREE.Group(); ctx.scene.add(scene); const _=0, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const tex = digitTexture();
    const dmat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.05 });
    const ringMats = [mats.blue, mats.green, mats.bronze, mats.bronze];
    S.drums = []; S.pins = [];
    for (let i = 0; i < ND; i++) {
      const g = new THREE.Group(); g.position.x = XS(i); scene.add(g);
      const body = M(new THREE.CylinderGeometry(RD, RD, WD - 0.1, 60, 1, true).rotateZ(Math.PI / 2), dmat); g.add(body);
      const side = M(cylX(RD - 0.02, 0.05, 48), mats.dark); side.position.x = WD / 2 - 0.06; g.add(side);
      const ring = M(gearGeo(20, 0.05, 0.08, 0.06).rotateY(Math.PI / 2), ringMats[i]); ring.position.x = WD / 2 - 0.05; g.add(ring);   // driven ring (left side of the drum, toward higher digit? see below)
      ring.position.x = -(WD / 2 - 0.05);
      const s2 = side.clone(); s2.position.x = -(WD / 2 - 0.06); g.add(s2);
      // carry teeth on the right face (toward the lower drum's pinion)
      if (i < ND - 1) for (const da of [-0.16, 0.16]) { const tt = M(new THREE.BoxGeometry(0.1, 0.12, 0.1), mats.gold); const a = 9.5 * TAU / 10 + ROFF + da; tt.position.set(-(WD / 2) - 0.0, -(RD - 0.06) * Math.sin(a), -(RD - 0.06) * Math.cos(a)); g.add(tt); }
      S.drums.push(g);
    }
    // carry teeth belong to the lower drum's LEFT face; ring gear on the higher drum's RIGHT face → rebuild positions
    S.drums.forEach((g, i) => g.children.forEach(ch => { if (ch.geometry && ch.geometry.type === 'BoxGeometry') ch.position.x = -(WD / 2) - 0.02; }));
    S.drums.forEach((g, i) => { const r = g.children[2]; r.position.x = WD / 2 - 0.02; });
    // ones drum carries teeth too; thousands drum has none
    S.pinions = [];
    for (let i = 0; i < ND - 1; i++) { const p = M(gearGeo(6, 0.05, 0.42, 0.03).rotateY(Math.PI / 2), mats.purple); p.position.set((XS(i) + XS(i + 1)) / 2, 0, ZP); p.geometry.computeBoundingBox(); const bb = p.geometry.boundingBox; p.geometry.translate(-(bb.min.x + bb.max.x) / 2, 0, 0); scene.add(p); S.pinions.push(p); }
    const axle = M(cylX(0.06, ND * SP + 1.6, 16), mats.steel); axle.position.x = 0.15; scene.add(axle);
    const paxle = M(cylX(0.035, ND * SP, 12), mats.steel); paxle.position.set(0, 0, ZP); scene.add(paxle);
    for (const x of [XS(ND - 1) - WD / 2 - 0.3, XS(0) + WD / 2 + 0.3]) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.9, 2.1), mats.glass); pl.position.set(x, -0.15, -0.25); scene.add(pl); }
    const base = M(new THREE.BoxGeometry(ND * SP + 1.4, 0.15, 2.2), mats.dark); base.position.set(0, -1.15, -0.25); scene.add(base);
    // window bezel in front
    const bz = mats.dark, bw = ND * SP + 0.2;
    for (const y of [0.33, -0.33]) { const b = M(new THREE.BoxGeometry(bw, 0.08, 0.06), bz); b.position.set(0, y, RD + 0.12); scene.add(b); }
    // input crank on the right end
    S.crank = new THREE.Group(); S.crank.position.x = XS(0) + WD / 2 + 0.55; scene.add(S.crank);
    const arm = M(new THREE.BoxGeometry(0.08, 0.6, 0.1), mats.red); arm.position.y = 0.3; S.crank.add(arm);
    const knob = M(cylX(0.08, 0.3, 14), mats.red); knob.position.set(0.15, 0.6, 0); S.crank.add(knob);
  },
  update(k) {
    S.drums.forEach((g, i) => { g.rotation.x = k.d[i] * TAU / 10 + ROFF; });
    S.pinions.forEach((p, i) => { p.rotation.x = -k.d[i + 1] * TAU / 10 * (20 / 6); });
    S.crank.rotation.x = k.d[0] * TAU / 10;
  },
};
