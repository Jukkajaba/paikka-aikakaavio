// Resurssit-painike kertoo vain paneelin tilan: se ei muutu aktiiviseksi tehtävää tms. painettaessa (render ei saa ylikirjoittaa sitä)
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  const pr = () => p.getAttribute('#resBtn', 'aria-pressed'), shown = () => p.evaluate(() => !document.querySelector('.fp[data-p=res]').hidden);
  ok(await pr() === 'false' && !(await shown()), 'alussa paneeli kiinni ja painike ei aktiivinen');
  await p.click('#vGantt'); await p.waitForTimeout(400);
  ok(await pr() === 'false', 'Gantt-näkymään vaihto ei aktivoi painiketta');
  const pt = await p.evaluate(() => { const r = document.querySelector('#gantt rect[data-gi="3"]').getBoundingClientRect(); return { x: r.left + 20, y: r.top + r.height / 2 }; });
  await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(300);
  ok(await pr() === 'false', 'tehtävän klikkaus Ganttissa ei aktivoi painiketta');
  await p.click('#vFlow'); await p.waitForTimeout(300); await p.mouse.click(700, 500); await p.waitForTimeout(300);
  ok(await pr() === 'false', 'kaavion klikkaus ei aktivoi painiketta');
  await p.click('#resBtn'); await p.waitForTimeout(200);
  ok(await pr() === 'true' && await shown(), 'painike avaa paneelin');
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
