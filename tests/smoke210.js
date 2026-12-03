// Tehtävä-paneeli: ei Ylätehtävä-valintaa; Työlajin nimi on ylimpänä (heti otsikon alla)
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#vGantt'); await p.waitForTimeout(400);
  await p.evaluate(() => { const rs = __aik().gRowsF(), i = rs.findIndex(r => !r.g && !r.gk && r.line != null); document.querySelector('#gantt rect[data-gi="' + i + '"]').dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 300, clientY: 300 })); });
  await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const pn = document.getElementById('panel'), kids = [...pn.children].map(e => e.className + ':' + (e.querySelector('#f-tname') ? 'NAME' : '')), grp = !!pn.querySelector('#f-grp'); return { grp: grp, first: kids.slice(0, 3) }; });
  ok(!r.grp, 'Ylätehtävä-valintaa ei ole paneelissa');
  ok(/NAME/.test(r.first[1] || '') || /NAME/.test(r.first[0] || ''), 'Työlajin nimi on ylimpänä: ' + JSON.stringify(r.first));
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
