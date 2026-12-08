// aikataulun tuonti -ikkuna ei sulkeudu taustaa klikkaamalla, vain Sulje-napista
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  await p.click('#schBtn'); await p.waitForTimeout(200);
  const on = () => p.evaluate(() => document.getElementById('schBox').classList.contains('on'));
  ok(await on(), 'ikkuna auki');
  await p.mouse.click(5, 5); await p.waitForTimeout(200);
  ok(await on(), 'taustan klikkaus ei sulje');
  await p.click('#schClose'); await p.waitForTimeout(200);
  ok(!(await on()), 'Sulje-nappi sulkee');
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
