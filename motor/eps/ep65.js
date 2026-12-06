// Rotary bicycle bell: the trigger's gear sector spins a small pinion; the spinning disc flings two clappers outward so they strike the inside of the dome; the spring returns the trigger and rings it again
import { THREE, TAU, ss, clamp, fade, cylX, cylY, gearGeo, helixGeo, setRod } from '../engine.js';

const DURATION = 46, LP = [-0.575, 0.14, 0], LV = 0.8, RAT = 40 / 6, TC = 0.6, RD = 0.78, HD = 0.6, PR = 0.38, AR = 0.3, YH = 0.35;
const lin = (x, T) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const [a, va] = T[i - 1], [b, vb] = T[i]; return va + (vb - va) * (x - a) / (b - a); } return T[T.length - 1][1]; };
const CK = [[0, 0], [0.4, 0], [1.0, 1], [1.3, 1], [1.9, 2], [11.4, 2], [12.0, 3], [15.0, 3], [19.3, 3.12], [19.6, 3.12], [23.8, 3.2], [24.1, 3.2], [28.3, 3.3], [28.6, 3.3], [32.8, 3.85], [33.2, 4], [35.0, 4], [35.6, 5], [40.0, 5], [40.6, 6], [44.0, 6], [44.6, 7], [46, 7]];
const lvU = u => u < 0.3 ? LV * ss(u / 0.3) : u < 0.5 ? LV : LV * (1 - ss((u - 0.5) / 0.3));
const omU = u => (lvU(Math.min(1, u + 0.002)) - lvU(Math.max(0, u - 0.002))) / 0.004 * RAT / TC;   // real disc speed, rad/s
const STUDS = [0, TAU / 3, 2 * TAU / 3];
function kinAt(t) {
  const c = lin(t, CK), u = c - Math.floor(c), lv = lvU(u), om = omU(u);
  return { t, c, u, lv, sp: lv * RAT, om, out: clamp((Math.abs(om) - 8) / 20) };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
const hamAng = (k, i) => -k.sp + i * Math.PI;   // world angle of clapper pivot (spinner turns opposite to the lever)

export default {
  id: '65',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 10, el: 30, dist: 5.5, target: [-0.3, 0.1, 0] },
  cam: [
    [0, 20, 26, 7.6, -0.3, 0.05, 0], [4.3, 10, 32, 7.6, -0.3, 0.05, 0], [10.9, 0, 34, 7.6, -0.3, 0.05, 0],
    [14.6, -20, 20, 3.6, -0.35, 0.2, 0], [19.4, -30, 22, 3.6, -0.35, 0.2, 0],
    [19.9, 15, 38, 3.2, 0, 0.3, 0], [23.9, 25, 36, 3.2, 0, 0.3, 0],
    [24.4, 40, 28, 2.9, 0.2, 0.3, 0], [28.4, 50, 26, 2.9, 0.2, 0.3, 0],
    [28.9, -10, 40, 4.8, -0.45, 0.15, 0], [32.9, -20, 42, 4.8, -0.45, 0.15, 0],
    [35.2, 20, 28, 7.6, -0.3, 0.05, 0], [38.2, 25, 28, 7.6, -0.3, 0.05, 0], [39.6, 20, 30, 8, -0.3, -0.35, 0], [46.3, 60, 34, 8, -0.3, -0.35, 0],
  ],
  floorY: -1.2,
  text: {
    tr: { hook: 'Bisiklet zili<br>nasıl çalar?', hookSub: 'Dişli ve vurucular', labels: ['Zil kapağı', 'Tetik kolu', 'Pinyon', 'Dönen disk', 'Vurucular', 'Geri dönüş yayı'],
      c1: 'Bir kapak, bir tetik<br>ve dönen bir disk', c2: 'Küçük itiş,<br><b>hızlı dönüş</b>',
      s1: pill('#2f7fe0', '1 · Tetiği it') + '<br>Dişli pinyonu hızla çevirir', s2: pill('#e8a33a', '2 · Disk hızlanır') + '<br>Vurucular dışarı savrulur',
      s3: pill('#3fbf80', '3 · Vuruş') + '<br>Kapak çın çın öter', s4: pill('#7b5fd6', '4 · Yay geri iter') + '<br>Disk ters döner, yine çalar',
      fbig: '1877', fsub: 'John Richard Dedicoat<br>bisiklet zilini icat etti', uses: ['Bisikletler', 'Scooterlar', 'Tramvaylar', 'Kapı zilleri'] },
    en: { hook: 'How does a<br>bike bell ring?', hookSub: 'Gears and clappers', labels: ['Dome', 'Trigger', 'Pinion', 'Spinning disc', 'Clappers', 'Return spring'],
      c1: 'A dome, a trigger<br>and a spinning disc', c2: 'A short push,<br><b>a fast spin</b>',
      s1: pill('#2f7fe0', '1 · Push the trigger') + '<br>Its gear spins the pinion', s2: pill('#e8a33a', '2 · The disc speeds up') + '<br>The clappers swing out',
      s3: pill('#3fbf80', '3 · The strike') + '<br>The dome rings', s4: pill('#7b5fd6', '4 · The spring returns') + '<br>It spins back and rings again',
      fbig: '1877', fsub: 'John Richard Dedicoat<br>invented the bicycle bell', uses: ['Bicycles', 'Scooters', 'Trams', 'Doorbells'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ffcf5c', mat: 'gold', at: [880, 330], p: [0.3, 0.06 + HD * 0.8, 0.2] },
    { c: '#ff6b6b', mat: 'red', at: [200, 330], p: k => [LP[0] - 0.75 * Math.cos(k.lv), 0.14, 0.75 * Math.sin(k.lv)] },
    { c: '#e8a35a', mat: 'bronze', at: [880, 760], p: [0.05, 0.14, 0.08] },
    { c: '#7fb0ff', mat: 'blue', at: [880, 1150], p: [0.3, 0.2, 0.25] },
    { c: '#b79cff', mat: 'purple', at: [200, 1150], p: k => { const a = hamAng(k, 0); return [PR * Math.cos(a), YH, -PR * Math.sin(a)]; } },
    { c: '#6fe0a4', mat: 'green', at: [200, 760], p: k => [-1.0, 0.14, -0.2 + 0.1 * k.lv] },
  ],
  counters: [
    { label: { tr: 'Hız artışı', en: 'Speed-up' }, c: '#e8a35a', fn: () => '×6,7' },
    { label: { tr: 'Vurucu', en: 'Clappers' }, c: '#b79cff', fn: () => '2' },
  ],
  overlay(t, k, ctx) {
    let s = '';
    const o = fade(t, 15.0, 33.0, 0.3);
    if (o > 0.01) {
      s += `<g opacity="${o}"><rect x="365" y="200" width="350" height="70" rx="35" fill="#e0525a"/><text x="540" y="247" text-anchor="middle" font-size="34" fill="#fff" font-weight="800">${ctx.L === 'tr' ? 'AĞIR ÇEKİM' : 'SLOW MOTION'}</text>`;
      s += `<rect x="365" y="290" width="350" height="130" rx="26" fill="rgba(14,20,34,0.85)" stroke="#7fb0ff" stroke-width="4"/><text x="540" y="333" text-anchor="middle" font-size="28" fill="#7fb0ff" font-weight="700">${ctx.L === 'tr' ? 'DİSK HIZI' : 'DISC SPEED'}</text><text x="540" y="398" text-anchor="middle" font-size="54" fill="#fff" font-weight="800">${Math.round(Math.abs(k.om) * 60 / TAU)}<tspan font-size="26" fill="#c9d3e6"> ${ctx.L === 'tr' ? 'dev/dk' : 'rpm'}</tspan></text></g>`;
    }
    return s;
  },
  sfxEvents() {
    const ev = []; let prev = null, pc = null;
    for (let t = 0.02; t < DURATION; t += 1 / 480) {
      const k = kinAt(t), a = [0, 1].map(i => hamAng(k, i));
      if (prev && k.out > 0.7) a.forEach((x, i) => STUDS.forEach(s => { const d0 = Math.sin(prev[i] - s), d1 = Math.sin(x - s); if (d0 * d1 < 0 && Math.cos(x - s) > 0) ev.push({ t, type: 'note', a: 0.4, f: 2350 }); }));
      if (pc !== null && Math.floor(pc) === Math.floor(k.c) && (pc - Math.floor(pc)) < 0.01 && k.u >= 0.01) ev.push({ t, type: 'tick', a: 0.3 });
      prev = a; pc = k.c;
    }
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const bar = M(cylX(0.14, 3.6, 32), mats.steel); bar.position.set(-0.2, -0.45, 0); scene.add(bar);
    const clamp_ = M(new THREE.BoxGeometry(0.34, 0.4, 0.4), mats.dark); clamp_.position.set(0, -0.22, 0); scene.add(clamp_);
    const base = M(cylY(0.8, 0.06, 48), mats.dark); base.position.y = 0.03; scene.add(base);
    const post = M(cylY(0.035, 0.66, 12), mats.steel); post.position.y = 0.33; scene.add(post);
    S.domeG = M(new THREE.SphereGeometry(RD, 48, 20, 0, TAU, 0, Math.PI / 2), mats.gold); S.domeG.scale.y = HD / RD; S.domeG.position.y = 0.06; scene.add(S.domeG);
    S.gold = mats.gold; S.glass = mats.glass;
    for (const a of STUDS) { const st = M(new THREE.BoxGeometry(0.05, 0.08, 0.08), mats.steel); st.position.set(0.65 * Math.cos(a), YH, -0.65 * Math.sin(a)); st.rotation.y = a; scene.add(st); }
    // pinion + disc + clappers
    S.spin = new THREE.Group(); scene.add(S.spin);
    const pn = M(gearGeo(6, 0.025, 0.06, 0.02).rotateX(Math.PI / 2), mats.bronze); pn.position.y = 0.14; S.spin.add(pn);
    const disc = M(cylY(0.42, 0.03, 48), mats.blue); disc.position.y = 0.3;
    const sh = M(cylY(0.03, 0.2, 10), mats.steel); sh.position.y = 0.22; S.spin.add(sh); S.spin.add(disc);
    S.ham = [0, 1].map(i => {
      const g = new THREE.Group(); g.position.y = YH; scene.add(g);
      const pv = M(cylY(0.025, 0.08, 10), mats.steel); g.add(pv);
      const arm = M(new THREE.BoxGeometry(AR, 0.04, 0.05), mats.purple); arm.position.x = AR / 2; g.add(arm);
      const kn = M(new THREE.SphereGeometry(0.045, 16, 12), mats.purple); kn.position.x = AR; g.add(kn);
      return g;
    });
    // trigger: gear + handle, rotating about its own post
    S.lev = new THREE.Group(); S.lev.position.set(...LP); scene.add(S.lev);
    S.lev.add(M(gearGeo(40, 0.025, 0.06, 0.03).rotateX(Math.PI / 2), mats.red));
    const hd = M(new THREE.BoxGeometry(0.85, 0.06, 0.1), mats.red); hd.position.x = -0.425 - 0.05; S.lev.add(hd);
    const pad = M(new THREE.BoxGeometry(0.12, 0.2, 0.28), mats.red); pad.position.x = -0.88; S.lev.add(pad);
    const lp = M(cylY(0.03, 0.2, 10), mats.steel); lp.position.set(LP[0], 0.12, 0); scene.add(lp);
    S.spr = M(helixGeo(0.045, 9, 0.012, 1), mats.green); scene.add(S.spr);
    const sp = M(cylY(0.04, 0.2, 10), mats.dark); sp.position.set(-1.0, 0.1, -0.45); scene.add(sp);
  },
  update(k) {
    S.domeG.material = k.t > 14.8 && k.t < 33.1 ? S.glass : S.gold;
    S.spin.rotation.y = -k.sp;
    S.lev.rotation.y = k.lv;
    S.ham.forEach((g, i) => { const a = hamAng(k, i); g.position.x = PR * Math.cos(a); g.position.z = -PR * Math.sin(a); g.rotation.y = a + (1 - k.out) * 1.35 * (k.om >= 0 ? 1 : -1); });
    const e = [LP[0] - 0.425 * Math.cos(k.lv), 0.14, 0.425 * Math.sin(k.lv)];
    setRod(S.spr, [-1.0, 0.14, -0.45], e);
  },
};
