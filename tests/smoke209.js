// käyttöliittymässä ei viittauksia muihin aikatauluohjelmiin (Tactplan, MS Project jne.)
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#schBtn'); await p.waitForTimeout(300);
  const txt = await p.evaluate(() => { const c = document.documentElement.cloneNode(true); c.querySelectorAll('script,style').forEach(e => e.remove()); return c.outerHTML; });
  const m = txt.match(/tactplan|ms project|microsoft project|primavera|powerproject|vico|planner/ig);
  ok(!m, 'ei viittauksia muihin ohjelmiin: ' + JSON.stringify(m));
  ok(/XML-aikataulutiedosto/.test(txt) && /Excel- \/ CSV- \/ XML-tiedosto/.test(txt), 'XML-tuonti on yhä mainittu neutraalisti');
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
