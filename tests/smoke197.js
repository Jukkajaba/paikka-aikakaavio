// sijaintien ala -> osuus: osuudet eivät pyöristy niin, että määrä jakautuu väärin (esim. 6000 m³ ja alat 100 / 200 → 2000 / 4000, ei 2001 / 3999)
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#projBtn'); await p.click('[data-pj=new]'); await p.click('[data-pj=newblank]'); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelectorAll('.fp').forEach(e => { e.hidden = true; }));
  await p.evaluate(() => { const A = __aik(); A.LT.push({ id: 'a1', name: 'Alue 1', share: 1, par: null, area: 100 }, { id: 'a2', name: 'Alue 2', share: 1, par: null, area: 200 }); A.applyAreas(); });
  const sh = await p.evaluate(() => __aik().LOCS.map(x => x.share));
  ok(sh.length === 2 && Math.abs(sh[1] / sh[0] - 2) < 1e-4, 'osuudet suhteessa 1 : 2 (' + sh.join(' / ') + ')');
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
