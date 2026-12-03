// riippuvuuden viiveluku näytetään vain kun nuolella on tilaa tai se on valittu (paikka-aikakaavio)
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  const r = await p.evaluate(() => { const A = __aik(), st = A.stateObj(); return { deps: st.deps.length, lagged: st.deps.filter(d => d.lag).length }; });
  const n = async () => p.evaluate(() => document.querySelectorAll('#chart text.tl').length);
  // pitkä nuoli: viive näkyy; lyhyt: ei
  await p.evaluate(() => { const A = __aik(), d = A.stateObj().deps; d.forEach(x => { x.lag = 3; }); window.dispatchEvent(new Event('resize')); });
  await p.waitForTimeout(300);
  const lens = await p.evaluate(() => [...document.querySelectorAll('#chart [data-role=dep]')].map(e => Math.hypot(+e.getAttribute('x2') - +e.getAttribute('x1'), +e.getAttribute('y2') - +e.getAttribute('y1'))));
  const long = lens.filter(x => x >= 80).length, shortN = lens.filter(x => x < 80).length;
  ok(lens.length > 0, 'riippuvuuksia on ' + lens.length);
  const shown = await n();
  ok(shown <= long, 'viiveluvut vain pitkillä nuolilla: ' + shown + ' ≤ ' + long + ' (lyhyitä ' + shortN + ')');
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
