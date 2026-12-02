// gantt täyttää näytön tilan tyhjillä riveillä
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelectorAll('.fp').forEach(e => { e.hidden = true; }));
  await p.click('#vGantt'); await p.waitForTimeout(500);
  const m = () => p.evaluate(() => { const w = document.getElementById('ganttScroll'), r = w.getBoundingClientRect(); return { h: Math.round(r.height), bottom: Math.round(r.bottom), win: innerHeight, rows: __aik().gRowsF().length, sh: w.scrollHeight }; });
  const a = await m();
  ok(a.h > 400, 'gantt näkyy ' + JSON.stringify(a));
  // tyhjä projekti
  await p.evaluate(() => { const A = __aik(); A.lines.length = 0; }); await p.keyboard.press('Escape');
  await p.evaluate(() => window.dispatchEvent(new Event('resize'))); await p.waitForTimeout(400);
  const e = await m();
  ok(e.h > 450 && e.sh <= e.h + 1 && e.sh >= e.h - 1, 'tyhjä gantt täyttää tilan (ei rullausta, ei tyhjää jäännöstä) ' + JSON.stringify(e));
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
