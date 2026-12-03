// aloitusikkuna väistyy, kun Tuo määrät -ikkuna on auki, ja palaa sen sulkeuduttua
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#projBtn'); await p.click('[data-pj=new]'); await p.click('[data-pj=newblank]'); await p.waitForTimeout(500);
  ok(await p.locator('#welcome .wl').isVisible(), 'aloitusikkuna näkyy tyhjässä projektissa');
  await p.click('#impBtn'); await p.waitForTimeout(200);
  ok(await p.locator('#impBox').isVisible() && !(await p.locator('#welcome .wl').isVisible()), 'tuontiruudun auetessa aloitusikkuna piiloutuu');
  await p.click('#impClose'); await p.waitForTimeout(200);
  ok(await p.locator('#welcome .wl').isVisible(), 'aloitusikkuna palaa tuontiruudun sulkeuduttua');
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
