// Vastuu vaihe 4: värit työlajin/vastuun mukaan ja vastuusuodatin kaikissa näkymissä
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const setup = await p.evaluate(() => { const A = __aik(), x = A.respAdd('Alfa Oy'), y = A.respAdd('Beta Oy'); A.lines[0].resp = [x.id]; A.lines[1].resp = [y.id]; A.lines.slice(2).forEach(l => { l.resp = []; }); return { x: x.id, y: y.id, xc: x.col, yc: y.col, n: A.lines.length }; });
  const strokes = () => p.evaluate(() => [...document.querySelectorAll('#chart path[stroke]')].map(e => e.getAttribute('stroke')).filter(c => /^var\(--/.test(c) && c !== 'var(--ink)' && c !== 'var(--grid2)'));
  const before = await strokes();
  await p.click('#fltBtn'); await p.waitForTimeout(200);
  ok(await p.locator('#fcMode').count() === 1 && await p.locator('[data-fr]').count() === 3, 'popupissa värivalinta ja 2 vastuuta + Ei vastuuta');
  await p.selectOption('#fcMode', 'resp'); await p.waitForTimeout(400);
  const after = await strokes();
  ok(after.includes('var(' + setup.xc + ')') && after.includes('var(' + setup.yc + ')'), 'viivat väritetään vastuun värillä: ' + [...new Set(after)].join(','));
  ok(JSON.stringify(before) !== JSON.stringify(after), 'värit muuttuivat');
  // suodatin: vain Alfa
  await p.click('[data-ronly="' + setup.x + '"]'); await p.waitForTimeout(400);
  const f1 = await p.evaluate(() => ({ btn: document.getElementById('fltBtn').textContent, ids: [...document.querySelectorAll('#chart [data-role=body]')].map(e => e.dataset.id) }));
  const A0 = await p.evaluate(() => __aik().lines[0].id);
  ok(f1.ids.length === 1 && f1.ids[0] === String(A0), 'paikka-aika näyttää vain Alfan tehtävän: ' + JSON.stringify(f1));
  ok(/Vastuu/.test(f1.btn), 'painikkeen teksti kertoo rajauksesta: ' + f1.btn);
  await p.keyboard.press('Escape');
  await p.click('#vGantt'); await p.waitForTimeout(500);
  const g = await p.evaluate(() => [...new Set(__aik().gRows.filter(r => !r.g).map(r => r.line))]);
  ok(g.length === 1 && String(g[0]) === String(A0), 'Gantt: vain Alfan rivi: ' + JSON.stringify(g));
  await p.click('#vTakt'); await p.waitForTimeout(500);
  const tk = await p.evaluate(() => [...new Set([...document.querySelectorAll('.tkb')].map(e => e.dataset.tl))]);
  ok(tk.length === 1 && tk[0] === String(A0), 'Tahti: vain Alfan laatikot: ' + JSON.stringify(tk));
  // tallennus ja palautus
  const rt = await p.evaluate(() => { const A = __aik(); const so = A.stateObj ? A.stateObj() : null; return so && so.view ? { cm: so.view.cm, rf: so.view.rf } : null; });
  ok(rt && rt.cm === 'resp' && Array.isArray(rt.rf), 'asetukset tallentuvat stateObj.view:iin: ' + JSON.stringify(rt));
  // vastuun poisto siivoaa suodattimen
  await p.evaluate(id => { __aik().respDel(id); }, setup.x); await p.waitForTimeout(200);
  const rf = await p.evaluate(() => { const so = __aik().stateObj(); return so.view.rf; });
  ok(rf.length === 0, 'poistettu vastuu pois suodattimesta: ' + JSON.stringify(rf));
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
