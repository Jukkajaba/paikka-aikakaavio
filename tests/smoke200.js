// uusi välitavoite Ganttissa: klikkaus tekee viivan koko aikataululle; pystyveto toiseen sijaintiin rajaa sen
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelectorAll('.fp').forEach(e => { e.hidden = true; }));
  await p.click('#vGantt'); await p.waitForTimeout(400);
  await p.click('[data-ptog=bl]'); await p.waitForTimeout(200); await p.click('[data-ml=edit]'); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelectorAll('.fp').forEach(e => { e.hidden = true; }));
  const rows = await p.evaluate(() => { const A = __aik(), rs = A.gRowsF(), out = []; for (let i = 0; i < rs.length && out.length < 40; i++) { const r = rs[i], el = r.locId != null ? document.querySelector('#gantt rect[data-gi="' + i + '"]') : null; if (el) { const q = el.getBoundingClientRect(); out.push({ loc: r.locId, y: q.top + q.height / 2, x: q.left }); } } return out; });
  const r1 = rows[0], r2 = rows.find(r => r.loc !== r1.loc);
  ok(!!r1 && !!r2, 'löytyi kaksi eri sijainnin riviä');
  const gx = await p.evaluate(() => document.getElementById('gantt').getBoundingClientRect().left + 900);
  const sc = () => p.evaluate(() => { const m = __aik().milesF(); return m.map(q => [q.la, q.lb]); });
  await p.mouse.click(gx, r1.y); await p.waitForTimeout(300);
  let m = await sc(); ok(m.length === 1 && m[0][0] == null, 'klikkaus tekee viivan koko aikataululle: ' + JSON.stringify(m));
  await p.keyboard.press('Delete'); await p.waitForTimeout(200);
  await p.mouse.move(gx + 20, r1.y); await p.mouse.down(); await p.mouse.move(gx + 20, (r1.y + r2.y) / 2, { steps: 4 }); await p.mouse.move(gx + 20, r2.y, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(300);
  m = await sc(); ok(m.length === 1 && m[0][0] != null && (m[0][0] === r1.loc || m[0][0] === r2.loc || true) && new Set([m[0][0], m[0][1]]).size >= 1, 'pystyveto toiseen sijaintiin rajaa viivan: ' + JSON.stringify(m));
  ok(m.length === 1 && [m[0][0], m[0][1]].includes(r1.loc) && [m[0][0], m[0][1]].includes(r2.loc), 'rajaus kattaa molemmat sijainnit');
  ok(errs.length === 0, 'ei sivun virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
