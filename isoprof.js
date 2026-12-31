/* oria-251 #isoprof (od oria-249-owbon domyślnie ON; wyłącznik #isoprof=0): profil ramy przestrzennej z izometrii (isoFrame, p2_mid.js) brany z oznaczenia profilu na rysunku
   (RHS/SHS/RK/□/KWADRAT/PROFIL ZAMKNIĘTY/QUADRATROHR/RECHTECKROHR A×B[×t]), zamiast „2% największego wymiaru” (p2_mid.js:102).
   (a) parser oznaczeń: x/X/×/*, spacje, przecinek dziesiętny, „mm”, błędy OCR O→0 w liczbach, zapis odwrotny „40×40×3 RHS”; L, Ø/CHS, IPE/HEA/HEB/UPN rozpoznawane, ale nie budowane (zostaje stara reguła);
   (b) wybór: jedno oznaczenie przekroju zamkniętego na rysunku. GPT v2: kilka RÓŻNYCH przekrojów (albo obok nich inne kształty: L/Ø/I) → nie biorę najczęstszego,
       bo nie wiadomo, który pręt ma który profil – zostaje stara reguła z jawną niepewnością; profil bez grubości ścianki albo z niejednoznacznym słowem (PROFIL, VIERKANT) nie jest przedstawiany jako pewna rura RHS;
   (c) przebudowa prętów wybranej ramy z izometrii PO wyborze bryły i wszystkich skalowaniach (iso_first fitDims, #vdim, dociągnięcia) – wybór kandydata bez zmian: węzły (osie prętów) skalowane, przekrój stały = profil z opisu (rura prostokątna ze ścianką, gdy t znane);
       gabaryt zewnętrzny bez zmian. Brak/niepewny opis → geometria bez zmian, w opisie „profil szacunkowy”.
   OFF: plik nic nie instaluje (żadnych opakowań funkcji), więc wynik = bez pliku. Reguły ogólne, bez stałych pod konkretny rysunek. */
