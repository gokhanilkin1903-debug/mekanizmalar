// Örnek 4 — Tahmin oyunu: "Bu 3 dişli dönebilir mi?" → geri sayım → kilitlenir → açıklama.
import { THREE, TAU, ss, s5, clamp, lerp, keys, fade, gearGeo, chamferCyl, boltGeo, roundBox } from '../studio.js';

const DUR = 14, N = 15, m = 0.26, R = N * m / 2, D = 2 * R, P = TAU / N;
// eşkenar üçgen: A, B, C merkezleri (xz düzlemi; şekil açısı a ↔ dünya (cos a, −sin a))
const CEN = [[-D / 2, D * Math.sqrt(3) / 6], [D / 2, D * Math.sqrt(3) / 6], [0, -D * Math.sqrt(3) / 3]].map(([x, y]) => [x, y + 0.1]);
const TL = { q: [0.3, 6.5], cd: [3.4, 6.4], go: 6.6, lock: 6.95, why: [8.6, 14.2], arr: [9.0, 9.6, 10.2], end: 11.8 };

const twitch = t => { const x = t - TL.go; if (x < 0) return 0; const a = Math.min(1, x / 0.35); return 0.022 * ss(a) + (x > 0.35 ? 0.006 * Math.sin(x * 95) * Math.exp(-(x - 0.35) / 1.4) : 0); };

