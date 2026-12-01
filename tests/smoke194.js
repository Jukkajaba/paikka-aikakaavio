// Gantin Määrä-sarake: yksikön voi vaihtaa kirjoittamalla sen määrän perään ("3000 kpl") tai pelkkänä yksikkönä
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#vGantt'); await p.waitForTimeout(400);
  const find = () => p.evaluate(() => { const A = __aik(), rs = A.gRowsF(); const i = rs.findIndex(r => !r.g && !r.gk && !r.nh && r.line != null && r.locId != null && A.gCell(r, 'qty')); const l = A.lines.find(x => x.id === rs[i].line); return { i: i, trade: l.trade, cell: A.gCell(rs[i], 'qty') }; });
  const f = await find(); ok(f.i >= 0 && /\s\S+$/.test(f.cell), 'tehtävärivin määrä näkyy yksikön kanssa: ' + f.cell);
  const unitOf = () => p.evaluate(t => __aik().trade(t).unit, f.trade);
  const qOf = () => p.evaluate(i => { const A = __aik(), r = A.gRowsF()[i]; return Math.round(A.tasks(A.lines.find(x => x.id === r.line)).find(k => k.locId === r.locId).qty * 100) / 100; }, f.i);
  const apply = txt => p.evaluate(([i, t]) => { const r = __aik().gApply(i, 'qty', t); return r; }, [f.i, txt]);
  ok(await apply('77 kpl') === true, 'määrä ja yksikkö yhdessä hyväksytään');
  ok(await unitOf() === 'kpl' && await qOf() === 77, 'yksikkö kpl ja määrä 77: ' + await unitOf() + ' ' + await qOf());
  ok(await apply('m³') === true && await unitOf() === 'm³' && await qOf() === 77, 'pelkkä yksikkö vaihtaa yksikön, määrä säilyy');
  ok(await apply('88') === true && await unitOf() === 'm³' && await qOf() === 88, 'pelkkä luku ei muuta yksikköä');
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
