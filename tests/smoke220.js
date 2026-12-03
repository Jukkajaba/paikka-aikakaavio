// Lukukentissä ei ole nuolipainikkeita eikä hiiren rulla muuta arvoa
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  const bd = p.locator('#chart path[data-role="body"]').first(), bb = await bd.boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const i = document.querySelector('#panel input[type=number]'); const cs = getComputedStyle(i), sp = getComputedStyle(i, '::-webkit-inner-spin-button'); return { has: !!i, app: cs.appearance || cs.webkitAppearance, sp: sp.webkitAppearance || sp.appearance }; });
  ok(r.has && /textfield/.test(r.app), 'lukukenttä ilman nuolia: ' + JSON.stringify(r));
  const inp = p.locator('#panel input[type=number]').first(), v0 = await inp.inputValue(); await inp.focus(); const bx = await inp.boundingBox(); await p.mouse.move(bx.x + 5, bx.y + 5); await p.mouse.wheel(0, -200); await p.waitForTimeout(200);
  ok(await inp.inputValue() === v0, 'rulla ei muuta arvoa: ' + v0 + ' → ' + await inp.inputValue());
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
