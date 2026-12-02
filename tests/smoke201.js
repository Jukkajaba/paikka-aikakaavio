// uudet tehtävät saavat eri värit: valitun tehtävän väri ei periydy
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#projBtn'); await p.click('[data-pj=new]'); await p.click('[data-pj=newblank]'); await p.waitForTimeout(400);
  await p.click('#vGantt'); await p.waitForTimeout(300);
  for (let i = 0; i < 3; i++) { await p.evaluate(() => __aik().addFlat(null, { noUndo: true })); await p.waitForTimeout(200); }
  const cols = await p.evaluate(() => __aik().lines.map(l => __aik().trade(l.trade).col));
  console.log(JSON.stringify(cols));
  ok(cols.length >= 2 && new Set(cols).size === cols.length, 'uudet tehtävät eri värisiä: ' + cols.join(','));
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
