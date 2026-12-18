// Pin tumbler lock: key pins ride the key's bitting, shear line, plug rotation, cam retracts the bolt
import { THREE, TAU, ss, clamp, fade, extrude, cylY, cylX, fmtN, TL } from '../engine.js';

const DURATION = 46;
const PX = [-2, -1, 0, 1, 2], YS = 1.0, FLOOR = -0.5, KTOP = 0.35, DRV = 0.7, CH_TOP = 3.2, PR = 0.19, TIPFULL = 2.6;
const GOOD = [0.30, 0.10, 0.40, 0.20, 0.05], BAD = [0.10, 0.35, 0.15, 0.40, 0.25];
const LK = GOOD.map(c => YS - (KTOP - c));                             // key pin lengths that match the right key
const UPIN = PX.map(x => TIPFULL - x);                                  // cut positions measured from the key tip
const cutF = d => { d = Math.abs(d); return d < 0.08 ? 1 : d > 0.32 ? 0 : 1 - (d - 0.08) / 0.24; };
const keyTop = (u, cuts) => { let y = KTOP; cuts.forEach((c, i) => { y = Math.min(y, KTOP - c * cutF(u - UPIN[i])); }); if (u < 0.4) y = Math.min(y, -0.35 + (u / 0.4) * 0.7); return y; };

// ---- choreography (time -> key position, which key, plug angle)
const lin = (t, a, b) => ss((t - a) / (b - a));
function state(t) {
  let tip = -7, cuts = GOOD, beta = 0, jig = 0;
  if (t < 4.6) { tip = -4.5 + 7.1 * lin(t, 0.3, 2.2); beta = (Math.PI / 2) * (lin(t, 2.4, 3.4) - lin(t, 4.0, 4.6)); }
  else if (t < 15) { tip = TIPFULL - 9.6 * lin(t, 5.0, 6.8); }
  else if (t < 19.5) { cuts = BAD; tip = -7 + 9.6 * lin(t, 15.1, 16.8) - 9.6 * lin(t, 18.7, 19.45); jig = t > 17.0 && t < 18.6 ? 0.06 * Math.sin((t - 17) * 18) * Math.sin(Math.PI * (t - 17) / 1.6) : 0; }
  else if (t < 33.4) { tip = -7 + 9.6 * lin(t, 19.6, 22.8); beta = (Math.PI / 2) * lin(t, 24.3, 26.3) + (Math.PI / 2) * lin(t, 28.8, 31.0); }
  else { tip = TIPFULL; beta = Math.PI * (1 - lin(t, 33.5, 35.0)) + Math.PI * (lin(t, 39.2, 40.6) - lin(t, 43.5, 44.8)); }
  beta += jig;
  return { tip, cuts, beta };
}
function kinAt(t) {
  const s = state(t), turned = Math.abs(s.beta) > 0.12;
  const pins = PX.map((x, i) => {
    const u = s.tip - x;
    let bot = FLOOR; if (u >= 0 && s.tip > -3.3) bot = Math.max(FLOOR, keyTop(u, s.cuts));
    const top = bot + LK[i];
    const drvBot = turned ? YS : Math.max(YS - 0.0, top) * 0 + top;      // driver rests on key pin unless the plug has turned
    return { bot, top, drvBot: turned ? YS : top, err: top - YS };
  });
  const aligned = pins.every(p => Math.abs(p.err) < 0.02);
  const bolt = 1.25 * ss(clamp((s.beta - Math.PI / 2) / (Math.PI / 2)));
  return { t, ...s, pins, aligned, bolt };
}
let S = {};

