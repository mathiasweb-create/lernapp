/* Anzeige zu Tagesziel, Serie, Siegel und Laufbahn (Konzept Wunsch 60). Nutzt die Helfer aus index.html (S, SET, store, esc, LX …) und die Regeln aus serie.js. */
'use strict';
const heute = () => Serie.dayKey(Date.now());
const lernlog = () => { const o = store.get('rt.log', {}), r = {}; Object.keys(o).forEach(k => { const e = o[k]; if(/^\d{4}-\d\d-\d\d$/.test(k) && e && Number.isInteger(e.n) && e.n > 0) r[k] = {n:e.n, z:e.z ? 1 : 0, r:e.r ? 1 : 0}; }); return r; };
const lerntag = () => { const t = store.get('rt.tag', {}); return {k: typeof t.k === 'string' ? t.k : '', ids: Array.isArray(t.ids) ? t.ids.filter(x => typeof x === 'string') : []}; };
const zeugOk = e => !!e && typeof e === 'object' && [e.pts, e.mx, e.note].every(Number.isFinite) && e.mx > 0 && e.note >= 1 && e.note <= 5 && typeof e.d === 'string' && Array.isArray(e.p) && e.p.every(Number.isFinite) && Array.isArray(e.by) && e.by.every(x => Array.isArray(x) && x.length === 3);
const belohn = () => { const b = store.get('rt.bel', {}); return {s: b.s && typeof b.s === 'object' ? b.s : {}, r: Number.isInteger(b.r) ? Math.max(0, Math.min(Serie.LAUFBAHN.length - 1, b.r)) : 0, a: b.a && typeof b.a === 'object' ? b.a : {}, p: b.p && typeof b.p === 'object' ? b.p : {}, v: b.v && typeof b.v === 'object' ? b.v : {}, z: b.z && typeof b.z === 'object' ? b.z : {}, q: b.q && typeof b.q === 'object' ? Object.fromEntries(Object.entries(b.q).filter(x => zeugOk(x[1]))) : {}}; };
const heuteN = () => { const e = lernlog()[heute()]; return e ? e.n : 0; };
const serieJetzt = () => Serie.serie(lernlog(), heute(), SET.ziel || 5);
const alleQ = () => S.data.paragrafen.flatMap(p => p.q);
const tageWort = n => n + (n === 1 ? ' Lerntag' : ' Lerntage');
const MET = ['', 'Bronze', 'Silber', 'Gold'];
/* Zubehör kommt nur bei manchen Dienstgraden dazu: [ab Stufe, Name]. Bewusst ohne Hoheitszeichen und ohne echte Distinktionen. */
const ZUB = [[1,'einen Bleistift'],[3,'eine Brille'],[5,'eine Aktentasche'],[7,'einen Dienstausweis'],[8,'eine Kappe'],[11,'einen Orden'],[14,'einen zweiten Orden'],[16,'ein goldenes Band für die Kappe']];
const ABZ = [['w1','Erste Woche','7 Lerntage in Serie'],['w4','Dienstplan steht','30 Lerntage in Serie'],['w14','Dauerbrenner','100 Lerntage in Serie'],['rk','Wieder im Dienst','Serie nach einer Unterbrechung fortgesetzt'],['g1','Erstes Gold','Ein Thema auf Gold'],['b60','Überblick','Alle Themen mindestens auf Bronze'],['n1','Sehr gut','Klausur mit Note 1'],['bdt','Beamter des Tages','100 Prozent bei mindestens 5 Fragen']];

