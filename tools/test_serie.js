// Playwright-Test für Tagesziel, Serie, Laufbahn und Prüfungsraum. Start wie bei test_app.js: NODE_PATH=$(npm root -g) timeout 100 node tools/test_serie.js
// Beide Teile laufen gleichzeitig. Der Tag wird über eine verschobene Uhr (localStorage test.off, in Tagen) weitergestellt.
const { chromium } = require('playwright');
const URL = process.env.APP_URL || 'http://localhost:8123/';
let ok = 0, fails = 0;
const A = (c, m) => { if (c) ok++; else { fails++; console.log('FEHL ', m); } };
const init = () => {
  const D = Date, off = () => (+localStorage.getItem('test.off') || 0) * 864e5;
  window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off()); } static now() { return D.now() + off(); } };
  if (!localStorage.getItem('test.init')) { localStorage.setItem('test.init', '1'); localStorage.setItem('rt.tour', 'true'); localStorage.setItem('rt.a2hs', 'true'); localStorage.setItem('rt.seen', '999'); }
  window.confirm = () => true;
  window.T = {
    tag(n) { localStorage.setItem('test.off', (+localStorage.getItem('test.off') || 0) + n); S.view = 'start'; S.er = null; render(); },
    ziel() { erNeu(); let g = 0; do { rundeQ().forEach(x => { S.run = {pick:new Map([[0, true]])}; bucheFrage(x.q, 4); }); g++; } while (g < 6 && (heuteN() < SET.ziel || serieJetzt().status === 'rueckkehr')); S.run = null; S.view = 'start'; render(); if (S.er.rang) zeigeRang(); },
    pruefung() { const p = Serie.offenePruefung(belohn().p), H = hist(), b = belohn(), z = Serie.LAUFBAHN[p.ab][0];
      for (let s = 1; s <= 3; s++) for (const q of alleQ()) { if (Serie.stand(alleQ(), H) >= z) break; if ((q.lv || 2) < 3 && Serie.stufe(H[q.id]) < s) H[q.id] = {last:4, n:s, s, t:heute()}; }
      delete b.v[p.id]; delete b.z[p.id]; localStorage.removeItem('rt.pr'); if (S.sheet) closeSheet(); store.set('rt.bel', b); store.set('rt.hist2', H); pruefeBelohnung(true); S.er = null; S.view = 'start'; render(); },
    fuell() { const r = S.pz; r.items.forEach((x, i) => x.q.s.forEach((s, k) => { r.a[i][k] = +s.w; })); pzSpeichern(); S.view = 'pzab'; render(); },
    zeit() { const r = S.pz; r.ende = Date.now() + 4000; r.w5 = 1; pzSpeichern(); render(true); }
  };
};
async function seite(b, opt) {
  const c = await b.newContext(Object.assign({ viewport: { width: 390, height: 844 } }, opt)), p = await c.newPage(), err = [];
  p.setDefaultTimeout(6000); p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
  await p.addInitScript(init); await p.goto(URL); await p.waitForSelector('.heute');
  return { p, err, w: ms => p.waitForTimeout(ms), ev: (f, a) => p.evaluate(f, a) };
}
async function teilSerie(b) {
const { p, err, w } = await seite(b, { reducedMotion: 'reduce' }), n = () => p.evaluate(() => heuteN());
A(await n() === 0 && (await p.textContent('.heute')).includes('Heute 10 Aufgaben'), 'leerer Start');
// leere Antwort zaehlt nicht
await p.click('[data-act="heute-start"]');await w(500);await p.click('[data-act="check"]');await w(500);A(await n()===0,'leer geprueft zaehlt nicht');
const solve=async()=>{await p.evaluate(()=>{const r=S.run,q=r.items[r.i].q;q.s.forEach((s,i)=>r.pick.set(i,s.w))});await p.click('[data-act="check"]');await w(480)};
while(true){await p.click('[data-act="next"]');await w(480);if(!await p.locator('[data-act="check"]').count())break;await solve()}
A(await n()===9,'9 gezaehlt '+await n());await w(700);if(await p.locator('#sheet .btn').count())await p.click('#sheet .btn');await w(100);
// Fehler wiederholen: gleiche Frage jetzt mit Antwort zaehlt (war noch nicht gezaehlt)
await p.click('[data-act="retry"]');await w(500);await solve();A(await n()===10,'10 '+await n());A((await p.textContent('.hz')).includes('Tagesziel geschafft'),'Ziel-Zeile');await p.click('[data-act="next"]');await w(900);if(await p.locator('#sheet .btn').count())await p.click('#sheet .btn');
// Karten
await p.evaluate(()=>{S.sel=new Set(['43']);S.mode='k';S.view='home';render()});await w(500);await p.click('[data-act="kstart"]');await w(500);await p.click('.actbar [data-act="kflip"]');await w(300);await p.click('[data-act="kyes"]');await w(500);A(await n()===11,'Karte zaehlt');
await p.click('.actbar [data-act="kflip"]');await w(300);await p.click('[data-act="kno"]');await w(500);A(await n()===12,'nicht gewusst zaehlt');await p.click('[data-act="kquit"]');await w(300);
// Sicherung hin und zurueck
A(await p.evaluate(()=>{const j=bkRead(bkMake());return !!j.d['rt.log']&&!!j.d['rt.bel']&&!!j.d['rt.tag']}),'Sicherung enthaelt Serie');
// Tage weiter: 1 Tag verpasst -> Pause, 4 weg -> Rueckkehr, 20 weg -> neu
const st=()=>p.evaluate(()=>serieJetzt());
await p.evaluate(()=>T.tag(2));let s=await st();A(s.status==='offen'&&s.len===1&&s.pausen.length===1,'Pause '+JSON.stringify(s));
await p.evaluate(()=>T.tag(5));s=await st();A(s.status==='rueckkehr','Rueckkehr '+JSON.stringify(s));await p.evaluate(()=>T.ziel());await w(200);s=await st();A(s.status==='heute'&&s.len===2,'fortgesetzt');A(await p.evaluate(()=>!!belohn().a.rk),'Abzeichen Rueckkehr');await w(700);if(await p.locator('#sheet .btn').count())await p.click('#sheet .btn');
await p.evaluate(()=>T.tag(20));s=await st();A(s.status==='neu'&&s.best===2,'neu, Rekord bleibt');
// Ziel aus
await p.evaluate(()=>{saveSet({ziel:0});S.view='start';render()});A(await p.locator('.wt').count()===0,'Aus blendet Serie aus');await p.click('[data-act="heute-start"]');await w(500);await solve();A(await p.locator('.hz').count()===0,'keine Zeile');await p.evaluate(()=>{saveSet({ziel:10});S.view='start';render()});
await p.setViewportSize({width:320,height:640});A(await p.evaluate(()=>document.documentElement.scrollWidth<=320),'320 px');
// Reiter, kaputte Daten
await p.evaluate(()=>{localStorage.setItem('rt.log','{"x":1,"2026-12-20":{"n":"<b>"}}');localStorage.setItem('rt.bel','{"s":5,"r":99,"a":null}');S.view='stats';S.sv='e';render()});A(await p.locator('.sgg').count()===7,'kaputte Daten');

A(await p.evaluate(() => { store.set('rt.bel', {q:{e2a:{pts:'<img src=x>', p:[1], by:[], d:'2026-12-23', mx:56, note:1}}, p:{e2a:'x'}}); return !belohn().q.e2a; }), 'fremde Zeugnisdaten werden verworfen');
await p.evaluate(() => { store.set('rt.hist2', {'bdg-43-1':{last:4, n:1, s:2, t:5}}); S.view = 'start'; render(); }); A(await p.locator('.heute').count() === 1, 'defekter Tag im Fortschritt');
await p.evaluate(() => { ACT.reset(); S.view = 'start'; render(); }); A(await p.evaluate(() => heuteN() === 0 && belohn().r === 0 && serieJetzt().len === 0), 'Zurücksetzen löscht Serie und Dienstgrad');
A(err.length === 0, 'Serie ohne Skriptfehler ' + err.join(' | '));
}
async function teilPruefung(b) {
const { p, err, w, ev } = await seite(b);
await ev(() => T.ziel()); await w(700); if (await p.locator('#sheet .btn').count()) await p.click('#sheet .btn');
await ev(()=>{const b=belohn();b.r=3;store.set('rt.bel',b);render()});A((await p.textContent('.heute')).includes('E2a-Prüfung in Sicht')&&await p.locator('.pzk').count()===0,'Ankündigung');await w(200);await ev(()=>T.tag(1));await w(200);await ev(()=>T.tag(-1));
await ev(()=>ACT.erfolge());await w(200);
await ev(()=>T.pruefung());await w(1400);A(await p.locator('.pzo').count()===1,'Zulassung');
await p.click('.pzo [data-act="close-sheet"]');await w(500);A(await p.locator('.pzk').count()===1,'Karte');
await p.click('[data-act="pruef"]');await w(600);
await p.click('[data-act="pz-los"]');await w(500);await w(2500);
A(await ev(()=>document.getElementById('tc').content)==='#E8E9EA','Statusleiste im Prüfungsraum');
A(await ev(()=>{const g=bereichVon(),c={};S.pz.items.forEach(x=>{const k=g(x.q);c[k]=(c[k]||0)+1});return S.pz.items.length===14&&Object.values(c).every(v=>v===2)}),'14');
const X=p.locator('.pzx');await X.nth(2).click();await X.nth(5).click();await X.nth(6).click();await p.click('[data-act="pz-vm"]');await p.click('.pzdock [data-i="1"]');await w(100);await X.nth(0).click();await p.click('.pznr [data-i="0"]');
const a0=await ev(()=>JSON.stringify(S.pz.a));await p.reload();await p.waitForSelector('[data-act="pz-weiter"]');await w(700);await p.click('[data-act="pz-weiter"]');await w(500);A(await ev(()=>JSON.stringify(S.pz.a))===a0,'Fortsetzen');
await ev(()=>T.fuell());await ev(()=>{S.pz.a[3]={};S.pz.m[5]=1;delete S.pz.a[7][1];render()});await w(500);
await p.click('[data-act="pz-gib"]');await w(3200);A(await ev(()=>S.pz.erg.ok&&belohn().r>=4),'bestanden');A(await ev(()=>pzLaden())===null,'aufgeraeumt');
await p.click('[data-act="pz-durch"]');await w(600);await ev(()=>ACT['pz-erg']());await w(300);
await p.click('[data-act="pz-fertig"]');await w(1300);A(await ev(()=>document.querySelector('.pzo').scrollTop)===0,'Zeugnis oben');await p.click('[data-act="pz-feier"]');await w(900);await p.click('#sheet .btn');await w(700);
await ev(()=>ACT.erfolge());await p.click('[data-act="pz-zeug"]');await w(700);await p.click('.pzo .pzb');
// E1, nicht bestanden, Zeit um
await ev(()=>T.pruefung());await w(1300);await p.click('.pzo [data-act="pruef"]');await w(600);await p.click('[data-act="pz-los"]');await w(3000);
await ev(()=>{S.pz.items.forEach((x,i)=>x.q.s.forEach((s,k)=>S.pz.a[i][k]=(k<2?+s.w:+!s.w)));T.zeit()});await w(500);await w(5500);A(await ev(()=>S.view==='pzres'&&!S.pz.erg.ok),'Zeit um');await w(2500);await p.click('[data-act="pz-fertig"]');await w(900);A(await p.locator('[data-act="pruef"]').count()===0,'gesperrt');
await ev(()=>T.tag(1));A(await p.locator('[data-act="pruef"]').count()===1,'naechster Tag');
// Frage -> Feuerzeile
await p.click('[data-act="heute-start"]');for(let i=0;i<3;i++){await w(500);await ev(()=>{const r=S.run;r.items[r.i].q.s.forEach((x,k)=>r.pick.set(k,x.w))});await p.click('[data-act="check"]');if(i<2){await w(500);await p.click('[data-act="next"]')}}await w(500);A(await p.locator('.feuz').count()===1,'Feuerzeile');await ev(()=>document.querySelector('.feuz').scrollIntoView({block:'center'}));
// 320 px + dunkel
await p.emulateMedia({colorScheme:'dark'});await ev(()=>{S.view='start';render()});await w(200);
await p.setViewportSize({width:320,height:640});for(const v of ['start','pzvor']){await ev(v=>{S.view=v;render()},v);A(await ev(()=>document.documentElement.scrollWidth<=320),'320 '+v)}await ev(()=>pzBeginn());A(await ev(()=>document.documentElement.scrollWidth<=320),'320 raum');
await ev(()=>{localStorage.setItem('rt.pr','{"id":"e1","q":["x"],"o":[1],"a":[1],"m":[0],"ende":5}');S.view='start';render()});
await p.setViewportSize({width:390,height:844});await p.emulateMedia({colorScheme:'light'});A(await ev(()=>BEF_TEXT.length===17&&document.querySelector('.heute .feu').getBoundingClientRect().height===64),'Feuer live');for(const n of [1,2,5,8,13,16]){await ev(n=>openSheet({kind:'rang',r:n},'#sheet .btn'),n);await w(150);await ev(()=>closeSheet())}

A(await ev(() => document.getElementById('tc').content !== '#E8E9EA'), 'Statusleiste außerhalb des Prüfungsraums normal');
A(err.length === 0, 'Prüfung ohne Skriptfehler ' + err.join(' | '));
}
(async () => {
  const b = await chromium.launch();
  await Promise.all([teilSerie(b), teilPruefung(b)]);
  await b.close(); console.log(`${ok} OK, ${fails} Fehler`); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('ABBRUCH', e); process.exit(1); });
