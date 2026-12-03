// Gantt-sarakkeiden leveys (vedä reunaa) ja järjestys (vedä otsikkoa), solut keskitetty
const { chromium } = require('playwright');
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  await p.click('#vGantt'); await p.waitForTimeout(500);
  const cols = () => p.evaluate(() => [...document.querySelectorAll('#ganttHead [data-gcm] text')].map(t => t.textContent.replace(/[ ▾]/g, '')).join(','));
  const w0 = await p.evaluate(() => { const g = document.querySelectorAll('#ganttHead [data-gcm] rect'); return +g[0].getAttribute('width'); });
  ok(await cols() === 'Kesto,Alku,Loppu,Määrä,Resurssi', 'oletusjärjestys: ' + await cols());
  const anc = await p.evaluate(() => [...document.querySelectorAll('#gantt text.gc')].slice(0, 3).map(t => t.getAttribute('text-anchor')).join());
  ok(/^middle,middle,middle$/.test(anc), 'solut keskitetty: ' + anc);
  // leveys: vedä Keston oikeaa reunaa 30 px oikealle
  const h = p.locator('#ganttHead [data-gres="0"]'), bb = await h.boundingBox();
  await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.mouse.move(bb.x + bb.width / 2 + 30, bb.y + bb.height / 2, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(300);
  const w1 = await p.evaluate(() => +document.querySelectorAll('#ganttHead [data-gcm] rect')[0].getAttribute('width'));
  ok(w1 >= w0 + 25, 'leveys kasvoi: ' + w0 + ' → ' + w1);
  // järjestys: vedä Kesto-otsikko Loppu-sarakkeen kohdalle
  const hs = p.locator('#ganttHead [data-gcm]'), a = await hs.nth(0).boundingBox(), c = await hs.nth(2).boundingBox();
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(300);
  ok(await cols() === 'Alku,Loppu,Kesto,Määrä,Resurssi', 'järjestys vaihtui: ' + await cols());
  ok(!(await p.evaluate(() => (document.querySelector('.gcm') && !document.querySelector('.gcm').hidden))), 'sarakevalikko ei auennut vedosta');
  // säilyy tallennuksessa
  const st = await p.evaluate(() => JSON.stringify(__aik().stateObj().view));
  ok(/"cols":\["start","end","dur"/.test(st) && /"cw":\{"dur":/.test(st), 'tallentuu näkymään: ' + st.slice(0, 160));
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
