// oikean napin valikko: Kopioi tehtävä ja Avaa Tehtävä-paneeli
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelectorAll('.fp').forEach(e => { e.hidden = true; }));
  await p.click('#vGantt'); await p.waitForTimeout(400);
  const n0 = await p.evaluate(() => __aik().lines.length);
  const pt = await p.evaluate(() => { const rs = __aik().gRowsF(), i = rs.findIndex(r => r.g && r.line != null && !r.gk && !r.nh), el = document.querySelector('#gantt rect[data-gi="' + i + '"]') || document.querySelector('#gantt [data-gi]'); const q = el.getBoundingClientRect(); return { x: q.left + 5, y: q.top + q.height / 2 }; });
  await p.mouse.click(pt.x + 600, pt.y, { button: 'right' }); await p.waitForTimeout(300);
  ok(await p.locator('#ctxMenu [data-cx=dup]').count() === 1, 'valikossa on Kopioi tehtävä');
  ok(await p.locator('#ctxMenu [data-cx=tpanel]').count() === 1, 'valikossa on Avaa Tehtävä-paneeli');
  await p.click('#ctxMenu [data-cx=tpanel]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !document.querySelector('.fp[data-p=panel]').hidden), 'Tehtävä-paneeli aukeaa');
  await p.mouse.click(pt.x + 600, pt.y, { button: 'right' }); await p.waitForTimeout(300);
  const sel0 = await p.evaluate(() => { const A = __aik(); return A.lines.find(l => l.id === A.selId) ? A.selId : null; });
  await p.click('#ctxMenu [data-cx=dup]'); await p.waitForTimeout(400);
  const r = await p.evaluate(([n0]) => { const A = __aik(), L = A.lines, c = L[L.length - 1], o = L.find(l => l.id !== c.id && l.trade === c.trade) || L[0]; return { n: L.length, n0: n0, selNew: A.selId === c.id, col: A.trade(c.trade).col, dep: A.stateObj().deps.some(d => (d.a && d.a.l === c.id) || (d.b && d.b.l === c.id)) }; }, [n0]);
  ok(r.n === n0 + 1 && r.selNew && !r.dep, 'kopio syntyi, valittu eikä sillä ole riippuvuuksia ' + JSON.stringify(r));
  await p.evaluate(() => __aik().dupLine(__aik().lines[0].id)); await p.waitForTimeout(200);
  const f = await p.evaluate(() => { const A = __aik(), L = A.lines, a = L[0], c = L[L.length - 1]; return { sameCol: A.trade(c.trade).col === A.trade(a.trade).col, start: c.start > a.start, dur: c.dur === a.dur }; });
  ok(f.sameCol && f.start, 'kopio saa saman värin ja alkaa myöhemmin ' + JSON.stringify(f));
  const g = await p.evaluate(() => { const A = __aik(); A.addFlat(null, { noUndo: true }); const o = A.lines[A.lines.length - 1], nt = A.stateObj().trades ? A.stateObj().trades.length : -1, c = A.dupLine(o.id), t0 = A.trade(o.trade), t1 = A.trade(c.trade); return { sameCol: t0.col === t1.col, own: t0.id !== t1.id, name: t1.name === t0.name + ' (kopio)', flat: !!c.flat }; });
  ok(g.sameCol && g.own && g.name && g.flat, 'vapaa tehtävä: kopio saa oman työlajin ja saman värin ' + JSON.stringify(g));
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
