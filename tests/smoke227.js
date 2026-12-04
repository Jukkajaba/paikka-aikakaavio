// Työvaiheet-paneelin tehtävän klikkaus avaa Tehtävä-paneelin ja valitsee tehtävän
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  const pv = () => p.evaluate(() => { const s = document.querySelector('.fp[data-p="panel"]'); return !!s && !s.hidden; });
  if (await pv()) await p.click('[data-ptog=panel]'); await p.waitForTimeout(200);
  if (!(await p.evaluate(() => { const s = document.querySelector('.fp[data-p="list"]'); return !!s && !s.hidden; }))) await p.click('[data-ptog=list]'); await p.waitForTimeout(300);
  ok(!(await pv()), 'Tehtävä-paneeli kiinni');
  await p.locator('#listCard [data-act="select"]').nth(1).click(); await p.waitForTimeout(400);
  ok(await pv(), 'Tehtävä-paneeli aukesi');
  const sel = await p.evaluate(() => __aik().selId);
  const id1 = await p.evaluate(() => __aik().lines[1].id);
  ok(sel === id1, 'toinen tehtävä valittu: ' + sel + ' ' + id1);
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
