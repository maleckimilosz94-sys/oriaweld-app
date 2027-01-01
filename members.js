/* oria-252 #members (od oria-249-owbon domyślnie ON; wyłącznik #members=0): lista elementów ramy z izometrii z DŁUGOŚCIAMI CIĘCIA zamiast prętów od węzła do węzła.
Działa PO wyborze bryły (opakowanie rebuild, po #isoprof) i tylko gdy wybrana jest rama z izometrii z profilem z opisu (#isoprof) – wybór bryły i oceny kandydatów bez zmian.
Pręty odczytane z geometrii (osiowe prostopadłościany; rura z 4 ścianek = 1 pręt). Połączenia z topologii:
- koniec pręta leży WEWNĄTRZ innego pręta (tamten biegnie dalej) → pręt docięty do lica: −½ wymiaru tamtego profilu wzdłuż osi pręta;
- w narożu (wszystkie pręty się tam kończą) ciągiem biegnie jeden: pionowy (słup), a bez słupa – najdłuższy; on sięga do lica zewnętrznego (+½ profilu), pozostałe docięte (−½ profilu ciągłego);
- koniec wolny – bez zmiany.
Geometria przebudowana do długości cięcia (gabaryt bez zmian, kontrolowany). OFF: plik nic nie instaluje. Bez stałych pod konkretny rysunek. */
(function(){'use strict';
function q(){try{return location.hash+'&'+location.search}catch(e){return ''}}
/* oria-249-owbon: moduł WŁĄCZONY domyślnie; awaryjny wyłącznik #members=0 (hash lub query) albo #def28=0 (wszystkie domyślne naraz). #members=1 nadal włącza. */
function defOn(n){try{var h=q()+'&';var m=new RegExp('[#&?]'+n+'=([01])(?:&|$)').exec(h);if(m)return m[1]==='1';var w=window['__'+n];if(w===0||w===false)return false;if(w===1||w===true)return true;if(/[#&?]def28=0(?:&|$)/.test(h))return false;return true}catch(e){return false}}
function flag(n){return defOn(n)}
function on(){return flag('members')}
/* pudełka po 36 wierzchołków (BoxGeometry.toNonIndexed) */
function boxes(g){if(!g||!g.attributes||!g.attributes.position||g.index)return null;var a=g.attributes.position.array,n=a.length/3;if(!n||n%36)return null;var R=[];
for(var i=0;i<n;i+=36){var mn=[1e18,1e18,1e18],mx=[-1e18,-1e18,-1e18];for(var j=i;j<i+36;j++)for(var d=0;d<3;d++){var v=a[j*3+d];if(v<mn[d])mn[d]=v;if(v>mx[d])mx[d]=v}
var e=[mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]],ax=e.indexOf(Math.max.apply(0,e)),o=e.filter(function(x,k){return k!==ax});if(!(e[ax]>=1.5*Math.max(o[0],o[1])))return null;R.push({mn:mn,mx:mx,e:e,ax:ax})}return R}
/* pręty: pudełka o tej samej osi i tym samym zakresie wzdłuż osi, stykające się w przekroju (ścianki jednej rury).
GPT v2: styk = wspólna ŚCIANA (w jednej osi przekroju lico w lico ±eps, w drugiej zakres jednego zawiera się w drugim), bez przenikania;
grupa musi być 1 pudełkiem (pręt pełny) albo pierścieniem 4 ścianek (po jednej na każdym boku obrysu). Inaczej (np. dwa pręty pełne obok siebie) → null: bez listy, nie zgaduję. */
function members(B){var n=B.length,P=[],i,j;for(i=0;i<n;i++)P[i]=i;var f=function(x){while(P[x]!==x)x=P[x]=P[P[x]];return x};
var eps=function(a,b){return Math.max(0.5,1e-4*Math.max(Math.abs(a),Math.abs(b)))};
for(i=0;i<n;i++)for(j=i+1;j<n;j++){var a=B[i],b=B[j];if(a.ax!==b.ax)continue;var x=a.ax;if(Math.abs(a.mn[x]-b.mn[x])>eps(a.mn[x],b.mn[x])||Math.abs(a.mx[x]-b.mx[x])>eps(a.mx[x],b.mx[x]))continue;
var cr=[0,1,2].filter(function(k){return k!==x}),F=[],I=[];cr.forEach(function(k){var e=eps(a.mx[k],b.mx[k]),ov=Math.min(a.mx[k],b.mx[k])-Math.max(a.mn[k],b.mn[k]);
   F.push((Math.abs(a.mx[k]-b.mn[k])<=e||Math.abs(b.mx[k]-a.mn[k])<=e)&&ov<=e);
   I.push((a.mn[k]>=b.mn[k]-e&&a.mx[k]<=b.mx[k]+e)||(b.mn[k]>=a.mn[k]-e&&b.mx[k]<=a.mx[k]+e))});
  /* lico w lico w jednej osi przekroju i zawieranie w drugiej */if((F[0]&&I[1])||(F[1]&&I[0]))P[f(i)]=f(j)}
var G={};for(i=0;i<n;i++){var r=f(i);(G[r]=G[r]||[]).push(B[i])}
var bad=Object.keys(G).some(function(k){var L=G[k];if(L.length===1)return false;if(L.length!==4)return true;var ax=L[0].ax,cr=[0,1,2].filter(function(d){return d!==ax}),mn=cr.map(function(d){return Math.min.apply(0,L.map(function(b){return b.mn[d]}))}),mx=cr.map(function(d){return Math.max.apply(0,L.map(function(b){return b.mx[d]}))}),side={};
L.forEach(function(b){cr.forEach(function(d,i){var e=eps(mn[i],mx[i]),th=b.mx[d]-b.mn[d],span=mx[i]-mn[i];if(th<0.5*span){if(Math.abs(b.mn[d]-mn[i])<=e)side[i+'-']=(side[i+'-']||0)+1;if(Math.abs(b.mx[d]-mx[i])<=e)side[i+'+']=(side[i+'+']||0)+1}})});
return !(side['0-']===1&&side['0+']===1&&side['1-']===1&&side['1+']===1)});if(bad)return null;
return Object.keys(G).map(function(k){var L=G[k],mn=[0,1,2].map(function(d){return Math.min.apply(0,L.map(function(b){return b.mn[d]}))}),mx=[0,1,2].map(function(d){return Math.max.apply(0,L.map(function(b){return b.mx[d]}))}),ax=L[0].ax;
return {ax:ax,a0:mn[ax],a1:mx[ax],c:[0,1,2].map(function(d){return (mn[d]+mx[d])/2}),sz:[0,1,2].map(function(d){return d===ax?0:mx[d]-mn[d]}),walls:L.length,wall:L.length>=4?Math.min.apply(0,L.map(function(b){var e=b.e.slice();e.splice(b.ax,1);return Math.min(e[0],e[1])})):null}})}
/* spotkanie końca pręta A (punkt P na osi A) z prętem B: null | 'koniec' (B też się tu kończy) | 'przelot' (P wewnątrz B).
GPT v2: tolerancje osobno na każdą oś: w przekroju B – połowa wymiaru B w TEJ osi (dawniej połowa największego wymiaru B we wszystkich osiach – za luźno dla profilu prostokątnego);
wzdłuż B – połowa wymiaru A w osi B (koniec B leży w przekroju A). eps = max(0,5 mm, 1e-4 × współrzędna). */
function meet(P,B,A){var e=function(v){return Math.max(0.5,1e-4*Math.abs(v))};for(var k=0;k<3;k++){if(k===B.ax)continue;if(Math.abs(P[k]-B.c[k])>B.sz[k]/2+e(P[k]))return null}
var t=P[B.ax],tol=(A&&A.sz[B.ax]>0?A.sz[B.ax]/2:Math.max(B.sz[0],B.sz[1],B.sz[2])/2)+e(t);if(t<B.a0-tol||t>B.a1+tol)return null;return (Math.abs(t-B.a0)<=tol||Math.abs(t-B.a1)<=tol)?'koniec':'przelot'}
/* reguła naroża: ciągiem biegnie słup (oś pionowa), bez słupa – najdłuższy, przy równej długości oś X przed Z.
Oś pionowa = Y: geometria silnika jest w układzie three.js (Y w górę), finalize (js/app_main.js:898) kładzie bryłę na y=0; #vdim obraca tylko wokół Y – pion się nie zmienia. */
function winner(L){return L.slice().sort(function(a,b){if((a.ax===1)!==(b.ax===1))return a.ax===1?-1:1;var la=a.a1-a.a0,lb=b.a1-b.a0;if(Math.abs(la-lb)>0.5)return lb-la;return a.ax-b.ax})[0]}
function cuts(M){M.forEach(function(A,i){A.id=i;A.ends=[];A.d=[0,0];[0,1].forEach(function(e){var P=A.c.slice();P[A.ax]=e?A.a1:A.a0;var thr=[],cor=[];
var col=false;M.forEach(function(B){if(B===A)return;if(B.ax===A.ax){/* pręt współliniowy stykający się końcem – tylko odnotowany */var ee=Math.max(0.5,1e-4*Math.abs(P[A.ax]));if([0,1,2].every(function(k){return k===A.ax||Math.abs(B.c[k]-A.c[k])<=ee})&&(Math.abs(B.a0-P[A.ax])<=ee||Math.abs(B.a1-P[A.ax])<=ee))col=true;return}var r=meet(P,B,A);if(r==='przelot')thr.push(B);else if(r==='koniec')cor.push(B)});
/* długość cięcia zależy od orientacji profilu: odejmuję/dodaję wymiar pręta B w osi pręta A (B.sz[A.ax]) – dla 60×40 inny przy słupie obróconym */
var d=0,why;if(thr.length){d=-Math.max.apply(0,thr.map(function(B){return B.sz[A.ax]}))/2;why='docięty do pręta ciągłego'}
else if(cor.length){var W=winner([A].concat(cor));if(W===A){d=Math.max.apply(0,cor.map(function(B){return B.sz[A.ax]}))/2;why='ciągły w narożu'}else{d=-W.sz[A.ax]/2;why='docięty w narożu'}}
else why=col?'styk z prętem współliniowym (bez zmiany)':'koniec wolny';A.d[e]=d;A.ends.push(why)});A.cut=(A.a1-A.a0)+A.d[0]+A.d[1]});return M}
function axName(ax,E){if(ax===1)return 'słup';return 'belka '+(E[ax]>=E[2-ax]?'(wzdłuż dłuższego boku)':'(wzdłuż krótszego boku)')}
function mergeG(G){var n=0;G=G.map(function(g){return g.index?g.toNonIndexed():g});G.forEach(function(g){n+=g.attributes.position.count});var a=new Float32Array(n*3),o=0;G.forEach(function(g){a.set(g.attributes.position.array,o);o+=g.attributes.position.array.length});var r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(a,3));return r}
function box(c,s){var g=new THREE.BoxGeometry(s[0],s[1],s[2]);g.translate(c[0],c[1],c[2]);return g}
function geom(M){var G=[];M.forEach(function(A){var a0=A.a0-A.d[0],a1=A.a1+A.d[1],c=A.c.slice(),sz=A.sz.slice();c[A.ax]=(a0+a1)/2;sz[A.ax]=Math.max(a1-a0,1e-3);var cr=[0,1,2].filter(function(k){return k!==A.ax}),t=A.wall;
if(t&&A.walls>=4&&t<0.5*Math.min(sz[cr[0]],sz[cr[1]])){var k0=cr[0],k1=cr[1];[-1,1].forEach(function(sg){var cc=c.slice(),ss=sz.slice();cc[k0]+=sg*(sz[k0]/2-t/2);ss[k0]=t;G.push(box(cc,ss));var cc2=c.slice(),ss2=sz.slice();cc2[k1]+=sg*(sz[k1]/2-t/2);ss2[k1]=t;ss2[k0]=sz[k0]-2*t;G.push(box(cc2,ss2))})}
else G.push(box(c,sz))});return mergeG(G)}
function bbox(g){g.computeBoundingBox();var b=g.boundingBox;return [b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z]}
/* główna funkcja (czysta – testy w node) */
function analyse(g,prof){var B=boxes(g);if(!B||B.length<4)return {skip:'geometria nie jest zbiorem prętów osiowych'};var M=members(B);if(!M)return {skip:'ścianki prętów niejednoznaczne (nie 1 pudełko i nie pierścień 4 ścianek)'};if(M.length<4)return {skip:'za mało prętów'};
/* GPT v2: przekrój każdego pręta musi odpowiadać profilowi z opisu (w×h, dowolna orientacja) – inaczej długości cięcia byłyby liczone od złego wymiaru */
if(prof&&prof.w>0&&prof.h>0){var pw=[prof.w,prof.h].sort(function(x,y){return x-y}),bx=M.filter(function(A){var s2=A.sz.filter(function(v,k){return k!==A.ax}).sort(function(x,y){return x-y});return Math.abs(s2[0]-pw[0])>Math.max(0.5,0.02*pw[0])||Math.abs(s2[1]-pw[1])>Math.max(0.5,0.02*pw[1])});if(bx.length)return {skip:'przekrój '+bx.length+' prętów ≠ profil z opisu '+prof.w+'×'+prof.h}}
cuts(M);
var E0=bbox(g),bad=M.filter(function(A){return !(A.cut>0)});if(bad.length)return {skip:'ujemna długość cięcia (węzły zbyt blisko)'};
var ng=geom(M),E1=bbox(ng);if(E0.some(function(v,i){return Math.abs(v-E1[i])>Math.max(0.5,1e-3*v)}))return {skip:'gabaryt po docięciu inny ('+E1.map(Math.round)+' vs '+E0.map(Math.round)+')'};
var pn=prof&&prof.name?prof.name:'profil',groups={},list=[];M.forEach(function(A,i){var L=Math.round(A.cut),nm=axName(A.ax,E0),k=nm+'|'+L;A.el='E'+(i+1);(groups[k]=groups[k]||{name:nm,cut:L,n:0,ids:[]}).n++;groups[k].ids.push(A.el)});
var GL=Object.keys(groups).map(function(k){return groups[k]}).sort(function(a,b){return b.cut-a.cut});
var parts=GL.map(function(x){return x.n+' × '+x.name+' '+pn+', dł. cięcia '+x.cut+' mm'});
return {geo:ng,n:M.length,groups:GL.map(function(x){return [x.name,x.cut,x.n]}),parts:parts,total:Math.round(M.reduce(function(s,A){return s+A.cut},0)),
el:M.map(function(A){return {id:A.el,ax:'XYZ'[A.ax],c2c:Math.round(A.a1-A.a0),cut:Math.round(A.cut*10)/10,ends:A.ends}})}}
var IFH=/P2: rama \+ izometria/;
function applyPick(m){var p=m&&m.pick;if(!p||!p.geo||p.__members)return null;if(!(p.p2iso&&IFH.test(p.how||'')))return null;p.__members=1;var log={};m.members=log;window.__membersLog=log;
var prof=p.geo.userData&&p.geo.userData.profile;if(!prof){log.skip='brak profilu z opisu (#isoprof) – długości cięcia zależą od wymiaru profilu, nie zgaduję';p.how=(p.how||'')+' · #members: '+log.skip;return log}
 /* GPT v2: tylko pewny profil (rura ze ścianką z opisu) – przy niepewnym długości cięcia wyglądałyby wiarygodnie, a nie są */
 if(prof.certain!==true){log.skip='profil niepewny ('+(prof.unsure||'brak potwierdzenia')+') – bez długości cięcia';p.how=(p.how||'')+' · #members: '+log.skip;return log}
var g0=p.geo,r=analyse(g0,prof);if(r.skip){log.skip=r.skip;p.how=(p.how||'')+' · #members: bez listy – '+r.skip;return log}
var ng=r.geo;if(window.finalize)try{ng=window.finalize(ng)}catch(e){}ng.userData=Object.assign({},g0.userData||{});ng.userData.partsList=r.parts.concat(['razem '+r.n+' elementów, '+r.total+' mm profilu '+prof.name]);ng.userData.members=r.el;
if(m.geo===g0)m.geo=ng;p.geo=ng;ng.computeBoundingBox();var bb=ng.boundingBox;m.size=[bb.max.x-bb.min.x,bb.max.y-bb.min.y,bb.max.z-bb.min.z];
p.how=(p.how||'')+' · #members: '+r.n+' elementów – '+r.groups.map(function(x){return x[2]+'×'+x[1]}).join(', ')+' mm (cięcia z odjęciem profilu na połączeniach)';
log.n=r.n;log.groups=r.groups;log.parts=r.parts;log.el=r.el;return log}
window.__membersCore={boxes:boxes,members:members,meet:meet,winner:winner,cuts:cuts,analyse:analyse,applyPick:applyPick};
if(!on())return;
/* opakowanie rebuild na zewnątrz #isoprof (ten: 7 taktów po load; #isoprof: 5; pozostałe ≤3) */
function wrapR(){var o=window.rebuild;if(typeof o!=='function'||o.__members)return false;if(flag('isoprof')&&!o.__isoprof)return false;
var w=function(m){var r=o.apply(this,arguments);try{applyPick(m)}catch(e){window.__membersErr=String(e&&e.message||e)}return r};Object.keys(o).forEach(function(k){w[k]=o[k]});w.__members=1;window.rebuild=w;return true}
function inst(n){var a=wrapR()||(window.rebuild&&window.rebuild.__members);if(!a&&n<60)setTimeout(function(){inst(n+1)},50)}
window.addEventListener('load',function(){setTimeout(function(){setTimeout(function(){setTimeout(function(){setTimeout(function(){setTimeout(function(){setTimeout(function(){setTimeout(function(){inst(0)},0)},0)},0)},0)},0)},0)},0)});
})();
