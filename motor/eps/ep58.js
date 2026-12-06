// Hand lift pump: the handle raises the piston, the foot valve lets well water in below; on the way down the piston valve lets it through above; every upstroke spills water from the spout
import { THREE, TAU, ss, clamp, fade, cylX, cylY, setRod } from '../engine.js';

const DURATION = 46, RC = 0.4, YB = -0.6, YT = 1.8, YS = 1.55, FX = -0.55, FY = 2.9, LA = 0.8, LH = 1.8;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const T0 = 3.0;
const periodic = t => 0.6 - 0.6 * Math.cos(TAU * t / T0);     // t = 15 → bottom (15 / 3 is whole)
const YK = [[14.99, 0], [15.0, 0], [24.0, 1.2], [28.5, 0], [33.0, 1.2], [34.5, 0]];
function ypAt(t) { if (t < 15 || t > 34.5) return periodic(t < 15 ? t : t - 34.5); return kf(t, YK); }
const DT = 1 / 240, QU = [0];
for (let i = 1; i <= DURATION / DT + 10; i++) { const t = i * DT, v = (ypAt(t) - ypAt(t - DT)) / DT; QU.push(QU[i - 1] + Math.max(v, 0) * DT); }
const look = (A, t) => { const x = clamp(t, 0, DURATION) / DT, i = Math.floor(x), f = x - i; return A[i] + (A[i + 1] - A[i]) * f; };
// align phase so that s1 starts at the bottom of a stroke
function kinAt(t) {
  const yp = ypAt(t), v = (ypAt(t + 0.02) - ypAt(t - 0.02)) / 0.04;
  const ytop = yp + 2.3, b = Math.asin(clamp((ytop - FY) / LA, -1, 1));
  return { t, yp, v, up: v > 0, b, ytop, q: look(QU, t), flow: clamp(v * 2.2, 0, 1) };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
const vtag = (x, y, on) => `<circle cx="${x}" cy="${y}" r="28" fill="${on ? '#3ddc84' : '#ff4d5e'}"/><text x="${x}" y="${y + 12}" font-size="34" font-weight="900" fill="#fff" text-anchor="middle">${on ? '✓' : '✕'}</text>`;

export default {
  id: '58',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 6, dist: 12, target: [0, 0, 0] },
  cam: [
    [0, 25, 8, 12.5, -0.4, 1.0, 0], [4.3, 15, 6, 12, -0.2, 0.1, 0], [10.9, 8, 6, 12, -0.2, 0.1, 0],
    [14.6, 20, 10, 7, -0.2, 1.4, 0], [19.4, 10, 4, 6, 0, -0.6, 0], [23.9, -10, 4, 6, 0, -0.6, 0],
    [24.3, 15, 14, 5, 0, 0.7, 0], [28.4, 25, 18, 5, 0, 0.7, 0], [32.9, 20, 8, 7.5, 0.6, 0.6, 0],
    [35.2, 18, 6, 12, -0.2, 0.9, 0], [38.2, 22, 8, 12, -0.2, 0.9, 0], [39.6, 28, 10, 12.5, -0.2, -0.6, 0], [46.3, 50, 14, 12.5, -0.2, -0.6, 0],
  ],
  floorY: -3.5,
  text: {
    tr: { hook: 'Kuyu tulumbası suyu<br>nasıl çeker?', hookSub: 'El pompası', labels: ['Kol', 'Piston', 'Piston vanası', 'Dip vanası', 'Emme borusu', 'Oluk'],
      c1: 'Bir kol, bir piston<br>ve iki tek yönlü vana', c2: 'Vanalar suyu sadece<br><b>yukarı</b> bırakır',
      s1: pill('#2f7fe0', '1 · Kolu bastır') + '<br>Piston yukarı çekilir', s2: pill('#e8a33a', '2 · Dip vanası açılır') + '<br>Hava basıncı suyu iter',
      s3: pill('#3fbf80', '3 · Kolu kaldır') + '<br>Su piston vanasından üste geçer', s4: pill('#7b5fd6', '4 · Her kalkışta akar') + '<br>Üstteki su oluktan dökülür',
      fbig: '≈ 10 m', fsub: 'Emme pompası suyu en fazla ~10 m çeker:<br>hava basıncı daha yukarı itemez', uses: ['Köy çeşmeleri', 'Bahçe tulumbaları', 'Tekne sintine pompaları', 'Elle yakıt pompaları'] },
    en: { hook: 'How does a hand pump<br>lift well water?', hookSub: 'The lift pump', labels: ['Handle', 'Piston', 'Piston valve', 'Foot valve', 'Suction pipe', 'Spout'],
      c1: 'A handle, a piston<br>and two one-way valves', c2: 'The valves only let<br>water go <b>up</b>',
      s1: pill('#2f7fe0', '1 · Push the handle down') + '<br>The piston is pulled up', s2: pill('#e8a33a', '2 · The foot valve opens') + '<br>Air pressure pushes water in',
      s3: pill('#3fbf80', '3 · Lift the handle') + '<br>Water slips through the piston', s4: pill('#7b5fd6', '4 · Every upstroke pours') + '<br>Water above spills from the spout',
      fbig: '≈ 10 m', fsub: 'A suction pump can lift water only ~10 m:<br>air pressure can’t push it higher', uses: ['Village wells', 'Garden pumps', 'Boat bilge pumps', 'Hand fuel pumps'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ff6b6b', mat: 'red', at: [200, 330], p: k => [FX - LH * 0.8 * Math.cos(k.b), FY - LH * 0.8 * Math.sin(k.b), 0] },
    { c: '#7fb0ff', mat: 'blue', at: [880, 760], p: k => [RC * 0.8, k.yp + 0.05, 0.2] },
    { c: '#ffcf5c', mat: 'gold', at: [880, 330], p: k => [0.12, k.yp + 0.12, 0.1] },
    { c: '#6fe0a4', mat: 'green', at: [880, 1150], p: [0.05, YB + 0.05, 0.1] },
    { c: '#c9d1dc', mat: 'steel', at: [200, 1150], p: [0.13, -2.0, 0.1] },
    { c: '#b79cff', mat: 'purple', at: [200, 760], p: [0.9, YS, 0] },
  ],
  counters: [
    { label: { tr: 'Hava basıncı', en: 'Air pressure' }, c: '#7fb0ff', fn: () => '≈ 101 kPa' },
    { label: { tr: 'En fazla emme', en: 'Max suction lift' }, c: '#6fe0a4', fn: (t, L) => (L === 'tr' ? '≈ 10,3 m' : '≈ 10.3 m') },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 15.05, 28.45, 0.4); if (o < 0.01) return '';
    const [x1, y1] = ctx.project([0.55, YB, 0]), [x2, y2] = ctx.project([0.55, k.yp + 0.1, 0]);
    return `<g opacity="${o}">${vtag(x1 + 30, y1, k.up)}${vtag(x2 + 30, y2, !k.up)}</g>`;
  },
  sfxEvents() {
    const ev = []; let pu = null;
    for (let t = 0.05; t < DURATION; t += 1 / 60) { const u = kinAt(t).up; if (pu !== null && u !== pu) ev.push({ t, type: 'clunk', a: 0.3 }); if (u && !pu) ev.push({ t: t + 0.3, type: 'whoosh', a: 0.25, len: 1.0 }); pu = u; }
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const wm = new THREE.MeshStandardMaterial({ color: 0x3f9bff, roughness: 0.15, transparent: true, opacity: 0.55, depthWrite: false });
    S.wm = wm;
    // well
    const well = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.2, 1.4), mats.glass); well.position.set(0, -2.9, 0); scene.add(well);
    const wwater = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.75, 1.35), wm); wwater.position.set(0, -3.1, 0); scene.add(wwater);
    const ground = M(new THREE.BoxGeometry(4.6, 0.25, 2.0), mats.dark); ground.position.set(0, -2.15, 0); scene.add(ground);
    // suction pipe + water inside
    const pipe = new THREE.Mesh(cylY(0.13, 2.7, 20), mats.glass); pipe.position.set(0, -1.95, 0); scene.add(pipe);
    const pw = new THREE.Mesh(cylY(0.1, 2.7, 16), wm); pw.position.set(0, -1.95, 0); scene.add(pw);
    const pipeRing = M(cylY(0.15, 0.08, 20), mats.steel); pipeRing.position.set(0, -2.0, 0); scene.add(pipeRing);
    S.dots = []; for (let i = 0; i < 7; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: 0xdff1ff })); scene.add(d); S.dots.push(d); }
    // pump barrel
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(RC + 0.04, RC + 0.04, YT - YB, 40, 1, true), mats.glass); bar.position.y = (YT + YB) / 2; scene.add(bar);
    const rimB = M(new THREE.TorusGeometry(RC + 0.04, 0.04, 8, 40).rotateX(Math.PI / 2), mats.steel); rimB.position.y = YB; scene.add(rimB);
    const rimT = rimB.clone(); rimT.position.y = YT; scene.add(rimT);
    const bot = M(cylY(RC + 0.04, 0.06, 40), mats.steel); bot.position.y = YB - 0.04; scene.add(bot);
    S.wLow = new THREE.Mesh(cylY(RC - 0.01, 1, 32), wm); scene.add(S.wLow);
    S.wUp = new THREE.Mesh(cylY(RC - 0.01, 1, 32), wm); scene.add(S.wUp);
    // spout
    const sp = M(cylX(0.11, 0.9, 16), mats.purple); sp.position.set(RC + 0.42, YS, 0); scene.add(sp);
    const sp2 = M(cylY(0.11, 0.25, 16), mats.purple); sp2.position.set(RC + 0.82, YS - 0.1, 0); scene.add(sp2);
    S.stream = new THREE.Mesh(cylY(0.07, 1, 12), new THREE.MeshStandardMaterial({ color: 0x3f9bff, transparent: true, opacity: 0.7, depthWrite: false })); scene.add(S.stream);
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 0.6, 28, 1, true), mats.glass); bucket.position.set(RC + 0.82, -1.72, 0); scene.add(bucket);
    S.bw = new THREE.Mesh(cylY(0.32, 1, 24), wm); scene.add(S.bw);
    // foot valve (hinged flap)
    S.foot = new THREE.Group(); S.foot.position.set(-0.13, YB + 0.02, 0); scene.add(S.foot);
    const ff = M(new THREE.BoxGeometry(0.28, 0.03, 0.26), mats.green); ff.position.x = 0.14; S.foot.add(ff);
    // piston with its flap valve, rod, handle
    S.piston = new THREE.Group(); scene.add(S.piston);
    const pd = M(new THREE.CylinderGeometry(RC - 0.01, RC - 0.01, 0.16, 40), mats.blue); S.piston.add(pd);
    const hole = M(new THREE.BoxGeometry(0.22, 0.17, 0.2), mats.dark); S.piston.add(hole);
    S.pflap = new THREE.Group(); S.pflap.position.set(-0.12, 0.09, 0); S.piston.add(S.pflap);
    const pf = M(new THREE.BoxGeometry(0.26, 0.03, 0.24), mats.gold); pf.position.x = 0.13; S.pflap.add(pf);
    S.rod = M(cylY(0.04, 1, 10), mats.steel); scene.add(S.rod);
    const post = M(new THREE.BoxGeometry(0.14, 1.2, 0.14), mats.dark); post.position.set(FX, FY - 0.55, -0.2); scene.add(post);
    const fp = M(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 12).rotateX(Math.PI / 2), mats.steel); fp.position.set(FX, FY, 0); scene.add(fp);
    const brace = M(new THREE.BoxGeometry(0.1, 1, 0.1), mats.dark); scene.add(brace); setRod(brace, [FX, FY - 1.1, -0.2], [-RC, YT - 0.1, -0.2]);
    S.lever = M(new THREE.BoxGeometry(1, 0.1, 0.12), mats.red); scene.add(S.lever);
    S.grip = M(cylX(0.08, 0.5, 14), mats.red); scene.add(S.grip);
    S.link = M(new THREE.BoxGeometry(0.06, 1, 0.06), mats.steel); scene.add(S.link);
  },
  update(k) {
    const yp = k.yp;
    S.piston.position.y = yp;
    S.pflap.rotation.z = k.up ? 0 : clamp(-k.v * 1.6, 0, 1.1);
    S.foot.rotation.z = k.up ? clamp(k.v * 1.6, 0, 1.1) : 0;
    const lo0 = YB + 0.03, lo1 = yp - 0.08; S.wLow.position.y = (lo0 + lo1) / 2; S.wLow.scale.y = Math.max(0.01, lo1 - lo0);
    const up0 = yp + 0.08, up1 = YS + 0.08; S.wUp.position.y = (up0 + up1) / 2; S.wUp.scale.y = Math.max(0.01, up1 - up0);
    S.dots.forEach((d, i) => { const y = -3.0 + ((i * 0.38 + k.q * 2.2) % 2.6); d.position.set(0, y, 0.06); });
    const f = k.flow; S.stream.visible = f > 0.03; S.stream.material.opacity = 0.7 * f;
    const sy0 = YS - 0.24, sy1 = -1.45; S.stream.position.set(RC + 0.82, (sy0 + sy1) / 2, 0); S.stream.scale.set(0.4 + 0.6 * f, sy0 - sy1, 0.4 + 0.6 * f);
    const lvl = clamp(0.05 + k.q * 0.03, 0.05, 0.5); S.bw.position.set(RC + 0.82, -2.0 + lvl / 2, 0); S.bw.scale.y = lvl;
    // handle lever
    const c = Math.cos(k.b), s = Math.sin(k.b), E = [FX + LA * c, FY + LA * s, 0], H = [FX - LH * c, FY - LH * s, 0];
    setRod(S.lever, E, H); S.lever.rotation.set(0, 0, k.b); S.lever.scale.set(LA + LH, 1, 1); S.lever.position.set((E[0] + H[0]) / 2, (E[1] + H[1]) / 2, 0);
    S.grip.position.set(H[0] - 0.2 * c, H[1] - 0.2 * s, 0); S.grip.rotation.z = k.b;
    setRod(S.rod, [0, yp + 0.08, 0], [0, k.ytop, 0]);
    setRod(S.link, [0, k.ytop, 0], E);
  },
};
