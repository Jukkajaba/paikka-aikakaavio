// termi "Työsaavutus" (ent. Tuottavuus) käyttöliittymässä; tuonti tunnistaa molemmat sarakeotsikot
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#impBtn'); await p.waitForTimeout(200);
  const txt = await p.evaluate(() => { const c = document.documentElement.cloneNode(true); c.querySelectorAll('script,style').forEach(e => e.remove()); return c.textContent; });
  ok(!/tuottavuu/i.test(txt), 'ei sanaa tuottavuus käyttöliittymässä: ' + (txt.match(/.{20}tuottavuu.{20}/i) || [''])[0]);
  ok(/Työsaavutus/.test(txt), 'Työsaavutus esiintyy');
  for (const hd of ['Työsaavutus', 'Tuottavuus']) {
    await p.fill('#impTxt', 'Littera\tSuorite\tMäärä\tYksikkö\t' + hd + '\tKerros 1\tKerros 2\n1.1\tLevytys\t800\tm2\t25\t400\t400'); await p.click('#impParse'); await p.waitForTimeout(250);
    const sel = await p.evaluate(() => [...document.querySelectorAll('#impBody select')].map(s => s.options[s.selectedIndex] && s.options[s.selectedIndex].text).join('|'));
    ok(/Työsaavutus/.test(sel), 'otsikko "' + hd + '" tunnistetaan työsaavutukseksi: ' + sel);
  }
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
