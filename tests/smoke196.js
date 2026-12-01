// resurssikuvaaja Gantt- ja tahtinäkymässä: näkyy kun kuvaaja on päällä, piiloon kun se kytketään pois, tahdissa seuraa vaakavieritystä
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  const rects = sel => p.evaluate(s => { const e = document.querySelector(s); return e && e.getBoundingClientRect().height > 0 ? e.querySelectorAll('rect[fill^="var(--t-"]').length : -1; }, sel);
  await p.click('#vGantt'); await p.waitForTimeout(400);
  ok(await rects('#ganttHist') > 5, 'Gantt: resurssikuvaaja näkyy (palkkeja ' + await rects('#ganttHist') + ')');
  const peakTxt = await p.evaluate(() => document.getElementById('ganttHist').textContent); ok(/huippu \d+/.test(peakTxt), 'Gantt: huippuväki näkyy kuvaajassa');
  await p.click('#vTakt'); await p.waitForTimeout(400);
  ok(await rects('#taktHR') > 5, 'Tahti: resurssikuvaaja näkyy (palkkeja ' + await rects('#taktHR') + ')');
  await p.evaluate(() => { document.getElementById('taktBox').scrollLeft = 300; }); await p.waitForTimeout(250);
  ok(await p.evaluate(() => document.getElementById('taktHR').style.transform) === 'translateX(-300px)', 'Tahti: kuvaaja seuraa vaakavieritystä');
  // pois päältä
  await p.click('#resBtn'); await p.waitForTimeout(200); await p.click('[data-ract="graph"]'); await p.waitForTimeout(400);
  const rv = await rects('#taktHR'); ok(rv === -1, 'Tahti: kuvaaja piiloon kun se kytketään pois (' + rv + ')');
  ok(await p.getAttribute('[data-ract="graph"]', 'aria-pressed') === 'false', 'Näytä resurssikuvaaja -painike kertoo heti uuden tilan');
  await p.click('#vGantt'); await p.waitForTimeout(400);
  ok(await rects('#ganttHist') === -1, 'Gantt: kuvaaja piiloon kun se kytketään pois');
  await p.click('[data-ract="graph"]'); await p.waitForTimeout(400);
  ok(await rects('#ganttHist') > 5, 'Gantt: kuvaaja palaa kun se kytketään päälle');
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
