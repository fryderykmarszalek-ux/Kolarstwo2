const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.goto('http://127.0.0.1:8702/#pulpit');
  for (const f of ['dane/t-duze.jpg', 'dane/t-portret.jpg', 'dane/t-pasy.png']) {
    await p.click('.tp-bok-ja'); await p.click('.tp-edytuj'); await p.click('.tp-zdj-kredka'); await p.setInputFiles('.tp-zdj-plik', f);
    await p.waitForFunction(() => document.querySelector('[data-podglad]').classList.contains('ma-zdjecie'));
    const n = await p.evaluate(() => document.querySelector('[data-podglad]').style.backgroundImage.length);
    console.log(f, require('fs').statSync(f).size, '→', Math.round(n / 1024), 'kB data URL'); await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); }
  await b.close(); })();
