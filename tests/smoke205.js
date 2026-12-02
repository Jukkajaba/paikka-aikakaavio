// ResizeObserver-silmukkailmoitusta ei synny ganttia käytettäessä
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), msgs = [];
  await p.addInitScript(() => { window.__ro = []; window.addEventListener('error', e => window.__ro.push(e.message)); });
  p.on('pageerror', e => msgs.push(e.message)); p.on('console', m => { if (m.type() === 'error') msgs.push(m.text()); });
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#vGantt'); await p.waitForTimeout(300);
  for (const [w, h] of [[1200, 700], [1500, 1000], [900, 800], [1500, 600]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250); }
  await p.evaluate(() => { __aik().lines.length = 0; }); await p.setViewportSize({ width: 1400, height: 900 }); await p.waitForTimeout(300);
  await p.click('#vFlow, #vPaikka, [id^=vP]').catch(() => {}); await p.waitForTimeout(200);
  const ro = await p.evaluate(() => window.__ro.filter(m => /ResizeObserver/.test(m)));
  ok(ro.length === 0 && msgs.filter(m => /ResizeObserver/.test(m)).length === 0, 'ei ResizeObserver-ilmoituksia ' + JSON.stringify(ro.concat(msgs)));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