(function(){'use strict';
function q(){try{return location.hash+'&'+location.search}catch(e){return ''}}
/* oria-249-owbon: moduł WŁĄCZONY domyślnie; awaryjny wyłącznik #isoprof=0 (hash lub query) albo #def28=0 (wszystkie domyślne naraz). #isoprof=1 nadal włącza. */
function defOn(n){try{var h=q()+'&';var m=new RegExp('[#&?]'+n+'=([01])(?:&|$)').exec(h);if(m)return m[1]==='1';var w=window['__'+n];if(w===0||w===false)return false;if(w===1||w===true)return true;if(/[#&?]def28=0(?:&|$)/.test(h))return false;return true}catch(e){return false}}
function on(){return defOn('isoprof')}
function vdimOn(){return defOn('vdim')}
/* ---------- (a) parser ---------- */
function norm(t){return String(t||'').toUpperCase().replace(/[×✕✖⨯*]/g,'X').replace(/[▢◻⬜☐]/g,'□').replace(/Ę/g,'E').replace(/Ą/g,'A').replace(/Ó/g,'O').replace(/[ \t\u00a0]+/g,' ')}
function num(s){if(s==null)return null;if(!/\d/.test(s))return null;var z=String(s).replace(/O/g,'0').replace(',','.');/* „01”, „05” – numer widoku/pozycji, nie wymiar */if(/^0\d/.test(z))return null;var v=parseFloat(z);return isFinite(v)?v:null}
var N='([0-9O]{1,3}(?:[.,][0-9O]{1,2})?)',X='\\s?X\\s?',MM='(?:\\s?MM)?',B='(?:^|[^A-Z0-9])';
var KWR='(RHS|SHS|RK|KWADRAT\\S*|PROFIL(?:\\s?ZAMKNI\\S*)?|PROSTOK\\S*|QUADRATROHR|RECHTECKROHR|VIERKANTROHR|VIERKANT|HOHLPROFIL|□)';
var RX=[
 /* rura prostokątna / kwadratowa: KW A×B[×t] */
 {k:'rect',re:new RegExp(B+KWR+'\\s?[-:]?\\s?'+N+MM+X+N+MM+'(?:'+X+N+MM+')?','g'),f:function(m){return rect(m[1],m[2],m[3],m[4])}},
 /* zapis odwrotny: A×B×t RHS */
 {k:'rect',re:new RegExp(B+N+X+N+X+N+MM+'\\s?(RHS|SHS|RK|QUADRATROHR|RECHTECKROHR|VIERKANTROHR)(?![A-Z])','g'),f:function(m){return rect(m[4],m[1],m[2],m[3])}},
 {k:'L',re:new RegExp(B+'(?:L|KATOWNIK|KĄTOWNIK|WINKEL)\\s?'+N+X+N+'(?:'+X+N+')?(?![0-9])','g'),f:function(m){var a=num(m[1]),b=num(m[2]),c=num(m[3]);if(!(a>=10))return null;return c!=null?{shape:'L',w:a,h:b,t:c}:{shape:'L',w:a,h:a,t:b}}},
 {k:'O',re:new RegExp('(?:'+B+'(?:CHS|RURA)\\s?[ØΦ⌀]?|[ØΦ⌀])\\s?'+N+MM+'(?:'+X+N+')?','g'),f:function(m){var d=num(m[1]);/* samo „Ø13” to zwykle otwór, nie rura – rura tylko z grubością ścianki albo słowem RURA/CHS */if(m[2]==null&&!/CHS|RURA/.test(m[0]))return null;return d>=6?{shape:'O',d:d,t:num(m[2])}:null}},
 {k:'I',re:new RegExp(B+'(IPE|IPN|HEA|HEB|HEM|UPN|UPE|INP|UNP)\\s?'+N+'(?![0-9])','g'),f:function(m){var h=num(m[2]);return h>=50?{shape:'I',type:m[1],h:h}:null}}];
/* słowa jednoznacznie oznaczające rurę (przekrój zamknięty); „PROFIL”, „PROSTOK…”, „VIERKANT” (pręt pełny!) – przekrój niepewny */
var TUBE=/^(RHS|SHS|RK|KWADRAT|PROFIL\s?ZAMKNI|QUADRATROHR|RECHTECKROHR|VIERKANTROHR|HOHLPROFIL|□)/;
function rect(kw,a,b,t){var A=num(a),Bv=num(b),T=num(t);if(A==null||Bv==null)return null;
 var sq=/^(SHS|KWADRAT|QUADRAT|VIERKANT|□)/.test(kw);
 /* „SHS 40×3” / „□40×3”: dwie liczby, druga ≤ 1/4 pierwszej → kwadrat A×A ze ścianką */
 if(T==null&&sq&&Bv<=A/4){T=Bv;Bv=A}
 if(!(A>=10&&A<=400&&Bv>=10&&Bv<=400))return null;if(A/Bv>4||Bv/A>4)return null;
 var o={shape:'rect',w:Math.max(A,Bv),h:Math.min(A,Bv),t:null,kw:kw,tube:TUBE.test(kw)};if(T!=null){if(T>=0.5&&T<0.5*o.h)o.t=T;else o.tBad=T}return o}
function parse(text){var u=norm(text),out=[],sp=[];RX.forEach(function(r){r.re.lastIndex=0;var m;while((m=r.re.exec(u))){var p=null,a=m.index,b=m.index+m[0].length;/* jedno miejsce tekstu = jedno oznaczenie (zapis odwrotny nie łapie liczb sąsiedniego oznaczenia) */if(!sp.some(function(x){return a<x[1]&&b>x[0]})){try{p=r.f(m)}catch(e){}if(p){p.src=m[0].replace(/^[^A-Z0-9□ØΦ⌀]+/,'').trim();p.at=a;out.push(p);sp.push([a,b])}}if(m[0].length===0)r.re.lastIndex++}});return out}
function key(p){return p.shape==='rect'?'R'+p.w+'x'+p.h:p.shape==='L'?'L'+p.w+'x'+p.h+'x'+p.t:p.shape==='O'?'O'+p.d:'I'+p.type+p.h}
/* ---------- (b) wybór ---------- */
function pickProf(text,source){var P=parse(text),G={},oth=0,ign=[],inc={};var srcN=source||'tekst rysunku (OCR)';
 /* GPT przegląd 3: oznaczenie NIEKOMPLETNE (przekrój zamknięty bez grubości ścianki, np. urwane OCR „RHS 40×40×”) NIE GŁOSUJE:
    nie tworzy grupy, nie unieważnia zgodnych kompletnych; trafia do diagnostyki (ignored) z oryginalnym tekstem, pozycją i źródłem.
    Kompletne = A×B×t z liczbą grubości (także niepoprawną – „40×40×30” to sprzeczna, nie brakująca informacja, więc głosuje i daje niepewność). */
 P.forEach(function(p){if(p.shape!=='rect'){oth++;return}
  if(p.t==null&&p.tBad==null){ign.push({status:'incomplete/ignored',src:p.src,at:p.at,source:srcN,why:'brak grubości ścianki – oznaczenie niekompletne, nie głosuje'});var ik=key(p);(inc[ik]=inc[ik]||{k:ik,n:0,ps:[]}).n++;inc[ik].ps.push(p);return}
  var k=key(p);(G[k]=G[k]||{k:k,n:0,ps:[]}).n++;G[k].ps.push(p)});
 var L=Object.keys(G).map(function(k){return G[k]}).sort(function(a,b){return b.n-a.n});
 var r={found:P.length,groups:L.map(function(g){return g.k+':'+g.n}),other:oth,complete:L.reduce(function(s,g){return s+g.n},0),incomplete:ign.length,ignored:ign};
 if(!L.length){var IL=Object.keys(inc).map(function(k){return inc[k]}).sort(function(a,b){return b.n-a.n});
  if(!IL.length){r.why=P.length?'oznaczenie profilu innego kształtu ('+P.slice(0,3).map(function(p){return p.src}).join(', ')+') – przekrój nieobsługiwany':'brak oznaczenia profilu w opisie';return r}
  /* same niekompletne → NIEPEWNY (wymiary zewnętrzne tylko informacyjnie) */
  var ig=IL[0];r.prof={shape:'rect',w:ig.ps[0].w,h:ig.ps[0].h,t:null,n:0,src:ig.ps[0].src,certain:false,ignored:ign.length,
   name:'profil '+ig.ps[0].w+'×'+ig.ps[0].h,unsure:'brak kompletnego oznaczenia (z grubością ścianki) – '+ign.length+' niekompletnych pominięto'+(IL.length>1?' (różne wymiary)':'')};return r}
 if(L.length>1){r.why='kilka różnych profili na rysunku ('+L.slice(0,4).map(function(g){return g.ps[0].src+' ×'+g.n}).join(' / ')+') – nie wiadomo, który pręt ma który profil';r.multi=L.length;return r}
 if(oth>0){r.why='obok przekroju zamkniętego są inne kształty profilu ('+P.filter(function(p){return p.shape!=='rect'}).slice(0,3).map(function(p){return p.src}).join(', ')+') – przypisanie do prętów nieznane';return r}
 var g=L[0],tc={};g.ps.forEach(function(p){if(p.t!=null)tc[p.t]=(tc[p.t]||0)+1});var ts=Object.keys(tc).sort(function(a,b){return tc[b]-tc[a]});
 if(ts.length>1&&tc[ts[0]]===tc[ts[1]]){r.tAmb=ts.join('/')}
 var t=ts.length&&!r.tAmb?+ts[0]:null,p0=g.ps.filter(function(p){return p.t===t})[0]||g.ps[0];
 /* GPT przegląd 2+3: pewność TYLKO gdy KAŻDE KOMPLETNE oznaczenie jednoznacznie mówi „rura” i KAŻDE ma tę samą, poprawną grubość ścianki.
    „RHS 40×40×3” obok „PROFIL 40×40×3”, różne grubości, niepoprawna grubość → niepewny → bez przebudowy geometrii (applyPick). Niekompletne nie głosują. */
 var allTube=g.ps.every(function(p){return p.tube}),allT=t!=null&&g.ps.every(function(p){return p.t===t}),cert=allTube&&allT;
 if(!allTube&&g.ps.some(function(p){return p.tube}))r.mixKw=1;if(!allT)r.tMix=g.ps.map(function(p){return p.t==null?(p.tBad!=null?'?'+p.tBad:'–'):p.t}).join('/');
 r.prof={shape:'rect',w:g.ps[0].w,h:g.ps[0].h,t:t,n:g.n,src:p0.src,certain:cert,ignored:ign.length,
  name:cert?(g.ps[0].w===g.ps[0].h?(g.ps.some(function(p){return /^SHS/.test(p.kw)})?'SHS':'RHS'):'RHS')+' '+g.ps[0].w+'×'+g.ps[0].h+'×'+t:'profil '+g.ps[0].w+'×'+g.ps[0].h+(t!=null?'×'+t:''),
  unsure:cert?null:(!allTube?(r.mixKw?'nie każde kompletne oznaczenie mówi, że to rura (np. „PROFIL” obok „RHS”)':'oznaczenie nie mówi jednoznacznie, że to rura'):t==null&&!r.tAmb&&!ts.length?'grubość ścianki niepoprawna ('+r.tMix+')':'różne grubości ścianki w oznaczeniach ('+r.tMix+')')+(r.tAmb?' (kilka grubości: '+r.tAmb+')':'')};
 return r}
function ignTxt(P){return P&&P.ignored&&P.ignored.length?' (pominięto '+P.ignored.length+' niekompletne oznaczenie OCR: '+P.ignored.slice(0,3).map(function(x){return '„'+x.src+'”'}).join(', ')+')':''}
/* ---------- (c) przebudowa prętów ---------- */
function mergeG(G){var n=0;G=G.map(function(g){return g.index?g.toNonIndexed():g});G.forEach(function(g){n+=g.attributes.position.count});var a=new Float32Array(n*3),o=0;G.forEach(function(g){a.set(g.attributes.position.array,o);o+=g.attributes.position.array.length});var r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(a,3));return r}
function box(c,s){var g=new THREE.BoxGeometry(s[0],s[1],s[2]);g.translate(c[0],c[1],c[2]);return g}
function med(a){a=a.slice().sort(function(x,y){return x-y});return a[a.length>>1]}
/* geometria isoFrame = sklejone prostopadłościany po 36 wierzchołków: bar() (p2_mid.js:75) = THREE.BoxGeometry (24 wierzchołki + 36 indeksów), mergeG (p2_mid.js:74) robi toNonIndexed → 36 wierzchołków
   na pręt w kolejności prętów; finalize (js/app_main.js:898) tylko przesuwa i liczy normalne (bez indeksu), scale/rotateY(90°) zachowują kolejność.
   GPT v2: założenie SPRAWDZANE, nie przyjmowane: każda paczka 36 wierzchołków musi być prostopadłościanem osiowym (na każdej osi tylko 2 wartości = 8 narożników),
   geometria bez indeksu i bez grup materiałów – inaczej null (bez przebudowy). */
function bars(g){if(!g||!g.attributes||!g.attributes.position||g.index||(g.groups&&g.groups.length))return null;var a=g.attributes.position.array,n=a.length/3;if(!n||n%36)return null;var R=[];
 var S=0;for(var q=0;q<a.length;q++)S=Math.max(S,Math.abs(a[q]));var eps=1e-5*Math.max(1,S);
 for(var i=0;i<n;i+=36){var mn=[1e18,1e18,1e18],mx=[-1e18,-1e18,-1e18];for(var j=i;j<i+36;j++)for(var d=0;d<3;d++){var v=a[j*3+d];if(v<mn[d])mn[d]=v;if(v>mx[d])mx[d]=v}
  for(j=i;j<i+36;j++)for(d=0;d<3;d++){v=a[j*3+d];if(Math.abs(v-mn[d])>eps&&Math.abs(v-mx[d])>eps)return null}
  var e=[mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]],ax=e.indexOf(Math.max.apply(0,e)),o=e.filter(function(x,k){return k!==ax});if(!(e[ax]>=1.5*Math.max(o[0],o[1])))return null;R.push({mn:mn,mx:mx,e:e,ax:ax})}return R}
function rebuild(g,prof){var R=bars(g);if(!R||R.length<4)return {skip:'geometria nie jest zbiorem prętów osiowych'};
 /* GPT v2: atrybuty inne niż położenie/normalne – kolor jednolity przenoszę, każdy inny (uv, kolor niejednolity, …) → bez przebudowy (nie gubię danych) */
 var col=null,extra=Object.keys(g.attributes).filter(function(k){return k!=='position'&&k!=='normal'});if(extra.length){if(extra.length===1&&extra[0]==='color'){var ca=g.attributes.color,cs=ca.itemSize,c0=Array.prototype.slice.call(ca.array,0,cs);for(var ci=0;ci<ca.count;ci++)for(var cj=0;cj<cs;cj++)if(Math.abs(ca.array[ci*cs+cj]-c0[cj])>1e-6)return {skip:'geometria z kolorami niejednolitymi – bez przebudowy'};col={v:c0,s:cs}}else return {skip:'geometria z atrybutami '+extra.join(',')+' – bez przebudowy'}}
 var E0=[1e18,1e18,1e18],E1=[-1e18,-1e18,-1e18];R.forEach(function(b){for(var d=0;d<3;d++){E0[d]=Math.min(E0[d],b.mn[d]);E1[d]=Math.max(E1[d],b.mx[d])}});var E=[0,1,2].map(function(d){return E1[d]-E0[d]});
 var tp=[0,1,2].map(function(d){var x=R.filter(function(b){return b.ax!==d}).map(function(b){return b.e[d]});return x.length?med(x):0});
 var A=prof.w,Bh=prof.h,t=prof.t;
 /* orientacja: pręty poziome – większy bok pionowo (Y), mniejszy w poziomie; słupy – większy bok wzdłuż X */
 var sec=function(ax){return ax===1?[A,null,Bh]:ax===0?[null,A,Bh]:[Bh,A,null]};
 var s=[0,1,2].map(function(d){var x=0;R.forEach(function(b){if(b.ax!==d)x=Math.max(x,sec(b.ax)[d])});return x});
 var big=Math.max(E[0],E[1],E[2]);for(var d=0;d<3;d++){if(!(E[d]-tp[d]>0))return {skip:'oś '+d+' bez rozpiętości'}}
 if(A>0.15*big)return {skip:'profil '+A+' mm za duży względem ramy ('+Math.round(big)+' mm) – opis niepewny'};
 for(d=0;d<3;d++)if(R.some(function(b){return b.ax===d})&&E[d]-s[d]<2*A)return {skip:'profil '+A+' mm za duży względem rozpiętości osi '+d};
 var nn=function(d,c){var lo=E0[d]+tp[d]/2,hi=E1[d]-tp[d]/2;return E0[d]+s[d]/2+(c-lo)/(hi-lo)*(E[d]-s[d])};
 var G=[],plates=0,lens=[];R.forEach(function(b){var ax=b.ax,c=[0,0,0],sz=sec(ax).slice(),a0=nn(ax,b.mn[ax]),a1=nn(ax,b.mx[ax]);
  for(var k=0;k<3;k++)if(k!==ax)c[k]=nn(k,(b.mn[k]+b.mx[k])/2);c[ax]=(a0+a1)/2;sz[ax]=Math.max(a1-a0,1e-3);lens.push(Math.round(a1-a0));
  var cr=[0,1,2].filter(function(k){return k!==ax});
  if(t!=null&&t<0.5*Math.min(sz[cr[0]],sz[cr[1]])){/* rura prostokątna: 4 ścianki */
   var k0=cr[0],k1=cr[1];[-1,1].forEach(function(sg){var cc=c.slice(),ss=sz.slice();cc[k0]+=sg*(sz[k0]/2-t/2);ss[k0]=t;G.push(box(cc,ss));
    var cc2=c.slice(),ss2=sz.slice();cc2[k1]+=sg*(sz[k1]/2-t/2);ss2[k1]=t;ss2[k0]=sz[k0]-2*t;G.push(box(cc2,ss2))});plates+=4}
  else{G.push(box(c,sz));plates++}});
 var ng=mergeG(G);if(col){var na=new Float32Array(ng.attributes.position.count*col.s);for(var ii=0;ii<ng.attributes.position.count;ii++)for(var jj=0;jj<col.s;jj++)na[ii*col.s+jj]=col.v[jj];ng.setAttribute('color',new THREE.BufferAttribute(na,col.s))}
 ng.computeVertexNormals();/* metadane: płytka kopia userData (np. znaczniki silnika); nazwa/opis/materiał są na kandydacie (p.name/p.how), nie na geometrii */ng.userData=Object.assign({},g.userData||{});return {geo:ng,members:R.length,plates:plates,E:E.map(Math.round),tOld:tp.map(function(x){return Math.round(x*10)/10}),sec:[A,Bh,t],lens:lens}}
var IFH=/P2: rama \+ izometria/;
/* po wyborze bryły (rebuild): tylko gdy wybrana jest rama z izometrii – wybór kandydata i jego ocena (iou) bez zmian;
   przebudowa z końcowej geometrii (po fitDims, #vdim i dociąganiach w rebuild) */
function applyPick(m){var p=m&&m.pick;if(!p||!p.geo||p.__isoprof)return null;if(!(p.p2iso&&IFH.test(p.how||'')))return null;p.__isoprof=1;
 var text=String(m.allText||(m.info&&m.info.allText)||''),P=pickProf(text,m.allText?'m.allText (OCR rysunku)':'m.info.allText (OCR rysunku)'),log={pick:P,applied:[]};m.isoprof=log;window.__isoprofLog=log;
 if(!P.prof){p.how=(p.how||'')+' · #isoprof: profil szacunkowy (2% gabarytu) – '+P.why;log.applied.push([p.name,'bez zmian',P.why]);return log}
 /* GPT przegląd 2: profil niepewny → BEZ przebudowy geometrii (zostaje bryła silnika), tylko opis z powodem */
 if(!P.prof.certain){p.how=(p.how||'')+' · #isoprof: '+P.prof.name+' – NIEPEWNY: '+P.prof.unsure+ignTxt(P)+' – bez przebudowy prętów';log.applied.push([p.name,'bez zmian','profil niepewny: '+P.prof.unsure]);log.certain=false;return log}
 var g0=m.geo&&m.geo!==p.geo&&bars(m.geo)?m.geo:p.geo,r=rebuild(g0,P.prof);
 if(r.skip){p.how=(p.how||'')+' · #isoprof: profil szacunkowy (2% gabarytu) – '+r.skip;log.applied.push([p.name,'bez zmian',r.skip]);return log}
 var ng=r.geo;if(window.finalize)try{ng=window.finalize(ng)}catch(e){}ng.userData=ng.userData||{};ng.userData.profile={name:P.prof.name,w:P.prof.w,h:P.prof.h,t:P.prof.t,src:P.prof.src,certain:!!P.prof.certain,unsure:P.prof.unsure||null,ignored:(P.ignored||[]).map(function(x){return {status:x.status,src:x.src,source:x.source}})};
 if(m.geo===p.geo||m.geo===g0)m.geo=ng;p.geo=ng;ng.computeBoundingBox();var bb=ng.boundingBox;m.size=[bb.max.x-bb.min.x,bb.max.y-bb.min.y,bb.max.z-bb.min.z];
 var lbl=(P.prof.certain?'profil '+P.prof.name:P.prof.name+' – NIEPEWNY: '+P.prof.unsure)+' (z opisu rysunku „'+P.prof.src+'”, '+P.prof.n+'×'+(P.prof.t==null?'; pełny przekrój':'')+')'+ignTxt(P);
 p.how=/profil \d+×\d+/.test(p.how||'')?String(p.how).replace(/profil \d+×\d+/,lbl):(p.how||'')+' · '+lbl;
 log.applied.push([p.name,'przekrój '+r.sec.join('/')+' (było '+r.tOld.join('/')+')',r.members+' prętów, '+r.plates+' brył, gabaryt '+r.E.join('×')]);log.certain=!!P.prof.certain;
 /* GPT v2: kontrola, że m.geo (geometria pokazywana) to ta przebudowana – teraz i po zakończeniu bieżącego zadania (gdyby coś później ją podmieniło) */
 log.geoFinal=m.geo===ng?'tak':'NIE (m.geo ≠ przebudowana)';try{setTimeout(function(){log.geoLater=m.geo===ng?'tak':'NIE – m.geo podmienione po #isoprof'},0)}catch(e){}return log}
window.__isoprofCore={norm:norm,parse:parse,pickProf:pickProf,bars:bars,rebuild:rebuild,applyPick:applyPick};
if(!on())return;
/* opakowanie rebuild najbardziej zewnętrzne (inne zaczepy: ≤3 takty po load; ten: 5 taktów) */
function wrapR(){var o=window.rebuild;if(typeof o!=='function'||o.__isoprof)return false;
 var w=function(m){var r=o.apply(this,arguments);try{applyPick(m)}catch(e){window.__isoprofErr=String(e&&e.message||e)}return r};Object.keys(o).forEach(function(k){w[k]=o[k]});w.__isoprof=1;window.rebuild=w;return true}
function inst(n){var a=wrapR()||(window.rebuild&&window.rebuild.__isoprof);if(!a&&n<60)setTimeout(function(){inst(n+1)},50)}
window.addEventListener('load',function(){setTimeout(function(){setTimeout(function(){setTimeout(function(){setTimeout(function(){setTimeout(function(){inst(0)},0)},0)},0)},0)},0)});
})();
