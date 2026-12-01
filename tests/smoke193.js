// uusi projekti avautuu Ganttissa ryhmiteltynä työlajin mukaan, vaikka edellinen valinta olisi ollut sijainnin mukaan
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#vGantt'); await p.waitForTimeout(300);
  await p.selectOption('#gGroup', 'loc'); await p.waitForTimeout(300);
  ok(await p.inputValue('#gGroup') === 'loc', 'ryhmittely vaihdettu sijaintiin');
  for (const k of ['newblank', 'newdefaults']) {
    await p.click('#projBtn'); await p.click('[data-pj=new]'); await p.click('[data-pj=' + k + ']'); await p.waitForTimeout(500);
    ok(await p.inputValue('#gGroup') === 'trade', 'uusi projekti (' + k + '): ryhmittely työlajin mukaan');
    await p.selectOption('#gGroup', 'loc'); await p.waitForTimeout(200);
  }
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
