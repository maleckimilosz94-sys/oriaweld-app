/* oria-211 apx211 – stabilny model bez wymiarów (APPROXIMATE), krok 1: skala z tabliczki.
   Gdy silnik nie ma wiarygodnej skali (scaleConf „zgadnięta” = 500 mm na największy rzut, albo „niska” = z 1 wymiaru),
   a w tabliczce jest skala 1:n i format arkusza (A0–A4 z tekstu, proporcja kartki ~√2) → mm/px = dł. boku arkusza [mm] × n / dł. boku kartki [px].
   Ta sama kartka w innej rozdzielczości → ten sam gabaryt (mm/px skaluje się z px). „wysoka”/„średnia” – bez zmian.
   Przy „niska” zamiana tylko gdy wynik różni się > 25 % (inaczej zostaje wymiar). Wyłącznik: #apx=0 / ?apx=0 / window.__noApx = 2.7. */
(function(){
var OFF=false;try{OFF=!/[#&?]apx=1(?:&|$)/.test(location.hash+'&'+location.search)||!!window.__noApx/* oria-218: apx211 tylko #apx=1 (bez flag = 2.7) */}catch(e){}
window.__apx211={off:OFF,v:1};if(OFF)return;
var ISO={0:1189,1:841,2:594,3:420,4:297},NS=[1,2,2.5,4,5,8,10,15,20,25,50,100];
function scaleN(T){var r=/SCALE\s*:?\s*1\s*[:\/]\s*(\d{1,3}(?:[.,]5)?)\b/.exec(T)||/\bSKALA\s*:?\s*1\s*[:\/]\s*(\d{1,3})\b/.exec(T)||/\bMA(?:SS|ß)STAB\s*:?\s*1\s*[:\/]\s*(\d{1,3})\b/.exec(T)||/\bM\s*1\s*:\s*(\d{1,3})\b/.exec(T);
 if(!r){var g=/(?:^|[^\d.,:\/])1\s*:\s*(\d{1,3})(?![\d.,:])/g,q,c={};while(q=g.exec(T)){var v=+q[1];if(NS.indexOf(v)>=0)c[v]=(c[v]||0)+1}var ks=Object.keys(c);if(ks.length===1)return +ks[0];return null}
 var n=parseFloat(String(r[1]).replace(',','.'));return NS.indexOf(n)>=0?n:null}
function fmt(T,W,H){var L=Math.max(W,H),S=Math.min(W,H),asp=L/S,m=/\bA\s?([0-4])\b/.exec(T);if(!m)return null;var f=+m[1];if(Math.abs(asp-Math.SQRT2)/Math.SQRT2>0.06)return null;return {name:'A'+f,mm:ISO[f]}}

/* krok 2: jednostki – rysunek w calach (tekst „DIMENSIONS ARE IN INCHES”, INCH, ZOLL, cale, ″ przy liczbach albo ≥4 liczby z 3 miejscami po przecinku typu .125/2.000 przy braku „mm”) → wartości wymiarów ×25,4 (jednorazowo na liczbę). Wyłącznik osobny: #apxin=0. */
function inchOf(T,nums,o){o=o||{};var mm=/DIMENSIONS ARE ?IN ?(?:MM|MILLIMET)|ALL DIMENSIONS IN MM|UNITS?\s*:?\s*MM\b|WYMIARY W MM|MASSE IN MM|MAßE IN MM/.test(T);
 var ex=/DIMENSIONS ARE ?IN ?INCH|\bIN ?INCHES\b|ININCHES|\bINCH(?:ES)?\b|\bZOLL\b|\bW CALACH\b|UNITS?\s*:?\s*IN\b/.test(T);
 var N=0,k3=0,q=0,mx=0;(nums||[]).forEach(function(n){var t=String(n.text||'').trim();if(!n.p||!(n.p.value>0))return;N++;mx=Math.max(mx,n.p.value);if(/^(?:\d{1,3})?\.\d{3}$/.test(t.replace(/^[^\d.]+/,'').replace(/["″]$/,'')))k3++;if(/\d\s?["″]$/.test(t))q++;});
 /* oria-213 WIP10 (#apxin2=1): OCR myli litery w „ININCHES” (np. ININOES w 750 px) i obcina .000 w liczbach → dodatkowo fuzzy napis + tokeny .000 w całym tekście */var k3T=0,nT=0;if(o.fz){if(!ex&&/ARE ?IN ?IN[CO0Q][HN]?[EO0]?S|ININ[CO0Q][HN]?[EO0]S|\bIN ?INCH/.test(T))ex=true;(T.match(/(?:^|[^\d.,])(\d{0,3}[.,]?\d+)(?![\d°])/g)||[]).forEach(function(x){x=x.replace(/^[^\d.,]/,'');nT++;if(/^\d{0,3}\.\d{3}$/.test(x))k3T++})}var why=null;if(mm)return {inch:false,why:'mm w tekście'};if(ex)why='tekst: cale';else if(q>=2)why=q+' liczb z ″';else if(N>=4&&k3>=4&&k3/N>=0.5&&mx<500)why=k3+'/'+N+' liczb z 3 miejscami (.125 / 2.000)';if(!why&&o.fz&&k3T>=6&&k3T>=0.3*nT)why=k3T+'/'+nT+' tokenów .000 w tekście';
 return {inch:!!why,why:why||'brak cech cali',N:N,k3:k3,q:q,k3T:k3T,nT:nT}}
window.__apxInchOf=inchOf;
window.__apxUnits=function(m){try{if(!m||/[#&?]apxin=0(?:&|$)/.test(location.hash+'&'+location.search)||window.__noApxIn)return null;if(m.__apxU==null){var T=String(((m.info&&m.info.title&&m.info.title.text)||'')+' '+((m.info&&m.info.allText)||m.allText||'')).toUpperCase().replace(/\s+/g,' ');m.__apxU=inchOf(T,m.nums,{fz:/[#&?]apxin2=1(?:&|$)/.test(location.hash+'&'+location.search)});}
 if(!m.__apxU.inch)return m.__apxU;var c=0;(m.nums||[]).forEach(function(n){if(!n.p||n.__in||!(n.p.value>0))return;n.__in=n.p.value;n.p=Object.assign({},n.p,{value:Math.round(n.p.value*254)/10});c++});m.__apxU.conv=(m.__apxU.conv||0)+c;m.unitsIn=m.__apxU;return m.__apxU}catch(e){window.__apxErr=String(e);return null}};
/* bezpiecznik: po przeliczeniu cali gabaryt > 6000 mm albo < 10 mm → cofnij (liczby, powiązania, mm/px) */
window.__apxUnitsCheck=function(m){try{var U=m&&m.unitsIn;if(!U||!U.conv||U.reverted)return;var f0=(m.V&&(m.V.front||m.V.iso))||m.front;if(!f0||!f0.ob)return;var big=Math.max(f0.ob.w,f0.ob.h)*(m.mmpx||0);if(big>=10&&big<=6000){U.bigmm=Math.round(big);return}
 (m.nums||[]).forEach(function(n){if(n.__in){n.p=Object.assign({},n.p,{value:n.__in});delete n.__in}});(m.links||[]).forEach(function(l){if(l.n&&l.n.p)l.value=l.n.p.value});if(!/zgadni|500 mm/.test(m.scaleSrc||''))m.mmpx=m.mmpx/25.4;U.reverted='gabaryt '+Math.round(big)+' mm po ×25,4';U.inch=false}catch(e){window.__apxErr=String(e)}};
/* krok 3: zaokrąglenie gabarytu przy skali przybliżonej (skala z tabliczki albo „zgadnięta” bez wymiarów): największy rzut → 5 mm (≥100 mm) / 1 mm (<100 mm), przez korektę mm/px (cały model jednolicie). Przy skali z wymiaru – bez zmian. */
window.__apxRound=function(m){try{if(!m||!(m.mmpx>0))return null;if(!(m.apx||(m.scaleConf==='zgadnięta'&&!(m.links||[]).length)))return null;if(m.manual&&m.manual.length)return null;var f0=(m.V&&(m.V.front||m.V.iso))||m.front;if(!f0||!f0.ob)return null;
 var big=Math.max(f0.ob.w,f0.ob.h)*m.mmpx,st=big>=100?5:1,R=Math.max(st,Math.round(big/st)*st);if(Math.abs(R-big)<1e-6)return {big:R};m.mmpx=m.mmpx*R/big;m.apxRound={from:Math.round(big*10)/10,to:R};return m.apxRound}catch(e){window.__apxErr=String(e);return null}};
/* krok 4: flaga dla proflib – skala przybliżona → grubości/profile z typoszeregu (szersza tolerancja w prof_hook.js) */
window.__apxSetLoose=function(m){window.__apxLoose=!!(m&&(m.apx||m.scaleConf==='zgadnięta')&&!(m.manual&&m.manual.length));return window.__apxLoose};
/* oria-213 WIP12 (#apxtab=1): skala z tabliczki niezależna od rozdzielczości – głosowanie po wszystkich odczytach (OCR powtarza tabliczkę kilka razy w kafelkach), poprawka OCR „SCALE: 18” → 1:8, format A0–A4 z sąsiedztwa „1:n A3” (szum „A 0/A 1” nie wygrywa), arkusze ANSI (A 11×8,5″ / B 17×11″) przy proporcji kartki; tabliczka ma pierwszeństwo także przed skalą z wymiarów „średnia/wysoka”, jeśli ta różni się > 25 % (wymiary dobierane do odcinków zależnie od OCR). */
var ANSI={A:279.4,B:431.8,C:558.8,D:863.6,E:1117.6},ANSIASP={A:11/8.5,B:17/11,C:22/17,D:34/22,E:44/34};
function vote(a){var c={},b=null;a.forEach(function(x){c[x]=(c[x]||0)+1});Object.keys(c).forEach(function(k){if(b==null||c[k]>c[b])b=k});return b==null?null:{v:b,n:c[b],all:c}}
function scaleN2(T){var a=[],g=/(?:SCALE|SKALA|MA(?:SS|ß)STAB)\s*:?\s*(?:1\s*[:\/]\s*(\d{1,3})|1(\d))(?![\d.,:\/])/g,q;while(q=g.exec(T)){var v=+(q[1]||q[2]);if(NS.indexOf(v)>=0)a.push(v)}
 var g2=/(?:^|[^\d.,:\/])1\s*:\s*(\d{1,3})\s*A\s?[0-4]\b/g;while(q=g2.exec(T)){var v2=+q[1];if(NS.indexOf(v2)>=0)a.push(v2)}
 if(!a.length){var n0=scaleN(T);if(n0)a.push(n0)}var r=vote(a);return r?{n:+r.v,votes:r.n,all:r.all}:null}
function fmt2(T,W,H,inch){var L=Math.max(W,H),S=Math.min(W,H),asp=L/S,a=[],g=/(?:^|[^\d.,:\/])1\s*:\s*\d{1,3}\s*A\s?([0-4])\b/g,q;while(q=g.exec(T))a.push(+q[1]);
 if(!a.length){var g3=/\bA\s?([0-4])\b/g;while(q=g3.exec(T))a.push(+q[1])}var r=vote(a);
 if(r&&Math.abs(asp-Math.SQRT2)/Math.SQRT2<=0.06)return {name:'A'+r.v,mm:ISO[+r.v],votes:r.n};
 var sz=/\bSIZE\s*:?\s*([A-E])\b/.exec(T),k=sz?sz[1]:null;if(!k&&(inch||/THIRD ?ANGLE|WEIGHT|UNLESS ?OTHERWISE/.test(T))){if(Math.abs(asp-ANSIASP.A)/ANSIASP.A<=0.04)k='A';else if(Math.abs(asp-ANSIASP.B)/ANSIASP.B<=0.04)k='B'}
 if(k&&Math.abs(asp-ANSIASP[k])/ANSIASP[k]<=0.04)return {name:'ANSI '+k,mm:ANSI[k],votes:sz?1:0};return null}
window.__apxTab2=function(text,W,H,inch){var T=String(text||'').toUpperCase().replace(/\s+/g,' ');var n=scaleN2(T),F=fmt2(T,W,H,inch);if(!n||!F)return null;return {n:n.n,votes:n.votes,fmt:F.name,mmpx:F.mm*n.n/Math.max(W,H)}};
window.__apxScaleCalc=function(text,W,H){var T=String(text||'').toUpperCase().replace(/\s+/g,' ');var n=scaleN(T),F=fmt(T,W,H);if(!n||!F)return null;return {n:n,fmt:F.name,mmpx:F.mm*n/Math.max(W,H)}};
window.__apxScale=function(m){try{if(!m||!m.info||!m.info.sheet)return null;var sc=m.scaleConf,T2=/[#&?]apxtab=1(?:&|$)/.test(location.hash+'&'+location.search);if(sc!=='zgadnięta'&&sc!=='niska'&&!T2)return null;if(m.manual&&m.manual.length)return null;
 var tx=((m.info.title&&m.info.title.text)||'')+' '+(m.info.allText||''),W=m.info.sheet.width,H=m.info.sheet.height,r=T2?window.__apxTab2(tx,W,H,!!(m.unitsIn&&m.unitsIn.inch)):window.__apxScaleCalc(tx,W,H);if(!r)return null;
 var f0=(m.V&&(m.V.front||m.V.ortho&&m.V.ortho[0]||m.V.iso))||m.front;if(!f0||!f0.ob)return null;var big=Math.max(f0.ob.w,f0.ob.h),mmN=big*r.mmpx,mmO=big*(m.mmpx||0);
 if(mmN<10||mmN>6000)return null;if(sc==='niska'&&mmO>0&&Math.abs(mmN-mmO)/mmO<=0.25)return null;/* WIP12: skala z wymiarów „średnia/wysoka” ustępuje tabliczce tylko gdy jest fizycznie niewiarygodna: część ≥2× mniejsza niż wg tabliczki, albo rysunek w calach i różnica > 25 %. Tabliczka „1:1” przy dużych ramach PPK to domyślny wpis szablonu – tam wymiary wygrywają. */if(T2&&(sc==='średnia'||sc==='wysoka')){if(!(mmO>0))return null;var rr=mmN/mmO,inch=!!(m.unitsIn&&m.unitsIn.inch&&!m.unitsIn.reverted);if(!(rr>2||inch&&Math.abs(rr-1)>0.25))return null}
 return {mmpx:r.mmpx,src:'APPROXIMATE: skala z tabliczki 1:'+r.n+' + arkusz '+r.fmt+' ('+Math.round(mmN)+' mm największy rzut; było: '+(m.scaleSrc||sc)+')',n:r.n,fmt:r.fmt,from:{mmpx:m.mmpx,src:m.scaleSrc,conf:sc}}}catch(e){window.__apxErr=String(e);return null}};
/* krok 5: opis na ekranie wyniku (PL/EN/DE): skąd skala, zaokrąglenie, typoszereg, cale → mm; wskazówka „wpisz 1 wymiar”. */
var TX={pl:{apx:'APPROXIMATE · wymiary szacunkowe',sc:'skala z tabliczki 1:{n} + arkusz {f}',g:'brak wymiarów – przyjęto największy rzut {b} mm',r:'gabaryt zaokrąglony do {s} mm',t:'grubości i profile z typoszeregu',in:'rysunek w calach – wymiary przeliczone ×25,4 mm',hint:'Wpisz jeden prawdziwy wymiar (np. długość), a cały model przeskaluję.'},
 en:{apx:'APPROXIMATE · estimated dimensions',sc:'scale from title block 1:{n} + sheet {f}',g:'no dimensions – largest view taken as {b} mm',r:'overall size rounded to {s} mm',t:'thicknesses and profiles from standard series',in:'drawing in inches – dimensions converted ×25.4 mm',hint:'Enter one real dimension (e.g. length) and I will rescale the whole model.'},
 de:{apx:'APPROXIMATE · geschätzte Maße',sc:'Maßstab aus Schriftfeld 1:{n} + Blatt {f}',g:'keine Maße – größte Ansicht als {b} mm angenommen',r:'Gesamtmaß auf {s} mm gerundet',t:'Dicken und Profile aus Normreihe',in:'Zeichnung in Zoll – Maße umgerechnet ×25,4 mm',hint:'Ein echtes Maß eingeben (z. B. Länge) – das ganze Modell wird neu skaliert.'}};
function L3(){var l='pl';try{l=(window.__lang||localStorage.getItem('oria_lang')||'pl').slice(0,2)}catch(e){}return TX[l]?l:'pl'}
function fm(s,o){return s.replace(/\{(\w)\}/g,function(_,k){return o[k]!=null?o[k]:''})}
window.__apxNote=function(m){if(!m)return null;var X=TX[L3()],P=[],U=m.unitsIn&&m.unitsIn.inch&&m.unitsIn.conv&&!m.unitsIn.reverted;
 var approx=!!(m.apx||(m.scaleConf==='zgadnięta'&&!(m.links||[]).length));if(!approx&&!U)return null;
 if(m.apx)P.push(fm(X.sc,{n:m.apx.n,f:m.apx.fmt}));else if(approx){var f0=(m.V&&(m.V.front||m.V.iso))||m.front;P.push(fm(X.g,{b:f0&&f0.ob?Math.round(Math.max(f0.ob.w,f0.ob.h)*m.mmpx):500}))}
 if(m.apxRound)P.push(fm(X.r,{s:m.apxRound.to>=100?5:1}));if(approx&&window.__apxLoose)P.push(X.t);if(U)P.push(X.in);
 return {head:approx?X.apx:null,parts:P,hint:approx?X.hint:null}};
function wrapS(){var o=window.showAuto2;if(typeof o!=='function'||o.__apx)return;var w=function(m){var r=o.apply(this,arguments);try{var N=window.__apxNote(m),R=document.getElementById('recog1');if(N&&R&&!document.querySelector('#app .apxnote')){var p=document.createElement('p');p.className='hint small apxnote';p.setAttribute('data-apx',m.apx?'tab':(N.head?'guess':'inch'));p.textContent=(N.head?N.head+': ':'')+N.parts.join(' · ')+(N.hint?' '+N.hint:'');R.after(p)}}catch(e){window.__apxErr=String(e)}return r};w.__apx=1;window.showAuto2=w}
try{if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wrapS);else setTimeout(wrapS,0)}catch(e){}
})();
