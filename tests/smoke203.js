// paneelien pienennys otsikkopalkiksi
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.evaluate(() => { document.querySelectorAll('.fp').forEach(e => { e.hidden = true; }); document.querySelector('.fp[data-p=locs]').hidden = false; });
  const q = '.fp[data-p=locs]';
  const h0 = await p.evaluate(q => document.querySelector(q).getBoundingClientRect().height, q);
  ok(await p.locator(q + ' .fp-min').count() === 1, 'pienennysnappi on');
  await p.click(q + ' .fp-min'); await p.waitForTimeout(150);
  const r = await p.evaluate(q => { const e = document.querySelector(q); return { h: e.getBoundingClientRect().height, body: getComputedStyle(e.querySelector('.fp-body')).display, bar: e.querySelector('.fp-bar').getBoundingClientRect().height }; }, q);
  ok(r.body === 'none' && r.h < h0 && r.h < 50, 'pienennetty: sisältö piilossa, vain otsikko ' + JSON.stringify(r) + ' h0=' + h0);
  await p.click(q + ' .fp-min'); await p.waitForTimeout(150);
  const h2 = await p.evaluate(q => document.querySelector(q).getBoundingClientRect().height, q);
  ok(Math.abs(h2 - h0) < 2, 'suurennus palauttaa koon ' + h2 + '/' + h0);
  await p.click(q + ' [data-close]'); await p.waitForTimeout(150);
  ok(await p.evaluate(q => document.querySelector(q).hidden, q), 'sulkunappi toimii yhä');
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
