/* Prüfungen: Ankündigung, Zulassung, Prüfungsraum, Zeugnis. Nutzt die Helfer aus index.html und serie_ui.js.
   Laufende Prüfung: rt.pr = {id, q:[Fragen-ID], o:[Reihenfolge], a:[{Aussage: 0|1}], m:[vorgemerkt], i, ende} */
'use strict';
const PZ_MIN = 30;   // Minuten je Prüfung
const pzDef = id => Serie.PRUEF.find(p => p.id === id);
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const pzDatum = k => new Date(k + 'T12:00').toLocaleDateString('de-AT', {day:'numeric', month:'long', year:'numeric'});
const pzGrenze = () => fmtNum(grades()[3]);
const alleP = () => { const m = new Map(); S.data.paragrafen.forEach(p => p.q.forEach(q => m.set(q.id, {q, p}))); return m; };
function pzLaden(){
  const r = store.get('rt.pr', null), n = r && Array.isArray(r.q) ? r.q.length : 0;
  if(!n || !pzDef(r.id) || typeof r.ende !== 'number' || ![r.o, r.a, r.m].every(x => Array.isArray(x) && x.length === n)) return null;
  const m = alleP(); if(!r.q.every(id => m.has(id)) || !r.o.every(o => Array.isArray(o) && [...o].sort().join() === '0,1,2,3') || !r.a.every(a => a && typeof a === 'object')) return null;
  r.i = Number.isInteger(r.i) && r.i >= 0 && r.i < n ? r.i : 0;
  r.items = r.q.map(id => m.get(id)); return r;
}
const pzSpeichern = () => { const r = S.pz; store.set('rt.pr', {id:r.id, q:r.q, o:r.o, a:r.a, m:r.m, i:r.i, ende:r.ende}); };
const pzZahl = a => Object.keys(a).length;
const pzPick = a => new Map(Object.keys(a).map(k => [+k, !!a[k]]));

/* ---------- Ankündigung auf der Startseite ---------- */
function pzKarte(){
  const lauf = pzLaden(), b = belohn(), pb = pruefBereit();
  if(lauf){ const um = lauf.ende <= Date.now(), p = pzDef(lauf.id); return pzK(p, um ? 'Die Zeit ist um' : 'Prüfung läuft', um ? 'Dein Bogen ist abgegeben.' : `Noch <span id="pzt">${mmss(lauf.ende - Date.now())}</span> Minuten. Die Uhr läuft weiter.`, `<button class="pzb" data-act="pz-weiter">${um ? 'Ergebnis ansehen' : 'Zurück in den Prüfungsraum'}</button>`); }
  if(pb){ const zu = b.v[pb.id] === heute();
    return zu ? pzK(pb, 'Nächster Antritt morgen', 'Die Zulassung bleibt dir. Bis dahin hilft Üben.', '')
      : pzK(pb, b.v[pb.id] ? 'Neuer Antritt möglich' : 'Du bist zugelassen', `${groupsOf(S.data).length * 2} Fragen, ${PZ_MIN} Minuten, danach ${Serie.LAUFBAHN[pb.ab][1]}.`, '<button class="pzb" data-act="pruef">Zum Prüfungsraum</button>'); }
  return '';
}
/* Hinweis im Serien-Block, solange die nächste Prüfung noch nicht offen ist */
function pzHinweis(){ const b = belohn(), p = Serie.offenePruefung(b.p); if(!p || pzStart() || b.r !== p.ab - 1) return ''; const x = Serie.naechster(alleQ(), hist(), b.r).fehlt; return `<span class="pzhw">${p.name}-Prüfung in Sicht: noch ${frWort(x)}</span>`; }
const pzK = (p, t, x, unten) => `<section class="pzk" aria-label="${p.name}-Prüfung"><div class="pzkh"><strong>${p.name}</strong><div><b>${t}</b><p>${x}</p></div></div>${unten}</section>`;
const pzStart = () => !!pzKarte();

