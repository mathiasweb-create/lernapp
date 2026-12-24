/* Serienfeuer: kleines Icon ohne Hintergrund und ohne Bewegung: ein Feuerkelch, der acht Entwicklungsstufen durchläuft (Ton, Holz, Eisen, Bronze, Silber, Gold, Gold mit Edelsteinen, Gold mit Flügeln).
   Innerhalb einer Stufe wird die Flamme mit jedem Lerntag etwas größer. */
'use strict';
/* [ab Tag, interner Name (wird nicht angezeigt), Farben der Flamme von außen nach innen] */
const FEUER = [[1,'Funke',['#F26A1B','#FFC23D','#FFF0B0']],[3,'Kleine Flamme',['#F26A1B','#FFB02E','#FFE88A']],[7,'Flamme',['#EA4F1C','#FF9A26','#FFE27A']],[14,'Starke Flamme',['#F08A00','#FFC02B','#FFF3AE']],[30,'Feuer',['#D3222A','#FF7A1F','#FFDC66']],[60,'Großes Feuer',['#C2185B','#FF6B3D','#FFD86B']],[100,'Dauerbrenner',['#6D35D0','#D94BA6','#FFC25C']],[365,'Ewiges Feuer',['#1F55E0','#4DA6FF','#E3F5FF']]];
const feuerStufe = n => FEUER.reduce((a, x, i) => n >= x[0] ? i : a, 0);
const FL_1 = ['M32 5C34 18 48 26 48 42A16 17 0 0 1 16 42C16 33 21 28 24 21C26 25 27 27 30 28C29 20 29 12 32 5z','M32 27C34 34 41 38 41 46A9 10 0 0 1 23 46C23 40 29 36 32 27z','M32 43C33 47 36 48 36 52A4 4.500 0 0 1 28 52C28 48 31 47 32 43z'];
const FL_2 = ['M29 4C31 15 43 20 45 31C47 29 48 26 47 21C53 27 56 35 55 42C54 54 44 60 32 60S10 53 10 41C10 31 16 26 20 18C21 23 22 26 25 28C24 19 26 11 29 4z','M30 24C32 32 40 35 41 42C43 41 44 39 44 37C47 40 48 44 47 47C46 54 40 58 32 58S17 54 17 46C17 39 22 36 24 31C25 34 26 35 28 36C28 31 28 27 30 24z','M31 42C33 46 38 47 38 52C38 55 35 57 32 57S25 55 25 51C25 47 29 46 31 42z'];
const FL_3 = ['M33 2C35 13 45 18 47 28C49 26 50 23 50 18C57 25 60 33 60 40C60 53 48 60 32 60S4 53 4 40C4 32 8 25 14 19C14 25 16 28 18 29C19 18 29 13 33 2z','M33 21C35 29 42 32 43 38C45 37 46 35 46 32C50 36 52 41 52 45C52 54 43 58 32 58S12 54 12 45C12 40 15 36 19 32C19 36 20 38 22 39C23 32 31 29 33 21z','M32 38C34 43 41 45 41 51C41 55 37 57 32 57S23 55 23 51C23 46 30 44 32 38z'];
const feuerForm = (F, c, x) => `<g transform="${x}">${F.map((d, i) => `<path d="${d}" fill="${c[i]}"/>`).join('')}</g>`;
/* Kelch je Stufe: Material [hell, mittel, dunkel], Randhöhe t, halbe Breite w, Tiefe d, halbe Fußbreite f, Flamme und ihre Größe */
const TON = ['#D99A72','#B8714A','#8A4E31'], HOLZ = ['#B98352','#8F5C34','#623C20'], EISEN = ['#8D97B0','#626C86','#424A61'], BRONZE = ['#E0A268','#B87333','#83491B'], SILBER = ['#EDF1F8','#B4BFD2','#7C89A3'], GOLD = ['#FFE48A','#EDB52C','#B47B0E'];
const KELCH = [[TON,47,10,11,6,FL_1,.44],[HOLZ,43,11.5,11,8,FL_1,.58],[EISEN,40,13.5,11.5,9,FL_2,.62],[BRONZE,39,15,12,10,FL_3,.60],[SILBER,38,16,12,11,FL_3,.61],[GOLD,38,17,12.5,12,FL_3,.62],[GOLD,38,17,12.5,12.5,FL_3,.62],[GOLD,38,17,12.5,12.5,FL_3,.62]];
const spiegel = x => x + `<g transform="matrix(-1 0 0 1 64 0)">${x}</g>`;
function kelch(s, stein){
  const [m, t, w, d, f] = KELCH[s], u = t + d, z = [];
  if(s >= 7) z.push(spiegel(`<path d="M${32 - w + 1} ${t + 9}C10 ${t + 8} 3 ${t - 2} 1 ${t - 15}C6 ${t - 11} 10 ${t - 9} 14.500 ${t - 7}L${32 - w} ${t + 1}z" fill="${m[1]}"/><path d="M3 ${t - 8}C7 ${t - 3} 11 ${t - 1} 15 ${t}M6 ${t - 1}C9 ${t + 3} 12 ${t + 4} 16 ${t + 4.500}" stroke="${m[2]}" stroke-width="1.300" fill="none" stroke-linecap="round"/>`));
  else if(s >= 5) z.push(spiegel(`<path d="M${32 - w + 1} ${t + 3.500}C${32 - w - 8} ${t} ${32 - w - 8} ${t + 11} ${32 - w + 5} ${t + 9.500}" fill="none" stroke="${m[2]}" stroke-width="2.800" stroke-linecap="round"/>`));
  if(s) z.push(`<path d="M30 ${u - 1.500}H34L34.800 58H29.200z" fill="${m[2]}"/><path d="M${32 - f} 62.500C${32 - f} 58.500 28 58.500 30 56.500H34C36 58.500 ${32 + f} 58.500 ${32 + f} 62.500z" fill="${m[1]}"/><path d="M${32 - f} 62.500C${32 - f} 58.500 28 58.500 30 56.500H31.500C31 59 ${32 - f * .45} 59.500 ${32 - f * .5} 62.500z" fill="${m[0]}"/>`);
  else z.push(`<path d="M27 ${u - 2}H37L38.500 62H25.500z" fill="${m[2]}"/>`);
  if(s >= 3) z.push(`<ellipse cx="32" cy="${u + 3}" rx="4.200" ry="2.200" fill="${m[1]}"/><ellipse cx="30.800" cy="${u + 2.500}" rx="1.700" ry=".8" fill="${m[0]}"/>`);
  z.push(`<path d="M${32 - w} ${t}H${32 + w}C${32 + w} ${t + d * .72} ${32 + w * .5} ${u} 32 ${u}S${32 - w} ${t + d * .72} ${32 - w} ${t}z" fill="${m[1]}"/><path d="M${32 + w} ${t}C${32 + w} ${t + d * .72} ${32 + w * .5} ${u} 32 ${u}C${32 + w * .45} ${t + d * .8} ${32 + w * .55} ${t + d * .45} ${32 + w * .6} ${t}z" fill="${m[2]}"/><path d="M${32 - w * .82} ${t + 2}C${32 - w * .78} ${t + d * .5} ${32 - w * .6} ${t + d * .7} ${32 - w * .4} ${t + d * .82}C${32 - w * .52} ${t + d * .6} ${32 - w * .56} ${t + d * .4} ${32 - w * .56} ${t + 2}z" fill="${m[0]}"/>`);
  if(s === 2) z.push([-8, 0, 8].map(x => `<circle cx="${32 + x}" cy="${t + 4.800 + (x ? 0 : .6)}" r="1" fill="${m[0]}"/>`).join(''));
  if(s === 3 || s === 4) z.push(`<path d="M${32 - w * .93} ${t + 4.800}Q32 ${t + 8} ${32 + w * .93} ${t + 4.800}" fill="none" stroke="${s === 3 ? m[0] : m[2]}" stroke-width="1.400"/>`);
  if(s >= 5) z.push([[-8.500, 5], [0, 6], [8.500, 5]].slice(s === 5 ? 1 : 0, s === 5 ? 2 : 3).map(p => `<path d="M${32 + p[0]} ${t + p[1] - 2.900}l2.500 2.900l-2.500 2.900l-2.500 -2.900z" fill="${stein}" stroke="#fff" stroke-opacity=".65" stroke-width=".7"/>`).join(''));
  z.push(`<rect x="${32 - w - 1.500}" y="${t - 1.700}" width="${2 * w + 3}" height="3.600" rx="1.800" fill="${m[0]}"/><path d="M${32 + w * .5} ${t - 1.700}H${32 + w - .3}a1.800 1.800 0 0 1 0 3.600H${32 + w * .5}z" fill="${m[1]}"/>`);
  return z.join('');
}
const FE_FUNKEN = c => [[13,24,1.500],[51,20,1.700],[17,12,1.100],[46,8,1.200]].map((p, i) => `<path d="M${p[0]} ${p[1] - p[2] * 2}l${p[2]} ${p[2] * 2}l-${p[2]} ${p[2] * 2}l-${p[2]} -${p[2] * 2}z" fill="${c[i % 2 ? 1 : 0]}"/>`).join('');
/* n = Tage in Serie, an = heute schon gelernt (sonst grau), gr = Größe in Pixel */
function feuer(n, an, gr){
  if(n < 1) return `<svg class="feu aus" width="${gr}" height="${gr}" viewBox="12 33.500 40 40" aria-hidden="true">${kelch(0, '')}</svg>`;   // noch keine Serie: leerer Becher
  const s = feuerStufe(n), c = FEUER[s][2], von = FEUER[s][0], bis = FEUER[s + 1] ? FEUER[s + 1][0] : von + 1, k = KELCH[s], q = (.86 + .14 * (n - von) / Math.max(1, bis - 1 - von)) * k[6];
  return `<svg class="feu${an ? '' : ' aus'}" width="${gr}" height="${gr}" viewBox="0 0 64 64" aria-hidden="true">${s >= 6 ? FE_FUNKEN(c) : ''}${feuerForm(k[5], c, `translate(32 ${k[1] + 2}) scale(${q.toFixed(3)}) translate(-32 -60)`)}${kelch(s, s === 5 ? '#D3222A' : c[0])}</svg>`;
}
const tagW = n => n + (n === 1 ? ' Tag' : ' Tage');
function feuerLeiste(n){ const s = n < 1 ? -1 : feuerStufe(n); return `<ol class="fl8">${FEUER.map((x, i) => `<li class="${i <= s ? 'da' : ''}" ${i === s ? 'aria-current="step"' : ''}>${feuer(i < 7 ? FEUER[i + 1][0] - 1 : 365, true, 52)}<b>${tagW(x[0])}</b></li>`).join('')}</ol>`; }
