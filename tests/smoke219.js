// Tilanne-paneeli: "100 %" -painike merkitsee tehtävän valmiiksi
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  const bd = p.locator('#chart path[data-role="body"]').first(), bb = await bd.boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(200);
  await p.click('[data-ptog=st]'); await p.waitForTimeout(200);
  await p.fill('#st-day', '2027-01-15'); await p.dispatchEvent('#st-day', 'change'); await p.waitForTimeout(200);
  const btn = p.locator('#stCard [data-act="adone"]').first();
  ok(await btn.count() === 1, 'Valmis-teksti on painike');
  await btn.click(); await p.waitForTimeout(300);
  const v = await p.evaluate(() => document.querySelector('#stCard [data-field="apct"]').value);
  ok(v === '100', 'valmiusaste 100: ' + v);
  ok(await p.locator('#stCard [data-act="adone"]').count() === 0 || (await p.locator('#stCard [data-field="apct"]').count()) > 1, 'painike piiloutuu valmiilta');
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
