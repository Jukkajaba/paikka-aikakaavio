// monivalinta: Tahtialue asetetaan kerralla kaikille valituille tehtäville (oikean klikkauksen valikko)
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
  await p.click('#impBtn'); await p.fill('#impTxt', 'Littera\tSuorite\tMäärä\tYksikkö\n1.1\tElementit\t800\tm2\n1.2\tLaatat\t600\tm2\n1.3\tValut\t300\tm2'); await p.click('#impParse'); await p.waitForTimeout(200); await p.click('#impGo'); await p.waitForTimeout(500);
  await p.click('#vGantt'); await p.waitForTimeout(500);
  const info = await p.evaluate(() => { const a = __aik(); return { n: a.lines.length, md: a.LOCS.reduce((m, x) => Math.max(m, (x.path ? x.path.length : 1) - 1), 0) }; });
  ok(info.n >= 3 && info.md >= 1, 'oletusprojektissa tehtäviä ja sijaintipuu: ' + JSON.stringify(info));
  const box = async i => p.evaluate(i => { const e = document.querySelector('#gantt [data-gr="gorder"][data-gi="' + i + '"]'); const r = e.getBoundingClientRect(); return { x: r.left + 40, y: r.top + r.height / 2 }; }, i);
  const rowsI = await p.evaluate(() => __aik().gRows.map((r, i) => (r.line != null && !r.entry && !r.nh && (r.g || r.flat)) ? i : -1).filter(i => i >= 0));
  ok(rowsI.length >= 3, 'tehtävärivejä ' + rowsI.length);
  const b0 = await box(rowsI[0]), b2 = await box(rowsI[1]);
  await p.mouse.click(b0.x, b0.y); await p.waitForTimeout(200);
  await p.keyboard.down('Shift'); await p.mouse.click(b2.x, b2.y); await p.keyboard.up('Shift'); await p.waitForTimeout(250);
  await p.mouse.click(b2.x, b2.y, { button: 'right' }); await p.waitForTimeout(300);
  const items = await p.evaluate(() => [...document.querySelectorAll('#ctxMenu [data-cx="mta"]')].map(x => x.dataset.v).join());
  ok(items.length > 0 && items.split(',')[0] === '', 'valikossa Tahtialue-valinnat: ' + items);
  await p.evaluate(() => document.querySelector('#ctxMenu [data-cx="mta"][data-v="0"]').click()); await p.waitForTimeout(400);
  const ta = await p.evaluate(() => __aik().lines.filter(l => !l.flat).map(l => l.ta));
  const set = ta.filter(x => x === 0).length;
  ok(set >= 2, 'ainakin 2 tehtävälle Tahtialue = taso 1: ' + ta.join());
  // Sijainnit: poista Kerros 3 molemmilta valituilta (valikko avataan uudelleen)
  const rI2 = await p.evaluate(() => __aik().gRows.map((r, i) => (r.line != null && !r.entry && !r.nh && (r.g || r.flat)) ? i : -1).filter(i => i >= 0));
  const c0 = await box(rI2[0]), c2 = await box(rI2[1]);
  await p.mouse.click(c0.x, c0.y); await p.waitForTimeout(200); await p.keyboard.down('Shift'); await p.mouse.click(c2.x, c2.y); await p.keyboard.up('Shift'); await p.waitForTimeout(250);
  await p.mouse.click(c2.x, c2.y, { button: 'right' }); await p.waitForTimeout(300);
  const nLoc0 = await p.evaluate(() => { const A = __aik(); return A.lines.slice(0, 2).map(l => A.tasks(l).length).join(); });
  const ch = await p.evaluate(() => { const i = [...document.querySelectorAll('#ctxMenu input[data-mloc]')]; return i.length + ':' + i.filter(x => x.checked).length; });
  ok(/^\d+:\d+$/.test(ch) && +ch.split(':')[0] > 3, 'Sijainnit-puu valikossa: ' + ch);
  await p.evaluate(() => { const i = [...document.querySelectorAll('#ctxMenu input[data-mloc]')]; const k3 = i.find(x => x.parentNode.textContent.trim() === 'Kerros 3'); k3.click(); }); await p.waitForTimeout(400);
  const nLoc1 = await p.evaluate(() => { const A = __aik(); return A.lines.slice(0, 2).map(l => A.tasks(l).length).join(); });
  ok(nLoc1 !== nLoc0 && nLoc1.split(',').every((x, i) => +x < +nLoc0.split(',')[i]), 'Kerros 3 pois molemmilta: ' + nLoc0 + ' -> ' + nLoc1);
  const st = await p.evaluate(() => { const i = [...document.querySelectorAll('#ctxMenu input[data-mloc]')]; const k3 = i.find(x => x.parentNode.textContent.trim() === 'Kerros 3'); const k1 = i.find(x => x.parentNode.textContent.trim() === 'Kerros 1'); return [k3.checked, k1.checked].join(); });
  ok(st === 'false,true', 'valintatilat päivittyvät: ' + st);
  // viimeisen sijainnin poisto: varoitus, peruutus ei muuta, jatka tekee sijainnittomaksi
  await p.evaluate(() => { const i = [...document.querySelectorAll('#ctxMenu input[data-mloc]')]; ['Kerros 1', 'Kerros 2'].forEach(n => { const k = i.find(x => x.parentNode.textContent.trim() === n); if (k && k.checked) k.click(); }); }); await p.waitForTimeout(300);
  ok(await p.locator('#askOk').count() === 1, 'varoitusikkuna näkyy');
  await p.click('#askOk [data-ask="no"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __aik().lines.slice(0, 2).every(l => !l.flat)), 'peruutus: tehtävät pysyvät sijainnillisina');
  await p.evaluate(() => { const i = [...document.querySelectorAll('#ctxMenu input[data-mloc]')]; ['Kerros 1', 'Kerros 2'].forEach(n => { const k = i.find(x => x.parentNode.textContent.trim() === n); if (k && k.checked) k.click(); }); }); await p.waitForTimeout(300);
  await p.click('#askOk [data-ask="ok"]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => __aik().lines.slice(0, 2).every(l => l.flat)), 'jatka: tehtävät sijainnittomia');
  await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __aik().lines.slice(0, 2).every(l => !l.flat)), 'kumoa palauttaa sijainnit');
  for (let q = 0; q < 3; q++) { await p.keyboard.press('Control+z'); await p.waitForTimeout(300); }
  ok((await p.evaluate(() => __aik().lines.filter(l => !l.flat && l.ta === 0).length)) < set, 'kumoa palauttaa');
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
