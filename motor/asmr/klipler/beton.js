// Örnek 5 — "Asla dönmeyecek dişli": 12 kademe 10:1 dişli zinciri, son dişli betona gömülü.
import { THREE, TAU, ss, s5, clamp, lerp, keys, fade, gearGeo, chamferCyl, roundBox, boltGeo } from '../studio.js';

const DUR = 17, K = 12, NB = 80, NP = 8, m = 0.08, RB = NB * m / 2, RPN = NP * m / 2, SP = RB + RPN, ZL = 0.32, Y0 = 3.9;
const RPM = 200, W0 = RPM / 60 * TAU;   // motor açısal hızı (rad/sn)
const XA = k => k * SP;                 // aks konumları
const PB = TAU / NB, PPn = TAU / NP;
const camX = t => keys([[0, 0], [2.4, 0], [11.2, XA(K)], [17, XA(K)]], t, x => { x = clamp(x); return x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x); });
// kademe süresi metni
const PER = (k, L) => {
  const min = 10 ** k / RPM, tr = L === 'tr';
  const f = (v, d) => v.toLocaleString(tr ? 'tr-TR' : 'en-US', { maximumFractionDigits: d });
  if (min < 1) return f(min * 60, 0) + (tr ? ' sn' : ' sec');
  if (min < 60) return f(min, 0) + (tr ? ' dk' : ' min');
  if (min < 1440) return f(min / 60, 1) + (tr ? ' saat' : ' hours');
  if (min < 525960) return f(min / 1440, 1) + (tr ? ' gün' : ' days');
  return f(min / 525960, min / 525960 < 10 ? 1 : 0) + (tr ? ' yıl' : ' years');
};
let S = {}, C0 = [];
export default {
  dur: DUR, fps: 30, fov: 30, motionBlur: 3, shutter: 0.6, floorY: 0, exposure: 1.05, floorSize: 140, floorCenter: [20, 0],
  light: { key: 2.5, keyPos: [-5, 12, 9], target: [20, 2, 0], shadowR: 30, rim: 1.8, fill: 0.55 },
  dof: { aperture: 0.00035, maxblur: 0.005 },
  css: `.top{left:60px;right:60px;top:190px;text-align:center;color:#fff;font-weight:800;font-size:78px;line-height:1.08;letter-spacing:-1px;text-shadow:0 6px 30px rgba(0,0,0,.7)}
  .top small{display:block;font-size:44px;font-weight:600;color:#ffd166;margin-top:18px;letter-spacing:0}
  .card{left:50%;top:170px;transform:translateX(-50%);background:rgba(12,14,20,.86);border:2px solid rgba(255,255,255,.14);border-radius:30px;padding:26px 44px;color:#fff;text-align:center;white-space:nowrap}
  .card .k{font-size:38px;font-weight:700;color:#9fb3c8;letter-spacing:2px}
  .card .v{font-size:84px;font-weight:900;font-variant-numeric:tabular-nums;margin-top:6px}
  .card .v b{color:#ffd166}
  .big{left:40px;right:40px;top:230px;text-align:center;color:#fff}
  .big .a{font-size:64px;font-weight:700;color:#cfd8e3}
  .big .b{font-size:118px;white-space:nowrap;font-weight:900;letter-spacing:-3px;color:#ffd166;line-height:1.05;text-shadow:0 10px 50px rgba(255,209,102,.35)}
  .big .c{font-size:48px;font-weight:600;margin-top:22px;color:#fff}
  .tag{transform:translate(-50%,-50%);font-size:38px;font-weight:800;color:#0b0d12;background:#ffd166;border-radius:16px;padding:6px 16px}`,
  text: {
    tr: { m1: 'Motor: dakikada <b>200 tur</b>', m2: 'Her kademe 10 kat yavaşlatır', stage: 'KADEME', turn: '1 tur', con: 'Son dişli<br>betona gömülü', a: 'Son dişlinin 1 turu:', b: '≈ 9.500 yıl', c: 'Bu yüzden betonun hiç önemi yok.' },
    en: { m1: 'Motor: <b>200 RPM</b>', m2: 'Each stage slows it down 10×', stage: 'STAGE', turn: '1 turn', con: 'The last gear is<br>set in concrete', a: 'One turn of the last gear:', b: '≈ 9,500 years', c: 'So the concrete doesn’t matter at all.' },
  },
  cam(t) {
    const x = camX(t), rv = ss((t - 11.8) / 3.2);
    const p0 = [x + 2.2, Y0 + 0.6, 30], tg0 = [x + 0.4, Y0 - 0.3, 1.5];
    const p1 = [XA(K) + 10, 12.5, 25], tg1 = [XA(K) - 4.8, 6.2, 1.2];
    const pos = p0.map((v, i) => lerp(v, p1[i], rv)), target = tg0.map((v, i) => lerp(v, tg1[i], rv));
    return { pos, target, focus: lerp(28.5, 30, rv), fov: lerp(30, 34, rv) };
  },
  build(ctx) {
    const { mesh, group, M } = ctx;
    const big = gearGeo(NB, m, 0.22, { hole: 0.16, spokes: 6 }), pin = gearGeo(NP, m, 0.5, { hole: 0 });
    const mats = [M.brass, M.steel, M.copper, M.anoBlue, M.brass, M.steel, M.copper, M.anoTeal, M.brass, M.steel, M.copper, M.anoRed, M.brass];
    // arka plaka ve taban
    const back = mesh(roundBox(XA(K) + 12, 9, 0.4, 0.3), M.blackSteel); back.position.set(XA(K) / 2 + 1, 4.3, -0.55);
    const base = mesh(roundBox(XA(K) + 12, 6.5, 0.5, 0.3), new THREE.MeshPhysicalMaterial({ color: 0x1c1e22, metalness: 0.2, roughness: 0.62, envMapIntensity: 0.4 })); base.rotation.x = -Math.PI / 2; base.position.set(XA(K) / 2 + 1, 0.12, 2.3);
    S.ax = [];
    for (let k = 0; k <= K; k++) {
      const g = group(); g.position.set(XA(k), Y0, 0); S.ax.push(g);
      const zG = (k - 1) * ZL, zP = k * ZL;  // büyük dişli k. katmanda, pinyon bir önde
      const shaft = mesh(chamferCyl(0.12, zP + 0.9, 0.02, 32, 'z'), M.chrome, g); shaft.position.z = (zP + 0.9) / 2 - 0.4;
      if (k > 0) { const G = mesh(big, mats[k], g); G.position.z = zG; const hub = mesh(chamferCyl(0.42, 0.34, 0.05, 48, 'z'), mats[k], g); hub.position.z = zG;
        const mk = mesh(new THREE.BoxGeometry(0.16, RB * 0.55, 0.06), M.plWhite, g); mk.position.set(0, RB * 0.55, zG + 0.14); }
      if (k < K) { const P = mesh(pin, M.steel, g); P.position.z = zP + 0.1; }
      const nut = mesh(boltGeo(0.2, 0.12), M.chrome, g); nut.rotation.x = Math.PI / 2; nut.position.z = (k < K ? zP + 0.42 : zG + 0.2);
    }
    // motor
    const mot = mesh(chamferCyl(1.0, 2.2, 0.12, 64, 'z'), M.plRed); mot.position.set(XA(0) - 0.0, Y0, 1.9);
    const mcap = mesh(chamferCyl(0.7, 0.3, 0.08, 48, 'z'), M.brushed); mcap.position.set(XA(0), Y0, 3.1);
    const mft = mesh(roundBox(1.6, 0.4, 2.0, 0.1), M.gunmetal); mft.rotation.x = -Math.PI / 2; mft.position.set(XA(0), Y0 - 1.2, 1.9);
    const mleg = mesh(roundBox(0.8, Y0 - 1.4, 1.2, 0.1), M.gunmetal); mleg.position.set(XA(0), (Y0 - 1.4) / 2, 1.9);
    const led = mesh(new THREE.SphereGeometry(0.09, 16, 12), new THREE.MeshStandardMaterial({ color: 0x113311, emissive: 0x33ff66, emissiveIntensity: 4 })); led.position.set(XA(0) - 0.45, Y0 + 0.45, 3.27);
    // beton blok: son dişlinin alt yarısını gömer
    const con = mesh(roundBox(RB * 2 + 1.6, Y0 + 0.3, 2.6, 0.18), M.concrete); con.position.set(XA(K), (Y0 + 0.3) / 2, (K - 1) * ZL); con.rotation.y = 0;
    // kavrama fazları: t=0'da her pinyon–büyük dişli çifti tam otursun
    const wrap = x => ((x + PPn / 2) % PPn + PPn) % PPn - PPn / 2;
    C0 = [0]; for (let k = 0; k < K; k++) { const e = wrap(0 - C0[k]); C0.push(Math.PI + e * RPN / RB - PB / 2); }
  },
  update(t) {
    // açı_k = C0_k + (−1/10)^k · W0 · t
    for (let k = 0; k <= K; k++) S.ax[k].rotation.z = C0[k] + (-0.1) ** k * W0 * t;
  },
  buildOverlay(ctx) {
    const T = ctx.T;
    S.m = ctx.el(`${T.m1}<small>${T.m2}</small>`, '', 'top');
    S.card = ctx.el(`<div class="k"></div><div class="v"></div>`, '', 'card');
    S.con = ctx.el(T.con, '', 'top');
    S.big = ctx.el(`<div class="a">${T.a}</div><div class="b">${T.b}</div><div class="c">${T.c}</div>`, '', 'big');
    S.tags = []; for (let k = 1; k <= K; k++) S.tags.push(ctx.el('÷10', '', 'tag'));
  },
  overlay(t, ctx) {
    const T = ctx.T, L = ctx.L;
    S.m.style.opacity = fade(t, 0.2, 2.9, 0.35);
    const x = camX(t), k = clamp(Math.round(x / SP), 1, K);
    const co = fade(t, 2.6, 11.6, 0.3); S.card.style.opacity = co;
    if (co > 0) { S.card.children[0].textContent = `${T.stage} ${k}`; S.card.children[1].innerHTML = `${T.turn}: <b>${PER(k, L)}</b>`; }
    S.con.style.opacity = fade(t, 11.2, 13.0, 0.3);
    const bo = fade(t, 13.2, DUR + 1, 0.5); S.big.style.opacity = bo; S.big.style.transform = `scale(${0.9 + 0.1 * ss((t - 13.2) / 0.5)})`;
    S.tags.forEach((d, i) => { const kk = i + 1, [px, py] = ctx.project([XA(kk) - SP / 2, Y0 + 0.75, kk * ZL]); d.style.left = px + 'px'; d.style.top = py + 'px'; d.style.opacity = fade(t, 2.4, 11.4, 0.3) * clamp(1 - Math.abs(px - 540) / 520); });
  },
  sfx() {
    const ev = [];
    let last = 0; for (let t = 2.4; t < 11.4; t += 1 / 200) { const k = clamp(Math.round(camX(t) / SP), 1, K); if (k !== last) { last = k; ev.push({ t, type: 'tick', g: 0.6, f: 0.6 + 0.08 * k }); ev.push({ t, type: 'pop', g: 0.25, f: 0.6 + 0.1 * k }); } }
    ev.push({ t: 0.2, type: 'pop', g: 0.5 }, { t: 11.3, type: 'thud', g: 0.9, f: 0.8 }, { t: 11.3, type: 'crack', g: 0.35 }, { t: 13.2, type: 'bell', g: 0.55, f: 0.5 });
    return { dur: DUR, ev, beds: [{ kind: 'motor', a: 0, b: DUR, f: 52, g: 0.9, fi: 0.3, fo: 2.5 }, { kind: 'room', a: 0, b: DUR }] };
  },
};
