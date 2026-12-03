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
  // tahtialue (kerros): kokonaiskesto jakautuu kerroksille tasan, vaikka osuudet poikkeavat
  const q = await p.evaluate(() => {
    const A = __aik(), l = A.lines.find(x => A.trade(x.trade).name === 'Elementit');
    l.flat = false; A.setLocSel(l, new Set(A.LOCS.map(x => x.id))); A.LT.forEach((n, i) => { if (A.LT.some(c => c.par === n.id) === false) n.share = 1 + (i % 3) * 0.1; });
    A.LOCS.forEach((x, i) => { x.share = 1 + (i % 3) * 0.2; }); l.ta = 0; l.lockC = null; l.total = 30; l.dur = 5; l.total = 30;
    const T = A.tasks(l); const by = {}; T.forEach(t => { by[t.gk] = by[t.gk] || [t.us, t.ue]; });
    if (window.__dbg) 0; window.__sh = A.LOCS.map(x => x.share); return Object.values(by).map(v => Math.round((v[1] - v[0]) * 10) / 10);
  });
  const sh = await p.evaluate(() => window.__sh); ok(new Set(sh).size > 1 && q.length === 3 && q.every(d => d === 10), 'kerrokset saavat yhtä pitkän keston (osuudet eri): ' + JSON.stringify([q, sh]));
  // avatun kerroksen asunnot: yhtä pitkät, kaikilla sama työryhmä
  await p.evaluate(() => { const A = __aik(), l = A.lines.find(x => A.trade(x.trade).name === 'Elementit'); A.LOCS.forEach(x => { x.share = 1; }); l.total = 30; l.ta = 0; delete l.skip; });
  await p.click('#vFlow'); await p.click('#vGantt'); await p.waitForTimeout(400);
  for (let n = 0; n < 6; n++) {
    await p.evaluate(() => { const A = __aik(), rs = A.gRowsF(), i = rs.findIndex(r => r.nh && r.closed && /Kerros/.test(r.label)); if (i < 0) return; const el = document.querySelector('#gantt rect[data-gi="' + i + '"]'), b = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: b.left + 30 + (rs[i].lvl || 0) * 12 - 20, clientY: b.top + 5 })); });
    await p.waitForTimeout(150);
  }
  const q2 = await p.evaluate(() => { const A = __aik(), l = A.lines.find(x => A.trade(x.trade).name === 'Elementit'); const rs = A.gRowsF().filter(r => !r.g && r.line === l.id && r.locId); return rs.map(r => [Math.round((r.e - r.s) * 1000) / 1000, r.crew]); });
  ok(q2.length === 6 && q2.every(v => v[0] === q2[0][0] && v[1] === q2[0][1] && v[1] >= 1), 'asunnot yhtä pitkät ja sama työryhmä: ' + JSON.stringify(q2));
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
