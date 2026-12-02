// välitavoitteiden piilotus Tavoite-paneelista: piilossa kaikissa näkymissä, säilyy uudelleenlatauksessa, muokkaustila tuo ne takaisin
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.evaluate(() => { const A = __aik(); A.milesF().push({ id: 'Mx', name: 'Testi', c: 60, col: '#d23b3b', la: A.LOCS[1].id, lb: A.LOCS[1].id, w: 0 }, { id: 'My', name: 'Koko', c: 80, col: '#2a7fd4', la: null, lb: null, w: 0 }); });
  const cnt = sel => p.locator(sel + ' .mile').count();
  const views = [['#vGantt', '#gantt'], ['#vTakt', '#taktR'], ['#vFlow', '#chart']];
  for (const [v, sel] of views) { await p.click(v); await p.waitForTimeout(400); ok(await cnt(sel) > 0, v + ': välitavoitteet näkyvät oletuksena'); }
  await p.evaluate(() => document.querySelectorAll('.fp').forEach(e => { e.hidden = true; }));
  await p.click('[data-ptog=bl]'); await p.waitForTimeout(300);
  ok(await p.locator('[data-ml=show]').count() === 1, 'Näytä välitavoitteet -painike löytyy Tavoite-paneelista');
  ok(await p.getAttribute('[data-ml=show]', 'aria-pressed') === 'true', 'painike on oletuksena päällä');
  await p.click('[data-ml=show]'); await p.waitForTimeout(400);
  ok(await p.getAttribute('[data-ml=show]', 'aria-pressed') === 'false', 'painike pois päältä');
  for (const [v, sel] of views) { await p.click(v); await p.waitForTimeout(400); ok(await cnt(sel) === 0, v + ': välitavoitteet piilossa'); }
  const saved = await p.evaluate(() => localStorage.getItem('aik-nakyma-v1') || Object.keys(localStorage).map(k => localStorage.getItem(k)).find(x => /"mh":true/.test(x || '')));
  ok(/"mh":true/.test(saved || ''), 'piilotus tallentuu näkymäasetuksiin');
  await p.click('[data-ml=show]'); await p.waitForTimeout(300);
  await p.click('#vTakt'); await p.waitForTimeout(300); ok(await cnt('#taktR') > 0, 'päälle kytkentä tuo ne takaisin');
  await p.click('[data-ml=show]'); await p.waitForTimeout(300); await p.click('[data-ml=edit]'); await p.waitForTimeout(300);
  ok(await p.getAttribute('[data-ml=show]', 'aria-pressed') === 'true', 'muokkaustila tuo piilotetut takaisin näkyviin');
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
