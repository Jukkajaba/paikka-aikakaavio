// ilman sijaintia oleva tehtävä saa määräksi 0: uusi tehtävä, ylätehtävästä palautuva tehtävä ja tuotu tehtävä ilman määrää
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#projBtn'); await p.click('[data-pj=new]'); await p.click('[data-pj=newblank]'); await p.waitForTimeout(500);
  await p.click('#vGantt'); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const A = __aik(); A.addFlat(null, { name: 'Muuraus' }); A.addFlat(null, { name: 'Plaano' });
    const q = () => A.lines.map(l => ((A.trade(l.trade) || { name: '?' }).name) + ':' + A.totalQty(l)).join('|');
    const before = q(); A.gIndent(A.lines[A.lines.length - 1].id); const mid = q(); A.gOutdent(A.lines[A.lines.length - 1].id); return { before: before, mid: mid, after: q(), groups: A.stateObj().groups.length };
  });
  ok(/Muuraus:0/.test(r.before), 'uusi tehtävä: määrä 0 ' + r.before);
  await p.evaluate(() => window.dispatchEvent(new Event('resize'))); await p.waitForTimeout(300); r.after2 = await p.evaluate(() => { const A = __aik(); return A.lines.map(l => ((A.trade(l.trade) || { name: '?' }).name) + ':' + A.totalQty(l)).join('|') + ' g=' + A.stateObj().groups.length; });
  ok(!/:100/.test(r.after) && !/:100/.test(r.after2), 'sisennys ja ulosnosto ei tuo määrää 100: ' + JSON.stringify(r));
  await p.click('#schBtn'); await p.fill('#schTxt', 'Tehtävä\tAlku\tLoppu\nSisävaihe\t11.1.2027\t15.1.2027'); await p.click('#schParse'); await p.click('#schGo'); await p.waitForTimeout(400);
  const imp = await p.evaluate(() => { const A = __aik(), l = A.lines.find(x => A.trade(x.trade).name === 'Sisävaihe'); return l ? A.totalQty(l) : null; });
  ok(imp === 0, 'tuotu tehtävä ilman määrää: 0 (oli ' + imp + ')');
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
