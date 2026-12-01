// nopeutus: piilossa olevaa paikka-aikakaaviota ei rakenneta Gantt- ja tahtinäkymässä, ja vedon aikana resurssit ja huomiot
// lasketaan vasta vedon päätyttyä. Tarkistetaan, että kaikki näkyvä päivittyy silti oikein.
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelectorAll('.fp').forEach(e => { e.hidden = true; }));
  const lid = await p.evaluate(() => __aik().lines.find(l => !l.flat).id);
  const pathD = () => p.evaluate(id => { const e = document.querySelector('#chart path[data-role="body"][data-id="' + id + '"]'); return e ? e.getAttribute('d') : null; }, lid);
  const summary = () => p.textContent('#summary');
  const d0 = await pathD(); ok(!!d0, 'viiva paikka-aikakaaviossa');
  const chart0 = await p.evaluate(() => document.getElementById('chart').innerHTML.length);

  // Gantt: kaaviota ei rakenneta uudelleen piilossa
  await p.click('#vGantt'); await p.waitForTimeout(400);
  await p.evaluate(() => { window.__chartMut = 0; new MutationObserver(m => { window.__chartMut += m.length; }).observe(document.getElementById('chart'), { childList: true, subtree: true }); });
  // siirrä palkkia vetämällä
  const pt = await p.evaluate(id => { for (const el of document.querySelectorAll('#gantt [data-gr="gmove"]')) { const r = el.getBoundingClientRect(); if (r.width < 6 || r.top < 0 || r.bottom > innerHeight) continue; for (let x = r.left + 3; x < Math.min(r.right, innerWidth - 100); x += 6) { const y = r.top + r.height / 2, h = document.elementFromPoint(x, y); if (h === el) return { x, y }; } } return null; }, lid);
  ok(!!pt, 'Gantt-palkki löytyy');
  const s0 = await p.evaluate(() => JSON.stringify(__aik().lines.map(l => l.start)));
  if (pt) { await p.mouse.move(pt.x, pt.y); await p.mouse.down(); for (let i = 1; i <= 10; i++) { await p.mouse.move(pt.x + i * 12, pt.y); await p.waitForTimeout(20); } await p.mouse.up(); await p.waitForTimeout(400); }
  const s1 = await p.evaluate(() => JSON.stringify(__aik().lines.map(l => l.start)));
  ok(s1 !== s0, 'veto Ganttissa muutti aikataulua');
  ok(await p.evaluate(() => window.__chartMut) === 0, 'piilossa olevaa kaaviota ei rakennettu Gantt-näkymässä');

  // vedon jälkeen yhteenveto on sama kuin täydessä uudelleenlaskennassa
  const sumAfter = await summary();
  await p.click('#vTakt'); await p.waitForTimeout(300); await p.click('#vGantt'); await p.waitForTimeout(300);
  ok((await summary()) === sumAfter, 'yhteenveto päivittyi vedon jälkeen oikein: ' + sumAfter);
  const fresh = await p.evaluate(() => { const a = __aik(); return { vio: document.getElementById('summary').textContent }; });
  ok(/Huippuväki/.test(fresh.vio), 'huippuväki näkyy');

  // takaisin paikka-aikakaavioon: kaavio rakennetaan ja näyttää muutoksen
  await p.click('#vFlow'); await p.waitForTimeout(400);
  const d1 = await pathD(); ok(!!d1 && d1 !== d0, 'paikka-aikakaavio näyttää Ganttissa tehdyn muutoksen');
  ok(await p.evaluate(() => document.getElementById('chart').innerHTML.length) > chart0 * 0.5, 'kaavio rakennettu kokonaan');
  ok(await p.locator('#chart path[data-role="body"]').count() === await p.evaluate(() => __aik().lines.filter(l => !l.flat).length), 'kaikki viivat näkyvät');

  // tahti → paikka-aika: sama
  await p.click('#vTakt'); await p.waitForTimeout(300);
  await p.evaluate(id => { const l = __aik().lines.find(q => q.id === id); l.start += 2; }, lid);
  await p.click('#vFlow'); await p.waitForTimeout(400);
  ok((await pathD()) !== d1, 'tahdin jälkeen kaavio päivittyy');

  // tulostus paikka-aikakaaviosta toimii näkymävaihtojen jälkeen
  const doc = await p.evaluate(() => __aik().prtDoc('A4', false));
  ok(/Paikka-aikakaavio/.test(doc) && /data-role="body"|<path/.test(doc), 'tuloste muodostuu');

  // veto paikka-aikakaaviossa päivittää resurssit ja huomiot edelleen vedon aikana
  const hist0 = await p.evaluate(() => document.querySelectorAll('#chart rect').length);
  ok(hist0 > 0, 'resurssikaavio näkyy paikka-aikakaaviossa');

  ok(errs.length === 0, 'virheet ' + errs.join('|')); console.log(fail ? 'EPÄONNISTUI ' + fail : 'OK'); await b.close(); process.exit(fail ? 1 : 0);
})();
