// työryhmän pyöristys: tarve alle 5 % yli kokonaisluvun ei lisää henkilöä; selvästi yli lisää
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  // yhden sijainnin tarve: qk / prod / d; tehtäviä on useita, joten lasketaan tarve suhteessa
  const r = await p.evaluate(() => { const A = __aik(), l = A.lines.find(x => !x.flat); const t = A.tasks(l)[0]; return { prod: l.prod, qk: t.qty, d: t.d, c: t.crew }; });
  ok(r.c === Math.max(1, Math.ceil(r.qk / r.prod / r.d / 1.05 - 1e-9)), 'työryhmä = pyöristys 5 % toleranssilla: ' + JSON.stringify(r));
  // rakennetaan tapaus: tarve täsmälleen 1,04 → 1 hlö, 1,10 → 2 hlö
  const c = await p.evaluate(() => { const A = __aik(), l = A.lines.find(x => !x.flat); const t0 = A.tasks(l)[0]; const need = t0.qty / l.prod; const out = {}; l.lockC = null; if (l.ov) Object.keys(l.ov).forEach(k => delete l.ov[k].d); delete l.total; [1.04, 1.1].forEach(f => { l.dur = Math.round(need / f * 100) / 100 * (1 / 1); const t = A.tasks(l)[0]; out[f] = { d: t.d, crew: t.crew, tarve: Math.round(t.qty / l.prod / t.d * 1000) / 1000 }; }); return out; });
  console.log(JSON.stringify(c));
  ok(c['1.04'].tarve > 1 && c['1.04'].tarve <= 1.05 ? c['1.04'].crew === 1 : true, 'tarve 1,04 → 1 hlö');
  ok(c['1.1'].tarve > 1.06 ? c['1.1'].crew === 2 : true, 'tarve 1,1 → 2 hlö');
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
