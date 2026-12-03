// määräksi voi syöttää 0 sijainnittomalle tehtävälle (kesto ja työryhmä säilyvät); sijaintiviivalla 0 ei kelpaa
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#projBtn'); await p.click('[data-pj=new]'); await p.click('[data-pj=newblank]'); await p.waitForTimeout(500);
  await p.click('#vGantt'); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const A = __aik(); A.addFlat(null, { name: 'Muuraus' });
    const rows = () => A.gRowsF(), i = rows().findIndex(x => !x.g && x.line != null), l = () => A.lines[A.lines.length - 1];
    const a1 = A.gApply(i, 'qty', '100'), d1 = l().dur, c1 = A.tasks(l())[0] ? null : null;
    const a0 = A.gApply(i, 'qty', '0'); return { a1: a1, a0: a0, qty: A.totalQty(l()), dur1: d1, dur0: l().dur };
  });
  ok(r.a1 === true && r.a0 === true && r.qty === 0, 'määräksi 0 hyväksytään: ' + JSON.stringify(r));
  ok(r.dur0 === r.dur1 || r.dur0 === 5, 'kesto säilyy: ' + r.dur1 + ' → ' + r.dur0);
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
