// Gantt: sijaintiin rajattu välitavoite näkyy paksuna segmenttinä sijainnin riveillä ja ohuena yhtenäisenä viivana koko Gantin läpi
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelectorAll('.fp').forEach(e => { e.hidden = true; }));
  await p.evaluate(() => { const A = __aik(); A.milesF().push({ id: 'Mx', name: 'Testi', c: 60, col: '#d23b3b', la: A.LOCS[1].id, lb: A.LOCS[1].id, w: 0 }); });
  await p.click('#vGantt'); await p.waitForTimeout(500);
  const info = await p.evaluate(() => { const ls = [...document.querySelectorAll('#gantt line.mile')].map(l => ({ h: Math.abs(l.getAttribute('y2') - l.getAttribute('y1')), sw: +l.getAttribute('stroke-width'), x: l.getAttribute('x1') })); const gh = document.getElementById('gantt').getBoundingClientRect().height; return { ls: ls, gh: gh }; });
  const thin = info.ls.filter(l => l.sw === 1), thick = info.ls.filter(l => l.sw > 1.5);
  ok(thin.length === 1 && thin[0].h >= info.gh - 2, 'ohut viiva koko Gantin korkeudella: ' + JSON.stringify(thin));
  ok(thick.length >= 1 && thick.every(l => l.h < info.gh - 2) && thick.every(l => l.x === thin[0].x), 'paksut segmentit vain sijainnin riveillä samassa kohdassa: ' + thick.length);
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
