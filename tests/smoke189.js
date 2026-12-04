// virheiden näkyvyys: virhe tallentuu pinon kohtineen, säilyy uudelleenlatauksen yli, käyttäjä näkee huomautuksen ja pääsee
// ilmoittamaan ongelmasta; automaattinen lähetys (jos päällä) lähettää vain tekniset tiedot ilman projektin nimiä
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
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1400, height: 900 } }); await ctx.addInitScript(stub);
  await ctx.addInitScript(() => { window.__drawOn0 = true; });
  const p = await ctx.newPage(), pageErrs = []; p.on('pageerror', e => pageErrs.push(e.message));
  const url = 'file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html';
  await p.goto(url); await p.waitForSelector('#chart path'); await p.waitForTimeout(600);
  ok(await p.evaluate(() => window.__diag.errs.length) === 0, 'alussa ei virheitä');
  ok(await p.locator('#toast:visible').count() === 0, 'ei huomautusta alussa');
  // selaimen vaaraton ResizeObserver-huomautus ei ole virhe
  await p.evaluate(() => window.dispatchEvent(new ErrorEvent('error', { message: 'ResizeObserver loop completed with undelivered notifications.' }))); await p.waitForTimeout(100);
  ok(await p.evaluate(() => window.__diag.errs.length) === 0 && !(await p.locator('#toast').isVisible()), 'ResizeObserver-huomautus ohitetaan');

  // virhe tapahtumankäsittelijässä (kuten oikea bugi)
  await p.evaluate(() => { function rikki() { null.x = 1; } setTimeout(rikki, 0); }); await p.waitForTimeout(300);
  const e1 = await p.evaluate(() => window.__diag.errs.slice(-1)[0]);
  ok(e1 && /null|properties/.test(e1.m) && e1.t && e1.n === 1, 'virhe kirjattu aikaleimalla: ' + JSON.stringify(e1));
  ok(e1 && /:\d+/.test(e1.at), 'kohta koodissa: ' + (e1 && e1.at));
  ok(e1 && !/file:\/\//.test(JSON.stringify(e1)), 'ei tiedostopolkuja');
  ok(await p.locator('#toast').isVisible() && /virhe/i.test(await p.textContent('#toast')), 'käyttäjä näkee huomautuksen');
  // sama virhe uudelleen: lasketaan, ei uutta riviä, ei uutta huomautusta minuutin sisällä
  await p.evaluate(() => { document.getElementById('toast').hidden = true; function rikki() { null.x = 1; } setTimeout(rikki, 0); }); await p.waitForTimeout(300);
  const e2 = await p.evaluate(() => ({ n: window.__diag.errs.length, c: window.__diag.errs.slice(-1)[0].n }));
  ok(e2.n === 1 && e2.c === 2, 'toistuva virhe lasketaan: ' + JSON.stringify(e2));
  ok(!(await p.locator('#toast').isVisible()), 'huomautus ei toistu heti');
  // lupaukseton virhe (async)
  await p.evaluate(() => { Promise.reject(new Error('tallennus epäonnistui testissä')); }); await p.waitForTimeout(300);
  ok(await p.evaluate(() => window.__diag.errs.some(e => /^promise: tallennus/.test(e.m))), 'käsittelemätön lupaus kirjattu');

  // huomautuksen painike avaa ongelmailmoituksen, raportissa virheet mukana
  await p.evaluate(() => { function rikki2() { undefined.y(); } setTimeout(rikki2, 0); }); await p.waitForTimeout(200);
  // minuutin raja estää uuden huomautuksen, joten painike tuodaan näkyviin suoraan
  await p.evaluate(() => { const t = document.getElementById('toast'); t.innerHTML = 'x <button type="button" id="diagReport">Ilmoita ongelma</button>'; t.hidden = false; });
  await p.click('#diagReport'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.getElementById('bugBox').classList.contains('on')), 'Ilmoita ongelma -ikkuna aukeaa huomautuksesta');
  const rep = await p.evaluate(() => JSON.parse(window.__bugReport('kuvaus', 'none')));
  ok(rep.build === '305' && rep.errors.length >= 3 && rep.errors.every(e => e.t), 'raportissa virheet aikaleimoineen: ' + rep.errors.length);

  // säilyy uudelleenlatauksen yli (kaatuminen + sivun uudelleenlataus ei hävitä virhettä)
  await p.reload(); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  const kept = await p.evaluate(() => window.__diag.errs.length);
  ok(kept >= 3, 'virheet säilyivät uudelleenlatauksessa: ' + kept);
  ok(!(await p.locator('#toast').isVisible()), 'edellisen istunnon virheet eivät näytä huomautusta');
  ok((JSON.parse(await p.evaluate(() => window.__bugReport('', 'none')))).errors.length === kept, 'vanhat virheet raportissa');

  // automaattinen lähetys pois päältä oletuksena: ei diag-dokumentteja
  ok(await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('stubdb') || '{}')).filter(k => k.startsWith('diag/')).length) === 0, 'oletuksena ei lähetä mitään');

  // automaattinen lähetys päällä: vain tekniset tiedot
  await ctx.addInitScript(() => { window.__diagRemote = true; }); await p.reload(); await p.waitForSelector('#chart path'); await p.waitForFunction(() => /tallentuvat|Tallennettu/.test(document.getElementById('saveState').textContent), null, { timeout: 5000 }).catch(() => { });
  const name = await p.evaluate(() => __aik().trade(__aik().lines[0].trade).name);
  await p.waitForTimeout(800); // tallennusyhteys valmiiksi
  await p.evaluate(() => { function rikki3() { null.z = 1; } setTimeout(rikki3, 0); setTimeout(rikki3, 10); });
  const diagDocs = () => p.evaluate(() => { const o = JSON.parse(localStorage.getItem('stubdb') || '{}'); return Object.keys(o).filter(k => k.startsWith('diag/')).map(k => o[k]); });
  for (let i = 0; i < 30 && !(await diagDocs()).length; i++) await p.waitForTimeout(100);
  await p.waitForTimeout(300); const docs = await diagDocs();
  ok(docs.length === 1, 'yksi lähetys samasta virheestä: ' + docs.length + ' ' + JSON.stringify(await p.evaluate(() => ({ f: window.__diagRemote, st: document.getElementById('saveState').textContent, e: window.__diag.errs.slice(-2).map(x => [x.m, x.s, x.n]), s: window.__diag.session }))));
  const d = docs[0] || {};
  ok(d.build === '305' && d.message && d.counts && Array.isArray(d.lastActions), 'teknisiä tietoja lähetetty');
  ok(!JSON.stringify(d).includes(name) && !('projectData' in d) && !('description' in d), 'ei projektin nimiä eikä sisältöä');

  ok(pageErrs.filter(m => !/null|undefined|tallennus epäonnistui/.test(m)).length === 0, 'muut virheet ' + pageErrs.join('|'));
  console.log(fail ? 'EPÄONNISTUI ' + fail : 'OK'); await b.close(); process.exit(fail ? 1 : 0);
})();
