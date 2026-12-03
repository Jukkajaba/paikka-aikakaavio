// Tehtävä-paneeli: Sijainti / Aika sijainnissa / Määrä per sijainti allekkain; Kokonaiskesto ja Kokonaismäärä allekkain, kummallakin Muokkaa; "Kokonaiskesto ohjaa" poistettu
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#vGantt'); await p.waitForTimeout(400);
  await p.evaluate(() => { const rs = __aik().gRowsF(), i = rs.findIndex(r => !r.g && !r.gk && r.line != null); document.querySelector('#gantt rect[data-gi="' + i + '"]').dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 300, clientY: 300 })); });
  await p.waitForTimeout(300);
  const labs = await p.evaluate(() => [...document.querySelectorAll('#panel .row > label')].map(l => l.textContent.trim()));
  const ix = k => labs.findIndex(x => x.startsWith(k));
  ok(ix('Työsaavutus') === ix('Kokonaismäärä') + 1 && ix('Kokonaiskesto') < ix('Sijainti') && ix('Sijainti') >= 0 && ix('Aika sijainnissa') === ix('Sijainti') + 1 && ix('Määrä / sijainti') === ix('Sijainti') + 2, 'Sijainti, Aika sijainnissa ja Määrä / sijainti peräkkäin: ' + JSON.stringify(labs));
  ok(ix('Kokonaiskesto') >= 0 && ix('Kokonaismäärä') === ix('Kokonaiskesto') + 1, 'Kokonaiskesto ja Kokonaismäärä peräkkäin');
  ok(!labs.some(x => /ohjaa/.test(x)) && (await p.locator('[data-act=tctl]').count()) === 0, 'Kokonaiskesto ohjaa -valinta poistettu');
  ok(await p.locator('#panel [data-act=dedit]').count() === 1 && await p.locator('#panel [data-act=qedit]').count() === 1, 'molemmilla Muokkaa-nappi');
  ok(await p.evaluate(() => document.getElementById('f-total').readOnly), 'Kokonaiskesto suojattu oletuksena');
  await p.click('#panel [data-act=dedit]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !document.getElementById('f-total').readOnly), 'Muokkaa avaa kokonaiskeston');
  const v0 = await p.evaluate(() => { const A = __aik(); return A.lines.find(l => l.id === A.selId) && A.lines.find(l => l.id === A.selId).total; });
  await p.fill('#f-total', '40'); await p.dispatchEvent('#f-total', 'change'); await p.waitForTimeout(200);
  ok(await p.inputValue('#f-total') === '40', 'kokonaiskeston muokkaus toimii: ' + await p.inputValue('#f-total'));
  await p.click('#panel [data-act=dedit]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.getElementById('f-total').readOnly), 'Valmis suojaa kentän uudelleen');
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
