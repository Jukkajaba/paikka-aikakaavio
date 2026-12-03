// Tehtävä-paneelin sijaintivalitsin: "vain"-painike valitsee vain kyseisen sijainnin (ja sen alla olevat), kuten Näytä-valikossa
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#projBtn'); await p.click('[data-pj=new]'); await p.click('[data-pj=newblank]'); await p.waitForTimeout(500);
  await p.click('[data-ptog=locs]'); await p.waitForTimeout(200); await p.click('#locCard summary');
  for (const [k, v] of [['tl', 1], ['rp', 1], ['kr', 3], ['as', 2]]) await p.fill('[data-ld=' + k + ']', String(v));
  await p.click('[data-act="locgen"][data-mode="replace"]'); await p.waitForTimeout(300); await p.click('[data-close=locs]').catch(() => { });
  await p.click('#impBtn'); await p.fill('#impTxt', 'Littera\tSuorite\tMäärä\tYksikkö\n1.1\tLevytys\t800\tm2'); await p.click('#impParse'); await p.waitForTimeout(200); await p.click('#impGo'); await p.waitForTimeout(500);
  await p.click('#vGantt'); await p.waitForTimeout(300);
  await p.evaluate(() => { const A = __aik(), i = A.gRowsF().findIndex(r => !r.g && !r.gk && r.line != null && r.locId == null || (r.g && r.line != null && !r.gk)); const el = document.querySelector('#gantt rect[data-gi="' + (i < 0 ? 0 : i) + '"]'); el.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 300, clientY: 300 })); });
  await p.waitForTimeout(300);
  await p.click('#panel [data-act=locopen]'); await p.waitForTimeout(200);
  const info = await p.evaluate(() => ({ locs: __aik().LOCS.map(l => l.name), btns: document.querySelectorAll('#panel .locpick [data-act=loconly]').length, nodes: __aik().LT.map(n => n.name + (n.par ? '<' + n.par : ''))}));
  ok(info.btns >= 3, '"vain"-painikkeet näkyvät sijaintivalitsimessa (' + info.btns + ') ' + JSON.stringify(info.locs));
  // valitse "vain" ylimmän tason sijainnille, jolla on alasijainteja
  const r = await p.evaluate(() => { const A = __aik(), l = A.lines.find(x => A.trade(x.trade).name === 'Levytys'); const btns = [...document.querySelectorAll('#panel .locpick [data-act=loconly]')]; const b = btns.find(x => x.dataset.ids.split(',').length > 1) || btns[0]; const ids = b.dataset.ids.split(','); b.click(); return { ids: ids, from: l.from, to: l.to, n: A.tasks(l).length, skip: l.skip || null }; });
  await p.waitForTimeout(300);
  const r2 = await p.evaluate((ids) => { const A = __aik(), l = A.lines.find(x => A.trade(x.trade).name === 'Levytys'), ts = A.tasks(l).map(t => t.locId); return { ts: ts, only: ts.length === ids.length && ts.every(x => ids.includes(x)) }; }, r.ids);
  ok(r2.only, 'vain valitun solmun lehdet ovat mukana: ' + JSON.stringify(r2) + ' odotettu ' + JSON.stringify(r.ids));
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
