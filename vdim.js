/* oria-250 #vdim (od oria-249-owbon domyślnie ON; wyłącznik #vdim=0): wymiary konstrukcji z liczb wymiarowych, nie z pikseli ramek.
   (a) skala liczona osobno dla każdego rzutu z jego własnych wymiarów; (b) role rzutów najpierw z podpisów FRONT/TOP/SIDE (PL/DE), potem ze zgodności rzutów;
   (c) gabaryt w mm z wymiarów (X: przód/góra poziomo, Y: przód/bok pionowo, Z: góra pionowo / bok poziomo); (d) szerszy wzorzec napisu gabarytu – tylko kontrola;
   (e) dociąganie do wymiarów każdej ramy (kandydaci „rama …”), tylko gdy ≥2 osie z wymiarem. Bryły obrotowe / rury / certoLow / mixpp ręczny / PDF b2e – bez zmian.
   OFF: plik nic nie instaluje (żadnych opakowań funkcji), więc wynik = bez pliku. Reguły ogólne, bez stałych pod konkretny rysunek. */
(function(){'use strict';
function q(){try{return location.hash+'&'+location.search}catch(e){return ''}}
/* oria-249-owbon: moduł WŁĄCZONY domyślnie; awaryjny wyłącznik #vdim=0 (hash lub query) albo #def28=0 (wszystkie domyślne naraz). #vdim=1 nadal włącza. */
function defOn(n){try{var h=q()+'&';var m=new RegExp('[#&?]'+n+'=([01])(?:&|$)').exec(h);if(m)return m[1]==='1';var w=window['__'+n];if(w===0||w===false)return false;if(w===1||w===true)return true;if(/[#&?]def28=0(?:&|$)/.test(h))return false;return true}catch(e){return false}}
function on(){return defOn('vdim')}
var U=function(t){return String(t||'').toUpperCase().replace(/[ĄÀÁÂ]/g,'A').replace(/Ć/g,'C').replace(/[ĘÉÈ]/g,'E').replace(/Ł/g,'L').replace(/Ń/g,'N').replace(/[ÓÖÔ]/g,'O').replace(/Ś/g,'S').replace(/[ŹŻ]/g,'Z').replace(/Ü/g,'U').replace(/ß/g,'SS').replace(/\s+/g,' ').trim()};
/* podpisy rzutów; przed słowem nie może stać litera (numer widoku „01”, „2TOPVIEW” dozwolone) */
var NL='(?:^|[^A-Z])';
var RX=[['front',new RegExp(NL+'(FRONT\\s?VIEW|FRONT\\s?ELEVATION|WIDOK\\s?Z\\s?PRZODU|WIDOK\\s?PRZEDNI|RZUT\\s?PIONOWY|VORDERANSICHT|FRONTANSICHT|ANSICHT\\s?VON\\s?VORNE?)')],
 ['top',new RegExp(NL+'(TOP\\s?VIEW|PLAN\\s?VIEW|WIDOK\\s?Z\\s?G[O0]RY|RZUT\\s?POZIOMY|DRAUFSICHT|ANSICHT\\s?VON\\s?OBEN)')],
 ['side',new RegExp(NL+'(SIDE\\s?VIEW|END\\s?VIEW|SIDE\\s?ELEVATION|WIDOK\\s?Z\\s?BOKU|WIDOK\\s?BOCZNY|WIDOK\\s?Z\\s?(LEWEJ|PRAWEJ)|RZUT\\s?BOCZNY|SEITENANSICHT|ANSICHT\\s?VON\\s?(LINKS|RECHTS))')],
 ['iso',/IZOMETR|ISOMETR|AKSONOMETR|AXONOMETR/]];
function labels(boxes){var L=[];(boxes||[]).forEach(function(b){if(!b||b.w==null||!b.text)return;var u=U(b.text);if(u.length>40)return;if(b.conf!=null&&b.conf>1&&b.conf<60)return;var role=null;RX.forEach(function(r){if(!role&&r[1].test(u))role=r[0]});if(!role)return;
  if(L.some(function(l){return l.role===role&&Math.abs(l.b.x+l.b.w/2-(b.x+b.w/2))<Math.max(l.b.w,b.w)&&Math.abs(l.b.y-b.y)<2*Math.max(l.b.h,b.h)}))return;L.push({role:role,b:b,t:b.text});});return L}
/* podpis ↔ rzut: podpis nad albo pod rzutem, zachodzi na niego w poziomie; jeden podpis na rzut i jedna rola na rzut */
function pairLabels(views,L,diag){var P=[];L.forEach(function(l,li){var b=l.b,bc=b.x+b.w/2;views.forEach(function(v,vi){var o=v.ob;if(!o)return;if(b.x>o.x+o.w+0.3*o.w||b.x+b.w<o.x-0.3*o.w)return;var lim=Math.max(0.6*o.h,8*b.h),ga=o.y-(b.y+b.h),gb=b.y-(o.y+o.h),g=null;if(ga>=-0.25*o.h&&ga<=lim)g=Math.max(0,ga);else if(gb>=-0.25*o.h&&gb<=lim)g=Math.max(0,gb)+0.15*o.h;if(g==null)return;P.push({li:li,vi:vi,c:g+0.3*Math.abs(bc-(o.x+o.w/2))})})});
 /* GPT v2: zamiast zachłannego „najtańsza para pierwsza” – przypisanie optymalne (najwięcej par, potem najmniejszy łączny koszt; jeden podpis na rzut, jedna rola na rzut).
    Rola jest niejednoznaczna, gdy istnieje przypisanie z tą samą liczbą par, w którym ta rola trafia na inny rzut, a łączny koszt różni się o mniej niż wysokość podpisu
    (podobne rzuty, podpis „pomiędzy”) – wtedy roli nie przypisuję (wraca reguła zgodności rzutów / role silnika), powód w diag. */
 var byL=L.map(function(){return []});P.forEach(function(p){byL[p.li].push(p)});var nodes=0,LIM=200000;
 function solve(ex){var best={n:-1,c:0,a:[]},uV={},uR={},cur=[];function dfs(li,n,c){if(++nodes>LIM)return;if(li===L.length){if(n>best.n||(n===best.n&&c<best.c-1e-9))best={n:n,c:c,a:cur.slice()};return}
   var r=L[li].role;byL[li].forEach(function(p){if(uV[p.vi]||uR[r]||(ex&&ex.r===r&&ex.vi===p.vi))return;uV[p.vi]=uR[r]=1;cur.push(p);dfs(li+1,n+1,c+p.c);cur.pop();uV[p.vi]=uR[r]=0});dfs(li+1,n,c)}dfs(0,0,0);return best}
 var out={},B=solve(null);if(nodes>LIM){/* GPT przegląd 2: zbyt wiele kombinacji – BEZ powrotu do reguły zachłannej; żadna rola nie jest pewna → wszystkie nieprzypisane (wracają role silnika / zgodność rzutów) */if(diag)diag.push('pairLabels: przekroczony limit '+LIM+' kombinacji – role nieprzypisane');return out}
 B.a.forEach(function(p){out[L[p.li].role]=p.vi});
 B.a.forEach(function(p){var r=L[p.li].role,tol=Math.max(1,+L[p.li].b.h||0);nodes=0;var A=solve({r:r,vi:p.vi});if(nodes>LIM){/* przegląd 2: sprawdzenie niejednoznaczności nieskończone → rola niepewna, nieprzypisana */delete out[r];if(diag)diag.push('rola '+r+' niepewna (limit kombinacji przy sprawdzaniu)');return}if(A.n===B.n&&A.c-B.c<tol){delete out[r];if(diag)diag.push('rola '+r+' niejednoznaczna (rzuty '+p.vi+'/'+(A.a.filter(function(q){return L[q.li].role===r}).map(function(q){return q.vi})[0])+', różnica kosztu '+(A.c-B.c).toFixed(1)+' < '+tol+' px)')}});
 return out}
function okNum(n){var t=String(n&&n.text||'');return n&&n.p&&+n.p.value>=20&&(n.conf==null||n.conf>=60)&&!/[øØ⌀ΦR]/i.test(n.p.prefix||'')&&!/[°×xX*]|^\s*[RØ⌀M]\d/.test(t)}
function med(a){a=a.slice().sort(function(x,y){return x-y});return a[a.length>>1]}
function cluster(R,tol){var best=null;R.forEach(function(a){var g=R.filter(function(b){return Math.abs(b.r-a.r)/a.r<tol}),k={};g.forEach(function(b){k[b.n]=1});var nk=Object.keys(k).length;if(!best||nk>best.k)best={k:nk,g:g}});return best}
/* wymiary rzutu. Źródła: (1) linie wymiarowe silnika (res.dimensions: wartość / długość linii wymiarowej między strzałkami) przypisane do rzutu,
   do którego przylega linia (równoległa do boku rzutu, zachodzi na niego ≥60 %, leży w pasie 0,5 wymiaru rzutu od obrysu albo w nim);
   (2) liczby OCR połączone z krawędzią tego rzutu (n.cands.e.v); (3) liczby tuż obok rzutu. Duplikaty OCR (ta sama wartość w tym samym miejscu, np. kopia z OCR obróconego) liczone raz. */
function dedupe(nums){var K=[];nums.forEach(function(n,ni){if(!okNum(n))return;var cx=n.x+n.w/2,cy=n.y+n.h/2,hh=Math.max(8,n.h||0,n.w||0);var dup=K.some(function(k){return k.v===+n.p.value&&Math.abs(k.cx-cx)<hh&&Math.abs(k.cy-cy)<hh});if(!dup)K.push({ni:ni,v:+n.p.value,cx:cx,cy:cy})});return K.map(function(k){return k.ni})}
function engDims(v,dims){var o=v.ob,D=[];(dims||[]).forEach(function(d,di){if(!d||!d.dimLine||d.reject||d.prefix||!(+d.value>=20))return;var a=d.dimLine[0],b=d.dimLine[1],dx=Math.abs(b[0]-a[0]),dy=Math.abs(b[1]-a[1]),L=Math.hypot(dx,dy);if(L<10)return;var h=dy<0.1*L,vt=dx<0.1*L;if(!h&&!vt)return;
  var lo,hi,c,olo,ohi,c0,c1,ext;if(h){lo=Math.min(a[0],b[0]);hi=Math.max(a[0],b[0]);c=(a[1]+b[1])/2;olo=o.x;ohi=o.x+o.w;c0=o.y;c1=o.y+o.h;ext=o.h}else{lo=Math.min(a[1],b[1]);hi=Math.max(a[1],b[1]);c=(a[0]+b[0])/2;olo=o.y;ohi=o.y+o.h;c0=o.x;c1=o.x+o.w;ext=o.w}
  var ov=Math.min(hi,ohi)-Math.max(lo,olo);if(ov<0.6*(hi-lo))return;var dist=c<c0?c0-c:(c>c1?c-c1:0);if(dist>0.5*ext)return;D.push({n:'e'+di,v:+d.value,h:h,len:L,r:+d.value/L,how:'linia',dist:dist})});return D}
function viewDims(v,nums,dims,keep){var o=v.ob,D=engDims(v,dims);(keep||nums.map(function(n,i){return i})).forEach(function(ni){var n=nums[ni];if(!okNum(n))return;var hit=null;(n.cands||[]).forEach(function(c){var e=c&&c.e;if(!e||e.v!==v||!(e.len>0))return;var h=e.h!=null?!!e.h:!n.vert;if(!hit||c.d<hit.d)hit={h:h,len:e.len,d:c.d||0,how:'krawędź'}});
  if(!hit){var cx=n.x+n.w/2,cy=n.y+n.h/2,vt=!!n.vert,ins=cx>=o.x&&cx<=o.x+o.w&&cy>=o.y&&cy<=o.y+o.h;if(!ins){if(vt&&cy>=o.y&&cy<=o.y+o.h&&((cx<o.x&&cx>o.x-0.3*o.w)||(cx>o.x+o.w&&cx<o.x+1.3*o.w)))hit={h:false,len:o.h,how:'obok'};else if(!vt&&cx>=o.x&&cx<=o.x+o.w&&((cy<o.y&&cy>o.y-0.3*o.h)||(cy>o.y+o.h&&cy<o.y+1.3*o.h)))hit={h:true,len:o.w,how:'obok'};}}
  if(hit)D.push({n:ni,v:+n.p.value,h:hit.h,len:hit.len,r:+n.p.value/hit.len,how:hit.how})});return D}
/* skala rzutu: najpierw linie wymiarowe silnika (najdokładniejsze), potem krawędzie, na końcu „obok”; największa grupa zgodnych (±6 %), mediana */
function viewScale(D){if(!D.length)return null;var src=['linia','krawędź','obok'];for(var i=0;i<src.length;i++){var R=D.filter(function(d){return d.how===src[i]});if(!R.length)continue;var c=cluster(R,0.06);if(!c)continue;
  /* liczby OCR z tą samą skalą (±6 %) dokładają poparcie */var s=med(c.g.map(function(d){return d.r})),ex=D.filter(function(d){return d.how!==src[i]&&Math.abs(d.r-s)/s<0.06}),k={};c.g.concat(ex).forEach(function(d){k[d.v+(d.h?'h':'v')]=1});return {s:s,sup:Object.keys(k).length,src:src[i]}}return null}
/* napis gabarytu – szerszy wzorzec. GPT v2: to ŹRÓDŁO TEKSTOWE (OCR napisu), nie potwierdzony wymiar: służy do kontroli; oś uzupełniona z napisu jest znakowana (Dtext, Dsrc „tekst: …”) i opisana w c.how jako niepotwierdzona */
var ORX=/(ENVELOPE|OVERALL(\s?(SIZE|DIM\w*))?|OUTSIDE\s?DIM\w*|EXTERNAL\s?DIM\w*|GESAMTMA(SS|ẞ)E?|AUSSENMA(SS|ẞ)E?|ABMESSUNGEN|HULLMA(SS|ẞ)E?|GABARYT\w*|WYMIARY(\s?(ZEWN\w*|CALKOWITE|GABARYTOWE))?|ROZM[ĚE]RY|DIMENSIONS)[^0-9]{0,40}?(\d{2,5}(?:[.,]\d)?)\s*[X×*]\s*(\d{2,5}(?:[.,]\d)?)\s*[X×*]\s*(\d{2,5}(?:[.,]\d)?)/;
function overallText(t){var u=U(t).replace(/,(?=\d)/g,'.');var m=u.match(ORX);if(!m)return null;var a=m.slice(-3).map(function(x){return +x});return a.every(function(x){return x>0})?{v:a,key:m[1],src:'tekst',confirmed:false}:null}
var AX={front:[0,1],top:[0,2],side:[2,1]};/* [oś poziomu, oś pionu] */
function core(m){var V=m.V||{},all=(V.ortho||[]).filter(function(v){return v&&v.ob});var main=all.filter(function(v){return !v.iso&&!v.detail});var info=m.info||{},boxes=info.allBoxes||[],nums=m.nums||[],dims=(m.res&&m.res.dimensions)||[],keep=dedupe(nums);
 var out={roles0:{front:idx(V.front),top:idx(V.top),side:idx(V.side)},labels:[],roles:null,rolesSrc:null,sc:[],D:[null,null,null],Dsrc:['','',''],Dtext:[false,false,false],overall:null,overallSrc:null,check:null,notes:[]};
 function idx(v){return v?all.indexOf(v):-1}
 var L=labels(boxes);out.labels=L.map(function(l){return [l.role,String(l.t).slice(0,30)]});
 var cand=all.filter(function(v){return !v.detail});var pr=pairLabels(cand,L,out.notes);var R={};['front','top','side'].forEach(function(r){if(pr[r]!=null&&!cand[pr[r]].iso)R[r]=cand[pr[r]]});
 /* skala każdego rzutu */var SC=new Map();main.forEach(function(v){var D=viewDims(v,nums,dims,keep),s=viewScale(D);SC.set(v,{D:D,s:s});out.sc.push([v.ob.x|0,v.ob.y|0,v.ob.w|0,v.ob.h|0,s?+s.s.toFixed(4):null,s?s.sup:0,D.map(function(d){return d.v+(d.h?'h':'v')+'/'+d.how[0]+(+d.r).toFixed(2)}).join(' ')])});
 var nR=Object.keys(R).length;if(nR>=2)out.rolesSrc='podpisy';
 else{/* zgodność rzutów: przód i góra – ta sama szerokość w mm, przód i bok – ta sama wysokość w mm (każdy rzut swoją skalą) */var mm=function(v){var x=SC.get(v);return x&&x.s&&x.s.sup>=1?[v.ob.w*x.s.s,v.ob.h*x.s.s]:null};var M=main.filter(function(v){return mm(v)});var best=null,ag=function(a,b){return Math.abs(a-b)/Math.max(a,b)};
  M.forEach(function(f){if(R.front&&f!==R.front)return;M.forEach(function(t){if(t===f||(R.top&&t!==R.top))return;M.forEach(function(s){if(s===f||s===t||(R.side&&s!==R.side))return;var F=mm(f),T=mm(t),S=mm(s),e1=ag(F[0],T[0]),e2=ag(F[1],S[1]),e3=ag(T[1],S[0]);if(e1<0.08&&e2<0.08&&e3<0.12){var c=e1+e2+e3;if(!best||c<best.c)best={c:c,f:f,t:t,s:s}}})})});
  if(best){R={front:best.f,top:best.t,side:best.s};out.rolesSrc=nR?'podpis + zgodność rzutów':'zgodność rzutów'}}
 if(out.rolesSrc)out.roles={front:idx(R.front),top:idx(R.top),side:idx(R.side)};
 var RR=out.rolesSrc?R:{front:V.front,top:V.top,side:V.side};
 /* gabaryt z wymiarów: na każdej osi największy wymiar rzutu zgodny z jego skalą (±15 %) */var C=[[],[],[]];['front','top','side'].forEach(function(r){var v=RR[r];if(!v)return;var x=SC.get(v);if(!x||!x.s)return;x.D.forEach(function(d){if(Math.abs(d.r-x.s.s)/x.s.s>0.15&&!(d.len>=0.85*(d.h?v.ob.w:v.ob.h)))return;/* wymiar gabarytowy obejmuje większość rzutu (≥60 % jego rozmiaru w mm, liczonego skalą tego rzutu) – małe wymiary (grubości, otwory) nie są gabarytem */if(d.v<0.6*(d.h?v.ob.w:v.ob.h)*x.s.s)return;var a=AX[r][d.h?0:1];C[a].push({v:d.v,r:r})})});
 for(var a=0;a<3;a++){if(!C[a].length)continue;var mx=Math.max.apply(0,C[a].map(function(c){return c.v})),src=C[a].filter(function(c){return c.v===mx}).map(function(c){return c.r});out.D[a]=mx;out.Dsrc[a]='wymiar('+src.join('+')+')'}
 var ov=overallText(info.allText||'');if(ov){out.overall=ov.v;out.overallSrc='tekst (napis gabarytu z OCR) – niepotwierdzony wymiarem';var used=out.D.filter(Boolean),rest=ov.v.slice();used.forEach(function(u){var i=rest.findIndex(function(r){return Math.abs(r-u)/u<0.01});if(i>=0)rest.splice(i,1)});var nOk=ov.v.length-rest.length;out.check=nOk===3?'zgodny z napisem gabarytu':(used.length===3?'NIEZGODNY z napisem gabarytu ('+ov.v.join('×')+')':'częściowo zgodny z napisem');
  /* brak wymiaru na jednej osi, a napis ma dokładnie jedną nieużytą wartość → uzupełniam (źródło: napis) */var miss=[0,1,2].filter(function(i){return !out.D[i]});if(miss.length===1&&rest.length===1&&nOk===2){out.D[miss[0]]=rest[0];out.Dsrc[miss[0]]='tekst: napis gabarytu (niepotwierdzony wymiarem)';out.Dtext[miss[0]]=true}}
 out.nD=out.D.filter(Boolean).length;return {out:out,R:RR}}
function protectedKind(m){return m.kind==='rot'||!!m.certoLow||m.kindAlias==='mixpp'||!!m.b2e||m.kind==='pipe'||m.kind==='elbow'}
var FR=/(^|\s)rama(\s|$)|^rama/i;
/* KONWENCJA OSI (silnik Oriaweld, three.js): X = szerokość (szerokość rzutu przedniego), Y = wysokość (pion, w górę), Z = głębokość.
   m.size i gabaryty silnika to [X, Y, Z] = [szerokość, wysokość, głębokość]; D z #vdim: D[0] = szerokość (przód), D[1] = wysokość, D[2] = głębokość.
   Projekt OWB-01 (expected.json) podaje width × depth × height = 1200 × 600 × 800 – ta sama bryła w zapisie silnika to 1200 × 800 × 600. */
/* GPT v2: znacznik „już dociągnięte” na GEOMETRII (WeakSet), nie na obiekcie kandydata – nowe c.geo przy ponownym candidates() jest dociągane, ta sama geometria nigdy dwa razy */
var FIT=typeof WeakSet==='function'?new WeakSet():{has:function(){return false},add:function(){}};
/* oria-251-ppklist: długości na liście elementów po dociągnięciu gabarytu #vdim (przyczyna: c1_ppk_sheetpress_bottom_frame – gabaryt 1666→1342, lista nadal 1666) */
function ppkOn(){try{var h=q()+'&';if(/[#&?]ppklist=0(?:&|$)/.test(h))return false;var w=window.__ppklist;if(w===0||w===false)return false;return true}catch(e){return true}}
var PLRX=/^(.*profil[^,]*, dł\. )(\d+)( mm, (poziomo|pionowo).*)$/;
function ppkList(c,K,rot){if(!ppkOn()||!c||!c.geo||!c.geo.userData)return null;var PL=c.geo.userData.partsList;if(!Array.isArray(PL)||!PL.length)return null;
 /* skalowanie jest przed obrotem: pręt poziomy biegnie wzdłuż X (K[0]), pionowy wzdłuż Y (K[1]); obrót 90° wokół Y długości nie zmienia */
 var chg=[];
 var out=PL.map(function(t){var mm=PLRX.exec(String(t));if(!mm)return t;var f=mm[4]==='poziomo'?K[0]:K[1];if(!(f>0)||Math.abs(f-1)<=0.02)return t;var L0=+mm[2],L1=Math.round(L0*f);if(L1===L0)return t;chg.push(L0+'→'+L1);return mm[1]+L1+mm[3]});
 if(!chg.length)return null;c.geo.userData.partsList=out;c.how=(c.how||'')+' · #ppklist: długości na liście elementów wg poprawionego gabarytu ('+chg.join(', ')+')';return chg}
function fit(m,c,D,info){if(!c||!c.geo||FIT.has(c.geo))return;FIT.add(c.geo);
 /* oria-249-owbon: role rzutów niepewne (brak podpisów i brak zgodności rzutów) i mniej niż 3 osie z wymiarem → przypisanie wymiarów do osi niepewne.
    Nie nadpisuję wymiaru bryły, jeśli nowa wartość jest już wymiarem INNEJ osi tej bryły, a dotychczasowa wartość tej osi występuje na rysunku jako inny wymiar
    (np. rama płaska drabinkowa: szerokość 860 → długość poprzeczki 1342, która jest już głębokością). */
 if(!info.rolesSrc&&D.filter(Boolean).length<3){c.geo.computeBoundingBox();var b0=c.geo.boundingBox,cur0=[b0.max.x-b0.min.x,b0.max.y-b0.min.y,b0.max.z-b0.min.z];
  var near=function(a,b){return !!(a&&b)&&Math.abs(a-b)/Math.max(a,b)<0.03};
  var onSheet=function(x){return ((m&&m.nums)||[]).some(function(n){if(!n)return false;if(n.p&&near(+n.p.value,x))return true;var t=String(n.text||'').replace(/,\d+$/,'').replace(/[^0-9.]/g,'');return near(+t,x)})};
  var conflict=[0,1,2].some(function(i){return D[i]&&!near(D[i],cur0[i])&&[0,1,2].some(function(j){return j!==i&&near(D[i],cur0[j])})&&onSheet(cur0[i])});
  if(conflict){info.fit.push([c.name,'role rzutów niepewne i <3 osie z wymiarem – bez zmian (wartość innej osi)']);c.how=(c.how||'')+' · #vdim: role rzutów niepewne – gabaryt bez zmian';return}}
c.geo.computeBoundingBox();var b=c.geo.boundingBox,cur=[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z];if(!cur.every(function(x){return x>0}))return;
 var tryMap=function(T){var ok=true,e=0,n=0;for(var i=0;i<3;i++){if(!T[i])continue;var r=T[i]/cur[i];if(r<0.4||r>2.5)ok=false;else{e+=Math.abs(Math.log(r));n++}}return {ok:ok,e:n?e/n:9,n:n}};
 var T0=D.slice(),T1=[D[2],D[1],D[0]],a0=tryMap(T0),a1=tryMap(T1),T=null,n3=!!(D[0]&&D[1]&&D[2]);
 /* GPT v2: <3 osi z wymiarem – zamiana szerokość↔głębokość (T1) nie ma podstawy (trzecia oś byłaby skalowana wymiarem innej osi). Tylko układ wprost (T0); gdy T1 pasuje wyraźnie lepiej, orientacja jest niepewna → bez skalowania */
 if(!n3){if(a1.ok&&(!a0.ok||a1.e<a0.e)&&T1.some(function(t,i){return t&&t!==T0[i]})){info.fit.push([c.name,'orientacja niepewna (<3 osi) – bez zmian']);return}a1={ok:false,e:9,n:0}}
 if(a0.ok&&a1.ok)T=a0.e<=a1.e?T0:T1;else if(a0.ok)T=T0;else if(a1.ok)T=T1;
 /* rama przestrzenna (żadna oś nie jest płaska), wszystkie 3 osie z wymiarów, a stosunki poza 0,4–2,5 (skala bryły z izometrii niewiarygodna, np. inny raster) → wszystkie osie z wymiarów; układ osi: ten, przy którym skalowanie jest najbardziej jednakowe */
 var flat=Math.min.apply(0,cur)<0.15*Math.max.apply(0,cur);if(!T&&!flat&&D[0]&&D[1]&&D[2]){var sp=function(TT){var L=TT.map(function(t,i){return Math.log(t/cur[i])}),mu=(L[0]+L[1]+L[2])/3;return Math.abs(L[0]-mu)+Math.abs(L[1]-mu)+Math.abs(L[2]-mu)};T=sp(T0)<=sp(T1)?T0:T1;(info.notes=info.notes||[]).push(c.name+': skala bryły niezgodna z wymiarami we wszystkich osiach – gabaryt w całości z wymiarów')}
 var DT=info.Dtext||[],src=function(TT,i){return TT===T1?2-i:i},tx=function(TT,i){return DT[src(TT,i)]?' (z napisu – niepotwierdzone)':''};
 var K=[1,1,1],ch=[],blk=[];if(T){for(var i=0;i<3;i++){if(!T[i])continue;var r=T[i]/cur[i];if(Math.abs(r-1)>0.02){K[i]=r;ch.push(Math.round(cur[i])+'→'+Math.round(T[i])+tx(T,i))}}}
 else{/* osie spoza zakresu 0,4–2,5 (np. rama płaska z głębokością = grubość profilu) – nie skaluję, zapisuję blokadę */var Tb=a1.n>a0.n?T1:T0;for(var j=0;j<3;j++){if(!Tb[j])continue;var rr=Tb[j]/cur[j];if(rr>=0.4&&rr<=2.5){if(Math.abs(rr-1)>0.02){K[j]=rr;ch.push(Math.round(cur[j])+'→'+Math.round(Tb[j])+tx(Tb,j))}}else blk.push(Math.round(cur[j])+'≠'+Tb[j])}}
 /* role rzutów pewne (podpisy / zgodność rzutów), a bryła ma oś szerokości przodu na głębokości → obrót o 90° wokół pionu (bryła sztywna), żeby X = szerokość rzutu przedniego.
    GPT v2: obrót także wtedy, gdy wymiary już się zgadzają (wcześniej tylko przy skalowaniu – ta sama bryła raz obrócona, raz nie) */
 var rot=!!(T&&T===T1&&T0[0]&&T0[2]&&Math.abs(T0[0]-T0[2])/Math.max(T0[0],T0[2])>0.05&&info.rolesSrc&&c.geo.rotateY);
 if(!ch.length&&!blk.length&&!rot){info.fit.push([c.name,'zgodny']);return}
 if(ch.length||rot){if(ch.length){c.geo.scale(K[0],K[1],K[2]);c.geo.computeBoundingBox()}
  if(rot){c.geo.rotateY(Math.PI/2);c.geo.computeBoundingBox();ch.push('obrót 90° – X = szerokość przodu')}
  if(window.finalize)try{c.geo=window.finalize(c.geo)}catch(e){}FIT.add(c.geo);c.how=(c.how||'')+' · #vdim: gabaryt z wymiarów ('+ch.join(', ')+')';
   /* oria-251-ppklist: lista elementów ramy z rzutów (frameGeo: „profil …, dł. N mm, poziomo/pionowo”) jest liczona z pikseli × mmpx PRZED tym dociągnięciem.
      Po skalowaniu bryły przepisuję długości tym samym współczynnikiem osi, wzdłuż której biegnie pręt (poziomo → X, pionowo → Y; skalowanie jest przed ewentualnym obrotem 90° wokół Y).
      Tylko gdy ta oś była faktycznie skalowana; geometria, gabaryt i wybór bryły bez zmian. Wyłącznik #ppklist=0 (hash/query) lub window.__ppklist=0. */
   if(ch.length)try{ppkList(c,K,rot)}catch(e){window.__ppklistErr=String(e&&e.message||e)}}
 if(blk.length)c.how=(c.how||'')+' · #vdim: oś niezgodna z wymiarem – nie skalowana ('+blk.join(', ')+'; bryła płaska?)';info.fit.push([c.name,ch.join(','),blk.join(',')])}
/* GPT v2: dawne snap() (dociąganie 3–20 % przy <2 osiach) usunięte – od 24a321d nie było wywoływane (decyzja Kierownika: <2 osie → bez dociągania) */
function wrapCand(){var o=window.candidates;if(typeof o!=='function'||o.__vdim)return false;var w=function(m){var info=null;try{if(m&&!protectedKind(m)&&!(m.manual||[]).length){var r=core(m);info=r.out;info.fit=[];m.vdim=info;
   if(info.roles){var V=m.V;info.rolesSet=[];['front','top','side'].forEach(function(k){if(r.R[k]&&V[k]!==r.R[k]){V[k]=r.R[k];info.rolesSet.push(k)}});}}}catch(e){window.__vdimErr=String(e&&e.message||e)}
  var C=o.apply(this,arguments);
  try{if(info&&!protectedKind(m))C.forEach(function(c){if(!c||!c.geo||!FR.test(c.name||''))return;if(info.nD>=2)fit(m,c,info.D,info)/* decyzja Kierownika: <2 osie z wymiarem → bez dociągania ramy (bez zależności od podpisów OCR) */});window.__vdimLog=info}catch(e){window.__vdimErr=String(e&&e.message||e)}return C};
 w.__vdim=1;['__iso204','__isoRef','__mid'].forEach(function(k){if(o[k])w[k]=o[k]});window.candidates=w;return true}
/* izometria z podpisu: widok podpisany „ISOMETRIC/IZOMETRIA/…” z udziałem linii ukośnych ≥10 % staje się widokiem ISO, gdy silnik żadnego nie wykrył (przed klasyfikacją) */
function isoFromLabel(m){var V=m.V;if(!V||V.iso)return null;var views=(V.ortho||[]).filter(function(v){return v&&v.ob&&!v.detail});var info=m.info||{},L=labels((info.sheetBoxes||[]).concat(info.allBoxes||[]));var pr=pairLabels(views,L);if(pr.iso==null)return null;var v=views[pr.iso];
 var r={ob:[v.ob.x|0,v.ob.y|0,v.ob.w|0,v.ob.h|0],isoFrac:v.isoFrac!=null?+(+v.isoFrac).toFixed(3):null};if(!((v.isoFrac||0)>=0.1)){r.skip='za mało linii ukośnych';return r}
 /* przycięcie obrysu służy rzutom prostokątnym – widokowi ISO przywracam pełny obrys (także dla przywracania w finally wokół classify: obC) */var full=v.obPre||v.ob0;if(v.trim&&full&&full.w>=v.ob.w&&full.h>=v.ob.h){r.untrim=[full.w|0,full.h|0];v.ob=full;v.obC=full;v.poly=v.polyPre||null;v.polyC=v.poly;}v.iso=true;v.vdimIso=1;V.iso=v;var i=V.ortho.indexOf(v);if(i>=0)V.ortho.splice(i,1);r.set=1;return r}
function wrapCls(){var o=window.classify;if(typeof o!=='function'||o.__vdim)return false;var w=function(m){try{if(m&&m.V&&!(m.manual||[]).length){var r=isoFromLabel(m);if(r)window.__vdimIso=r}}catch(e){window.__vdimErr=String(e&&e.message||e)}return o.apply(this,arguments)};w.__vdim=1;Object.keys(o).forEach(function(k){if(k!=='__vdim')w[k]=o[k]});window.classify=w;return true}
window.__vdimCore={labels:labels,pairLabels:pairLabels,viewDims:viewDims,engDims:engDims,dedupe:dedupe,viewScale:viewScale,overallText:overallText,core:core,fit:fit,isoFromLabel:isoFromLabel,ppkList:ppkList,ppkOn:ppkOn};
if(!on())return;
function inst(n){var a=wrapCand()||(window.candidates&&window.candidates.__vdim),b=wrapCls()||(window.classify&&window.classify.__vdim);if((!a||!b)&&n<20)setTimeout(function(){inst(n+1)},50)}
window.addEventListener('load',function(){setTimeout(function(){setTimeout(function(){setTimeout(function(){setTimeout(function(){inst(0)},0)},0)},0)},0)});
})();
