// Vastuu, vaihe 1 (tietomalli): lista, tehtävän ja työlajin vastuut, peritty vastuu, poisto siivoaa, tallennus ja kumoa
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  const src = require('fs').readFileSync('aikataulun-piirtoprototyyppi.html', 'utf8').replace('stateObj: () => stateObj() });', 'stateObj: () => stateObj(), applyState: st => applyState(st) });');
  require('fs').writeFileSync('/tmp/v232.html', src);
  await p.goto('file:///tmp/v232.html'); await p.waitForSelector('#chart path'); await p.waitForTimeout(500);
  let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const r = await p.evaluate(() => {
    const A = __aik(), out = {}; const L = A.lines, l1 = L[0], l2 = L.find(x => x.trade !== l1.trade) || L[1];
    out.n0 = A.respF().length;
    const a = A.respAdd('Urakoitsija X', { avail: 8 }), a2 = A.respAdd('urakoitsija x'), b = A.respAdd('Työnjohtaja Y');
    out.dup = a.id === a2.id; out.n1 = A.respF().length; out.col = !!a.col && a.col !== b.col; out.avail = a.avail;
    out.none = A.respOf(l1).length;
    const tr = A.TRADES.find(t => t.id === l1.trade); tr.resp = [a.id];
    out.inh = A.respOf(l1).map(x => x.name).join(); // peritty työlajilta
    l1.resp = [b.id, a.id]; out.own = A.respOf(l1).map(x => x.name).join(); // oma lista korvaa oletuksen, järjestys säilyy
    out.same = L.filter(x => x.trade === l1.trade && x !== l1).every(x => A.respOf(x).map(y => y.name).join() === 'Urakoitsija X');
    A.respDel(a.id); out.afterDel = A.respOf(l1).map(x => x.name).join() + '|' + (tr.resp || []).length + '|' + A.respF().length;
    return out;
  });
  ok(r.n0 === 0 && r.n1 === 2 && r.dup, 'lisäys ja saman nimen yhdistyminen: ' + JSON.stringify([r.n0, r.n1, r.dup]));
  ok(r.col && r.avail === 8, 'väri ja kapasiteetti');
  ok(r.none === 0, 'ilman vastuuta tyhjä lista');
  ok(r.inh === 'Urakoitsija X', 'perii työlajin oletuksen: ' + r.inh);
  ok(r.own === 'Työnjohtaja Y,Urakoitsija X', 'oma lista korvaa, järjestys säilyy: ' + r.own);
  ok(r.same, 'muut saman työlajin tehtävät perivät oletuksen');
  ok(r.afterDel === 'Työnjohtaja Y|0|1', 'poisto siivoaa viittaukset: ' + r.afterDel);
  // tallennus: stateObj -> applyState säilyttää vastuut, tehtävien ja työlajin viittaukset sekä siivoaa tuntemattomat
  const s2 = await p.evaluate(() => { const A = __aik(); const l1 = A.lines[0], c = A.respAdd('Sähkö Oy', { avail: 4 }); l1.resp = [c.id, 'VX99']; A.TRADES.find(t => t.id === l1.trade).resp = [c.id];
    const st = JSON.parse(JSON.stringify(A.stateObj())); st.lines[0].resp = [c.id, 'VX99']; A.applyState(st); const B = __aik(), m1 = B.lines[0];
    return { n: B.respF().length, names: B.respF().map(x => x.name).join(), avail: (B.respF().find(x => x.name === 'Sähkö Oy') || {}).avail, own: JSON.stringify(m1.resp), tr: JSON.stringify(B.TRADES.find(t => t.id === m1.trade).resp) };
  });
  ok(s2.names === 'Työnjohtaja Y,Sähkö Oy' && s2.avail === 4, 'vastuut säilyvät tallennuksessa: ' + JSON.stringify(s2));
  ok(/^\["V\d+"\]$/.test(s2.own) && /^\["V\d+"\]$/.test(s2.tr), 'viittaukset säilyvät ja tuntematon tunniste siivotaan: ' + s2.own + ' ' + s2.tr);
  // kumoa: vastuulista palautuu
  const u = await p.evaluate(() => { const A = __aik(); A.dupLine(A.lines[0].id); A.respAdd('Myöhemmin lisätty'); return A.respF().length; });
  await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
  const u2 = await p.evaluate(() => __aik().respF().map(x => x.name).join());
  ok(u === 3 && u2 === 'Työnjohtaja Y,Sähkö Oy', 'Kumoa palauttaa vastuulistan: ' + u + ' ' + u2);
  ok(errs.length === 0, 'ei virheitä ' + errs.join('|'));
  await b.close(); if (fail) process.exit(1); console.log('OK');
})();
