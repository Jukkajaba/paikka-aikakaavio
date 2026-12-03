// Sijaintirajaus (Näytä) piilottaa Ganttissa myös sijainnittomat tehtävät
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.evaluate(() => { const A = __aik(); A.addFlat(); });
  await p.click('#vGantt'); await p.waitForTimeout(400);
  const cnt = () => p.evaluate(() => { const A = __aik(), rs = A.gRowsF(); return { flat: rs.filter(r => !r.g && r.line != null && (A.lines.find(l => l.id === r.line) || {}).flat).length, all: rs.length }; });
  const c0 = await cnt(); ok(c0.flat >= 1, 'sijaintiton tehtävä näkyy ilman rajausta: ' + JSON.stringify(c0));
  await p.click('#fltBtn'); await p.waitForTimeout(200);
  await p.locator('#fltList .flr', { hasText: 'Kerros 3' }).locator('input').click(); await p.waitForTimeout(300);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  const c1 = await cnt(); ok(c1.flat === 0, 'rajauksessa sijaintiton tehtävä piilossa: ' + JSON.stringify(c1));
  await p.click('#fltBtn'); await p.waitForTimeout(200); await p.click('#fltAll').catch(() => { }); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
