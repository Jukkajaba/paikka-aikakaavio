// riippuvuudet näkyvät oletuksena (myös vanhan tallennetun "pois" -valinnan jälkeen); aktiivinen painike on vaalea korostettu reunus
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path');
  await p.evaluate(() => { localStorage.setItem('aik-nakyma-v1', JSON.stringify({ vis: {}, showDeps: false })); });
  await p.reload(); await p.waitForSelector('#chart path'); await p.waitForTimeout(400);
  ok(await p.getAttribute('#depToggle', 'aria-pressed') === 'true', 'Riippuvuudet päällä oletuksena');
  const st = await p.evaluate(() => { const c = getComputedStyle(document.getElementById('depToggle')), r = s => s.match(/\d+/g).map(Number); const bg = r(c.backgroundColor); return { bg: bg, lum: (bg[0] + bg[1] + bg[2]) / 3, sh: c.boxShadow !== 'none' }; });
  ok(st.lum > 200 && st.sh, 'aktiivinen painike on vaalea ja reunus korostettu ' + JSON.stringify(st));
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