export default {
  id: '33',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [-1, -1], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [
    { k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] },
    { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] },
  ],
  view: { az: 0, el: 10, dist: 27, target: [0, 0.8, 0] },
  cam: [
    [0, 28, 14, 27, -0.6, 0.8, 0], [4.3, -16, 10, 25, -0.4, 0.9, 0], [10.9, -10, 8, 24, -0.4, 0.9, 0],
    [14.6, -4, 4, 15, 0, 1.0, 0], [19.4, -8, 4, 14.5, 0, 1.0, 0], [23.9, -4, 3, 14, 0, 1.0, 0],
    [25.5, 34, 16, 16, 0.4, 0.9, 0], [28.4, 30, 14, 15, 2.4, 0.3, 0], [32.9, 22, 12, 16, 2.8, 0.3, 0],
    [35.2, 18, 12, 26, 0, 0.8, 0], [38.2, 24, 12, 26, 0, 0.8, 0], [39.6, 30, 14, 30, 0, -3.6, 0], [46.3, 50, 18, 30, 0, -3.6, 0],
  ],
  floorY: -2.6,
  text: {
    tr: { hook: 'Anahtar kilidi<br>nasıl açar?', hookSub: 'Silindir (pimli) kilit', labels: ['Gövde', 'Göbek (silindir)', 'Alt pimler', 'Üst pimler', 'Yaylar', 'Kesme çizgisi'],
      c1: 'Göbek döner, gövde sabit kalır', c2: 'Anahtar yokken üst pimler<br>kesme çizgisini <b>kilitler</b>',
      s1: '<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:#d6453d;color:#fff;text-shadow:none">1 · Yanlış anahtar</span><br>Pimler farklı yükseklikte kalır',
      s2: '<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:#2f9e5f;color:#fff;text-shadow:none">2 · Doğru anahtar</span><br>Her pim tam kesme çizgisinde',
      s3: '<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:#c98a12;color:#fff;text-shadow:none">3 · Göbek döner</span><br>Alt pimler göbekle birlikte döner',
      s4: '<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:#2f7fe0;color:#fff;text-shadow:none">4 · Dil çekilir</span><br>Kam, kilit dilini içeri çeker',
      fbig: '100.000', fsub: '5 pim × 10 kesim derinliği:<br>10⁵ farklı anahtar', uses: ['Kapı kilitleri', 'Asma kilitler', 'Dolap ve çekmece kilitleri', 'Posta kutuları'] },
    en: { hook: 'How does a key<br>open a lock?', hookSub: 'The pin tumbler lock', labels: ['Housing', 'Plug', 'Key pins', 'Driver pins', 'Springs', 'Shear line'],
      c1: 'The plug turns, the housing stays put', c2: 'With no key, driver pins<br><b>block</b> the shear line',
      s1: '<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:#d6453d;color:#fff;text-shadow:none">1 · Wrong key</span><br>Pins stop at the wrong heights',
      s2: '<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:#2f9e5f;color:#fff;text-shadow:none">2 · Right key</span><br>Every pin meets the shear line',
      s3: '<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:#c98a12;color:#fff;text-shadow:none">3 · The plug turns</span><br>Key pins turn with the plug',
      s4: '<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:#2f7fe0;color:#fff;text-shadow:none">4 · Bolt retracts</span><br>The cam pulls the bolt in',
      fbig: '100,000', fsub: '5 pins × 10 cut depths:<br>10⁵ different keys', uses: ['Door locks', 'Padlocks', 'Cabinet and drawer locks', 'Mailboxes'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#c9d1dc', mat: 'glass', at: [200, 330], p: [-2.9, 3.0, 1.2] },
    { c: '#ffcf5c', mat: 'gold', at: [540, 230], p: [-0.5, 0.75, 1.0] },
    { c: '#ffb347', mat: 'bronze', at: [870, 330], p: k => [2.0, k.pins[4].bot + 0.3, 0.2] },
    { c: '#e6e9ef', mat: 'steel', at: [210, 1300], p: k => [-2.0, k.pins[0].drvBot + 0.35, 0.2] },
    { c: '#6fe0a4', mat: 'green', at: [870, 1300], p: k => [1.0, (k.pins[3].drvBot + DRV + CH_TOP) / 2, 0.2] },
    { c: '#ff7ad9', mat: null, at: [540, 1450], p: [0.5, YS, 1.0] },
  ],
  counters: [
    { label: { tr: 'Pim × derinlik', en: 'Pins × depths' }, c: '#ffcf5c', fn: () => '5 × 10' },
    { label: { tr: 'Olası anahtar', en: 'Possible keys' }, c: '#6fe0a4', fn: (t, L) => L === 'tr' ? '100.000' : '100,000' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 7.6, 33.0, 0.5); if (o < 0.01) return '';
    const a = ctx.project([-3.15, YS, 1.02]), b = ctx.project([3.15, YS, 1.02]);
    const blocked = !k.aligned, col = blocked ? '#ff4d5e' : '#3ddc84';
    let s = `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col}" stroke-width="6" stroke-dasharray="16 10" opacity="${o}"/>`;
    if (t > 11 && t < 24.1) {
      const sym = blocked ? '✗' : '✓', [x, y] = ctx.project([3.6, YS + 0.2, 1.0]);
      s += `<text x="${x}" y="${y}" fill="${col}" font-size="70" font-weight="900" text-anchor="middle" opacity="${o}" style="paint-order:stroke;stroke:#0b1220;stroke-width:8px">${sym}</text>`;
    }
    return s;
  },
  sfxEvents() {
    const ev = []; let prev = kinAt(0);
    for (let t = 0.02; t < DURATION; t += 1 / 120) {
      const k = kinAt(t);
      k.pins.forEach((p, i) => { const d = p.bot - prev.pins[i].bot; if (d < -0.06) ev.push({ t, type: 'tick', a: 0.35 }); });
      if (k.aligned && !prev.aligned && k.tip > 2.5) ev.push({ t, type: 'clunk', a: 0.5 });
      if (Math.abs(k.beta - Math.PI / 2) < 0.02 && Math.abs(prev.beta - Math.PI / 2) >= 0.02) ev.push({ t, type: 'clunk', a: 0.7 });
      if (k.bolt > 1.2 && prev.bolt <= 1.2) ev.push({ t, type: 'clunk', a: 0.9 });
      prev = k;
    }
    // collapse ticks that are too close together
    return ev.filter((e, i) => i === 0 || e.type !== 'tick' || e.t - ev[i - 1].t > 0.05);
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const glassH = new THREE.MeshStandardMaterial({ color: 0xb9c6d8, metalness: 0.2, roughness: 0.15, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
    mats.glass = glassH;
    const housing = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4.8, 2.4), glassH); housing.position.set(0, 1.0, 0); scene.add(housing);
    for (const x of PX) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(PR + 0.04, PR + 0.04, CH_TOP - YS, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xdde6f2, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })); ch.position.set(x, (CH_TOP + YS) / 2, 0); scene.add(ch); }
    // plug (rotates about x)
    S.plug = new THREE.Group(); scene.add(S.plug);
    const plugM = new THREE.MeshStandardMaterial({ color: 0xe8a93a, metalness: 0.6, roughness: 0.3, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
    mats.gold = plugM;
    S.plug.add(new THREE.Mesh(cylX(1.0, 6.4, 64), plugM));
    const face = M(new THREE.RingGeometry(0.55, 1.0, 48).rotateY(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xc98a12, metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide })); face.position.x = -3.21; S.plug.add(face);
    const cam = M(new THREE.BoxGeometry(0.25, 1.4, 0.35), mats.dark); cam.position.set(3.35, -0.55, 0); S.plug.add(cam);
    // key pins (inside plug group) + driver pins + springs (housing)
    const kpM = new THREE.MeshStandardMaterial({ color: 0xd99a3a, metalness: 0.75, roughness: 0.28 }); mats.bronze = kpM;
    S.kp = PX.map((x, i) => { const g = new THREE.Group(); const body = M(cylY(PR, LK[i] - 0.12, 24), kpM); body.position.y = (LK[i] + 0.12) / 2; g.add(body); const tip = M(new THREE.ConeGeometry(PR, 0.12, 24).rotateX(Math.PI), kpM); tip.position.y = 0.06; g.add(tip); S.plug.add(g); return g; });
    S.dp = PX.map(() => { const m = M(cylY(PR, DRV, 24), mats.steel); scene.add(m); return m; });
    const springG = (() => { const pts = []; for (let i = 0; i <= 260; i++) { const s = i / 260; pts.push(new THREE.Vector3(0.15 * Math.cos(s * 8 * TAU), s - 0.5, 0.15 * Math.sin(s * 8 * TAU))); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, 0.025, 6, false); })();
    S.sp = PX.map(() => { const m = M(springG, mats.green); scene.add(m); return m; });
    // keys (good + bad), built along -x from the tip
    const mkKey = (cuts, mt) => {
      const sh = new THREE.Shape(); const L = 6.4; sh.moveTo(0, -0.35);
      for (let i = 0; i <= 260; i++) { const u = i / 260 * L; sh.lineTo(-u, keyTop(u, cuts)); }
      sh.lineTo(-L, KTOP); sh.lineTo(-L, 0.7); sh.absarc(-L - 1.0, 0.0, 1.05, Math.PI * 0.3, Math.PI * 1.7, false); sh.lineTo(-L, -0.7); sh.lineTo(-L, -0.5); sh.lineTo(-0.2, -0.5); sh.closePath();
      const h = new THREE.Path(); h.absarc(-L - 1.35, 0, 0.32, 0, TAU, true); sh.holes.push(h);
      const g = new THREE.Group(); const m = M(extrude(sh, 0.16, 0.02, 24), mt); g.add(m); S.plug.add(g); return g;
    };
    S.kGood = mkKey(GOOD, new THREE.MeshStandardMaterial({ color: 0xc9d1dc, metalness: 0.9, roughness: 0.25 }));
    S.kBad = mkKey(BAD, new THREE.MeshStandardMaterial({ color: 0xd6453d, metalness: 0.5, roughness: 0.35 }));
    // bolt + door frame
    S.bolt = M(new THREE.BoxGeometry(2.0, 0.55, 0.7), mats.steel); scene.add(S.bolt);
    const frame = M(new THREE.BoxGeometry(0.8, 2.6, 1.6), mats.dark); frame.position.set(5.6, -0.6, 0); scene.add(frame);
    const boltGuide = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.85, 1.0), glassH); boltGuide.position.set(3.9, -0.6, 0); scene.add(boltGuide);
  },
  update(k) {
    S.plug.rotation.x = k.beta;
    k.pins.forEach((p, i) => { S.kp[i].position.set(PX[i], p.bot, 0); S.dp[i].position.set(PX[i], p.drvBot + DRV / 2, 0);
      const a = p.drvBot + DRV, b = CH_TOP, h = Math.max(0.05, b - a); S.sp[i].position.set(PX[i], (a + b) / 2, 0); S.sp[i].scale.set(1, h, 1); });
    const good = k.cuts === GOOD; S.kGood.visible = good; S.kBad.visible = !good;
    (good ? S.kGood : S.kBad).position.set(k.tip, 0, 0);
    S.bolt.position.set(4.6 - k.bolt, -0.6, 0);
  },
};
