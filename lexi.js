/* Lexi, das Maskottchen (Fuchs): Figur, Sprechblasen und Sprüche. © 2026 Mathias Blanck. Alle Rechte vorbehalten. */
(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  /* Figur: fein modelliert (Licht von links oben). Feine Details tragen die Klasse „fein“ und entfallen in der kleinen Kopfzeilen-Figur. */
  var INK='#14213D',FUR='#5A2E1A',CREAM='#FFF3E0',uid=0;
  var HEAD='M120 58C160 56 189 72 199 103C203 117 208 128 215 139C208 141 202 141 198 139C200 146 203 151 207 156C199 158 192 156 187 153C173 169 149 179 120 179C91 179 67 169 53 153C48 156 41 158 33 156C37 151 40 146 42 139C38 141 32 141 25 139C32 128 37 117 41 103C51 72 80 56 120 58z';
  var EAR='M50 98C42 68 40 38 48 15C70 24 95 44 107 66z';
  var TAIL='M156 226C200 238 240 214 238 170C237 140 226 116 206 95C208 118 197 131 188 146C178 163 180 186 156 197z';
  function flip(s){return '<g transform="matrix(-1 0 0 1 240 0)">'+s+'</g>'}
  function eyes(mood,id){
    var L=88,R=152,y=111,s='';
    if(mood==='happy') return '<path d="M71 116Q88 92 105 116M135 116Q152 92 169 116" fill="none" stroke="'+INK+'" stroke-width="6" stroke-linecap="round"/>';
    var ox=mood==='think'?5:0,oy=mood==='think'?-5:(mood==='sad'?3:(mood==='angry'?2:0)),k=mood==='angry'?.8:1;
    [L,R].forEach(function(cx,i){
      var m=i?-1:1,x=cx+(mood==='angry'?4*m:(mood==='think'?ox:1.5*m)),yy=y+oy,lid='';
      /* Lider in Fellfarbe, von der Mitte aus gedacht (innen = zur Nase) */
      if(mood==='angry') lid='<path d="M'+(cx-24*m)+' '+(y-26)+'L'+(cx+24*m)+' '+(y-26)+'L'+(cx+24*m)+' '+(y-3)+'L'+(cx-24*m)+' '+(y-16)+'z" fill="#EA7D2F"/>';
      if(mood==='sad') lid='<path d="M'+(cx-24*m)+' '+(y-26)+'L'+(cx+24*m)+' '+(y-26)+'L'+(cx+24*m)+' '+(y-19)+'L'+(cx-24*m)+' '+(y-5)+'z" fill="#EA7D2F"/>';
      s+='<g class="eye'+(i?' r':'')+'"><clipPath id="'+id+'e'+i+'"><ellipse cx="'+cx+'" cy="'+y+'" rx="18" ry="20"/></clipPath>'
       +'<g clip-path="url(#'+id+'e'+i+')"><rect x="'+(cx-20)+'" y="'+(y-22)+'" width="40" height="44" fill="#fff"/><path d="M'+(cx-20)+' '+(y-22)+'h40v12q-20 -9 -40 0z" fill="#14213D" opacity=".13"/>'
       +'<circle cx="'+x+'" cy="'+yy+'" r="'+13*k+'" fill="url(#'+id+'i)"/><circle cx="'+x+'" cy="'+yy+'" r="'+7.6*k+'" fill="#170D0A"/>'
       +'<circle cx="'+(x+4.6)+'" cy="'+(yy-5)+'" r="'+4.4*k+'" fill="#fff"/><circle class="fein" cx="'+(x-4.5)+'" cy="'+(yy+5.5)+'" r="2" fill="#fff" opacity=".8"/>'+lid+'</g>'
       +(lid?'':'<path d="M'+(cx-18*m)+' '+(y-4)+'C'+(cx-16*m)+' '+(y-26)+' '+(cx+14*m)+' '+(y-26)+' '+(cx+17.5*m)+' '+(y-6)+'" fill="none" stroke="'+INK+'" stroke-width="4" stroke-linecap="round"/>')+'</g>';
    });
    if(mood==='angry') s+='<path d="M66 91L107 107M174 91L133 107" fill="none" stroke="'+INK+'" stroke-width="6.5" stroke-linecap="round"/>';
    else if(mood==='sad') s+='<path d="M67 104Q84 97 102 88M173 104Q156 97 138 88" fill="none" stroke="'+INK+'" stroke-width="4.5" stroke-linecap="round"/>';
    else if(mood==='think') s+='<path d="M76 85Q88 80 100 84M138 78Q152 68 166 76" fill="none" stroke="#8A3E10" stroke-width="4.5" stroke-linecap="round"/>';
    else s+='<path class="fein" d="M78 83Q87 77 98 81M162 83Q153 77 142 81" fill="none" stroke="#A54A12" stroke-width="4" stroke-linecap="round"/>';
    return s;
  }
  function mouth(mood){
    var a='<path d="M120 148v5" stroke="'+INK+'" stroke-width="2.6" stroke-linecap="round"/>',st='fill="none" stroke="'+INK+'" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"';
    if(mood==='happy') return '<path d="M103 152Q112 158 120 153Q128 158 137 152Q134 173 120 173Q106 173 103 152z" fill="#7A1F1C" stroke="'+INK+'" stroke-width="2.8" stroke-linejoin="round"/><path d="M110 168Q120 159 130 168Q126 172 120 172Q114 172 110 168z" fill="#F0776E"/>';
    if(mood==='angry') return '<path d="M106 164Q120 150 134 164" '+st+'/><path class="fein" d="M111 160l2.5 5 3 -6.5z" fill="#fff" stroke="'+INK+'" stroke-width="1.4" stroke-linejoin="round"/>';
    if(mood==='sad') return a+'<path d="M110 161Q120 152 130 161" '+st+'/>';
    if(mood==='think') return a+'<path d="M112 158Q121 154 130 156" '+st+'/>';
    return a+'<path d="M106 152Q112 161 120 154Q128 161 134 152" '+st+'/>';
  }
  function extras(mood){
    if(mood==='think') return '<circle cx="206" cy="50" r="5.5" fill="#B9C9F2"/><circle cx="220" cy="27" r="13" fill="#B9C9F2"/><text x="220" y="33.5" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="18" fill="#2457D6">?</text>';
    if(mood==='happy') return '<path d="M20 46l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1zM214 62l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#F2A93B" stroke="#F2A93B" stroke-width="2.5" stroke-linejoin="round"/>';
    return '';
  }
  function angryArm(){
    var m='',c=['#8A8F9C','#3E4350','#C9CDD6','#6B7080','#A5AAB7'],k=0;for(var yy=0;yy<4;yy++)for(var xx=0;xx<4;xx++){m+='<rect x="'+(200+xx*9)+'" y="'+(46+yy*9)+'" width="9.3" height="9.3" fill="'+c[(xx*3+yy*2+k++)%5]+'"/>'}
    return '<path d="M160 190C196 190 218 166 220 122" fill="none" stroke="#B94E12" stroke-width="28" stroke-linecap="round"/><path d="M160 187C194 187 215 164 217 122" fill="none" stroke="#E8782A" stroke-width="24" stroke-linecap="round"/>'
     +'<path d="M200 124C196 98 206 84 219 84C233 84 241 98 236 124C226 132 210 132 200 124z" fill="#7E4528"/><path class="fein" d="M206 104q5 -5 10 0M218 104q5 -5 10 0" stroke="#A9683F" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
     +'<path d="M203 38l-4 -13M218 34l0 -16M244 36l6 -14" stroke="#C0362C" stroke-width="4" stroke-linecap="round" fill="none"/>'+m;
  }
  /* Arm mit dunkler Pfote; p = Pfad, x/y = Pfote */
  function arm(p,x,y,r){return '<path d="'+p+'" fill="none" stroke="#C2560F" stroke-width="22" stroke-linecap="round"/><path d="'+p+'" fill="none" stroke="#E8782A" stroke-width="18.5" stroke-linecap="round"/><g transform="translate('+x+' '+y+') rotate('+r+')"><path d="M-11 -7C-12 6 -7 13 0 13C7 13 12 6 11 -7L6 -4L1 -8L-4 -4z" fill="#5E3019"/><path class="fein" d="M-3.5 12v-5M3.5 12v-5" stroke="#8A5232" stroke-width="1.8" stroke-linecap="round"/></g>'}
  function arms(mood){
    if(mood==='happy') return arm('M82 196Q58 190 45 172',41,166,140)+arm('M158 196Q182 190 195 172',199,166,-140);
    if(mood==='think') return arm('M80 194Q67 204 73 213',76,216,-14)+arm('M160 200Q168 188 150 180',146,176,130);
    if(mood==='angry') return arm('M80 194Q64 202 72 212',76,215,-30);
    return arm('M80 194Q67 204 73 213',76,216,-14)+arm('M160 194Q173 204 167 213',164,216,14);
  }
  function lexi(mood,cls){
    cls=cls||'';mood=mood||'normal';
    var id='lx'+(++uid)+'_',U=function(n){return 'url(#'+id+n+')'};
    var wy=cls.indexOf('windy')>=0,jail='';
    if(cls.indexOf('bars')>=0){jail='<g class="jail" fill="#4A4F5C" opacity=".8">';for(var bi=0;bi<9;bi++)jail+='<rect x="'+(24+bi*24)+'" y="18" width="4" height="228" rx="2"/>';jail+='</g>'}
    var front=wy?'<g class="wnd" stroke-width="2.6" stroke-linecap="round"><g class="wf"><path d="M24 200h28c9 0 9 -12 2 -12c-6 0 -6 7 -1 8"/></g><g class="wf b"><path d="M128 228h26c9 0 9 -12 2 -12c-6 0 -6 7 -1 8"/></g><g class="wf c"><path d="M150 178h24c8 0 8 -11 2 -11c-6 0 -6 7 -1 7"/></g></g><g class="leaf"><g transform="scale(1.15)"><path d="M0 -12C9 -8 11 4 0 14C-11 4 -9 -8 0 -12z" fill="#C2410C"/><path d="M0 -10V16" stroke="#7C2A08" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M0 2l5 -5M0 8l-5 -5" stroke="#7C2A08" stroke-width="1.2" stroke-linecap="round" fill="none"/></g></g>':'';
    var stop=function(o,c){return '<stop offset="'+o+'" stop-color="'+c+'"/>'};
    var defs='<defs><radialGradient id="'+id+'h" cx=".36" cy=".2" r=".85">'+stop(0,'#F79A4C')+stop(.45,'#E8782A')+stop(1,'#CF5E17')+'</radialGradient>'
     +'<linearGradient id="'+id+'b" x1="0" y1="0" x2="1" y2=".35">'+stop(0,'#EF8537')+stop(.55,'#E8782A')+stop(1,'#C65612')+'</linearGradient>'
     +'<linearGradient id="'+id+'c" x1="0" y1="0" x2="0" y2="1">'+stop(0,'#FFF8EC')+stop(.6,CREAM)+stop(1,'#F1D6B2')+'</linearGradient>'
     +'<linearGradient id="'+id+'n" x1="0" y1="0" x2="0" y2="1">'+stop(0,'#8E431C')+stop(1,FUR)+'</linearGradient>'
     +'<radialGradient id="'+id+'i" cx=".5" cy=".8" r=".8">'+stop(0,'#A65B22')+stop(.7,'#4B2412')+stop(1,'#2B1410')+'</radialGradient>'
     +'<linearGradient id="'+id+'s" x1="0" y1="0" x2="0" y2="1">'+stop(0,'#3F72EC')+stop(.5,'#2457D6')+stop(1,'#1A43AD')+'</linearGradient>'
     +'<linearGradient id="'+id+'t" x1="0" y1="0" x2="0" y2="1">'+stop(0,'#6B95F7')+stop(.5,'#3D6FE8')+stop(1,'#2457D6')+'</linearGradient>'
     +'<clipPath id="'+id+'H"><path d="'+HEAD+'"/></clipPath><clipPath id="'+id+'T"><path d="'+TAIL+'"/></clipPath></defs>';
    var ear='<path d="'+EAR+'" fill="'+U('h')+'"/><path d="M58 88C51 67 50 47 54 31C69 39 83 51 92 65z" fill="'+U('n')+'"/><path d="M60 92C58 76 62 66 68 56C69 63 71 66 74 60C76 66 79 68 83 64C85 68 88 69 92 67L92 80z" fill="'+CREAM+'"/>';
    var foot='<path d="M74 243C74 234 84 230 95 230C107 230 115 235 115 243C115 249 108 251 95 251C81 251 74 249 74 243z" fill="'+FUR+'"/><path class="fein" d="M88 250v-6M99 250v-6" stroke="#8A5232" stroke-width="2" stroke-linecap="round"/>';
    return '<svg class="m '+cls+'" viewBox="0 0 240 260" role="img" aria-label="Lexi, der Fuchs">'+defs
     +'<ellipse cx="124" cy="250" rx="68" ry="7" fill="#14213D" opacity=".13"/>'
     +'<g class="fx"><g class="tail"><path d="'+TAIL+'" fill="'+U('b')+'"/><g clip-path="'+U('T')+'"><path d="M150 232C204 228 226 200 226 150L250 150V250H150z" fill="#B94E12" opacity=".32"/><path d="M180 144L196 136L201 149L209 139L216 153L224 144L230 160L244 152V80H190z" fill="'+U('c')+'"/><path class="fein" d="M178 206Q202 196 208 170M188 214Q212 204 219 178" fill="none" stroke="#B94E12" stroke-width="2.4" stroke-linecap="round" opacity=".55"/></g></g>'
     +ear+flip(ear)
     +'<path d="M120 158C90 158 74 184 70 212C67 234 78 246 98 247H142C162 246 173 234 170 212C166 184 150 158 120 158z" fill="'+U('b')+'"/>'
     +'<path d="M120 172C100 172 90 188 90 210C90 232 102 243 120 243C138 243 150 232 150 210C150 188 140 172 120 172z" fill="'+U('c')+'"/><path class="fein" d="M108 208l5 6 5 -5 5 5 5 -6M113 222l4 4 3 -4 3 4 4 -4" fill="none" stroke="#E2C095" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
     +foot+flip(foot)+(mood==='think'||mood==='happy'?'':arms(mood))+(mood==='angry'?angryArm():'')
     +'<g class="s1"><path d="M146 183C158 175 174 176 191 184L189 207C174 199 160 198 147 206z" fill="'+U('s')+'"/><path class="fein" d="M152 195Q168 187 184 194" fill="none" stroke="#1A43AD" stroke-width="2.2" stroke-linecap="round" opacity=".7"/><g class="s2"><path d="M188 184C204 176 218 178 233 187L230 209C216 201 203 200 188 207z" fill="'+U('t')+'"/><path class="fein" d="M194 196Q209 189 224 197" fill="none" stroke="#2457D6" stroke-width="2.2" stroke-linecap="round" opacity=".7"/><g class="s3"><path d="M230 187C244 180 257 181 269 188L265 209C253 202 242 202 228 209z" fill="'+U('s')+'"/><path d="M250 183l-3 20M259 184l-3 20" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity=".92"/><path d="M268 190l7 2M267 196l8 2M266 202l7 3M265 207l6 4" stroke="#2457D6" stroke-width="2.8" stroke-linecap="round"/></g></g></g>'
     +'<g class="nk"><path d="M72 160C92 170 148 170 168 160C173 175 175 182 170 193C146 209 94 209 70 193C65 182 67 170 72 160z" fill="'+U('s')+'"/><path class="fein" d="M76 182Q120 203 164 182M88 194Q120 204 150 195" fill="none" stroke="#1A43AD" stroke-width="2.4" stroke-linecap="round" opacity=".7"/><path d="M150 176C160 172 170 177 171 187C172 198 164 205 154 203C146 201 142 183 150 176z" fill="'+U('t')+'"/></g>'
     +'<path d="'+HEAD+'" fill="'+U('h')+'"/>'
     +'<g clip-path="'+U('H')+'"><path d="M222 134C200 134 190 142 174 143C154 145 143 134 133 131C127 129 123 133 120 136C117 133 113 129 107 131C97 134 86 145 66 143C50 142 40 134 18 134V190H222z" fill="'+U('c')+'"/><path class="fein" d="M62 88C70 74 88 65 110 64" fill="none" stroke="#FFC48C" stroke-width="5" stroke-linecap="round" opacity=".55"/></g>'
     +'<path d="M106 60C106 51 112 45 120 39C120 46 123 49 130 45C129 51 131 55 138 55C135 61 128 63 120 63C113 63 108 62 106 60z" fill="#F08B3E"/>'
     +eyes(mood,id)
     +'<ellipse cx="54" cy="146" rx="10" ry="6" fill="#FF8FA3" opacity=".6"/><ellipse cx="186" cy="146" rx="10" ry="6" fill="#FF8FA3" opacity=".6"/>'
     +'<path class="fein" d="M96 152h.1M90 157h.1M99 160h.1M144 152h.1M150 157h.1M141 160h.1" stroke="#C99A68" stroke-width="2.8" stroke-linecap="round"/>'
     +mouth(mood)+'<path d="M109 138C109 133 131 133 131 138C131 144 124 149 120 149C116 149 109 144 109 138z" fill="#241511"/><ellipse cx="116" cy="138.4" rx="4" ry="1.8" fill="#fff" opacity=".6"/>'
     +(mood==='think'||mood==='happy'?arms(mood):'')+'</g>'
     +extras(mood)+front+jail+'</svg>';
  }


  var NS='http://www.w3.org/2000/svg';
  function paint(el){
    var o=el.querySelector(':scope > .bs');if(o)o.remove();
    var w=el.offsetWidth,h=el.offsetHeight;if(!w||!h)return;
    var rx=w/2-2,ry=h/2-2,cx=w/2,cy=h/2,mode=el.dataset.t||'l',rad=Math.PI/180;
    var P=function(th,k){k=k||0;return [cx+(rx-k)*Math.cos(th),cy+(ry-k*.7)*Math.sin(th)]};
    var th,dl,tip,tx;
    if(mode==='l'){var fb=el.parentNode&&el.parentNode.querySelector('.mb'),my=h*.62;if(fb){var fh=fb.offsetHeight;my=(h-fh)/2+fh*(152/260)}
      my=Math.max(h*.25,Math.min(h*.88,my));var ry0=Math.max(1,ry),rootY=Math.max(h*.22,Math.min(h*.85,my-6));th=Math.PI-Math.asin(Math.max(-.95,Math.min(.95,(rootY-cy)/ry0)));dl=.2;tip=[-30,my]}
    else if(mode==='h'){var ty=h/2+Math.max(3,h*.12),ry1=Math.max(1,ry);th=Math.asin(Math.max(-.9,Math.min(.9,(ty-4-cy)/ry1)));dl=.22;tip=[w+13,ty]}
    else{tx=mode==='s'?+el.dataset.tx:cx;tx=Math.max(cx-rx*.8,Math.min(cx+rx*.8,tx));th=-Math.acos((tx-cx)/rx);dl=.13;var R2=P(th);tip=[tx,R2[1]-21]}
    var p1=P(th-dl),p2=P(th+dl),f=function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1)};
    var c1=[(p1[0]+tip[0])/2+(p2[0]-p1[0])*.35,(p1[1]+tip[1])/2+(p2[1]-p1[1])*.35],c2=[(p2[0]+tip[0])/2+(p1[0]-p2[0])*.35,(p2[1]+tip[1])/2+(p1[1]-p2[1])*.35];
    var d='M'+f(p2)+' A'+rx.toFixed(1)+' '+ry.toFixed(1)+' 0 1 1 '+f(p1)+' Q'+f(c1)+' '+f(tip)+' Q'+f(c2)+' '+f(p2)+'Z';
    var hs='';if(h>34){for(var k=0;k<11;k++){var a=(152+k*7)*rad,A=P(a,3),B=P(a+.1,12);hs+='M'+f(A)+'L'+f(B)}}
    var s=document.createElementNS(NS,'svg');s.setAttribute('class','bs');s.setAttribute('aria-hidden','true');
    s.innerHTML='<path d="'+d+'" fill="#fff" stroke="#111" stroke-width="1.8" stroke-linejoin="round" filter="url(#rough)"/><path d="'+hs+'" fill="none" stroke="#B5B5B5" stroke-width="1" stroke-linecap="round"/>';
    el.insertBefore(s,el.firstChild);
  }
  function paintAll(){document.querySelectorAll('.bub').forEach(paint)}