/* ---------- Zulassung: erscheint einmal, sobald der Lernstand reicht ---------- */
function zeigeZulassung(){
  const p = pruefBereit(), b = belohn(); if(!p || b.z[p.id] || b.v[p.id]) return;
  setTimeout(() => { if(S.view !== 'start' || S.sheet || S.pop || S.tour !== null || belohn().z[p.id]) return; const c = belohn(); c.z[p.id] = heute(); store.set('rt.bel', c); openSheet({kind:'zul', id:p.id}, '#sheet h2'); }, 600);
}
const pzFakten = p => `<dl class="pzf"><div><dt>Umfang</dt><dd>${groupsOf(S.data).length * 2} Fragen, 2 aus jedem Bereich</dd></div><div><dt>Schwierigkeit</dt><dd>${p.stufe}</dd></div><div><dt>Zeit</dt><dd>${PZ_MIN} Minuten</dd></div><div><dt>Bestanden</dt><dd>ab ${pzGrenze()} % der Punkte</dd></div><div><dt>Antritt</dt><dd>einmal pro Tag</dd></div></dl>`;
function renderZul(root, sh){
  const p = pzDef(sh.id);
  root.innerHTML = `<div class="pzo" role="dialog" aria-modal="true" aria-labelledby="zult"><div class="pzblatt auf"><p class="pzabs">LexCoach, ${pzDatum(heute())}</p><h2 id="zult" tabindex="-1">Zulassung zur <span>${p.name}-Prüfung</span></h2><p class="pztext">Du hast genug gelernt. Ab heute darfst du antreten. Bestehst du, wird Lexi vom ${Serie.LAUFBAHN[p.ab - 1][1]} zum ${Serie.LAUFBAHN[p.ab][1]} befördert.</p>${pzFakten(p)}<button class="pzb" data-act="pruef">Zum Prüfungsraum</button><button class="pzb hell" data-act="close-sheet">Später antreten</button></div></div>`;
}

/* ---------- Vorraum ---------- */
function renderPzVor(){
  const p = pruefBereit(); if(!p){ S.view = 'start'; return renderStart(); }
  const H = hist();
  $('#app').innerHTML = `<div class="pzkopf"><button class="pzz" data-act="pz-raus">Zurück</button></div><h1 class="pzh1">${p.name}-Prüfung</h1><p class="pztext">Im Prüfungsraum ist es still: keine Hilfe, keine Lösungen zwischendurch, kein Lexi. Das Ergebnis siehst du nach der Abgabe.</p>
    ${pzFakten(p)}
    <h2 class="pzh2">So wird gewertet</h2><p class="pztext">Jede Frage hat vier Aussagen. Richtig angekreuzt bringt 1 Punkt, falsch angekreuzt kostet 1 Punkt, leer zählt 0. Weniger als 0 gibt es bei keiner Frage.</p>
    <h2 class="pzh2">Dein Lernstand je Bereich</h2><div class="pzbe">${groupsOf(S.data).map(g => { const v = Math.round(Serie.stand(g.ps.flatMap(x => x.q), H)); return `<div><span>${esc(g.name)}</span><i><b style="width:${v}%"></b></i><em>${v} %</em></div>`; }).join('')}</div>
    <p class="pzklein">Mit dem Start gilt die Prüfung als angetreten. Du kannst den Raum verlassen und zurückkommen, die Uhr läuft dabei weiter.</p>`;
  setDock('<div class="pzdock"><button class="pzb" data-act="pz-los">Prüfung beginnen</button></div>');
}
function pzLos(){
  if(S.view !== 'pzvor' || !pruefBereit() || belohn().v[pruefBereit().id] === heute()) return;
  if(SET.rm || matchMedia('(prefers-reduced-motion:reduce)').matches) return pzBeginn();
  S.view = 'pzein'; render(); let n = 3; const t = setInterval(() => { if(S.view !== 'pzein'){ clearInterval(t); return; } n--; if(n){ $('#pzn').textContent = n; } else { clearInterval(t); pzBeginn(); } }, 800);
}
function renderPzEin(){ $('#app').innerHTML = '<div class="pzein" role="status"><p>Der Bogen wird ausgeteilt</p><b id="pzn">3</b></div>'; setDock(''); }
function pzBeginn(){
  const p = pruefBereit(), it = Serie.pruefung(groupsOf(S.data).map(g => g.ps.flatMap(x => x.q)), p.lv, shuffle), b = belohn();
  b.v[p.id] = heute(); store.set('rt.bel', b);
  S.pz = {id:p.id, q:it.map(q => q.id), o:it.map(() => shuffle([0,1,2,3])), a:it.map(() => ({})), m:it.map(() => 0), i:0, ende:Date.now() + PZ_MIN * 6e4};
  pzSpeichern(); S.pz = pzLaden(); S.view = 'pz'; render();
}

