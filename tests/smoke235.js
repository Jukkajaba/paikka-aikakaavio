// Gantt: Vastuu-solun teksti ei vuoda muiden solujen päälle (katkaistaan ...), nimi escapataan, aikajanan alkuun jää väli taulukosta
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  await p.evaluate(() => { const A = __aik(); const x = A.respAdd('Perustus Oy'), y = A.respAdd('Työnjohtaja Pitkänimi Esimerkki'), z = A.respAdd('<b>X</b> & Y'); A.lines[0].resp = [x.id, y.id, z.id]; });
  await p.click('#vGantt'); await p.waitForTimeout(500);
  await p.locator('[data-gcm]').first().click(); await p.waitForTimeout(200);
  await p.locator('.gcm input[data-gcol=resp]').click(); await p.waitForTimeout(400); await p.mouse.click(700, 800); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const G = __aik().gGeo(); const k = G.cols.indexOf('resp'), right = G.colX[k], left = right - G.cw[k];
    const ts = [...document.querySelectorAll('#gantt text.gc')].filter(t => /Perustus Oy/.test(t.textContent));
    const bb = ts.length ? ts[0].getBBox() : null;
    const lastR = G.colX[G.colX.length - 1];
    return { k: k, found: ts.length, txt: ts.length ? ts[0].firstChild.textContent : '', x: bb && bb.x, w: bb && bb.width, left: left, right: right, gap: G.LEFT - lastR, ttl: ts.length && ts[0].querySelector('title') ? ts[0].querySelector('title').textContent : '' };
  });
  ok(r.found >= 1, 'solu löytyi');
  ok(r.x >= r.left && r.x + r.w <= r.right + 0.5, 'teksti pysyy sarakkeen sisällä: x=' + Math.round(r.x) + '..' + Math.round(r.x + r.w) + ' sarake ' + Math.round(r.left) + '..' + Math.round(r.right) + ' "' + r.txt + '"');
  ok(/…$/.test(r.txt), 'pitkä teksti katkaistu: ' + r.txt);
  ok(/Perustus Oy, Työnjohtaja Pitkänimi Es, <b>X<\/b> & Y/.test(r.ttl), 'koko teksti vihjeenä (escapattu oikein): ' + r.ttl);
  ok(r.gap >= 18, 'väli taulukon ja aikajanan välillä ' + r.gap + ' px');
  const sep = await p.evaluate(() => { const G = __aik().gGeo(); const ls = [...document.querySelectorAll('#gantt line.gsep, #ganttHead line.gsep, line.gsep')]; return { n: ls.length, xs: [...new Set(ls.map(l => +l.getAttribute('x1')))], left: G.LEFT }; });
  ok(sep.n >= 2 && sep.xs.length === 1 && sep.xs[0] === sep.left - 12, 'rajaviiva otsikossa ja rivialueella, ' + (sep.left - sep.xs[0]) + ' px ennen aikajanan alkua: ' + JSON.stringify(sep));
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
