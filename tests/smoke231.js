// Tahti: usean (Ctrl+klikattujen) tehtävän poisto Delete-näppäimellä kerralla, työlajit poistuvat, Kumoa palauttaa
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__drawOn0 = true; });
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  await p.click('#projBtn'); await p.click('[data-pj=new]'); await p.click('[data-pj=newblank]'); await p.waitForTimeout(500);
  await p.click('[data-ptog=locs]'); await p.waitForTimeout(200); await p.click('#locCard summary');
  for (const [k, v] of [['tl', 1], ['rp', 1], ['kr', 3], ['as', 2]]) await p.fill('[data-ld=' + k + ']', String(v));
  await p.click('[data-act="locgen"][data-mode="replace"]'); await p.waitForTimeout(300); await p.click('[data-close=locs]').catch(() => { });
  await p.click('#vTakt'); await p.waitForTimeout(600); await p.click('text=Aloita tyhjästä').catch(() => { }); await p.waitForTimeout(400);
  for (const y of [405, 495]) { await p.mouse.move(450, y); await p.mouse.down(); await p.mouse.move(600, y + 40, { steps: 6 }); await p.mouse.move(800, y + 120, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(400); }
  const st = () => p.evaluate(() => { const A = __aik(); return { n: A.lines.length, t: A.TRADES.length }; });
  let s0 = await st(); ok(s0.n === 2 && s0.t === 2, 'piirretty 2 työlajia Tahdissa: ' + JSON.stringify(s0));
  await p.mouse.click(5, 5); await p.waitForTimeout(200);
  const boxes = await p.evaluate(() => [...document.querySelectorAll('#taktWrap [data-tl]')].map(e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, tl: e.dataset.tl, w: r.width }; }).filter(r => r.w > 10));
  const a = boxes.find(x => x.tl == 1), c = boxes.find(x => x.tl == 2);
  await p.mouse.click(a.x, a.y); await p.waitForTimeout(250);
  await p.keyboard.down('Control'); await p.mouse.click(c.x, c.y); await p.keyboard.up('Control'); await p.waitForTimeout(250);
  await p.keyboard.press('Delete'); await p.waitForTimeout(400);
  s0 = await st(); ok(s0.n === 0 && s0.t === 0, 'molemmat poistuivat työlajeineen: ' + JSON.stringify(s0));
  await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
  s0 = await st(); ok(s0.n === 2 && s0.t === 2, 'yksi Kumoa palauttaa molemmat: ' + JSON.stringify(s0));
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