/* ---------- Verbuchen ---------- */
function erNeu(){ S.er = {siegel:[], abz:[], rang:0, ziel:false, serie:false, rueck:false, karten:false}; }
function gibAbz(id){ const b = belohn(); if(b.a[id]) return; b.a[id] = heute(); store.set('rt.bel', b); if(!S.er) erNeu(); S.er.abz.push(id); }
function zaehle(id){
  if(!S.er) erNeu();
  const log = lernlog(), t = lerntag(), r = Serie.buche(log, t, id, heute(), SET.ziel);
  if(!r.neu) return;
  store.set('rt.log', log); store.set('rt.tag', t);
  if(r.ziel) S.er.ziel = true; if(r.serie) S.er.serie = true; if(r.rueck){ S.er.rueck = true; gibAbz('rk'); }
  const s = Serie.serie(log, heute(), SET.ziel || 5); if(s.status === 'heute'){ if(s.len >= 7) gibAbz('w1'); if(s.len >= 30) gibAbz('w4'); if(s.len >= 100) gibAbz('w14'); }
}
function pruefeBelohnung(still){
  const H = hist(), b = belohn(); if(!S.er) erNeu();
  S.data.paragrafen.forEach(p => { const v = Serie.siegel(p.q, H); if(v > (b.s[p.n] || 0)){ b.s[p.n] = v; if(!still){ S.er.siegel = S.er.siegel.filter(x => x.n !== p.n).concat({n:p.n, label:p.label, title:p.title, v}); } } });
  const r = Serie.rang(Serie.stand(alleQ(), H), b.p); if(r > b.r){ b.r = r; if(!still) S.er.rang = r; }
  store.set('rt.bel', b);
  if(!still){ if(Object.values(b.s).some(v => v >= 3)) gibAbz('g1'); if(S.data.paragrafen.every(p => b.s[p.n] >= 1)) gibAbz('b60'); }
}
function bucheFrage(q, pts){
  const H = hist(); H[q.id] = Serie.antwort(H[q.id], pts, heute()); store.set('rt.hist2', H);
  if(S.run && S.run.pick.size === 0) return;   // leer auf „Prüfen“ getippt: zählt nicht als bearbeitet
  zaehle(q.id); pruefeBelohnung();
}

