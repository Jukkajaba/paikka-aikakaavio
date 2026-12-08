// määräluettelon tuonti: Rakenne-sarake on muokattava (valinta ehdotuksista tai vapaa kirjoitus, tyhjä = ei ryhmää)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/aikataulun-piirtoprototyyppi.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  await p.click('#projBtn'); await p.click('[data-pj=new]'); await p.click('[data-pj=newblank]'); await p.waitForTimeout(500);
  await p.click('#impBtn');
  await p.fill('#impTxt', 'Littera\tSuorite\tMäärä\tYksikkö\n1\tMaanrakennus\t\t\n1.1\tLeikkaus\t100\tm3\n1.2\tPenger\t200\tm3\n2\tSilta\t\t\n2.1\tPaalutus\t50\tm\n2.2\tKansilaatta\t80\tm3');
  await p.click('#impParse'); await p.waitForTimeout(400);
  const inp = await p.locator('#impBody select[data-irk]').count();
  ok(inp === 4, 'Rakenne-kenttiä 4: ' + inp);
  const vals = await p.evaluate(() => [...document.querySelectorAll('#impBody [data-irk]')].map(x => x.value).join());
  ok(vals === 'Maanrakennus,Maanrakennus,Silta,Silta', 'oletusarvot tiedostosta: ' + vals);
  const opts = await p.evaluate(() => [...document.querySelectorAll('#impBody select[data-irk="0"] option')].map(x => x.value).join());
  ok(/Maanrakennus/.test(opts) && /Silta/.test(opts), 'ehdotuslista: ' + opts);
  // 1: vaihda toinen suorite Siltaan, 2: kirjoita uusi nimi, 3: tyhjennä (ei ryhmää)
  await p.selectOption('#impBody select[data-irk="1"]', 'Silta');
  await p.selectOption('#impBody select[data-irk="2"]', { label: '+ Kirjoita oma…' });
  await p.fill('#impBody input[data-irk="2"]', 'Päällysrakenne'); await p.dispatchEvent('#impBody input[data-irk="2"]', 'change');
  await p.selectOption('#impBody select[data-irk="3"]', '');
  await p.mouse.click(5, 5); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.getElementById('impBox').classList.contains('on')), 'taustan klikkaus ei sulje ikkunaa');
  await p.click('#impGo'); await p.waitForTimeout(500);
  const r = await p.evaluate(() => { const A = __aik(); const nm = id => { const g = A.groups.find(x => x.id === id); return g ? g.name : ''; }; return A.lines.map(l => (A.trade(l.trade).name) + ':' + nm(l.grp)).join('|'); });
  ok(r === 'Leikkaus:Maanrakennus|Penger:Silta|Paalutus:Päällysrakenne|Kansilaatta:', 'ryhmät tuonnin jälkeen: ' + r);
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