/* ---------- Prüfungsraum ---------- */
const bereichName = n => { const g = groupsOf(S.data).find(g => g.ps.some(p => p.n === n)); return g ? g.name : ''; };
function pzNr(r){
  return r.items.map((x, i) => { const k = pzZahl(r.a[i]), f = r.erg; const z = f ? (f.p[i] === 4 ? 'voll' : f.p[i] ? 'teil' : '') : k === 4 ? 'voll' : k ? 'teil' : '';
    return `<button class="${z}${r.m[i] && !f ? ' vm' : ''}" data-act="pz-zu" data-i="${i}" ${i === r.i && S.view === 'pz' ? 'aria-current="true"' : ''} aria-label="Frage ${i + 1}, ${f ? punkte(f.p[i]) : k === 4 ? 'beantwortet' : k ? k + ' von 4 angekreuzt' : 'offen'}${r.m[i] && !f ? ', vorgemerkt' : ''}">${i + 1}</button>`; }).join('');
}
function renderPz(){
  const r = S.pz, f = r.erg, it = r.items[r.i], q = it.q, a = r.a[r.i], n = r.items.length;
  $('#app').innerHTML = `<header class="pzleiste"><div><b>${pzDef(r.id).name}-Prüfung</b>${f ? '<span>Durchsicht</span>' : `<button class="pzz" data-act="pz-raus">Raum verlassen</button><time id="pzt" aria-label="Verbleibende Zeit">${mmss(r.ende - Date.now())}</time>`}</div><nav class="pznr" aria-label="Fragen">${pzNr(r)}</nav></header>
    <div class="pzbogen"><p class="pzabs">Frage ${r.i + 1} von ${n}, ${esc(bereichName(it.p.n))}${f ? `, ${esc(it.p.label)}` : ''}</p><h2 tabindex="-1">${esc(q.f)}</h2>
    <div class="pzsp"><span>Richtig</span><span>Falsch</span></div>
    ${r.o[r.i].map((idx, k) => { const s = q.s[idx], v = a[idx] === undefined ? undefined : !!a[idx], pt = stPts(s, v);
      const box = (w, l) => { const on = v === w; return `<button class="pzx${f && s.w === w ? ' lsg' : ''}" data-act="pz-x" data-i="${idx}" data-v="${w ? 1 : 0}" aria-pressed="${on}" aria-label="${l}: ${esc(s.t)}${f && s.w === w ? ' (Lösung)' : ''}" ${f ? 'disabled' : ''}><i></i></button>`; };
      return `<div class="pza"><b>${'ABCD'[k]}</b><p>${esc(s.t)}${f ? `<small>${pt > 0 ? '+1 Punkt' : pt < 0 ? '−1 Punkt' : 'leer, 0 Punkte'}${!s.w && s.k ? '. ' + esc(s.k) : ''}</small>` : ''}</p>${box(true, 'Richtig')}${box(false, 'Falsch')}</div>`; }).join('')}</div>
    ${f ? `<p class="pzklein">${punkte(f.p[r.i])} von 4. Umrandet ist die Lösung, das Kreuz ist deine Antwort. Fundstelle: ${esc(q.ref)}.</p>` : `<button class="pzvm" data-act="pz-vm" aria-pressed="${!!r.m[r.i]}"><i></i>Für später vormerken</button>`}`;
  const letzte = r.i === n - 1;
  setDock(`<div class="pzdock zwei"><button class="pzb hell" data-act="pz-zu" data-i="${r.i - 1}" ${r.i ? '' : 'disabled'}>Zurück</button>${letzte ? (f ? '<button class="pzb" data-act="pz-erg">Zum Ergebnis</button>' : '<button class="pzb" data-act="pz-ab">Zur Abgabe</button>') : `<button class="pzb" data-act="pz-zu" data-i="${r.i + 1}">Weiter</button>`}</div>`);
}
function renderPzAb(){
  const r = S.pz, off = r.a.filter(a => pzZahl(a) < 4).length, vm = r.m.filter(Boolean).length;
  $('#app').innerHTML = `<header class="pzleiste"><div><b>${pzDef(r.id).name}-Prüfung</b><time id="pzt" aria-label="Verbleibende Zeit">${mmss(r.ende - Date.now())}</time></div></header><h1 class="pzh1">Bogen abgeben?</h1><p class="pztext">${off ? `${off === 1 ? 'Eine Frage ist' : off + ' Fragen sind'} noch nicht ganz ausgefüllt.` : 'Alle Fragen sind ausgefüllt.'}${vm ? ` Du hast ${vm === 1 ? 'eine Frage' : vm + ' Fragen'} vorgemerkt.` : ''} Tippe auf eine Nummer, um zurückzugehen.</p>
    <div class="pznr gross">${pzNr(r)}</div><p class="pzleg"><i class="voll"></i>ausgefüllt<i class="teil"></i>teilweise<i></i>offen<i class="vm"></i>vorgemerkt</p>`;
  setDock('<div class="pzdock"><button class="pzb" data-act="pz-gib">Verbindlich abgeben</button></div>');
}
function pzAbgeben(){
  const r = S.pz; if(!r || r.erg) return; const p = pzDef(r.id), H = hist(); erNeu();
  const pp = r.items.map((x, i) => score(x.q, pzPick(r.a[i]))), pts = pp.reduce((a, b) => a + b, 0), mx = pp.length * 4, note = noteOf(pts, mx, grades()), ok = note <= 4, von = belohn().r;
  r.items.forEach((x, i) => { if(pzZahl(r.a[i])) H[x.q.id] = Serie.antwort(H[x.q.id], pp[i], heute()); }); store.set('rt.hist2', H);
  r.items.forEach((x, i) => { if(pzZahl(r.a[i])) zaehle(x.q.id); });
  const by = groupsOf(S.data).map(g => { const z = pp.filter((_, i) => g.ps.some(y => y.n === r.items[i].p.n)); return [g.name, z.reduce((a, b) => a + b, 0), z.length * 4]; });
  r.erg = {p:pp, pts, mx, note, ok, by, d:heute()};
  const list = klausuren(); list.unshift({id:Date.now() + '-pr', t:Date.now(), name:p.name + '-Prüfung', law:S.law, paras:[...new Set(r.items.map(x => x.p.n))], n:pp.length, pts, mx, pc:Math.round(pts / mx * 100), note}); store.set('rt.klausur', list.slice(0, 200));
  if(ok){ const b = belohn(); b.p[p.id] = heute(); b.q[p.id] = {p:pp, pts, mx, note, by, d:heute()}; store.set('rt.bel', b); if(note === 1) gibAbz('n1'); }
  pruefeBelohnung(); if(ok && belohn().r === von){ const c = belohn(); c.r = p.ab; store.set('rt.bel', c); S.er.rang = p.ab; }
  localStorage.removeItem('rt.pr'); S.view = 'pzres'; render();
}