/* ---------- Bausteine ---------- */
function siegelSvg(v, gr){
  const c = [['var(--line)','var(--mute)'],['#B9794A','#fff'],['#8C99AD','#fff'],['#D29A1E','#fff']][v]; let d = '';
  for(let i = 0; i < 24; i++){ const a = i * Math.PI / 12, r = i % 2 ? 17.2 : 19.6; d += (i ? 'L' : 'M') + (20 + r * Math.sin(a)).toFixed(1) + ' ' + (20 - r * Math.cos(a)).toFixed(1); }
  const pip = v ? Array.from({length:v}, (_, i) => `<circle cx="${20 + (i - (v - 1) / 2) * 6}" cy="31" r="1.9" fill="${c[1]}"/>`).join('') : '';
  return `<svg class="sgl" width="${gr}" height="${gr}" viewBox="0 0 40 40" role="img" aria-label="${v ? 'Siegel ' + MET[v] : 'Noch kein Siegel'}"><path d="${d}Z" fill="${v ? c[0] : 'none'}" stroke="${v ? c[0] : 'var(--mute)'}" stroke-width="1.4" ${v ? '' : 'stroke-dasharray="3 3"'} stroke-linejoin="round"/><text x="20" y="${v ? 25 : 27}" text-anchor="middle" font-size="19" font-weight="700" fill="${c[1]}">§</text>${pip}</svg>`;
}
/* Serie: Flamme mit Zahl, sieben Wochentage und Monatskalender */
const TX = {gelernt:'gelernt', pause:'Pausentag', offen:'heute noch offen', kommt:'kommt noch', leer:'nicht gelernt'};
const HAK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.4 3.4L15 6.800" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>', PAU = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.500 6v8M12.500 6v8" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>';
/* Feuer-Icon mit Zahl (feuer.js), darunter Pausentage und gegebenenfalls der Hinweis auf die nächste Prüfung */
function serieBlock(s, zusatz, hinweis){
  return `<div class="hs"><div class="fbox">${feuer(s.len, s.status === 'heute', 64)}</div><div>${s.len ? `<b class="fz">${s.len} <small>${s.status === 'rueckkehr' ? 'Tage, pausiert' : s.len === 1 ? 'Tag in Serie' : 'Tage in Serie'}</small></b>` : '<b>Noch keine Serie</b>'}<span>${zusatz}</span>${hinweis || ''}</div></div>`;
}
function wochenTage(s){
  const L = ['Mo','Di','Mi','Do','Fr','Sa','So'];
  return `<div class="wt" role="img" aria-label="Diese Woche: ${s.woche.map((d, i) => L[i] + ' ' + TX[d.s]).join(', ')}">${s.woche.map((d, i) => `<span class="${d.s}${d.heute ? ' heut' : ''}"><i>${d.s === 'gelernt' ? HAK : d.s === 'pause' ? PAU : ''}</i>${L[i]}</span>`).join('')}</div>`;
}
function kalender(s){
  const m = S.mon || 0, h = heute(), a = h.split('-').map(Number), d0 = new Date(Date.UTC(a[0], a[1] - 1 + m, 1)), n = new Date(Date.UTC(a[0], a[1] + m, 0)).getUTCDate(), leer = (d0.getUTCDay() + 6) % 7, log = lernlog(), pau = new Set(s.pausen), erst = Object.keys(log).sort()[0] || h, mk = d0.toISOString().slice(0, 7);
  const zu = k => k > h ? '' : log[k] && log[k].n >= Serie.MIN ? 'gelernt' : pau.has(k) ? 'pause' : '', kk = t => Serie.key(Serie.num(mk + '-01') + t);
  let z = '<i></i>'.repeat(leer), zahl = 0;
  for(let t = 0; t < n; t++){ const k = kk(t), v = zu(k), sp = (leer + t) % 7; if(v === 'gelernt') zahl++; z += `<span class="${v}${k === h ? ' heut' : ''}${v && zu(kk(t - 1)) && sp ? ' li' : ''}${v && zu(kk(t + 1)) && sp < 6 && kk(t + 1).slice(0, 7) === mk ? ' re' : ''}"><b>${t + 1}</b></span>`; }
  return `<div class="kal"><div class="kalh"><button data-act="mon" data-n="-1" aria-label="Voriger Monat" ${mk <= erst.slice(0, 7) ? 'disabled' : ''}>‹</button><b>${d0.toLocaleDateString('de-AT', {month:'long', year:'numeric', timeZone:'UTC'})}</b><button data-act="mon" data-n="1" aria-label="Nächster Monat" ${m >= 0 ? 'disabled' : ''}>›</button></div><div class="kalt" aria-hidden="true">${['Mo','Di','Mi','Do','Fr','Sa','So'].map(x => `<em>${x}</em>`).join('')}</div><div class="kalt" role="img" aria-label="${tageWort(zahl)} in diesem Monat">${z}</div><p class="kall"><span class="l1"></span>gelernt<span class="l2"></span>Pausentag</p></div>`;
}
function ring(n, z){
  const C = 2 * Math.PI * 24, f = Math.min(1, n / z), voll = n >= z;
  return `<svg class="zring" width="64" height="64" viewBox="0 0 60 60" role="img" aria-label="Heute ${n} von ${z}"><circle cx="30" cy="30" r="24" fill="none" stroke="var(--line)" stroke-width="6"/>${n ? `<circle cx="30" cy="30" r="24" fill="none" stroke="${voll ? 'var(--ok)' : 'var(--acc)'}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 30 30)"/>` : ''}${voll ? '<path d="M21 31l6.5 6.5L40 24" fill="none" stroke="var(--ok)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' : `<text x="30" y="31" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="700" fill="var(--ink)">${n}</text>`}</svg>`;
}
/* Lexi mit der Ausstattung seiner Laufbahn */
function lexiR(mood, cls, r){
  if(r === undefined) r = belohn().r;
  const D = '#14213D'; let a = '';
  if(r >= 1) a += '<g transform="translate(20 -14) rotate(-24 186 78)"><rect x="150" y="70" width="58" height="9" rx="2" fill="#F2B632"/><path d="M150 70l-14 4.5 14 4.5z" fill="#F6DDB5"/><path d="M141 73l-5 1.5 5 1.5z" fill="' + D + '"/><rect x="203" y="70" width="9" height="9" rx="2" fill="#E98A93"/></g>';
  if(r >= 3) a += '<g fill="none" stroke="' + D + '" stroke-width="4.5"><circle cx="88" cy="112" r="24"/><circle cx="152" cy="112" r="24"/><path d="M112 110q8 -5 16 0M64 108l-20 -5M176 108l20 -5" stroke-linecap="round"/></g>';
  if(r >= 5) a += '<g><path d="M22 206v-8q0 -5 5 -5h16q5 0 5 5v8" fill="none" stroke="#5A3517" stroke-width="5"/><rect x="0" y="205" width="70" height="44" rx="6" fill="#8A5527"/><path d="M0 222h70" stroke="#5A3517" stroke-width="3"/><rect x="29" y="217" width="12" height="11" rx="2" fill="#E3B04B"/></g>';
  if(r >= 7) a += '<g transform="translate(-10 1)"><path d="M106 196l6 12M126 196l-6 12" stroke="#2457D6" stroke-width="3"/><rect x="101" y="207" width="31" height="23" rx="3" fill="#fff" stroke="' + D + '" stroke-width="2"/><circle cx="109.500" cy="216" r="4" fill="#E8782A"/><path d="M117 214h10M117 219h10M106 225h21" stroke="' + D + '" stroke-width="2" stroke-linecap="round"/></g>';
  if(r >= 8) a += '<g><path d="M74 40Q82 20 120 18Q158 20 166 40Q160 50 150 53H90Q80 50 74 40z" fill="#2F4A7D"/><path d="M76 42Q120 28 164 42" fill="none" stroke="#4C6BA6" stroke-width="2.500" stroke-linecap="round"/><path d="M89 50Q120 42 151 50V60Q120 53 89 60z" fill="#1B2B4B"/><path d="M88 59Q120 51 152 59Q147 73 120 73Q93 73 88 59z" fill="#0F1930"/><path d="M97 63Q120 57 143 63" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.500" stroke-linecap="round"/></g>';
  const orden = (x, b) => `<g><path d="M${x - 7} 208l7 15 7 -15z" fill="${b}"/><path d="M${x - 2} 208l2 5 2 -5z" fill="#fff"/><circle cx="${x}" cy="229" r="7.500" fill="#E3B04B" stroke="#8F6512" stroke-width="2"/><circle cx="${x}" cy="229" r="4" fill="#F6DD9A"/></g>`;
  if(r >= 11) a += orden(133, '#C0362C'); if(r >= 14) a += orden(151, '#2F4A7D');
  if(r >= 16) a += '<path d="M89 52Q120 44 151 52V60Q120 53 89 60z" fill="#E3B04B"/><path d="M90 61Q95 71 120 71Q145 71 150 61" fill="none" stroke="#E3B04B" stroke-width="3" stroke-linecap="round"/>';
  return LX.svg(mood, cls).replace(/<\/svg>$/, a + '</svg>');
}

