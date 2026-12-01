// kriittinen polku: riippuvuus oletuksena violetti, päällä kriittiset punaisella; viivojen/laatikoiden reunat korostuvat; asetus säilyy
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__drawOn0 = true; });
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
  ok(await p.getAttribute('#cpBtn', 'aria-pressed') === 'false', 'oletuksena pois');
  ok((await p.evaluate(() => __aik().cpm())) === null, 'ei laskentaa kun pois');
  // ketju: jokainen viiva seuraa edellistä sijainnissa l1 (kiinteä), jolloin ketju päättyy projektin loppuun
  await p.evaluate(() => { const A = __aik(), ls = A.lines.filter(l => !l.flat); A.deps.length = 0; ls.slice(0, 4).forEach((l, i, a) => { if (i) A.deps.push({ id: 900 + i, a: { l: a[i - 1].id, loc: 'l1' }, b: { l: l.id, loc: 'l1' }, rigid: true }); }); });
  await p.click('#depToggle'); await p.click('#depToggle'); await p.waitForTimeout(300);
  const depCols = () => p.evaluate(() => [...document.querySelectorAll('#chart [stroke]')].map(x => x.getAttribute('stroke')).filter(x => x === 'var(--dep)' || x === 'var(--dep2)'));
  ok((await depCols()).every(c => c === 'var(--dep2)') && (await depCols()).length > 0, 'riippuvuudet violetteja oletuksena');
  await p.click('#cpBtn'); await p.waitForTimeout(400);
  ok(await p.getAttribute('#cpBtn', 'aria-pressed') === 'true', 'päällä');
  const c = await p.evaluate(() => __aik().cpm()); ok(c && c.crit >= 1 && c.crit <= c.n, 'kriittisiä tehtäviä ' + JSON.stringify(c && { n: c.n, crit: c.crit, dep: c.dep }));
  ok(c.flt.every(f => f > -1e-6), 'pelivara ei negatiivinen'); ok(c.flt.filter(f => f <= 1e-4).length === c.crit, 'kriittiset = pelivara 0');
  ok(await p.locator('#chart path[stroke="#E02424"]').count() >= 1, 'paikka-aika: kriittisten tehtävien reunus');
  ok((await depCols()).some(x => x === 'var(--dep)') === (c.dep > 0), 'kriittiset riippuvuudet punaisia (' + c.dep + ')');
  await p.click('#vGantt'); await p.waitForTimeout(400); await p.evaluate(() => { const g = document.getElementById('ganttScroll'); g.scrollTop = g.scrollHeight; }); await p.waitForTimeout(400); ok(await p.locator('#gantt [stroke="#E02424"]').count() >= 1, 'Gantt: kriittisten palkkien reunus');
  await p.click('#vTakt'); await p.waitForTimeout(400); ok(await p.locator('#taktR path.tkb[stroke="#E02424"]').count() >= 1, 'tahti: kriittisten laatikoiden reunus');
  await p.reload(); await p.waitForTimeout(600); ok(await p.getAttribute('#cpBtn', 'aria-pressed') === 'true', 'muistetaan');
  await p.click('#cpBtn'); await p.waitForTimeout(300); ok((await p.evaluate(() => __aik().cpm())) === null, 'pois päältä: ei laskentaa');
  ok(errs.length === 0, 'virheet ' + errs.join('|')); console.log(fail ? 'EPÄONNISTUI ' + fail : 'OK'); await b.close(); process.exit(fail ? 1 : 0);
})();
