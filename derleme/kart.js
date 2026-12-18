// Derleme videosu için giriş kartı ve bölüm rozetleri (1080x1920 PNG).
// Kullanım: node kart.js <derleme> <dil> <arka_plan.jpg> <çıktı_klasörü>
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [AD, L, bg, out] = process.argv.slice(2);
const T = require('./derleme.json')[AD][L];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const css = `html,body{margin:0;width:1080px;height:1920px;font-family:'Inter',sans-serif;color:#fff;background:transparent}`;
  const bgUrl = 'data:image/jpeg;base64,' + fs.readFileSync(bg).toString('base64');
  const steps = T.bolumler.map((x, i) => `<div style="display:flex;align-items:center;gap:28px;font-size:52px;font-weight:700;margin:16px 0;padding:20px 34px;background:rgba(10,18,34,.85);border-radius:24px"><i style="font-style:normal;width:70px;height:70px;border-radius:50%;background:#ffcf5c;color:#111;display:flex;align-items:center;justify-content:center;font-size:38px;font-weight:800;flex:none">${i + 1}</i>${x.ad}</div>`).join('');
  await p.setContent(`<style>${css}</style><div style="position:absolute;inset:0;background:url(${bgUrl}) center/cover;filter:blur(18px) brightness(.45);transform:scale(1.1)"></div>
    <div style="position:absolute;left:80px;right:80px;top:230px;text-align:center"><div style="font-size:104px;font-weight:800;line-height:1.08;letter-spacing:-2px">${T.baslik}</div><div style="font-size:48px;color:#ffcf5c;font-weight:700;margin-top:30px">${T.alt}</div></div>
    <div style="position:absolute;left:110px;right:110px;top:760px">${steps}</div>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(out, 'giris.png') });
  for (let i = 0; i < T.bolumler.length; i++) {
    await p.setContent(`<style>${css}</style><div style="position:absolute;right:40px;top:40px;display:flex;align-items:center;gap:16px;background:rgba(10,18,34,.85);border:2px solid #ffcf5c;border-radius:40px;padding:12px 28px;font-size:36px;font-weight:800"><span style="color:#ffcf5c">${i + 1} / ${T.bolumler.length}</span><span>${T.bolumler[i].ad}</span></div>`);
    await p.screenshot({ path: path.join(out, `rozet${i}.png`), omitBackground: true });
  }
  await b.close();
})();
