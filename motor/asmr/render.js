// kullanım: node asmr/render.js <klip> <3d|overlay> <lang> <outDir> [all|t1,t2] [pr] [mb]
const { chromium } = require('playwright');
const fs = require('fs');
const [clip, mode, lang, out, only, pr, mb] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('console', m => console.log('[page]', m.text()));
  p.on('pageerror', e => console.log('[err]', e.message));
  const qs = `c=${clip}&mode=${mode}&lang=${lang}` + (pr ? `&pr=${pr}` : '') + (mb ? `&mb=${mb}` : '');
  await p.goto(`http://127.0.0.1:8765/asmr/klip.html?${qs}`);
  await p.waitForFunction('window.READY === true', null, { timeout: 120000 });
  await p.evaluate(() => document.fonts.ready);
  const DUR = await p.evaluate(() => window.DUR), FPS = await p.evaluate(() => window.FPS);
  fs.writeFileSync(`${out}/../sfx_${clip}.json`, JSON.stringify(await p.evaluate(() => window.SFX)));
  const sel = only && only !== 'all';
  const times = sel ? only.split(',').map(Number) : [...Array(Math.round(DUR * FPS)).keys()].map(i => i / FPS);
  const t0 = Date.now();
  const [sj, sk] = (process.env.SHARD || '0/1').split('/').map(Number);
  for (let i = 0; i < times.length; i++) {
    if (i % sk !== sj) continue;
    const name = sel ? `t${times[i]}` : String(i).padStart(5, '0');
    const fn = `${out}/${name}.${mode === '3d' ? 'jpg' : 'png'}`;
    if (!sel && fs.existsSync(fn) && fs.statSync(fn).size > 0) continue;
    await p.evaluate(t => window.renderFrame(t), times[i]);
    if (mode === '3d') await p.screenshot({ path: fn, type: 'jpeg', quality: 95 }); else await p.screenshot({ path: fn, omitBackground: true });
    if (i % 30 === 0) console.log(clip, mode, lang, i, '/', times.length, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  console.log('done', ((Date.now() - t0) / 1000).toFixed(0) + 's');
  await b.close();
})();
