// Combination padlock: a dial turns a drive cam; pins pick up three notched wheels one by one; when all notches line up the fence drops and the shackle springs open
import { THREE, TAU, ss, clamp, fade, cylZ, cylY, extrude } from '../engine.js';

const DURATION = 46, R = 0.8, NH = 0.11, ND = 0.17, PR = 0.45, DEL = 0.07 / PR * 2, H = Math.PI - DEL;
const ZC = 0.5, ZW = [0.22, -0.06, -0.34], TH = 0.12;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const DIAL = [[0, 0], [0.4, 0], [2.3, 0.5], [4.2, 0], [15.0, 0], [19.2, 3.3], [19.6, 3.3], [23.7, 0.85], [24.1, 0.85], [28.2, 2.2], [46, 2.2]].map(([t, v]) => [t, v * TAU]);
const FENCE = [[28.6, 0], [29.2, 1]], SHK = [[29.25, 0], [29.8, 1]];
const STOPS = [19.2, 23.7, 28.2];
// simulate wheels: each is dragged by its neighbour once the slack (one turn minus the pins) is used up
const DT = 1 / 240, SIM = [];
{ let w = [0, 1.0, 2.5, 0.0]; for (let i = 0; i <= DURATION / DT + 10; i++) { w = w.slice(); w[0] = kf(i * DT, DIAL); for (let j = 1; j < 4; j++) { const d = w[j - 1] - w[j]; if (d > H) w[j] = w[j - 1] - H; else if (d < -H) w[j] = w[j - 1] + H; } SIM.push(w); } }
const simAt = t => { const x = clamp(t, 0, DURATION) / DT, i = Math.floor(x), f = x - i; return SIM[i].map((v, j) => v + (SIM[i + 1][j] - v) * f); };
const FIN = SIM[SIM.length - 1];
const NOTCH = [1, 2, 3].map(j => Math.PI / 2 + FIN[j]);      // notch sits at the top once the code is dialed
const numAt = th => ((Math.round(th * 40 / TAU) % 40) + 40) % 40;
const CODE = STOPS.map(t => numAt(kf(t, DIAL)));
function kinAt(t) { const w = simAt(t); return { t, th: w[0], w, fence: kf(t, FENCE), shk: kf(t, SHK), num: numAt(w[0]) }; }
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;

function dialTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const g = cv.getContext('2d'), c = 512;
  g.fillStyle = '#2a2140'; g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = '#eef1f6'; g.strokeStyle = '#eef1f6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 84px Inter, Arial, sans-serif';
  for (let n = 0; n < 40; n++) {
    const a = Math.PI / 2 + n * TAU / 40, big = n % 5 === 0;
    g.save(); g.translate(c + 470 * Math.cos(a), c - 470 * Math.sin(a)); g.rotate(Math.PI / 2 - a); g.fillRect(-(big ? 7 : 4), -(big ? 34 : 20), big ? 14 : 8, big ? 68 : 40); g.restore();
    if (big) { g.save(); g.translate(c + 360 * Math.cos(a), c - 360 * Math.sin(a)); g.rotate(Math.PI / 2 - a); g.fillText(String(n), 0, 0); g.restore(); }
  }
  g.beginPath(); g.arc(c, c, 120, 0, TAU); g.fillStyle = '#3a2f58'; g.fill();
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
function wheelGeo(n) {
  const s = new THREE.Shape();
  s.moveTo(R * Math.cos(n + NH), R * Math.sin(n + NH)); s.absarc(0, 0, R, n + NH, n - NH + TAU, false);
  s.lineTo((R - ND) * Math.cos(n - NH * 0.8), (R - ND) * Math.sin(n - NH * 0.8)); s.lineTo((R - ND) * Math.cos(n + NH * 0.8), (R - ND) * Math.sin(n + NH * 0.8)); s.closePath();
  const h = new THREE.Path(); h.absarc(0, 0, 0.07, 0, TAU, true); s.holes.push(h);
  return extrude(s, TH, 0.012, 64);
}

