// Vastuu, vaihe 2: Resurssit-paneelin Vastuut-osio (lisäys, nimi, kapasiteetti, väri, työlajin oletusvastuu, poisto, kumoa)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  await p.click('[data-ptog=res]'); await p.waitForTimeout(300);
  ok(/Ei vielä vastuita/.test(await p.locator('#resCard').innerText()), 'alussa ei vastuita');
  await p.fill('#rv-new', 'Urakoitsija X'); await p.click('[data-ract=vadd]'); await p.waitForTimeout(200);
  await p.fill('#rv-new', 'Työnjohtaja Y'); await p.click('[data-ract=vadd]'); await p.waitForTimeout(200);
  await p.fill('#rv-new', 'urakoitsija x'); await p.click('[data-ract=vadd]'); await p.waitForTimeout(200);
  let n = await p.evaluate(() => __aik().respF().length); ok(n === 2, 'kaksi vastuuta, saman nimen kaksoiskappaletta ei synny: ' + n);
  await p.fill('[data-vf=avail][data-vid]', '8'); await p.dispatchEvent('[data-vf=avail][data-vid]', 'change'); await p.waitForTimeout(200);
  const av = await p.evaluate(() => __aik().respF()[0].avail); ok(av === 8, 'kapasiteetti tallentuu: ' + av);
  const c0 = await p.evaluate(() => __aik().respF()[0].col); await p.click('[data-ract=vcol]'); await p.waitForTimeout(200);
  const c1 = await p.evaluate(() => __aik().respF()[0].col); ok(c0 !== c1, 'väri vaihtuu: ' + c0 + ' -> ' + c1);
  await p.fill('[data-vf=name]', 'Rakennus Oy'); await p.dispatchEvent('[data-vf=name]', 'change'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => __aik().respF()[0].name) === 'Rakennus Oy', 'nimen vaihto');
  // työlajin oletusvastuu: tehtävät perivät
  const tid = await p.evaluate(() => __aik().lines[0].trade);
  await p.selectOption('[data-vtadd="' + tid + '"]', { index: 1 }); await p.waitForTimeout(250);
  const inh = await p.evaluate(() => { const A = __aik(); const l = A.lines[0]; return A.respOf(l).map(x => x.name).join(); });
  ok(inh === 'Rakennus Oy', 'työlajin oletusvastuu periytyy tehtävälle: ' + inh);
  await p.keyboard.press('Control+z'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => { const A = __aik(); return A.respOf(A.lines[0]).length; }) === 0, 'Kumoa poistaa oletusvastuun');
  await p.selectOption('[data-vtadd="' + tid + '"]', { index: 1 }); await p.waitForTimeout(250);
  await p.click('[data-ract=vdel] >> nth=0'); await p.waitForTimeout(250);
  const after = await p.evaluate(() => { const A = __aik(); return A.respF().length + '|' + A.respOf(A.lines[0]).length; });
  ok(after === '1|0', 'vastuun poisto siivoaa työlajin oletuksen: ' + after);
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