/* ---------- Was fehlt bis zum nächsten Dienstgrad? ---------- */
const frWort = n => n === 1 ? 'eine Frage' : n + ' Fragen';
/* Prüfung, die jetzt ansteht: Lernstand reicht, bestanden ist sie noch nicht. Wer einmal angetreten ist, bleibt zugelassen. */
function pruefBereit(){ const b = belohn(), p = Serie.offenePruefung(b.p); return p && b.r === p.ab - 1 && (b.v[p.id] || Serie.stand(alleQ(), hist()) >= Serie.LAUFBAHN[p.ab][0]) ? p : null; }
function naechsteStufe(ohneKnopf){
  const pb = pruefBereit(), pn = Serie.offenePruefung(belohn().p);
  if(pb){ const zu = belohn().v[pb.id] === heute();
    return `<div class="nst"><div class="nsh"><b>${Serie.LAUFBAHN[pb.ab - 1][1]}</b><span>Nächster: ${Serie.LAUFBAHN[pb.ab][1]}</span></div><div class="track"><i style="width:100%"></i></div><p><b>${pb.name}-Prüfung${zu ? ' morgen wieder möglich' : ' ist offen'}</b></p></div>`; }
  const r = belohn().r, L = Serie.LAUFBAHN, nx = Serie.naechster(alleQ(), hist(), r);
  if(!nx) return `<div class="nst"><div class="nsh"><b>${L[r][1]}</b><span>Höchster Dienstgrad</span></div></div>`;
  return `<div class="nst"><div class="nsh"><b>${L[r][1]}</b><span>Nächster: ${nx.name}</span></div><div class="track" role="img" aria-label="${Math.round(nx.f)} Prozent des Weges zum Dienstgrad ${nx.name}"><i style="width:${nx.f}%"></i></div><p>Dir ${nx.fehlt === 1 ? "fehlt" : "fehlen"} <b>${frWort(nx.fehlt)} mit 4 Punkten</b>${pn && r === pn.ab - 1 ? ` bis zur ${pn.name}-Prüfung` : ''}${schwerHinweis(nx)}.</p></div>`;
}
/* Ohne schwere Fragen ist der höchste Dienstgrad nicht erreichbar */
function schwerHinweis(nx){ const max = alleQ().filter(visibleQ).length / alleQ().length * 100; return nx.pc > max ? '. Dafür brauchst du auch die schweren Fragen' : ''; }