let S = {};
export default {
  dur: DUR, fps: 30, fov: 30, motionBlur: 2, shutter: 0.4, floorY: -0.3, exposure: 1.05,
  light: { key: 2.6, keyPos: [3, 12, 6], shadowR: 6, rim: 1.7, fill: 0.5 },
  dof: { aperture: 0.0003, maxblur: 0.004 },
  css: `.q{left:60px;right:60px;top:210px;text-align:center;font-weight:800;font-size:96px;line-height:1.05;letter-spacing:-2px;color:#fff;text-shadow:0 8px 40px rgba(0,0,0,.65)}
  .q small{display:block;font-size:46px;font-weight:600;letter-spacing:0;color:#ffd166;margin-top:26px}
  .cd{left:0;right:0;top:640px;text-align:center;font-weight:900;font-size:230px;color:#fff;text-shadow:0 10px 50px rgba(0,0,0,.6)}
  .lock{left:0;right:0;top:300px;text-align:center}
  .lock span{display:inline-block;font-weight:900;font-size:120px;letter-spacing:2px;color:#fff;background:#e5383b;padding:18px 46px;border-radius:24px;box-shadow:0 18px 60px rgba(229,56,59,.5)}
  .why{left:70px;right:70px;bottom:230px;background:rgba(12,14,20,.86);border:2px solid rgba(255,255,255,.12);border-radius:34px;padding:38px 44px;color:#fff;font-size:48px;line-height:1.28;font-weight:600}
  .why b{color:#ffd166} .why .g{color:#6fe0a4} .why .r{color:#ff6b6b}
  .gl{width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;background:rgba(10,12,18,.82);border:3px solid #fff;color:#fff;font-size:50px;font-weight:900;display:flex;align-items:center;justify-content:center}
  .end{left:0;right:0;bottom:120px;text-align:center;font-size:56px;font-weight:800;color:#ffd166;text-shadow:0 6px 30px rgba(0,0,0,.8)}`,
  text: {
    tr: { q: 'Bu 3 dişli<br>dönebilir mi?', qs: 'Tahminini yorumlara yaz!', lock: 'KİLİTLENİR!',
      why: 'Her dişli komşusunu <b>ters yöne</b> çevirir.<br><span class="g">A ↻</span> ise <span class="g">B ↺</span>, o zaman <span class="g">C ↻</span>…<br>ama A, C’yi <span class="r">↺</span> çevirmek ister.<br>Halkada <b>tek sayıda</b> dişli = <b>kilit</b>.', end: 'Doğru bildin mi?' },
    en: { q: 'Can these<br>3 gears turn?', qs: 'Drop your guess in the comments!', lock: 'LOCKED!',
      why: 'Each gear turns its neighbour the <b>opposite way</b>.<br><span class="g">A ↻</span> makes <span class="g">B ↺</span>, so <span class="g">C ↻</span>…<br>but A wants C to go <span class="r">↺</span>.<br>An <b>odd</b> number of gears in a loop = <b>locked</b>.', end: 'Did you guess right?' },
  },
  cam(t) {
    const shake = (t > TL.lock && t < TL.lock + 0.6) ? 0.06 * Math.sin((t - TL.lock) * 80) * (1 - (t - TL.lock) / 0.6) : 0;
    const az = keys([[0, 0.5], [6.4, 0.18], [8.5, 0.05], [14, -0.25]], t) + shake, el = keys([[0, 1.0], [6.4, 1.08], [14, 1.12]], t), d = keys([[0, 40], [6.4, 36], [8.6, 37], [14, 39]], t);
    const tg = [0, 0, keys([[0, -1.6], [8.6, -1.4], [10, 1.2], [14, 1.2]], t)];
    return { pos: [tg[0] + d * Math.cos(el) * Math.sin(az), tg[1] + d * Math.sin(el), tg[2] + d * Math.cos(el) * Math.cos(az)], target: tg, focus: d };
  },
  build(ctx) {
    const { mesh, group, M } = ctx;
    const base = mesh(roundBox(9.5, 9.2, 0.4, 0.5), M.blackSteel); base.rotation.x = -Math.PI / 2; base.position.y = -0.1;
    const mats = [M.anoOrange, M.anoTeal, M.anoPurple];
    S.g = CEN.map(([x, z], i) => {
      const g = group(); g.position.set(x, 0.42, z);
      const gm = mesh(gearGeo(N, m, 0.42, { hole: 0.22, spokes: 5 }), mats[i], g); gm.rotation.x = -Math.PI / 2;
      mesh(chamferCyl(0.42, 0.5, 0.06), M.steel, g).position.y = 0.05;
      const sh = mesh(chamferCyl(0.2, 0.9, 0.03), M.chrome); sh.position.set(x, 0.3, z);
      return g;
    });
    // sabit yönlü dişli dizilimi: A açısı 0; B ve C kavrama koşulundan (N=15 ile üçgen tam oturur)
    const ang = (i, j) => Math.atan2(-(CEN[j][1] - CEN[i][1]), CEN[j][0] - CEN[i][0]);   // şekil açısı
    const wrap = x => ((x + P / 2) % P + P) % P - P / 2;
    S.th = [0, 0, 0];
    S.th[1] = ang(1, 0) + wrap(ang(0, 1) - S.th[0]) - P / 2;
    S.th[2] = ang(2, 0) + wrap(ang(0, 2) - S.th[0]) - P / 2;
    // kontrol: B–C uyumu (konsola yaz)
    const c2 = ang(2, 1) + wrap(ang(1, 2) - S.th[1]) - P / 2; console.log('BC uyum farkı (derece):', (((c2 - S.th[2]) % P + P) % P * 180 / Math.PI).toFixed(3));
    // temas noktalarında kırmızı parıltı
    S.hot = [[0, 1], [1, 2], [2, 0]].map(([i, j]) => { const h = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff3b30).multiplyScalar(4), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); h.position.set((CEN[i][0] + CEN[j][0]) / 2, 0.45, (CEN[i][1] + CEN[j][1]) / 2); ctx.scene.add(h); return h; });
    // dönüş okları
    const arrow = (color) => { const g = group(); const mt = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.2), transparent: true, opacity: 0 });
      const tor = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.1, 12, 80, 3.6), mt); g.add(tor);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 24), mt); cone.position.set(1.15 * Math.cos(3.6), 1.15 * Math.sin(3.6), 0); cone.rotation.z = 3.6; g.add(cone);
      g.rotation.x = -Math.PI / 2; g.userData.mt = mt; return g; };
    S.arr = CEN.map(([x, z], i) => { const a = arrow(0x6fe0a4); a.position.set(x, 1.0, z); return a; });
    S.bad = arrow(0xff5a5a); S.bad.position.set(CEN[2][0], 1.0, CEN[2][1]); S.bad.scale.setScalar(1.35);
  },
  update(t) {
    const w = twitch(t);
    S.g.forEach((g, i) => { g.rotation.y = S.th[i] + (i === 1 ? -w : w) * (i === 2 ? 0.5 : 1); });
    const hx = t - TL.lock; S.hot.forEach((h, i) => { h.material.opacity = hx > 0 ? (0.5 + 0.5 * Math.sin(hx * 18 + i)) * Math.exp(-hx / 1.8) * 0.9 : 0; h.visible = h.material.opacity > 0.01; });
    // oklar: A saat yönü (üstten), B ters, C saat yönü; sonra kırmızı ters ok
    const dir = [-1, 1, -1];
    S.arr.forEach((a, i) => { const o = fade(t, TL.arr[i], DUR + 1, 0.35); a.userData.mt.opacity = o; a.visible = o > 0.01; a.scale.set(-dir[i] * -1 === 1 ? 1 : -1, 1, 1); a.rotation.z = (t - TL.arr[i]) * 0.9 * dir[i]; });
    const ob = fade(t, TL.arr[2] + 0.8, DUR + 1, 0.3) * (0.6 + 0.4 * Math.sin(t * 9)); S.bad.userData.mt.opacity = ob; S.bad.visible = ob > 0.01;  S.bad.rotation.z = (t - TL.arr[2]) * 0.9 + Math.PI;
  },
  buildOverlay(ctx) {
    const T = ctx.T;
    S.q = ctx.el(`${T.q}<small>${T.qs}</small>`, '', 'q');
    S.cd = ['3', '2', '1'].map(n => ctx.el(n, '', 'cd'));
    S.lk = ctx.el(`<span>${T.lock}</span>`, '', 'lock');
    S.why = ctx.el(T.why, '', 'why');
    S.end = ctx.el(T.end, '', 'end');
    S.gl = ['A', 'B', 'C'].map(n => ctx.el(n, '', 'gl'));
  },
  overlay(t, ctx) {
    const cg = ctx.project([0, 0.6, (CEN[0][1] + CEN[1][1] + CEN[2][1]) / 3]); S.gl.forEach((d, i) => { const p = ctx.project([CEN[i][0], 0.6, CEN[i][1]]), dx = p[0] - cg[0], dy = p[1] - cg[1], l = Math.hypot(dx, dy) || 1, x = p[0] + dx / l * 120, y = p[1] + dy / l * 120; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.opacity = fade(t, TL.q[0] + 0.6, DUR + 1, 0.3); });
    const o = fade(t, ...TL.q, 0.4); S.q.style.opacity = o; S.q.style.transform = `translateY(${(1 - ss((t - TL.q[0]) / 0.5)) * 40}px)`;
    S.cd.forEach((d, i) => { const a = TL.cd[0] + i, x = (t - a); const v = x > 0 && x < 1 ? 1 : 0; d.style.opacity = v * (1 - ss((x - 0.7) / 0.3)); d.style.transform = `scale(${1.6 - 0.6 * s5(x / 0.35)})`; });
    const lx = t - TL.lock; S.lk.style.opacity = fade(t, TL.lock, TL.why[0] + 0.2, 0.15); S.lk.style.transform = `rotate(-6deg) scale(${lx > 0 ? 1 + 1.2 * Math.exp(-lx / 0.09) : 2})`;
    const wo = fade(t, ...TL.why, 0.4); S.why.style.opacity = wo; S.why.style.transform = `translateY(${(1 - ss((t - TL.why[0]) / 0.5)) * 60}px)`;
    S.end.style.opacity = fade(t, TL.end, DUR + 1, 0.4);
  },
  sfx() {
    const ev = [];
    ev.push({ t: TL.q[0], type: 'pop', g: 0.6, f: 1.2 });
    [0, 1, 2].forEach(i => ev.push({ t: TL.cd[0] + i, type: 'pop', g: 0.9, f: 1 + 0.25 * i }));
    ev.push({ t: TL.go - 0.5, type: 'rise', d: 0.9, g: 0.6, f: 1.5 });
    ev.push({ t: TL.lock, type: 'clack', g: 1.0, f: 0.7 }, { t: TL.lock, type: 'thud', g: 0.9 }, { t: TL.lock + 0.02, type: 'strain', d: 1.8, g: 0.9 });
    ev.push({ t: TL.why[0], type: 'pop', g: 0.5 });
    TL.arr.forEach((a, i) => ev.push({ t: a, type: 'tick', g: 0.6, f: 0.9 + 0.1 * i }));
    ev.push({ t: TL.arr[2] + 0.8, type: 'clack', g: 0.5, f: 1.4 });
    ev.push({ t: TL.end, type: 'chime', g: 0.7 });
    return { dur: DUR, ev, beds: [{ kind: 'room', a: 0, b: DUR }] };
  },
};
