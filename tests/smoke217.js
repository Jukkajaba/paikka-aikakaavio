// Yhdelle sijainnille/ilman sijaintia asetettu kesto jakautuu sijainneille (ei kerry jokaiselle)
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#projBtn'); await p.click('[data-pj=new]'); await p.click('[data-pj=newblank]'); await p.waitForTimeout(500);
  await p.click('[data-ptog=locs]'); await p.waitForTimeout(200); await p.click('#locCard summary');
  for (const [k, v] of [['tl', 1], ['rp', 1], ['kr', 3], ['as', 2]]) await p.fill('[data-ld=' + k + ']', String(v));
  await p.click('[data-act="locgen"][data-mode="replace"]'); await p.waitForTimeout(300); await p.click('[data-close=locs]').catch(() => { });
  await p.click('#impBtn'); await p.fill('#impTxt', 'Littera\tSuorite\tMäärä\tYksikkö\n1.1\tElementit\t800\tm2'); await p.click('#impParse'); await p.waitForTimeout(200); await p.click('#impGo'); await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const A = __aik(), l = A.lines.find(x => A.trade(x.trade).name === 'Elementit'), sp = () => Math.round((Math.max(...A.tasks(l).map(t => t.e)) - l.start) * 10) / 10, all = new Set(A.LOCS.map(x => x.id)), o = {};
    A.setLocSel(l, new Set([A.LOCS[0].id])); l.total = null; l.lockC = null; l.dur = 25; o.one = sp();
    A.setLocSel(l, all); o.all = sp(); o.n = A.tasks(l).length; o.total = l.total;
    l.flat = true; l.from = null; l.to = null; l.total = null; l.lockC = null; l.ov = {}; l.dur = 25; delete l.skip;
    A.setLocSel(l, all); o.flat = sp();
    return o;
  });
  ok(r.one === 25 && r.all === 25 && r.n === 6, 'yhden sijainnin kesto 25 jakautuu kaikille sijainneille: ' + JSON.stringify(r));
  ok(r.flat === 25, 'sijainniton tehtävä (25 pv) jaetaan sijainneille: ' + r.flat);
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
