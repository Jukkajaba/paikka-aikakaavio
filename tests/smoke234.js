// Vastuu, vaihe 3: oikean klikkauksen Vastuu-valikko (yksi ja monta tehtävää, uusi vastuu, palautus) ja Gantt-sarake (kirjoitus)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__drawOn0 = true; });
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  await p.click('#projBtn'); await p.click('[data-pj=new]'); await p.click('[data-pj=newblank]'); await p.waitForTimeout(500);
  await p.click('[data-ptog=locs]'); await p.waitForTimeout(200); await p.click('#locCard summary');
  for (const [k, v] of [['tl', 1], ['rp', 1], ['kr', 3], ['as', 2]]) await p.fill('[data-ld=' + k + ']', String(v));
  await p.click('[data-act="locgen"][data-mode="replace"]'); await p.waitForTimeout(300); await p.click('[data-close=locs]').catch(() => { });
  await p.click('#impBtn'); await p.fill('#impTxt', 'Littera\tSuorite\tMäärä\tYksikkö\n1.1\tElementit\t800\tm2\n1.2\tLaatat\t600\tm2\n1.3\tValut\t300\tm2'); await p.click('#impParse'); await p.waitForTimeout(200); await p.click('#impGo'); await p.waitForTimeout(600);
  await p.click('#vGantt'); await p.waitForTimeout(500);
  const box = async i => p.evaluate(i => { const e = document.querySelector('#gantt [data-gr="gorder"][data-gi="' + i + '"]'); const r = e.getBoundingClientRect(); return { x: r.left + 40, y: r.top + r.height / 2 }; }, i);
  const rowsI = await p.evaluate(() => __aik().gRows.map((r, i) => (r.line != null && !r.entry && !r.nh && (r.g || r.flat)) ? i : -1).filter(i => i >= 0));
  ok(rowsI.length >= 3, 'tehtävärivejä ' + rowsI.length);
  const names = l => p.evaluate(i => { const A = __aik(); return A.respOf(A.lines[i]).map(x => x.name).join(); }, l);
  // 1) yksittäinen tehtävä: uusi vastuu valikosta (kirjoitus + Enter)
  let b0 = await box(rowsI[0]); await p.mouse.click(b0.x, b0.y, { button: 'right' }); await p.waitForTimeout(300);
  ok(await p.locator('#ctxMenu [data-mrnew]').count() === 1, 'yksittäisen tehtävän valikossa Vastuu');
  await p.evaluate(() => { const bt = [...document.querySelectorAll('#ctxMenu [data-cx=addtoggle]')].find(x => /Vastuu/.test(x.textContent)); bt.click(); });
  await p.fill('#ctxMenu [data-mrnew]', 'Urakoitsija X'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  ok(await names(0) === 'Urakoitsija X', 'uusi vastuu asetettu tehtävälle: ' + await names(0));
  ok(await names(1) === '' && await names(2) === '', 'muut tehtävät ennallaan');
  // 2) kaksi tehtävää (rivit 0 ja 1): valintaruutu lisää molemmille, tila näkyy
  b0 = await box(rowsI[0]); const b2 = await box(rowsI[1]);
  await p.mouse.click(b0.x, b0.y); await p.waitForTimeout(150); await p.keyboard.down('Shift'); await p.mouse.click(b2.x, b2.y); await p.keyboard.up('Shift'); await p.waitForTimeout(250);
  await p.mouse.click(b2.x, b2.y, { button: 'right' }); await p.waitForTimeout(300);
  await p.evaluate(() => { const bt = [...document.querySelectorAll('#ctxMenu [data-cx=addtoggle]')].find(x => /Vastuu/.test(x.textContent)); bt.click(); });
  await p.fill('#ctxMenu [data-mrnew]', 'Työnjohtaja Y'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  ok(await names(0) === 'Urakoitsija X,Työnjohtaja Y' && await names(1) === 'Työnjohtaja Y', 'monivalinta: molemmille: ' + await names(0) + '|' + await names(1));
  await p.mouse.click(b0.x, b0.y); await p.waitForTimeout(150); await p.keyboard.down('Shift'); await p.mouse.click(b2.x, b2.y); await p.keyboard.up('Shift'); await p.waitForTimeout(250);
  await p.mouse.click(b2.x, b2.y, { button: 'right' }); await p.waitForTimeout(300);
  await p.evaluate(() => { const bt = [...document.querySelectorAll('#ctxMenu [data-cx=addtoggle]')].find(x => /Vastuu/.test(x.textContent)); bt.click(); });
  const st = await p.evaluate(() => [...document.querySelectorAll('#ctxMenu input[data-mresp]')].map(i => i.parentNode.textContent.trim() + ':' + (i.checked ? 'k' : i.indeterminate ? 'o' : 'e')).join());
  ok(st === 'Urakoitsija X:o,Työnjohtaja Y:k', 'valintaruutujen tila: ' + st);
  await p.evaluate(() => { const i = [...document.querySelectorAll('#ctxMenu input[data-mresp]')][0]; i.click(); }); await p.waitForTimeout(300); // lisää Urakoitsija X molemmille
  ok(await names(0) === 'Urakoitsija X,Työnjohtaja Y' && await names(1) === 'Työnjohtaja Y,Urakoitsija X', 'valintaruutu lisää kaikille: ' + await names(0) + '|' + await names(1));
  await p.evaluate(() => { const i = [...document.querySelectorAll('#ctxMenu input[data-mresp]')][1]; i.click(); }); await p.waitForTimeout(300); // poistaa Työnjohtaja Y molemmilta
  ok(await names(0) === 'Urakoitsija X' && await names(1) === 'Urakoitsija X', 'valintaruutu poistaa kaikilta: ' + await names(0) + '|' + await names(1));
  await p.evaluate(() => { [...document.querySelectorAll('#ctxMenu [data-cx=mrreset]')][0].click(); }); await p.waitForTimeout(300);
  ok(await names(0) === '' && await names(1) === '', 'palautus työlajin oletukseen (ei oletusta)');
  // 3) Gantt-sarake: kirjoitus soluun
  await p.evaluate(() => { const A = __aik(); const l = A.lines[2]; A.respAdd('Sähkö Oy'); });
  const ap = await p.evaluate(() => { const A = __aik(), gi = A.gRowsF().findIndex(r => r.line === A.lines[2].id && !r.entry && !r.nh && (r.g || r.flat)); return { gi: gi, ok: A.gApply(gi, 'resp', 'sähkö oy, Uusi Oy ; Työnjohtaja Y, sähkö oy') }; });
  const nm2 = await names(2); ok(ap.ok === true && nm2 === 'Sähkö Oy,Uusi Oy,Työnjohtaja Y', 'sarakkeen teksti → vastuut (kaksoiset pois, uusi luodaan): ' + nm2);
  const cell = await p.evaluate(i => { const A = __aik(); const gi = A.gRowsF().findIndex(r => r.line === A.lines[i].id && !r.entry && !r.nh && (r.g || r.flat)); return A.gCell(A.gRowsF()[gi], 'resp'); }, 2);
  ok(cell === 'Sähkö Oy, Uusi Oy, Työnjohtaja Y', 'sarakkeen näyttö: ' + cell);
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