var SAYS=['Huggi Guggi','Den Truthahn würgen','Kollege Lenz','Willkommen im Kurs, Kollege Zorn','Maschinengewehr Gottes','Diesen Hier!','Hundsviech-Paragraf','Dann gehn ma sitzen','Meine Damen und Herren'],ANGRY=5,BARS=7;
if(document.fonts&&document.fonts.load){try{document.fonts.load('700 12px "Comic Neue"')}catch(e){}}
var sayT=null,idleT=null,lastSay=0,sayN=0,blocked=false,enabled=true;
function hide(){var e=$('#say');if(e)e.classList.remove('show');var a=$('#app');if(a)a.classList.remove('hush')}
function say(t,mood){
  var e=$('#say'),mn=$('#app .lmini svg');if(!e||!mn||blocked||!enabled)return;
  var lm=mn.parentNode;
  e.innerHTML='<span>'+esc(t)+'</span>';
  e.classList.remove('show');e.style.left='0px';e.style.top='0px';e.dataset.t='h';
  var r=mn.getBoundingClientRect(),w=e.offsetWidth,h=e.offsetHeight;
  e.style.left=Math.max(6,r.left-w-16)+'px';e.style.top=Math.round(r.top+r.height/2-h/2)+'px';
  paint(e);void e.offsetWidth;e.classList.add('show');$('#app').classList.add('hush');
  if(mood==='angry'){lm.innerHTML=lexi('angry');setTimeout(function(){if(lm.isConnected)lm.innerHTML=lexi('normal')},2800)}
  lastSay=Date.now();clearTimeout(sayT);sayT=setTimeout(hide,mood?3400:3000);
}
function sayIdx(i){if(i===ANGRY)say(SAYS[i],'angry');else if(i===BARS)say(SAYS[i],'normal','bars');else say(SAYS[i])}
var SHORT=['Huggi Guggi','Den Truthahn würgen','Kollege Lenz','Diesen Hier!'];
function sayShort(i){say(SHORT[i],i===3?'angry':null)}
function idle(on,minMs,maxMs){
  clearTimeout(idleT);if(!on||blocked||!enabled)return;
  idleT=setTimeout(function(){if(blocked||!enabled||Date.now()-lastSay<60000||!$('#app .lmini svg'))return;sayShort(Math.floor(Math.random()*SHORT.length))},minMs+Math.random()*(maxMs-minMs));
}
window.Lexi={svg:lexi,paint:paint,paintAll:paintAll,say:say,sayIdx:sayIdx,sayShort:sayShort,SHORT:SHORT,idle:idle,hide:hide,SAYS:SAYS,ANGRY:ANGRY,BARS:BARS,
  next:function(){sayShort(sayN++%SHORT.length)},
  block:function(b){blocked=!!b;if(b){hide();clearTimeout(idleT)}},
  enable:function(b){enabled=!!b;if(!b){hide();clearTimeout(idleT)}}};
})();
