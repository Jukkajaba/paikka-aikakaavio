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
  // "vain" kerrokselle: vain kerroksen sijainnit mukana, tahtialue = kerrostaso (asuntoja ei eritellä)
  const r = await p.evaluate(() => { const A = __aik(), l = A.lines.find(x => A.trade(x.trade).name === 'Levytys'); const row = [...document.querySelectorAll('#panel .locpick .flr')].find(e => /^\s*Kerros 2/.test(e.textContent)); const b = row.querySelector('[data-act=loconly]'); const ids = b.dataset.ids.split(','), d = b.dataset.d; b.click(); return { ids: ids, d: d }; });
  await p.waitForTimeout(300);
  const r2 = await p.evaluate((o) => { const A = __aik(), l = A.lines.find(x => A.trade(x.trade).name === 'Levytys'), ts = A.tasks(l); const st = new Set(ts.map(t => t.us + '-' + t.ue)); return { ts: ts.map(t => t.locId), ta: l.ta, same: st.size === 1, only: ts.length === o.ids.length && ts.every(t => o.ids.includes(t.locId)) }; }, r);
  ok(r2.only && r2.same && String(r2.ta) === r.d && r.d !== '', 'vain kerros: vain sen sijainnit, sama ajoitus ja tahtialue kerrostaso: ' + JSON.stringify([r, r2]));
  const g1 = await p.evaluate(() => { const A = __aik(), l = A.lines.find(x => A.trade(x.trade).name === 'Levytys'), rs = A.gRowsF(); return { leaf: rs.filter(r => !r.g && r.line === l.id).length, nodes: rs.filter(r => r.nh && r.pl === l.id).map(r => r.label + (r.closed ? '(suljettu)' : '')) }; });
  ok(g1.leaf === 0 && g1.nodes.some(x => /Kerros 2\(suljettu\)/.test(x)), 'Gantt: asuntorivejä ei näytetä, kerros suljettuna yhtenä rivinä: ' + JSON.stringify(g1));
  await p.evaluate(() => { const A = __aik(), l = A.lines.find(x => A.trade(x.trade).name === 'Levytys'), i = A.gRowsF().findIndex(r => r.nh && r.pl === l.id && /Kerros 2/.test(r.label)); const el = document.querySelector('#gantt rect[data-gi="' + i + '"]'); const b = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: b.left + 30 + (A.gRowsF()[i].lvl || 0) * 12 - 20, clientY: b.top + 5 })); });
  await p.waitForTimeout(300);
  const g2 = await p.evaluate(() => { const A = __aik(), l = A.lines.find(x => A.trade(x.trade).name === 'Levytys'); return A.gRowsF().filter(r => !r.g && r.line === l.id).length; });
  const g3 = await p.evaluate(() => { const A = __aik(), l = A.lines.find(x => A.trade(x.trade).name === 'Levytys'); return A.gRowsF().filter(r => !r.g && r.line === l.id).map(r => [r.s, r.e]); });
  ok(g3.length === 2 && g3[0][0] === 0 && g3[0][1] === g3[1][0] && g3[1][1] === 40, 'avatun kerroksen asunnot peräkkäin, kesto jakautuu: ' + JSON.stringify(g3));
  ok(g2 === 2, 'kerroksen voi avata ▸ ja asunnot näkyvät: ' + g2);
  // Delete valitulla aluerivillä poistaa vain alueen sijainteineen
  await p.evaluate(() => { const A = __aik(), l = A.lines.find(x => A.trade(x.trade).name === 'Levytys'); l.from = A.LOCS[0].id; l.to = A.LOCS[A.LOCS.length - 1].id; delete l.skip; delete l.ta; l.total = null; });
  await p.click('#vFlow').catch(() => { }); await p.click('#vGantt'); await p.waitForTimeout(400);
  await p.evaluate(() => { const A = __aik(), l = A.lines.find(x => A.trade(x.trade).name === 'Levytys'), i = A.gRowsF().findIndex(r => r.nh && r.pl === l.id && /Kerros 2/.test(r.label)); const el = document.querySelector('#gantt rect[data-gi="' + i + '"]'); const b = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: b.left + 12 + (A.gRowsF()[i].lvl || 0) * 12 + 60, clientY: b.top + 5 })); });
  await p.waitForTimeout(300); await p.evaluate(() => document.activeElement && document.activeElement.blur()); await p.keyboard.press('Delete'); await p.waitForTimeout(300);
  const d1 = await p.evaluate(() => { const A = __aik(), l = A.lines.find(x => A.trade(x.trade).name === 'Levytys'); return l ? A.tasks(l).map(t => t.locId) : null; });
  ok(d1 && d1.length === 4 && !d1.includes('l105') && !d1.includes('l106'), 'Delete aluerivillä poistaa vain alueen: ' + JSON.stringify(d1));
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