export default {
  id: '59',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: -35, el: 25, dist: 8.5, target: [0, 0.6, 0] },
  cam: [
    [0, -20, 22, 8.0, 0, 0.9, 0.2], [4.3, -62, 30, 8.5, 0, 0.5, 0], [10.9, -70, 30, 8.5, 0, 0.5, 0],
    [14.6, -78, 22, 6.2, 0, 0.5, 0], [19.4, -95, 26, 6.2, 0, 0.5, 0], [23.9, -110, 34, 6.0, 0, 0.6, 0],
    [28.4, -75, 42, 5.2, 0, 0.7, 0], [28.9, -50, 22, 7.2, 0, 1.1, 0], [32.9, -35, 22, 7.6, 0, 1.2, 0],
    [35.2, -30, 26, 9, 0, 0.9, 0], [38.2, -25, 26, 9, 0, 0.9, 0], [39.6, -20, 28, 9.5, 0, -0.4, 0], [46.3, 15, 32, 9.5, 0, -0.4, 0],
  ],
  floorY: -1.05,
  text: {
    tr: { hook: 'Şifreli kilit<br>nasıl açılır?', hookSub: 'Diskler ve çentikler', labels: ['Kadran', 'Tahrik kamı', 'Şifre diskleri', 'Disk pimleri', 'Kilit dili', 'Kanca'],
      c1: 'Kadran, üç disk<br>ve bir kilit dili', c2: 'Her diskte bir <b>çentik</b> var<br>hepsi aynı hizaya gelmeli',
      s1: pill('#2f7fe0', '1 · Üç tur çevir') + '<br>Arka disk 1. sayıda durur', s2: pill('#e8a33a', '2 · Ters yöne dön') + '<br>Orta disk 2. sayıya gelir',
      s3: pill('#3fbf80', '3 · Yeniden çevir') + '<br>Ön disk de hizalanır', s4: pill('#7b5fd6', '4 · Dil düşer') + '<br>Kanca serbest kalır',
      fbig: '64.000', fsub: '40 sayılı kadran, 3 sayı:<br>40 × 40 × 40 olasılık', uses: ['Asma kilitler', 'Kasalar', 'Dolap kilitleri', 'Bavul kilitleri'] },
    en: { hook: 'How does a<br>combination lock open?', hookSub: 'Wheels and notches', labels: ['Dial', 'Drive cam', 'Code wheels', 'Wheel pins', 'Fence', 'Shackle'],
      c1: 'A dial, three wheels<br>and a fence', c2: 'Each wheel has a <b>notch</b><br>they must all line up',
      s1: pill('#2f7fe0', '1 · Spin three turns') + '<br>The back wheel stops at no. 1', s2: pill('#e8a33a', '2 · Reverse') + '<br>The middle wheel reaches no. 2',
      s3: pill('#3fbf80', '3 · Turn back') + '<br>The front wheel lines up', s4: pill('#7b5fd6', '4 · The fence drops') + '<br>The shackle is free',
      fbig: '64,000', fsub: '40-number dial, 3 numbers:<br>40 × 40 × 40 combinations', uses: ['Padlocks', 'Safes', 'Lockers', 'Luggage locks'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#b79cff', mat: 'purple', at: [200, 330], p: [-0.7, 0.75, 0.93] },
    { c: '#ff6b6b', mat: 'red', at: [200, 1150], p: [-0.4, -0.35, ZC] },
    { c: '#ffcf5c', mat: 'gold', at: [880, 1150], p: [0.55, -0.55, ZW[1]] },
    { c: '#7fb0ff', mat: 'blue', at: [200, 760], p: k => { const a = Math.PI / 2 - k.w[1]; return [PR * Math.cos(a), PR * Math.sin(a), ZW[0] + 0.12]; } },
    { c: '#6fe0a4', mat: 'green', at: [880, 760], p: [0, 0.88, -0.06] },
    { c: '#c9d3e6', mat: 'steel', at: [880, 330], p: [0.75, 1.75, -0.06] },
  ],
  counters: [
    { label: { tr: 'Disk', en: 'Wheels' }, c: '#ffcf5c', fn: () => '3' },
    { label: { tr: 'Kadrandaki sayı', en: 'Dial numbers' }, c: '#b79cff', fn: () => '40' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 15.0, 33.0, 0.4); if (o < 0.01) return '';
    const L = ctx.L, col = ['#2f7fe0', '#e8a33a', '#3fbf80'];
    let s = `<g opacity="${o}"><rect x="140" y="200" width="250" height="150" rx="26" fill="rgba(14,20,34,0.85)" stroke="#b79cff" stroke-width="4"/>`;
    s += `<text x="265" y="248" text-anchor="middle" font-size="30" fill="#b79cff" font-weight="700">${L === 'tr' ? 'KADRAN' : 'DIAL'}</text><text x="265" y="320" text-anchor="middle" font-size="68" fill="#fff" font-weight="800">${k.num}</text>`;
    STOPS.forEach((ts, i) => {
      const on = t >= ts - 0.05, x = 450 + i * 170;
      s += `<rect x="${x}" y="200" width="150" height="150" rx="26" fill="${on ? col[i] : 'rgba(14,20,34,0.85)'}" stroke="${col[i]}" stroke-width="4"/>`;
      s += `<text x="${x + 75}" y="248" text-anchor="middle" font-size="30" fill="#fff" font-weight="700" opacity="0.85">${i + 1}.</text><text x="${x + 75}" y="320" text-anchor="middle" font-size="64" fill="#fff" font-weight="800">${on ? CODE[i] : '–'}</text>`;
    });
    return s + '</g>';
  },
  sfxEvents() {
    const ev = []; let pn = null; const moving = [false, false, false, false];
    for (let t = 0.02; t < DURATION; t += 1 / 240) {
      const a = simAt(t), b = simAt(t + 1 / 240), n = Math.round(a[0] * 40 / TAU);
      if (pn !== null && n !== pn) ev.push({ t, type: 'tick', a: 0.06 }); pn = n;
      for (let j = 1; j < 4; j++) { const m = Math.abs(b[j] - a[j]) > 1e-6; if (m && !moving[j]) ev.push({ t, type: 'tick', a: 0.55 }); moving[j] = m; }
    }
    ev.push({ t: 28.75, type: 'clunk', a: 0.7 }, { t: 29.3, type: 'thump', a: 0.8 }, { t: 29.3, type: 'whoosh', a: 0.3, len: 0.5 });
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const base = M(new THREE.BoxGeometry(2.6, 0.2, 1.9), mats.dark); base.position.set(0, -0.95, 0.1); scene.add(base);
    const back = M(new THREE.BoxGeometry(0.5, 1.0, 0.1), mats.dark); back.position.set(0, -0.4, -0.62); scene.add(back);
    const front = M(new THREE.BoxGeometry(0.4, 0.75, 0.1), mats.dark); front.position.set(0, -0.5, 0.7); scene.add(front);
    const sp = M(cylZ(0.05, 1.6, 16), mats.steel); sp.position.z = 0.15; scene.add(sp);
    // dial + drive cam turn together
    S.dial = new THREE.Group(); S.dial.position.z = 0.85; scene.add(S.dial);
    S.dial.add(M(cylZ(1.0, 0.16, 72), mats.purple));
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.96, 72), new THREE.MeshStandardMaterial({ map: dialTex(), roughness: 0.5, metalness: 0.2 })); face.position.z = 0.082; S.dial.add(face);
    const knob = M(cylZ(0.25, 0.14, 40), mats.purple); knob.position.z = 0.15; S.dial.add(knob);
    const ind = M(new THREE.ConeGeometry(0.06, 0.16, 3), mats.steel); ind.rotation.z = Math.PI; ind.position.set(0, 1.1, 0.9); scene.add(ind);
    S.cam = new THREE.Group(); S.cam.position.z = ZC; scene.add(S.cam);
    S.cam.add(M(cylZ(0.58, 0.1, 48), mats.red));
    const cp = M(cylZ(0.035, 0.14, 10), mats.blue); cp.position.set(PR * Math.cos(1.5 * Math.PI), PR * Math.sin(1.5 * Math.PI), -0.12); S.cam.add(cp);
    const cs = M(cylZ(0.08, 0.36, 12), mats.red); cs.position.z = 0.18; S.cam.add(cs);
    // three notched code wheels
    S.wheels = ZW.map((z, i) => {
      const g = new THREE.Group(); g.position.z = z; scene.add(g);
      g.add(M(wheelGeo(NOTCH[i]), mats.gold));
      const fp = M(cylZ(0.035, 0.14, 10), mats.blue); fp.position.set(PR * Math.cos(Math.PI / 2), PR * Math.sin(Math.PI / 2), TH / 2 + 0.07); g.add(fp);
      if (i < 2) { const bp = M(cylZ(0.035, 0.14, 10), mats.blue); bp.position.set(PR * Math.cos(1.5 * Math.PI), PR * Math.sin(1.5 * Math.PI), -TH / 2 - 0.07); g.add(bp); }
      return g;
    });
    // fence + latch (drop together), shackle above
    S.fence = new THREE.Group(); scene.add(S.fence);
    const fb = M(new THREE.BoxGeometry(0.1, 0.1, 0.86), mats.green); fb.position.set(0, R + 0.05, -0.06); S.fence.add(fb);
    const fa = M(new THREE.BoxGeometry(0.08, 0.36, 0.08), mats.green); fa.position.set(0, R + 0.22, -0.06); S.fence.add(fa);
    const fl = M(new THREE.BoxGeometry(0.72, 0.08, 0.08), mats.green); fl.position.set(0.36, R + 0.36, -0.06); S.fence.add(fl);
    S.shk = new THREE.Group(); S.shk.position.z = -0.06; scene.add(S.shk);
    const legR = M(cylY(0.1, 0.95, 24), mats.steel); legR.position.set(0.75, 1.05 + 0.475, 0); S.shk.add(legR);
    const legL = M(cylY(0.1, 1.35, 24), mats.steel); legL.position.set(-0.75, 0.8 + 0.675, 0); S.shk.add(legL);
    const arc = M(new THREE.TorusGeometry(0.75, 0.1, 16, 48, Math.PI), mats.steel); arc.position.set(0, 2.0, 0); S.shk.add(arc);
    S.shkM = [legR, legL, arc]; S.glass = mats.glass; S.steel = mats.steel;
  },
  update(k) {
    S.dial.rotation.z = -k.th; S.cam.rotation.z = -k.th;
    S.wheels.forEach((g, i) => { g.rotation.z = -k.w[i + 1]; });
    S.fence.position.y = -0.15 * k.fence;
    S.shk.position.y = 0.45 * k.shk;
    const xr = k.t > 14.7 && k.t < 28.6; S.shkM.forEach(m => { m.material = xr ? S.glass : S.steel; m.castShadow = !xr; });
  },
};
