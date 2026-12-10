// Vastuun ylikuormavaroitus: Huomiot, Resurssit-paneeli ja paikka-aikakaavion nimilappu
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const r0 = await p.evaluate(() => { const A = __aik(), x = A.respAdd('Alfa Oy'); A.lines.forEach(l => { l.resp = [x.id]; }); return { id: x.id, over: A.respOver(x) }; });
  ok(r0.over === null, 'ilman avail-lukua ei varoitusta');
  const r1 = await p.evaluate(() => { const A = __aik(), x = A.respF()[0]; x.avail = 1; const o = A.respOver(x); return o; });
  ok(r1 && r1.max > 1 && r1.s != null && r1.e >= r1.s, 'avail=1 → ylikuorma: ' + JSON.stringify(r1));
  const r2 = await p.evaluate(() => { const A = __aik(), x = A.respF()[0]; x.avail = 100000; return A.respOver(x); });
  ok(r2 === null, 'iso avail → ei varoitusta');
  await p.evaluate(() => { __aik().respF()[0].avail = 1; });
  await p.click('#resBtn'); await p.waitForTimeout(400);
  ok(await p.locator('.vwarn').count() === 1, 'Resurssit-paneelissa ⚠ vastuun rivillä');
  await p.click('#notesBtn'); await p.waitForTimeout(400);
  const notes = await p.evaluate(() => (document.getElementById('notes') || document.body).textContent);
  ok(/Vastuu Alfa Oy: enimmillään \d+ hlö samaan aikaan/.test(notes), 'Huomiot kertoo ylikuormasta');
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
