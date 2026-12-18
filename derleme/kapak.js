// Derleme videosu için 1280x720 kapak resmi. Kullanım: node kapak.js <derleme> <dil> <arka_plan.jpg> <çıktı.jpg>
const { chromium } = require('playwright'); const fs = require('fs');
const [AD, L, bg, out] = process.argv.slice(2); const T = require('./derleme.json')[AD][L];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const u = 'data:image/jpeg;base64,' + fs.readFileSync(bg).toString('base64');
  const ad = T.bolumler.map(x => `<span style="background:rgba(10,18,34,.85);border-radius:14px;padding:6px 16px;margin:5px;display:inline-block">${x.ad}</span>`).join('');
  await p.setContent(`<style>body{margin:0;width:1280px;height:720px;font-family:'Inter',sans-serif;color:#fff;overflow:hidden;background:#0b1220}</style>
  <div style="position:absolute;inset:0;background:url(${u}) center 35%/cover;filter:blur(6px) brightness(.35)"></div>
  <div style="position:absolute;right:0;top:0;bottom:0;width:520px;background:url(${u}) center/cover;box-shadow:-30px 0 60px rgba(0,0,0,.6)"></div>
  <div style="position:absolute;left:60px;top:70px;width:680px"><div style="font-size:150px;font-weight:900;color:#ffcf5c;line-height:1;letter-spacing:-4px">${T.bolumler.length}</div>
  <div style="font-size:66px;font-weight:800;line-height:1.05;letter-spacing:-1px;margin-top:6px">${T.baslik}</div>
  <div style="font-size:26px;font-weight:700;margin-top:30px;margin-left:-5px">${ad}</div></div>`);
  await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: out, type: 'jpeg', quality: 90 }); await b.close();
})();
