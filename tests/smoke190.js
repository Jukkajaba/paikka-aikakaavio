// PILOTTIPOLKU: pilottiasiakkaan tavallinen työnkulku alusta loppuun käyttöliittymän kautta (hiiri ja näppäimistö):
// uusi projekti, sijainnit, määräluettelon tuonti, piirto, siirto, riippuvuus, kumoa, näkymät, kriittinen polku,
// tavoite ja toteuma, tulostus, tallennus ja uudelleenavaus sekä iso sijaintirakenne. Vastaa pilotin lupauslistaa. Jos tämä testi ei mene läpi, pilottiversiota ei julkaista.
const { chromium } = require('playwright');
const stub = () => {
  const KEY = 'stubdb'; const load = () => JSON.parse(localStorage.getItem(KEY) || '{}'); const save = o => localStorage.setItem(KEY, JSON.stringify(o));
  const subs = []; const notify = () => subs.forEach(f => f());
  const snapDocs = () => { const o = load(); return Object.keys(o).filter(k => k.startsWith('projects/')).map(k => ({ id: k.split('/')[1], data: () => o[k] })).sort((a, b) => String(b.data().updated).localeCompare(String(a.data().updated))); };
  const db = { doc: p => ({ set: async d => { const o = load(); o[p] = JSON.parse(JSON.stringify(d)); save(o); setTimeout(notify, 0); }, get: async () => ({ exists: !!load()[p], data: () => load()[p] }), delete: async () => { const o = load(); delete o[p]; save(o); setTimeout(notify, 0); } }),
    collection: p => { const q = { orderBy: () => q, limit: () => q, onSnapshot: (next) => { const f = () => { const d = snapDocs(); next({ docs: d, size: d.length, empty: !d.length }); }; subs.push(f); setTimeout(f, 0); return () => { }; } }; return q; } };
  window.claude = { use: async n => n === 'db' ? db : n === 'downloads' ? { save: async () => ({ status: 'saved' }) } : null };
};
(async () => {
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1500, height: 1000 } }); await ctx.addInitScript(stub);
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  const url = 'file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html';
  await p.goto(url); await p.waitForSelector('#chart'); await p.waitForTimeout(700);
  const A = (f, a) => p.evaluate(f, a);
  const lineBy = name => A(n => { const a = __aik(), l = a.lines.find(q => a.trade(q.trade).name === n); return l ? { id: l.id, start: l.start, tasks: a.tasks(l).map(t => ({ s: t.s, e: t.e, loc: t.locId })) } : null; }, name);
  // näkyvä piste viivan rungosta (ei toisen elementin alla)
  const ptOn = id => A(id => { const e = document.querySelector('#chart path[data-role="body"][data-id="' + id + '"]'); if (!e) return null; const L = e.getTotalLength(), m = e.getScreenCTM(); for (let f = 0.3; f < 0.95; f += 0.05) { const q = e.getPointAtLength(L * f), x = q.x * m.a + m.e, y = q.y * m.d + m.f; if (document.elementFromPoint(x, y) === e) return { x, y }; } return null; }, id);
  const drag = async (from, to, mod) => { if (mod) await p.keyboard.down(mod); await p.mouse.move(from.x, from.y); await p.mouse.down(); await p.mouse.move(to.x, to.y, { steps: 10 }); await p.mouse.up(); if (mod) await p.keyboard.up(mod); await p.waitForTimeout(300); };

  // 1. Uusi tyhjä projekti
  await p.click('#projBtn'); await p.click('[data-pj=new]'); await p.click('[data-pj=newblank]'); await p.waitForTimeout(500);
  ok(await A(() => __aik().lines.length === 0 && __aik().LOCS.length === 0), '1. uusi tyhjä projekti');

  // 2. Sijainnit generaattorilla: 1 talo, 1 rappu, 4 kerrosta
  await p.click('[data-ptog=locs]'); await p.waitForTimeout(200); await p.click('#locCard summary');
  for (const [k, v] of [['tl', 1], ['rp', 1], ['kr', 4], ['as', 0]]) await p.fill('[data-ld=' + k + ']', String(v));
  await p.click('[data-act="locgen"][data-mode="replace"]'); await p.waitForTimeout(300);
  ok((await A(() => __aik().LOCS.map(l => l.name).join())) === 'Kerros 1,Kerros 2,Kerros 3,Kerros 4', '2. sijainnit luotu');
  await p.click('[data-close=locs]').catch(() => { });

  // 3. Määräluettelon tuonti liittämällä
  await p.click('#impBtn');
  await p.fill('#impTxt', 'Littera\tSuorite\tMäärä\tYksikkö\tKerros 1\tKerros 2\tKerros 3\tKerros 4\n1\tRunko\t\t\t\t\t\t\n1.1\tVäliseinärunko\t400\tm2\t100\t100\t100\t100\n1.2\tLevytys\t800\tm2\t200\t200\t200\t200\n1.3\tTasoitus\t800\tm2\t200\t200\t200\t200');
  await p.click('#impParse'); await p.waitForTimeout(200); await p.click('#impGo'); await p.waitForTimeout(400);
  const imp = await A(() => { const a = __aik(); return a.lines.map(l => a.trade(l.trade).name + ':' + a.tasks(l).length + ':' + a.totalQty(l)).join('|'); });
  ok(imp === 'Väliseinärunko:4:400|Levytys:4:800|Tasoitus:4:800', '3. määräluettelo tuotu: ' + imp);
  ok(await p.locator('#chart path[data-role="body"]').count() >= 3, '3. viivat näkyvät paikka-aikakaaviossa');

  // 4. Viivan piirto hiirellä: piirtotila päälle kynästä ja veto tyhjään kohtaan
  const n0 = await A(() => __aik().lines.length);
  await p.click('#cDraw'); ok(await p.getAttribute('#cDraw', 'aria-pressed') === 'true', '4. piirtotila päälle');
  const area = await A(() => { const w = document.getElementById('chartWrap').getBoundingClientRect(), c = document.getElementById('chart'), m = c.getScreenCTM(), bodies = [...c.querySelectorAll('path[data-role="body"]')].map(e => e.getBoundingClientRect()); const right = Math.max(...bodies.map(r => r.right)); return { x0: Math.min(right + 60, w.right - 120), x1: Math.min(right + 160, w.right - 20), y0: Math.max(...bodies.map(r => r.top).concat([w.top])) + 10, y1: Math.min(Math.max(...bodies.map(r => r.bottom)), w.bottom - 20) }; });
  await drag({ x: area.x0, y: area.y0 }, { x: area.x1, y: area.y1 });
  ok(await A(() => __aik().lines.length) === n0 + 1, '4. uusi viiva piirretty');
  await p.click('#cDraw'); await p.keyboard.press('Escape');

  // 5. Viivan siirto vetämällä myöhemmäksi
  const lev0 = await lineBy('Levytys'); let pt = await ptOn(lev0.id);
  ok(!!pt, '5. levytyksen viiva löytyy kaaviosta');
  if (pt) { await drag(pt, { x: pt.x + 120, y: pt.y }); }
  const lev1 = await lineBy('Levytys'); ok(lev1.start > lev0.start, '5. levytys siirtyi myöhemmäksi: ' + lev0.start + ' → ' + lev1.start);

  // 6. Riippuvuus Ctrl-vedolla: väliseinärunko → tasoitus
  const d0 = await A(() => __aik().deps.length), run = await lineBy('Väliseinärunko'), tas = await lineBy('Tasoitus');
  const pr = await ptOn(run.id), pt2 = await ptOn(tas.id);
  if (pr && pt2) await drag(pr, pt2, 'Control');
  ok(await A(() => __aik().deps.length) === d0 + 1, '6. riippuvuus luotu Ctrl-vedolla');

  // 7. Edeltäjän siirto työntää seuraajaa
  const tas0 = await lineBy('Tasoitus'), pr2 = await ptOn(run.id);
  if (pr2) await drag(pr2, { x: pr2.x + 900, y: pr2.y });
  const run2 = await lineBy('Väliseinärunko'), tas1 = await lineBy('Tasoitus');
  ok(run2.start > run.start, '7. runko siirtyi: ' + run.start + ' → ' + run2.start);
  const viol = await A(() => { const a = __aik(); return a.deps.filter(d => { const la = a.lines.find(l => l.id === d.a.l), lb = a.lines.find(l => l.id === d.b.l); if (!la || !lb) return false; const ta = a.tasks(la), tb = a.tasks(lb); const ea = d.a.loc ? (ta.find(t => t.locId === d.a.loc) || {}).e : Math.max(...ta.map(t => t.e)); const sb = d.b.loc ? (tb.find(t => t.locId === d.b.loc) || {}).s : tb[0].s; return sb + 1e-6 < ea + (d.lag || 0); }).length; });
  const lastS = t => Math.max(...t.tasks.map(k => k.s));
  ok(viol === 0 && lastS(tas1) > lastS(tas0), '7. riippuvuus työnsi seuraajaa eikä seuraaja ala ennen edeltäjän loppua (tasoitus viimeinen alku ' + lastS(tas0) + ' → ' + lastS(tas1) + ')');

  // 8. Kumoa palauttaa edellisen tilan
  await p.click('#undo'); await p.waitForTimeout(300);
  ok((await lineBy('Väliseinärunko')).start === run.start, '8. kumoa palautti rungon paikan');

  // 9. Näkymät: Gantt, tahti ja takaisin
  const nl = await A(() => __aik().lines.length);
  await p.click('#vGantt'); await p.waitForTimeout(500);
  ok(await A(() => __aik().gRows.length) >= nl && await p.locator('#gantt rect').count() > 0, '9. Gantt näyttää tehtävät');
  await p.click('#vTakt'); await p.waitForTimeout(500);
  ok(await p.locator('#taktR .tkb').count() >= 12, '9. tahtinäkymä näyttää laatikot');
  await p.click('#vFlow'); await p.waitForTimeout(400);
  ok(await p.locator('#chart path[data-role="body"]').count() >= nl, '9. takaisin paikka-aikakaavioon');

  // 10. Kriittinen polku
  await p.click('#cpBtn'); await p.waitForTimeout(400);
  const cp = await A(() => __aik().cpm()); ok(cp && cp.crit >= 1, '10. kriittinen polku laskettu: ' + JSON.stringify(cp && { n: cp.n, crit: cp.crit }));
  await p.click('#vGantt'); await p.waitForTimeout(300); await p.click('#vFlow'); await p.waitForTimeout(300);
  ok((await A(() => __aik().cpm())) && (await A(() => __aik().cpm())).crit >= 1, '10b. kriittinen polku säilyy näkymävaihdoissa');
  await p.click('#cpBtn'); await p.waitForTimeout(300);
  ok((await A(() => __aik().cpm())) === null, '10c. kriittisen polun voi kytkeä pois');

  // 11. Tavoite (baseline): tallennetaan nykyinen aikataulu vertailuksi
  await p.click('[data-ptog=bl]'); await p.waitForTimeout(150); await p.fill('#bl-name', 'Sopimusaikataulu'); await p.click('[data-bl="save"]'); await p.waitForTimeout(250);
  ok((await A(() => __aik().stateObj().baselines.map(b => b.name).join())) === 'Sopimusaikataulu', '11. tavoite tallennettu');
  ok(await A(() => [...document.querySelectorAll('#blCard [data-blname]')].some(e => e.value === 'Sopimusaikataulu')), '11. tavoite näkyy paneelin listassa');

  // 12. Toteuma: tilannepäivä ja valmiusasteet Tilanne-paneelista
  await p.click('[data-ptog=st]'); await p.waitForTimeout(150);
  await p.click('[data-st="today"]').catch(() => { }); await p.waitForTimeout(150);
  ok(await A(() => __aik().stateObj().statusDay != null), '12. tilannepäivä asetettu');
  { const r = await lineBy('Väliseinärunko'), q = await ptOn(r.id); if (q) await p.mouse.click(q.x, q.y); await p.waitForTimeout(200); }
  const pc = p.locator('#stCard [data-field="apct"]'); ok(await pc.count() >= 2, '12. valmiusasteen kentät näkyvät (' + await pc.count() + ')');
  if (await pc.count() >= 2) { await pc.nth(0).fill('100'); await pc.nth(0).dispatchEvent('change'); await p.waitForTimeout(150); await pc.nth(1).fill('50'); await pc.nth(1).dispatchEvent('change'); await p.waitForTimeout(150); }
  const pcts = await A(() => { const a = __aik(), l = a.lines.find(q => a.trade(q.trade).name === 'Väliseinärunko'); return a.tasks(l).map(t => (l.ov[t.locId] || {}).pct).slice(0, 2).join(); });
  ok(pcts === '100,50', '12. toteuma kirjattu: ' + pcts);

  // 12b. Vastuu: luonti, valinta Gantt-solusta, väritys ja suodatus vastuun mukaan, ylikuormavaroitus
  const closed = []; for (const k of ['st', 'bl']) { if (await p.locator('.fp[data-p=' + k + ']:visible').count()) await p.click('[data-ptog=' + k + ']'); } await p.waitForTimeout(200);
  const vr = await A(() => { const a = __aik(), x = a.respAdd('Alfa Oy'), y = a.respAdd('Beta Oy'); return { x: x.id, y: y.id, xc: x.col, yc: y.col }; });
  await p.click('#vGantt'); await p.waitForTimeout(500);
  await p.locator('[data-gcm]').first().click(); await p.waitForTimeout(200); await p.locator('.gcm input[data-gcol=resp]').click(); await p.waitForTimeout(400); await p.mouse.click(700, 960); await p.waitForTimeout(300);
  const gi = await A(() => { const R = __aik().gRows; for (let i = 0; i < 4; i++) if (R[i] && R[i].line != null && R[i].g) return i; return -1; });
  const cell = await A(gi => { const G = __aik().gGeo(), k = G.cols.indexOf('resp'), r = document.querySelector('rect[data-gi="' + gi + '"]').getBoundingClientRect(), sv = document.querySelector('#gantt').getBoundingClientRect(); return { x: sv.left + G.colX[k] - G.cw[k] / 2, y: r.top + r.height / 2, line: __aik().gRows[gi].line }; }, gi);
  await p.mouse.click(cell.x, cell.y); await p.waitForTimeout(300);
  ok(await p.locator('.rpick [data-rp]').count() === 2, '12b. vastuu-solu avaa valintalistan');
  await p.locator('.rpick [data-rp="' + vr.x + '"]').check(); await p.waitForTimeout(300); await p.keyboard.press('Escape');
  ok(await A(c => JSON.stringify(__aik().lines.find(l => l.id === c).resp), cell.line) === JSON.stringify([vr.x]), '12b. vastuu valittu tehtävälle');
  await p.click('#vFlow'); await p.waitForTimeout(400);
  await p.click('#fltBtn'); await p.waitForTimeout(200); await p.selectOption('#fcMode', 'resp'); await p.waitForTimeout(400);
  ok(await A(c => [...document.querySelectorAll('#chart path[stroke]')].some(e => e.getAttribute('stroke') === 'var(' + c + ')'), vr.xc), '12b. viivat väritetään vastuun mukaan');
  await p.click('[data-ronly="' + vr.y + '"]'); await p.waitForTimeout(400);
  ok(await A(() => document.querySelectorAll('#chart path[data-role="body"]').length) === 0, '12b. suodatus vastuun mukaan piilottaa muut');
  await p.click('#fcAll'); await p.waitForTimeout(300); await p.keyboard.press('Escape');
  ok(await A(() => document.querySelectorAll('#chart path[data-role="body"]').length) >= 3, '12b. suodatuksen poisto palauttaa viivat');
  ok(await A(() => { const a = __aik(), x = a.respF()[0]; x.avail = 1; const o = a.respOver(x); x.avail = undefined; return !!o; }), '12b. ylikuormavaroitus laskee ylityksen');
  const vsnap = () => A(() => { const a = __aik(), so = a.stateObj(); return JSON.stringify({ r: so.resp.map(x => x.name), l: a.lines.map(l => l.resp || null), cm: so.view.cm }); });
  const vs1 = await vsnap();
  for (const k of ['bl', 'st']) await p.click('[data-ptog=' + k + ']'); await p.waitForTimeout(200); // Tavoite ja Tilanne takaisin päälle

  // 13. Tulostus: valikko aukeaa ja tuloste sisältää aikataulun, PDF syntyy
  await p.click('#prtBtn'); ok(await p.locator('#prtPop').isVisible(), '13. tulostusvalikko aukeaa'); await p.keyboard.press('Escape');
  const doc = await A(() => __aik().prtDoc('A4', false));
  ok(/Paikka-aikakaavio/.test(doc) && /Sivu 1 \//.test(doc), '13. tulostusdokumentti muodostuu');
  ok(/Tavoite \(baseline\)/.test(doc), '13. tavoite mukana tulosteen selitteessä');
  { const q = await b.newPage(); await q.setContent(doc); await q.waitForTimeout(200); const buf = await q.pdf({ preferCSSPageSize: true, printBackground: true }); await q.close(); ok(buf.length > 5000, '13. PDF syntyy (' + buf.length + ' tavua)'); }

  // 14. Tallennus ja uudelleenavaus: kaikki säilyy (myös tavoite ja toteuma)
  const snap = await A(() => { const a = __aik(); return JSON.stringify({ l: a.lines.map(l => [a.trade(l.trade).name, l.start, a.tasks(l).length, a.tasks(l).map(t => (l.ov[t.locId] || {}).pct || 0)]), d: a.deps.length, loc: a.LOCS.map(x => x.name), bl: a.stateObj().baselines.map(b => b.name), st: a.stateObj().statusDay }); });
  await p.click('#saveBtn').catch(() => { }); await p.waitForTimeout(800);
  await p.reload(); await p.waitForSelector('#chart'); await p.waitForTimeout(1200);
  const snap2 = await A(() => { const a = __aik(); return JSON.stringify({ l: a.lines.map(l => [a.trade(l.trade).name, l.start, a.tasks(l).length, a.tasks(l).map(t => (l.ov[t.locId] || {}).pct || 0)]), d: a.deps.length, loc: a.LOCS.map(x => x.name), bl: a.stateObj().baselines.map(b => b.name), st: a.stateObj().statusDay }); });
  ok(await vsnap() === vs1, '14. vastuut, tehtävien vastuut ja värimoodi säilyvät uudelleenavauksessa');
  ok(snap2 === snap, '14. projekti avautuu samana uudelleenlatauksen jälkeen' + (snap2 === snap ? '' : ': ' + snap + ' ≠ ' + snap2));

  // 15. Iso sijaintirakenne: 2 taloa × 3 rappua × 6 kerrosta × 4 asuntoa = 144 asuntoa, 20 työlajia koko kohteeseen
  await p.click('#projBtn'); await p.click('[data-pj=new]'); await p.click('[data-pj=newblank]'); await p.waitForTimeout(500);
  await p.click('[data-ptog=locs]'); await p.waitForTimeout(200); await p.click('#locCard summary');
  for (const [k, v] of [['tl', 2], ['rp', 3], ['kr', 6], ['as', 4]]) await p.fill('[data-ld=' + k + ']', String(v));
  await p.click('[data-act="locgen"][data-mode="replace"]'); await p.waitForTimeout(500); await p.click('[data-close=locs]').catch(() => { });
  ok(await A(() => __aik().LOCS.length) === 144, '15. iso sijaintirakenne luotu: ' + await A(() => __aik().LOCS.length));
  const rows = ['Suorite\tMäärä\tYks'].concat(Array.from({ length: 20 }, (_, i) => 'Työ ' + (i + 1) + '\t' + (1000 + i * 50) + '\tm2')).join('\n');
  await p.click('#impBtn'); await p.fill('#impTxt', rows); await p.click('#impParse'); await p.waitForTimeout(200);
  await p.check('input[name=impLM][value=jaa]').catch(() => { });
  let t0 = Date.now(); await p.click('#impGo'); await p.waitForTimeout(100); const tImp = Date.now() - t0;
  const big = await A(() => { const a = __aik(); return { n: a.lines.length, t: a.lines.reduce((s, l) => s + a.tasks(l).length, 0) }; });
  ok(big.n === 20 && big.t >= 20 * 144, '15. 20 työlajia koko kohteeseen: ' + JSON.stringify(big) + ', tuonti ' + tImp + ' ms');
  const timed = async (sel, chk) => { const t = Date.now(); await p.click(sel); await p.waitForFunction(chk, null, { timeout: 15000 }).catch(() => { }); return Date.now() - t; };
  const tG = await timed('#vGantt', () => document.querySelectorAll('#gantt rect').length > 20);
  const tF = await timed('#vFlow', () => document.querySelectorAll('#chart path[data-role="body"]').length >= 20);
  const tT = await timed('#vTakt', () => document.querySelectorAll('#taktR .tkb').length > 20);
  await p.click('#vFlow'); await p.waitForTimeout(300);
  ok(tG < 5000 && tF < 5000 && tT < 5000, '15. näkymät avautuvat isossa kohteessa (Gantt ' + tG + ' ms, paikka-aika ' + tF + ' ms, tahti ' + tT + ' ms)');

  // 16. Ei virheitä koko polun aikana
  ok(errs.length === 0, '16. ei sivun virheitä ' + errs.join('|'));
  ok(await A(() => window.__diag.errs.length) === 0, '16. ei kirjattuja virheitä ' + JSON.stringify(await A(() => window.__diag.errs.map(e => e.m))));
  console.log(fail ? 'EPÄONNISTUI ' + fail : 'OK'); await b.close(); process.exit(fail ? 1 : 0);
})();
