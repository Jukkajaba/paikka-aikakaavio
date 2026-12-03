// määrätön tehtävä: Määrä-solu tyhjä eikä oletusyksikköä; määrän ja yksikön syöttö toimii edelleen
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#projBtn'); await p.click('[data-pj=new]'); await p.click('[data-pj=newblank]'); await p.waitForTimeout(500);
  await p.click('#vGantt'); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const A = __aik(); A.addFlat(null, { name: 'Muuraus' });
    const row = () => A.gRowsF().find(x => !x.g && x.line != null), idx = () => A.gRowsF().findIndex(x => !x.g && x.line != null), l = () => A.lines[A.lines.length - 1];
    const out = { unit0: A.trade(l().trade).unit, cell0: A.gCellF ? null : null };
    out.cell0 = A.gCell(row(), 'qty');
    A.gApply(idx(), 'qty', '100 m³'); out.cell1 = A.gCell(row(), 'qty'); out.unit1 = A.trade(l().trade).unit;
    A.gApply(idx(), 'qty', '0'); out.cell2 = A.gCell(row(), 'qty');
    return out;
  });
  ok(r.unit0 === '' && r.cell0 === '', 'uusi tehtävä: ei yksikköä, solu tyhjä ' + JSON.stringify([r.unit0, r.cell0]));
  ok(r.cell1 === '100 m³' && r.unit1 === 'm³', 'määrä ja yksikkö syötetään yhdessä: ' + r.cell1);
  ok(r.cell2 === '', 'määrä 0 → tyhjä solu: "' + r.cell2 + '"');
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
