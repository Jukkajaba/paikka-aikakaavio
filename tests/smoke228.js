// Tiivistetyllä tasolla (paikka-aikakaavio) viivan loppua voi siirtää ajassa: kesto muuttuu, sijainnit säilyvät
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#projBtn'); await p.click('[data-pj=new]'); await p.click('[data-pj=newblank]'); await p.waitForTimeout(500);
  await p.click('[data-ptog=locs]'); await p.waitForTimeout(200); await p.click('#locCard summary');
  for (const [k, v] of [['tl', 1], ['rp', 1], ['kr', 3], ['as', 4]]) await p.fill('[data-ld=' + k + ']', String(v));
  await p.click('[data-act="locgen"][data-mode="replace"]'); await p.waitForTimeout(300); await p.click('[data-close=locs]').catch(() => { });
  await p.click('#impBtn'); await p.fill('#impTxt', 'Littera\tSuorite\tMäärä\tYksikkö\n1.1\tElementit\t800\tm2\n1.2\tLaatat\t600\tm2'); await p.click('#impParse'); await p.waitForTimeout(200); await p.click('#impGo'); await p.waitForTimeout(500);
  const nOpt = await p.locator('#lvlSel option').count();
  ok(nOpt >= 2, 'tasovalinnat: ' + nOpt);
  await p.selectOption('#lvlSel', { index: 0 }); await p.waitForTimeout(500);
  ok(await p.evaluate(() => !/Asunto/.test([...document.querySelectorAll('#chart text')].map(t => t.textContent).join(' '))), 'tiivistetty taso: asuntorivejä ei näy');
  const info = async () => p.evaluate(() => { const l = __aik().lines[0]; return { from: l.from, to: l.to, dur: l.dur, start: l.start }; });
  const a0 = await info();
  const lid = await p.evaluate(() => __aik().lines[0].id);
  await p.locator('#chart [data-role="body"][data-id="' + lid + '"]').first().click({ force: true }); await p.waitForTimeout(300);
  const he = await p.evaluate(() => { const e = document.querySelector('#chart [data-role="he"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  ok(!!he, 'loppukahva löytyy tiivistetyllä tasolla');
  if (he) {
    await p.mouse.move(he.x, he.y); await p.mouse.down(); await p.mouse.move(he.x + 40, he.y + 3, { steps: 6 }); await p.mouse.move(he.x + 80, he.y + 4, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(400);
    const a1 = await info();
    ok(a1.from === a0.from && a1.to === a0.to, 'sijainnit säilyvät: ' + a0.from + '-' + a0.to + ' -> ' + a1.from + '-' + a1.to);
    ok(a1.dur !== a0.dur, 'kesto muuttui (kulmakerroin): ' + a0.dur + ' -> ' + a1.dur);
  }
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