/* ---------- Ergebnis und Zeugnis ---------- */
const pzRaster = (p, anim) => `<div class="pzra${anim ? ' anim' : ''}" role="img" aria-label="Punkte je Frage: ${p.join(', ')}">${p.map((v, i) => `<span style="--i:${i}">${[4,3,2,1].map(k => `<i class="${v >= k ? 'v' : ''}"></i>`).join('')}<em>${i + 1}</em></span>`).join('')}</div>`;
const pzBy = by => `<div class="pzbe">${by.map(x => `<div><span>${esc(x[0])}</span><i><b style="width:${Math.max(0, Math.min(100, x[1] / x[2] * 100))}%"></b></i><em>${+x[1]} von ${+x[2]}</em></div>`).join('')}</div>`;
const pzStempel = '<div class="pzst"><span>Bestanden</span></div>';
function renderPzRes(){
  const r = S.pz, e = r.erg, p = pzDef(r.id), min = Math.ceil(e.mx * grades()[3] / 100 - 1e-9);
  $('#app').innerHTML = `<div class="pzres"><p class="pzabs">${p.name}-Prüfung, ${pzDatum(e.d)}</p>${pzRaster(e.p, true)}
    <div class="pzurt"><h1 class="pzh1">${e.ok ? 'Bestanden' : 'Nicht bestanden'}</h1><p class="pzpk"><b>${e.pts}</b> von ${e.mx} Punkten${e.ok ? `, Note ${e.note} (${NOTEN[e.note - 1]})` : ''}</p>
    <p class="pztext">${e.ok ? `Lexi gehört jetzt zur Gruppe ${p.name}.` : `Für ein Bestehen brauchst du ${min} Punkte, es fehlen ${min - e.pts}. Morgen kannst du wieder antreten, die Zulassung bleibt dir.`}</p>
    <h2 class="pzh2">Nach Bereich</h2>${pzBy(e.by)}</div></div>`;
  setDock(`<div class="pzdock zwei"><button class="pzb hell" data-act="pz-durch">Durchsehen</button><button class="pzb" data-act="pz-fertig">${e.ok ? 'Zeugnis abholen' : 'Zur Startseite'}</button></div>`);
}
function renderZeug(root, sh){
  const p = pzDef(sh.id), e = belohn().q[sh.id]; if(!p || !e){ S.sheet = null; root.innerHTML = ''; setBg(false); return; }
  root.innerHTML = `<div class="pzo" role="dialog" aria-modal="true" aria-labelledby="zegt"><div class="pzblatt auf"><p class="pzabs">LexCoach, ${pzDatum(e.d)}</p><h2 id="zegt" tabindex="-1">Zeugnis <span>${p.name}-Prüfung</span></h2>${pzStempel}<p class="pzpk"><b>${e.pts}</b> von ${e.mx} Punkten, Note ${e.note} (${NOTEN[e.note - 1]})</p>${pzRaster(e.p)}${pzBy(e.by)}<p class="pzklein">Übungsprüfung in LexCoach, kein amtliches Zeugnis.</p><button class="pzb" data-act="${sh.neu ? 'pz-feier' : 'close-sheet'}">${sh.neu ? 'Zur Beförderung' : 'Schließen'}</button></div></div>`;
}
function pzListe(){
  const b = belohn(); return `<div class="sec"><span>Prüfungen</span></div>${Serie.PRUEF.map(p => { const e = b.q[p.id]; return `<section class="pzk zeile"><div class="pzkh"><strong>${p.name}</strong><div><b>${b.p[p.id] ? 'Bestanden' : 'Noch offen'}</b><p>${e ? `${pzDatum(e.d)}, Note ${e.note}` : b.p[p.id] ? pzDatum(b.p[p.id]) : `Vor dem ${Serie.LAUFBAHN[p.ab][1]}`}</p></div>${e ? `<button class="pzb hell" data-act="pz-zeug" data-id="${p.id}">Zeugnis</button>` : ''}</div></section>`; }).join('')}`;
}
Object.assign(ACT_NEU, {
  pruef(){ if(!pruefBereit()) return; if(S.sheet){ S.sheet = null; renderSheet(); setBg(false); } S.view = 'pzvor'; render(); },
  'pz-raus'(){ const l = S.view === 'pz'; S.view = 'start'; render(); if(l) toast('Die Uhr läuft weiter'); },
  'pz-los'(){ pzLos(); },
  'pz-weiter'(){ S.pz = pzLaden(); if(!S.pz){ localStorage.removeItem('rt.pr'); render(); return; } if(S.pz.ende <= Date.now()) pzAbgeben(); else { S.view = 'pz'; render(); } },
  'pz-zu'(b){ const r = S.pz, i = +b.dataset.i; if(i < 0 || i >= r.items.length) return; r.i = i; S.view = 'pz'; if(!r.erg) pzSpeichern(); render(); const h = $('#app h2'); if(h) h.focus({preventScroll:true}); },
  'pz-x'(b){ const r = S.pz, a = r.a[r.i], i = b.dataset.i, v = +b.dataset.v; if(r.erg) return; if(a[i] === v) delete a[i]; else a[i] = v; pzSpeichern(); b.closest('.pza').querySelectorAll('.pzx').forEach(x => x.setAttribute('aria-pressed', a[i] === +x.dataset.v)); $('.pznr').innerHTML = pzNr(r); },
  'pz-vm'(b){ const r = S.pz; r.m[r.i] = r.m[r.i] ? 0 : 1; pzSpeichern(); b.setAttribute('aria-pressed', !!r.m[r.i]); $('.pznr').innerHTML = pzNr(r); },
  'pz-ab'(){ S.view = 'pzab'; render(); },
  'pz-gib'(){ pzAbgeben(); },
  'pz-durch'(){ S.pz.i = 0; S.view = 'pz'; render(); },
  'pz-erg'(){ S.view = 'pzres'; render(); const e = $('.pzres'); if(e) e.classList.add('ruhig'); },
  'pz-fertig'(){ const r = S.pz; S.view = 'start'; render(); if(r.erg.ok) openSheet({kind:'zeug', id:r.id, neu:true}, '#sheet h2'); },
  'pz-feier'(){ const n = belohn().r; S.sheet = null; if(S.er) S.er.gezeigt = true; openSheet({kind:'rang', r:n, pr:S.pz ? S.pz.id : ''}, '#sheet .btn'); },
  'pz-zeug'(b){ openSheet({kind:'zeug', id:b.dataset.id}, '#sheet h2'); }
});
setInterval(() => {
  const t = $('#pzt'); if(!t) return; const im = S.view === 'pz' || S.view === 'pzab', r = im ? S.pz : pzLaden(); if(!r || r.erg) return; const rest = r.ende - Date.now();
  if(rest <= 0){ if(im){ if(S.sheet) return; toast('Die Zeit ist um. Dein Bogen ist abgegeben.'); pzAbgeben(); } else if(S.view === 'start' && !S.sheet) render(true); return; }
  t.textContent = mmss(rest); t.classList.toggle('knapp', rest < 3e5); if(im && rest < 3e5 && !r.w5){ r.w5 = 1; toast('Noch 5 Minuten'); }
}, 1000);
