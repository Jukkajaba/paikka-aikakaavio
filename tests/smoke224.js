// Tehtävä-paneeli: viimeisen sijainnin poisto kysyy vahvistuksen ja tekee tehtävän sijainnittomaksi
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  const bd = p.locator('#chart path[data-role="body"]').first(), bb = await bd.boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(200);
  const id = await p.evaluate(() => { const A = __aik(); const l = A.lines.find(x => !x.flat); A.setLocSel(l, new Set([A.LOCS[0].id])); A.render && A.render(); return l.id; });
  await p.evaluate(i => { __aik().selectLine && __aik().selectLine(i); }, id).catch(() => { });
  await p.click('[data-ptog=tk]').catch(() => { }); await p.waitForTimeout(200);
  const op = p.locator('[data-act="locopen"]').first(); if (await op.count()) { await op.click(); await p.waitForTimeout(200); }
  const cb = p.locator('input[data-field="locsel"]:checked').first();
  ok(await cb.count() === 1, 'yksi sijainti valittuna');
  await cb.click(); await p.waitForTimeout(300);
  ok(await p.locator('#askOk').count() === 1, 'varoitus näkyy');
  await p.click('#askOk [data-ask="no"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(i => !__aik().lines.find(x => x.id === i).flat, id), 'peruutus: ei muutu');
  const cb2 = p.locator('input[data-field="locsel"]:checked').first(); await cb2.click(); await p.waitForTimeout(300);
  await p.click('#askOk [data-ask="ok"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(i => __aik().lines.find(x => x.id === i).flat === true, id), 'jatka: sijainniton');
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
