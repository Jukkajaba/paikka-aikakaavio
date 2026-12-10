// Resurssit-paneeli näyttää tehtävän oman vastuun (kirjoitettu Gantt-sarakkeeseen) ja sen voi palauttaa oletukseen
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  await p.evaluate(() => { const A = __aik(), x = A.respAdd('Per Oy'); A.lines[0].resp = [x.id]; });
  await p.click('#resBtn').catch(async () => { await p.getByRole('button', { name: 'Resurssit' }).first().click(); }); await p.waitForTimeout(500);
  const n = await p.locator('[data-ract=vlreset]').count();
  ok(n === 1, 'oma vastuu näkyy paneelissa: ' + n);
  const t = await p.locator('[data-ract=vlreset]').first().evaluate(e => e.parentElement.textContent);
  ok(/Per Oy/.test(t), 'nimi näkyy: ' + t);
  await p.locator('[data-ract=vlreset]').first().click(); await p.waitForTimeout(300);
  ok(await p.locator('[data-ract=vlreset]').count() === 0 && await p.evaluate(() => __aik().lines[0].resp === undefined), 'palautus poistaa oman vastuun');
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