/* ---------- Startseite: Karte „Heute“ ---------- */
function bereichVon(){ const m = {}; groupsOf(S.data).forEach((g, i) => g.ps.forEach(p => p.q.forEach(q => { m[q.id] = i; }))); return q => m[q.id]; }
function rundeN(){ const z = SET.ziel || 10, n = heuteN(), s = serieJetzt(); if(s.status === 'rueckkehr' && SET.ziel) return Math.min(z, Math.max(1, s.rest)); return n >= z ? 5 : z - n; }
function rundeQ(){ const t = lerntag(), schon = new Set(t.k === heute() ? t.ids : []), al = alleQ().filter(visibleQ), frisch = al.filter(q => !schon.has(q.id)), vis = frisch.length ? frisch : al, pof = new Map(); S.data.paragrafen.forEach(p => p.q.forEach(q => pof.set(q.id, p))); return Serie.runde(vis, hist(), heute(), rundeN(), q => S.sel.has(pof.get(q.id).n), bereichVon()).map(q => ({q, p:pof.get(q.id)})); }
function heuteKarte(){
  const z = SET.ziel, n = heuteN(), s = serieJetzt(), qs = rundeQ(), H = hist(), w = qs.filter(x => Serie.stufe(H[x.q.id]) > 0).length;
  const mix = qs.length ? (w === qs.length ? 'Zum Wiederholen' : w ? `${w} zum Wiederholen, ${qs.length - w} neu` : 'Neue Fragen') : 'Alles gefestigt. Heute ist nichts fällig.';
  const btn = `<button class="btn ${pruefBereit() && belohn().v[pruefBereit().id] !== heute() || z && n >= z && s.status !== 'rueckkehr' ? 'soft' : ''}" data-act="heute-start" ${qs.length ? '' : 'disabled'}>${!qs.length ? 'Nichts fällig' : z && n >= z && s.status !== 'rueckkehr' ? 'Noch ' + qs.length + ' Fragen' : 'Weiter lernen · ' + qs.length + (qs.length === 1 ? ' Frage' : ' Fragen')}</button><p class="hmix">${mix}</p>`;
  if(!z) return `<div class="sec"><span>Heute</span><button class="lnk" data-act="erfolge">Erfolge ›</button></div><div class="card heute">${pzStart() ? '' : naechsteStufe()}${btn}</div>`;
  let t, x;
  if(s.status === 'rueckkehr'){ t = 'Schön, dass du da bist'; x = `Deine Serie wartet bei ${tageWort(s.len)}. ${s.rest === 1 ? 'Eine Aufgabe' : 'Noch ' + s.rest + ' Aufgaben'} heute, dann geht sie weiter.`; }
  else if(n >= z){ t = 'Tagesziel geschafft'; x = `${n} Aufgaben heute.`; }
  else { t = n ? `Noch ${z - n} bis zum Tagesziel` : `Heute ${z} Aufgaben`; x = n >= Serie.MIN ? 'Der heutige Tag zählt schon für die Serie.' : s.status === 'neu' ? 'Ab 3 Aufgaben beginnt heute deine Serie.' : `Ab ${Serie.MIN} Aufgaben zählt der Tag für die Serie.`; }
  const fr = s.status === 'rueckkehr' ? 'pausiert' : s.len ? (s.frei ? `${s.frei} ${s.frei === 1 ? 'Pausentag' : 'Pausentage'} frei` : 'keine Pausentage mehr') : (s.best ? 'Rekord ' + tageWort(s.best) : '2 Pausentage pro Woche');
  return `<div class="sec"><span>Heute</span><button class="lnk" data-act="erfolge">Erfolge ›</button></div><div class="card heute"><div class="hk">${ring(n, z)}<div><b>${t}</b><span>${x}</span></div></div>
    ${serieBlock(s, fr, pzHinweis())}${wochenTage(s)}${pzStart() ? '' : naechsteStufe()}${btn}</div>`;
}
/* ---------- Zeile nach „Prüfen“ und Block am Ende ---------- */
function heuteZeile(){
  const z = SET.ziel; if(!z) return ''; const n = heuteN(), e = S.er || {}, s = serieJetzt();
  if(e.serie && n === Serie.MIN && s.status === 'heute') return `<div class="hz feuz" role="status">${feuer(s.len, true, 64)}<span>${s.len === 1 ? 'Dein Feuer brennt. Tag 1 deiner Serie.' : `Dein Feuer wächst: ${s.len} Tage in Serie.`}</span></div>`;
  return `<div class="hz ${n >= z ? 'voll' : ''}"><span class="hzb"><i style="width:${Math.min(100, n / z * 100)}%"></i></span><span>${n >= z ? (n === z && e.ziel ? 'Tagesziel geschafft' : n + ' Aufgaben heute') : 'Heute ' + n + ' von ' + z}</span></div>`;
}
function ertrag(){
  const e = S.er; if(!e) return ''; const z = SET.ziel, s = serieJetzt(), row = (ic, b, x) => `<div class="er"><span class="eic">${ic}</span><span><b>${b}</b><small>${x}</small></span></div>`; let h = '';
  if(e.rang) h += row(lexiR('happy', '', e.rang), `Lexi ist jetzt ${Serie.LAUFBAHN[e.rang][1]}`, zubText(e.rang) || `Dienstgrad ${e.rang + 1} von ${Serie.LAUFBAHN.length}`);
  if(z) h += row(ring(heuteN(), z), heuteN() >= z ? 'Tagesziel geschafft' : `Noch ${z - heuteN()} bis zum Tagesziel`, s.status === 'rueckkehr' ? `Noch ${s.rest}, dann geht deine Serie bei ${tageWort(s.len)} weiter.` : e.rueck ? `Deine Serie geht weiter: ${tageWort(s.len)}.` : s.status === 'heute' ? `${heuteN()} Aufgaben heute` : `Noch ${s.rest}, dann zählt der Tag für die Serie.`);
  if(z && s.status === 'heute') h += row(feuer(s.len, true, 52), s.len === 1 ? 'Tag 1 deiner Serie' : `${s.len} Tage in Serie`, s.len === s.best && s.len > 3 ? 'Das ist dein Rekord' : 'Rekord: ' + tageWort(s.best));
  const sg = e.siegel.slice().sort((a, b) => b.v - a.v);
  sg.slice(0, 3).forEach(x => { h += row(siegelSvg(x.v, 40), `${esc(x.label)} hat jetzt ${MET[x.v]}`, esc(x.title)); });
  if(sg.length > 3) h += `<p class="hmix">und ${sg.length - 3} weitere Siegel</p>`;
  const nx = Serie.naechster(alleQ(), hist(), belohn().r); if(nx) h += `<div class="er"><div class="ern">${naechsteStufe()}</div></div>`;
  e.abz.forEach(id => { const a = ABZ.find(x => x[0] === id); h += row('<svg width="34" height="34" viewBox="0 0 34 34"><path d="M10 3h14v13l-7 5-7-5z" fill="var(--acc)"/><circle cx="17" cy="24" r="8" fill="#D29A1E"/></svg>', 'Abzeichen: ' + a[1], a[2]); });
  return h ? `<div class="sec"><span>Heute</span></div><div class="card erb">${h}</div>` : '';
}
function zeigeRang(){ const e = S.er; if(!e || !e.rang || e.gezeigt) return; e.gezeigt = true; setTimeout(() => { if(['result','cardsdone','start'].includes(S.view) && !S.sheet && !S.pop && S.tour === null) openSheet({kind:'rang', r:e.rang}, '#sheet .btn'); }, 500); }
const zubText = r => { const z = ZUB.find(x => x[0] === r); return z ? `Lexi bekommt dafür ${z[1]}.` : ''; };
/* Beförderungstexte: ironisch, nur mit bekannten Klischees (Kottan, Donut, Beamtenmikado, Amtsschimmel, Formulare, Paragrafenreiter, Büroschlaf, Titel, Mittagessen, Ärmelschoner, Peter-Prinzip, Sesselkleber). Ohne passendes Klischee: Glückwünsche. */
const BEF_TEXT = [
  "",
  "„Inspektor gibt’s kan!“, heißt es bei Kottan. Ab heute schon. Lexi besteht auf die volle Anrede, auch zu Hause.",
  "Zum neuen Dienstgrad gehört laut Film und Fernsehen ein Donut. Lexi hat sicherheitshalber das ganze Revier versorgt. Also sich selbst.",
  "Er führt jetzt die Gruppe beim Beamtenmikado an. Wer sich zuerst bewegt, hat verloren. Lexi ist seit Dienstag ungeschlagen.",
  "Der Amtsschimmel wiehert vor Freude, und zwar im ganzen Bezirk. Eine Beschwerde wegen Lärms ist eingelangt und liegt gut.",
  "Für die Freude über diese Beförderung gibt es ein eigenes Formular. Die Beilage dazu beantragt man mit einem anderen Formular.",
  "Der Paragrafenreiter sattelt auf. Diese Glückwunschkarte hat er bereits beanstandet: Es fehlt die Fundstelle.",
  "Büroschlaf? Niemals. Ein Chefinspektor prüft die Aktenlage mit geschlossenen Augen. Bitte leise gratulieren.",
  "In Österreich ersetzt ein schöner Titel bekanntlich die Gehaltserhöhung. Lexi ist damit ab sofort unermesslich reich.",
  "Der Dienstplan steht: am Vormittag auf das Mittagessen warten, am Nachmittag davon erholen. Dazwischen herrscht Hochbetrieb.",
  "Die Ärmelschoner sind jetzt maßgeschneidert. Bei so vielen Unterschriften gilt das als Schutzausrüstung.",
  "Major, genau wie Kottan. Wer ihn jetzt noch mit Inspektor anredet, kennt die Antwort: „Inspektor gibt’s kan!“",
  "Laut Peter-Prinzip wird jeder befördert, bis er überfordert ist. Lexi wartet noch darauf und bestellt inzwischen eine längere Karriereleiter.",
  "Achtung, Sesselkleber! Dieses Büro räumt Lexi freiwillig, sobald die nächste Eiszeit vorbei ist.",
  "Herzlichen Glückwunsch zum Brigadier! Wir gratulieren so feierlich, dass sogar der Drucker kurz strammsteht.",
  "Wir gratulieren in aller Form! Blaskapelle, roten Teppich und Feuerwerk denkst du dir bitte dazu.",
  "Allerherzlichste Gratulation, Herr General! Wir verneigen uns so tief, dass wir gleich den Boden mitprüfen."
];
function renderRang(root, sh){
  const L = Serie.LAUFBAHN[sh.r][1], W = BEF_TEXT[sh.r];
  root.innerHTML = `<div class="dim" data-act="close-sheet"></div><div class="dlg rgd" role="dialog" aria-modal="true" aria-label="Beförderung">${sh.pr ? `<div class="conf" aria-hidden="true">${Array.from({length:22}, (_, i) => `<i style="left:${2 + i * 4.4}%;background:${['#2457D6','#F2A93B','#FF8FA3','#4CC38A','#E8782A'][i % 5]};animation-delay:${(i % 7) * .16}s"></i>`).join('')}</div>` : ''}${lexiR('happy', 'tap', sh.r)}<h3>Lexi ist jetzt ${L}</h3>${sh.pr ? `<p style="margin-bottom:6px;color:var(--ink);font-weight:600">${pzDef(sh.pr).name}-Prüfung bestanden</p>` : ''}<p class="bft">${W}</p>${zubText(sh.r) ? `<p>${zubText(sh.r)}</p>` : ''}${naechsteStufe(true) + '<button class="btn" data-act="close-sheet">Weiter</button>'}</div>`;
}
/* ---------- Statistik › Erfolge ---------- */
function statSeg(){ return `<div class="seg" role="group" style="margin:12px 0 4px">${[['l','Lernstand'],['e','Erfolge']].map(o => `<button class="${(S.sv || 'l') === o[0] ? 'on' : ''}" data-act="sv" data-v="${o[0]}" aria-pressed="${(S.sv || 'l') === o[0]}">${o[1]}</button>`).join('')}</div>`; }
function renderErfolge(){
  const s = serieJetzt(), b = belohn(), pc = Serie.stand(alleQ(), hist()), L = Serie.LAUFBAHN, c = [1,2,3].map(v => S.data.paragrafen.filter(p => b.s[p.n] === v).length);
  const zn = ZUB.find(x => x[0] > b.r);
  $('#app').innerHTML = `${header('Deine Erfolge')}${statSeg()}
    <div class="sec"><span>Serie</span></div><div class="card heute">${serieBlock(s, s.len === s.best && s.len > 3 ? 'Das ist dein Rekord' : 'Rekord: ' + tageWort(s.best))}<div class="k3"><span><b>${s.best}</b>Rekord</span><span><b>${s.tage}</b>Lerntage gesamt</span><span><b>${s.frei}</b>Pausentage frei</span></div>${kalender(s)}${feuerLeiste(s.len)}</div>
    <div class="sec"><span>Lexis Laufbahn</span></div><div class="card"><div class="lfb"><div class="lfl">${lexiR('normal', '')}</div><div><b>${L[b.r][1]}</b><span>Dienstgrad ${b.r + 1} von ${L.length}, Gruppe ${Serie.gruppeVon(b.r)}</span><span>Lernstand ${Math.floor(pc)} %</span>${zn ? `<span>Nächstes Zubehör als ${L[zn[0]][1]}</span>` : ''}</div></div>${naechsteStufe()}
      <details class="alle"><summary>Alle Dienstgrade</summary><ol>${L.map((x, i) => (Serie.PRUEF.filter(p => p.ab === i).map(p => `<li class="prf"><span>${p.name}-Prüfung</span><small>${b.p[p.id] ? 'bestanden' : p.stufe}</small></li>`).join('')) + `<li class="${i < b.r ? 'war' : i === b.r ? 'ist' : ''}"><span>${x[1]}</span><small>${i === b.r ? 'jetzt' : i < b.r ? 'erreicht' : 'ab ' + x[0] + ' %'}</small></li>`).join('')}</ol></details></div>
    ${pzListe()}
    <div class="sec"><span>Siegel</span><span class="leg">${[1,2,3].map(v => siegelSvg(v, 18) + c[v - 1]).join(' ')}</span></div>
    <div class="card" style="padding-top:4px">${groupsOf(S.data).map(g => `<div class="sgt">${esc(g.name)}</div><div class="sgg">${g.ps.map(p => `<span>${siegelSvg(b.s[p.n] || 0, 38)}<small>${esc(p.label.replace(/^§\s*/, ''))}</small></span>`).join('')}</div>`).join('')}
      <p class="hint" style="margin-top:12px">Bronze: jede leichte und mittlere Frage des Themas einmal voll richtig. Silber: frühestens am nächsten Tag noch einmal. Gold: frühestens eine Woche später noch einmal. Ein Siegel bleibt dir.</p></div>
    <div class="sec"><span>Abzeichen · ${ABZ.filter(a => b.a[a[0]]).length} von ${ABZ.length}</span></div><div class="card" style="padding:4px 14px">${ABZ.map(a => `<div class="abz ${b.a[a[0]] ? 'da' : ''}"><i aria-hidden="true">${b.a[a[0]] ? '✓' : ''}</i><span><b>${a[1]}</b><small>${a[2]}</small></span></div>`).join('')}</div>`;
  setDock(tabbar());
}
/* ---------- Einstellungen › Tagesziel ---------- */
function zielSeite(back, seg){
  const Z = {5:'Für volle Tage, gut zum Dranbleiben.', 10:'Empfohlen. Ein guter Alltagswert.', 20:'Für die Wochen vor der Prüfung.', 0:'Kein Ziel und keine Serie. Siegel und Laufbahn bleiben.'};
  return back('Einstellungen') + `<div class="top"><h1>Tagesziel und Serie</h1></div><div class="sl">Aufgaben pro Tag</div>${seg('set-ziel', String(SET.ziel), [['5','5'],['10','10'],['20','20'],['0','Aus']])}<p class="hint">${Z[SET.ziel]}</p>
    <div class="sl">So funktioniert es</div><div class="card regeln"><p><b>Aufgabe</b> Eine geprüfte Frage oder eine bewertete Karte. Jede zählt pro Tag einmal, auch wenn sie falsch war.</p><p><b>Serie</b> Ab 3 Aufgaben zählt der Tag. Der Tag endet um 3 Uhr früh.</p><p><b>Pausentage</b> Zwei Tage pro Woche (Montag bis Sonntag) darfst du auslassen, ohne etwas zu tun.</p><p><b>Rückkehr</b> Warst du länger weg, bis zu 7 Tage, setzt du die Serie mit dem doppelten Tagesziel fort.</p></div>`;
}
const ACT_NEU = {
  'heute-start'(){ erNeu(); startRun(rundeQ(), null, false); },
  erfolge(){ S.view = 'stats'; S.sv = 'e'; render(); },
  sv(b){ S.sv = b.dataset.v; S.mon = 0; render(); },
  mon(b){ S.mon = Math.min(0, (S.mon || 0) + (+b.dataset.n)); render(true); },
  'set-ziel'(b){ saveSet({ziel:+b.dataset.v}); render(true); },
};
