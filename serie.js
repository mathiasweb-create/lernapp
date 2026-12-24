/* Tagesziel, Serie, Siegel und Laufbahn: reine Rechenregeln ohne Anzeige und ohne Speicherzugriff (Konzept Wunsch 60).
   Alle Tage sind Texte 'JJJJ-MM-TT'. Der Lerntag endet um 3 Uhr früh. */
(function(root){
'use strict';
const MIN = 3, PAUSEN = 2, RUECK = 7, IV = [0, 1, 7, 21];   // Serie ab 3 Aufgaben, 2 Pausentage je Woche, Rückkehr bis 7 verpasste Tage, Abstände der Wiederholung in Tagen
const p2 = n => String(n).padStart(2, '0');
function dayKey(ms){ const d = new Date(ms); if(d.getHours() < 3) d.setDate(d.getDate() - 1); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
const num = k => { const a = String(k).split('-').map(Number); return Math.round(Date.UTC(a[0], a[1] - 1, a[2]) / 864e5); };
const key = n => new Date(n * 864e5).toISOString().slice(0, 10);
const week = n => Math.floor((n + 3) / 7);   // Montag bis Sonntag (Tag 0 = Donnerstag, 1.1.1970)
const cnt = (log, n) => { const e = log[key(n)]; return e && e.n || 0; };

/* log: {Tag: {n: Aufgaben, z: 1 wenn Tagesziel erreicht, r: 1 wenn Rückkehr geschafft}} */
function serie(log, heute, ziel){
  const t = num(heute), days = Object.keys(log).filter(k => log[k].n >= MIN && num(k) <= t).map(num).sort((a, b) => a - b);
  let len = 0, best = 0, used = {}, prev = null, pausen = new Set();
  const gap = (from, to) => { const m = []; for(let i = from + 1; i < to; i++) m.push(i); return m; };
  const fits = ms => { const u = Object.assign({}, used); return ms.every(d => { const w = week(d); u[w] = (u[w] || 0) + 1; return u[w] <= PAUSEN; }); };
  const take = ms => ms.forEach(d => { const w = week(d); used[w] = (used[w] || 0) + 1; pausen.add(d); });
  const start = () => { len = 1; used = {}; };
  let status = 'neu', alt = 0;
  for(const d of days){
    if(prev === null) start();
    else {
      const ms = gap(prev, d);
      if(fits(ms)){ take(ms); len++; }
      else if(ms.length <= RUECK && log[key(d)].r){ take(ms); len++; }
      else { if(d === t && ms.length <= RUECK){ alt = len; } start(); }
    }
    best = Math.max(best, len); prev = d;
  }
  if(prev === t) status = alt ? 'rueckkehr' : 'heute';
  else if(prev !== null){
    const ms = gap(prev, t);
    if(fits(ms)){ take(ms); status = 'offen'; }
    else if(ms.length <= RUECK){ status = 'rueckkehr'; alt = len; }
    else { status = 'neu'; len = 0; }
  }
  const frei = Math.max(0, PAUSEN - (used[week(t)] || 0));
  const mo = t - ((t + 3) % 7 + 7) % 7;
  const woche = Array.from({length:7}, (_, i) => { const d = mo + i; return {d:key(d), heute:d === t, s: cnt(log, d) >= MIN ? 'gelernt' : d > t ? 'kommt' : d === t ? 'offen' : pausen.has(d) ? 'pause' : 'leer'}; });
  return {len: status === 'rueckkehr' ? alt : len, best, status, frei, woche, pausen:[...pausen].map(key), tage:days.length, rest: status === 'rueckkehr' ? Math.max(0, 2 * ziel - cnt(log, t)) : Math.max(0, MIN - cnt(log, t))};
}
/* Eine Aufgabe verbuchen. ids = heute schon gezählte Aufgaben. Gibt zurück, was neu erreicht wurde. */
function buche(log, tag, id, heute, ziel){
  if(tag.k !== heute){ tag.k = heute; tag.ids = []; }
  if(tag.ids.includes(id)) return {neu:false};
  const vor = serie(log, heute, ziel);
  tag.ids.push(id);
  const e = log[heute] || (log[heute] = {n:0}); e.n = tag.ids.length;
  const r = {neu:true};
  if(!e.z && ziel && e.n >= ziel){ e.z = 1; r.ziel = true; }
  if(vor.status === 'rueckkehr' && e.n >= 2 * (ziel || 5)){ e.r = 1; r.rueck = true; }
  if(e.n === MIN) r.serie = true;
  return r;
}
/* Stufe je Frage: 0 offen, 1 sitzt, 2 wiederholt, 3 gefestigt */
const stufe = h => !h ? 0 : (h.s === 0 || h.s === 1 || h.s === 2 || h.s === 3) ? h.s : (h.last >= 4 ? 1 : 0);
const faellig = (h, heute) => { const s = stufe(h); return s > 0 && (!h.t || !(num(heute) - num(h.t) < IV[s])); };
function antwort(h, pts, heute){
  const o = h || {n:0}; let s = stufe(o), t = o.t;
  if(pts >= 4){ if(s === 0){ s = 1; t = heute; } else if(faellig(o, heute)){ s = Math.min(3, s + 1); t = heute; } }
  else { s = Math.max(0, s - 1); t = heute; }
  const r = {last:pts, n:o.n + 1, s}; if(t) r.t = t; return r;
}
/* Siegel je Thema: 1 Bronze, 2 Silber, 3 Gold. Zählt leichte und mittlere Fragen; gibt es keine, alle. */
function siegel(qs, H){ let a = qs.filter(q => (q.lv || 2) < 3); if(!a.length) a = qs; return a.length ? Math.min(...a.map(q => stufe(H[q.id]))) : 0; }
/* Dienstgrade der Bundespolizei nach § 1 der Verordnung über das Führen von Dienstgraden im Exekutivdienst (RIS), ab Lernstand in Prozent */
const LAUFBAHN = [[0,'Aspirant'], [1,'Inspektor'], [5,'Revierinspektor'], [12,'Gruppeninspektor'], [17,'Bezirksinspektor'], [22,'Abteilungsinspektor'], [27,'Kontrollinspektor'], [32,'Chefinspektor'], [40,'Leutnant'], [45,'Oberleutnant'], [50,'Hauptmann'], [55,'Major'], [60,'Oberstleutnant'], [66,'Oberst'], [73,'Brigadier'], [80,'Generalmajor'], [90,'General']];
/* Vor dem Aufstieg in E2a und E1 steht eine Prüfung: zwei Fragen aus jedem Bereich, lv = Schwierigkeiten, ab = erster Dienstgrad der Gruppe */
const PRUEF = [{id:'e2a', name:'E2a', ab:4, lv:[1, 2], stufe:'leicht und mittel'}, {id:'e1', name:'E1', ab:8, lv:[2, 3], stufe:'mittel und schwer'}];
const gruppeVon = r => r >= 8 ? 'E1' : r >= 4 ? 'E2a' : r >= 1 ? 'E2b' : 'E2c';
const offenePruefung = best => PRUEF.find(p => !best[p.id]) || null;
/* bereiche: [[Frage, …], …], stufen: z. B. [1, 2] = je Bereich eine leichte und eine mittlere Frage. Fehlt eine Stufe, wird aus dem übrigen Bereich aufgefüllt. */
function pruefung(bereiche, stufen, mische){
  return bereiche.flatMap(qs => { const m = mische(qs), a = []; stufen.forEach(l => { const q = m.find(x => (x.lv || 2) === l && !a.includes(x)) || m.find(x => !a.includes(x)); if(q) a.push(q); }); return a; });
}
function stand(qs, H){ return qs.length ? qs.reduce((a, q) => a + stufe(H[q.id]), 0) / (3 * qs.length) * 100 : 0; }
const punkteQ = (qs, H) => qs.reduce((a, q) => a + stufe(H[q.id]), 0);
/* Was fehlt von Dienstgrad r bis zum nächsten? fehlt = Fragen mit 4 Punkten (jede hebt eine Frage um eine Stufe) */
function naechster(qs, H, r){
  const nx = LAUFBAHN[r + 1]; if(!nx || !qs.length) return null;
  const pt = pc => Math.ceil(pc * 3 * qs.length / 100 - 1e-9), hat = punkteQ(qs, H), von = pt(LAUFBAHN[r][0]), bis = pt(nx[0]);
  return {name:nx[1], pc:nx[0], fehlt:Math.max(1, bis - hat), f:Math.max(0, Math.min(100, (hat - von) / (bis - von) * 100))};
}
const rang = (pc, best) => { let r = 0; LAUFBAHN.forEach((x, i) => { if(pc >= x[0]) r = i; }); const p = offenePruefung(best || {}); return p ? Math.min(r, p.ab - 1) : r; };
/* Tagesrunde: höchstens die Hälfte (ohne neue Fragen: alles) fällige Wiederholungen, Rest neu; zuerst aus der Auswahl und immer aus dem Bereich, der bisher am wenigsten gelernt ist */
function runde(qs, H, heute, k, inSel, bereich){
  const due = qs.filter(q => faellig(H[q.id], heute)).sort((a, b) => ((H[a.id].t ? num(H[a.id].t) + IV[stufe(H[a.id])] : 0) - (H[b.id].t ? num(H[b.id].t) + IV[stufe(H[b.id])] : 0)));
  const neu = qs.filter(q => stufe(H[q.id]) === 0), sel = neu.filter(q => inSel(q)), rest = neu.filter(q => !inSel(q));
  const w = due.slice(0, Math.ceil(k / 2)), B = {}, b = q => B[bereich(q)];
  qs.forEach(q => { const g = bereich(q); B[g] = B[g] || {da:0, alle:0}; B[g].alle++; if(stufe(H[q.id])) B[g].da++; });
  const reihum = a => { a = a.slice(); const o = []; while(a.length && w.length + o.length < k){ let m = 0; a.forEach((q, i) => { if(b(q).da / b(q).alle < b(a[m]).da / b(a[m]).alle) m = i; }); b(a[m]).da++; o.push(a.splice(m, 1)[0]); } return o; };
  const n1 = reihum(sel), out = w.concat(n1, n1.length + w.length < k ? reihum(rest).slice(0, k - w.length - n1.length) : []).slice(0, k);
  return out.length < k ? out.concat(due.slice(w.length, w.length + k - out.length)) : out;
}
const api = {MIN, PAUSEN, RUECK, IV, dayKey, num, key, serie, buche, stufe, faellig, antwort, siegel, LAUFBAHN, stand, naechster, rang, runde, PRUEF, gruppeVon, offenePruefung, pruefung};
if(typeof module !== 'undefined' && module.exports) module.exports = api; else root.Serie = api;
})(this);
