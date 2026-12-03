// Työjärjestyshuomioiden timantit näkyvät paikka-aikakaaviossa vain, kun Huomiot-paneeli on auki
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  const dia = () => p.evaluate(() => [...document.querySelectorAll('#chart path')].filter(x => x.querySelector('title') && /Työjärjestys:/.test(x.querySelector('title').textContent)).length);
  const open = await p.evaluate(() => document.getElementById('notesBtn').getAttribute('aria-pressed'));
  if (open === 'true') await p.click('#notesBtn');
  await p.waitForTimeout(300);
  const hasVio = await p.evaluate(() => document.getElementById('summary').textContent.match(/(\d+) työjärjestyshuomio/));
  console.log('summary huomioita', hasVio && hasVio[1]);
  ok(await dia() === 0, 'paneeli kiinni: ei timantteja');
  await p.click('#notesBtn'); await p.waitForTimeout(400);
  const n1 = await dia();
  ok(hasVio ? n1 > 0 : n1 === 0, 'paneeli auki: timantit näkyvät (' + n1 + ')');
  await p.click('#notesBtn'); await p.waitForTimeout(400);
  ok(await dia() === 0, 'paneeli suljettu: timantit pois');
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
