// test jednostkowy #isoprof (node): parser oznaczeń profili, wybór, przebudowa prętów; OFF bez instalacji
const fs=require('fs');const W=process.argv[2];global.THREE=require(W+'/lib/three.min.js');
let ok=0,bad=0;const T=(n,c)=>{if(c){ok++}else{bad++;console.log('FAIL',n)}};
// OFF: żadnych opakowań ani listenerów
global.window={addEventListener(){throw new Error('listener przy OFF')}};global.location={hash:'#isoprof=0',search:''};/* oria-249-owbon: domyślnie ON, OFF = #isoprof=0 */window.candidates=function(){};const c0=window.candidates;
eval(fs.readFileSync(W+'/isoprof.js','utf8'));T('OFF nie opakowuje candidates',window.candidates===c0);const K=window.__isoprofCore;
const P1=s=>{const r=K.parse(s).filter(p=>p.shape==='rect');return r[0]?[r[0].w,r[0].h,r[0].t].join('/'):'-'};
const cases=[['RHS 40x40x3','40/40/3'],['RHS40×40×3','40/40/3'],['rhs 40 X 40 X 3 mm','40/40/3'],['RHS 40 mm x 40 mm x 3 mm','40/40/3'],['SHS 4O×4O×3','40/40/3'],['RHS 4O*40*3','40/40/3'],
 ['□40×3','40/40/3'],['SHS 50x4','50/50/4'],['RHS 60x40x2,5','60/40/2.5'],['RHS 40x60x2.5','60/40/2.5'],['40×40×3 RHS','40/40/3'],['PROFIL ZAMKNIĘTY 50x30x2','50/30/2'],['profil zamknięty 50 x 30 x 2','50/30/2'],
 ['Quadratrohr 40x40x3','40/40/3'],['Rechteckrohr 80x40x3','80/40/3'],['RK 30x30x2','30/30/2'],['RHS40×40× O1 FRONT VIEW','40/40/'],['RHS 40x40','40/40/'],['RHS 40x40x30','40/40/'],
 ['BL 200x100x10','-'],['blacha 200x100x10','-'],['1200 800 600','-'],['PŁASKOWNIK 40x5','-'],['WERK 40x40x3','-'],['RHS 5x5x1','-'],['RHS 40x400x3','-']];
cases.forEach(([s,e])=>{const g=P1(s);T('parse „'+s+'” → '+g+' (oczek. '+e+')',g===e)});
const sh=s=>K.parse(s).map(p=>p.shape+(p.shape==='L'?p.w+'x'+p.h+'x'+p.t:p.shape==='O'?p.d+'x'+p.t:p.shape==='I'?p.type+p.h:'')).join(',');
T('L 50x5 '+sh('L 50x5'),sh('L 50x5')==='L50x50x5');T('L 60x40x6 '+sh('L 60x40x6'),sh('L 60x40x6')==='L60x40x6');T('Ø48,3x2,6 '+sh('Ø48,3x2,6'),sh('Ø48,3x2,6')==='O48.3x2.6');T('Ø13 (otwór) pomijany '+sh('4x Ø13'),sh('4x Ø13')==='');T('RURA Ø60 '+sh('RURA Ø60'),sh('RURA Ø60')==='O60xnull');T('IPE 200 '+sh('IPE 200'),sh('IPE 200')==='IIPE200');T('HEB200 '+sh('HEB200'),sh('HEB200')==='IHEB200');
// wybór
const owbTxt='EW 1200 2 009 RHS 40×40× O1 FRONT VIE RSPACEFNAN 800 RHS40×40×3 IEw 200 1200 600 RHS 40×40×3 600 OWB-01 W 03 SIDE VIEW RHS 40×40×3 01 U BEN RHS 40×40×3 FRONT';
let p=K.pickProf(owbTxt);T('przegląd 3: tekst OCR OWB – 4 kompletne + 1 urwane („RHS 40×40× O1”) → pewny RHS 40×40×3, urwane ignored: '+(p.prof&&p.prof.name)+' / '+JSON.stringify(p.ignored),p.prof&&p.prof.n===4&&p.prof.certain===true&&p.prof.name==='RHS 40×40×3'&&p.ignored.length===1&&/RHS 40X40X/.test(p.ignored[0].src)&&p.ignored[0].status==='incomplete/ignored');
const owbOk=owbTxt.replace('RHS 40×40× O1','RHS 40×40×3 O1');p=K.pickProf(owbOk);T('wszystkie 5 oznaczeń pełne → pewny '+(p.prof&&p.prof.name),p.prof&&p.prof.name==='RHS 40×40×3'&&p.prof.n===5&&p.prof.certain===true);
p=K.pickProf('RHS 40x40x3 RHS 60x40x3');T('remis dwóch profili → niepewne',!p.prof&&/kilka różnych profili/.test(p.why));
p=K.pickProf('RHS 40x40x3 RHS 40x40x3 RHS 60x40x3');T('GPT v2: przewaga jednego z kilku profili → NIE bierzemy najczęstszego: '+p.why,!p.prof&&p.multi===2);
p=K.pickProf('1200 800 600 BL 10');T('brak → '+p.why,!p.prof&&/brak oznaczenia/.test(p.why));
p=K.pickProf('IPE 200 IPE 200 RHS 40x40x3');T('przewaga innych kształtów → niepewne',!p.prof);
p=K.pickProf('RHS 40x40x3 RHS 40x40x2');T('remis ścianek → t nieznane',p.prof&&p.prof.t===null&&p.tAmb);
p=K.pickProf('SHS 50x50x4');T('SHS nazwa '+(p.prof&&p.prof.name),p.prof&&p.prof.name==='SHS 50×50×4');
// przebudowa: rama jak isoFrame (bar + mergeG + finalize), potem nierówne skalowanie i obrót 90° (jak fitDims/#vdim)
function bar(x0,y0,z0,x1,y1,z1,t){const g=new THREE.BoxGeometry(Math.abs(x1-x0)||t,Math.abs(y1-y0)||t,Math.abs(z1-z0)||t);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return g}
function mergeG(G){let n=0;G=G.map(g=>g.index?g.toNonIndexed():g);G.forEach(g=>n+=g.attributes.position.count);const a=new Float32Array(n*3);let o=0;G.forEach(g=>{a.set(g.attributes.position.array,o);o+=g.attributes.position.array.length});const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(a,3));return r}
function fin(g){if(g.index)g=g.toNonIndexed();g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.computeVertexNormals();return g}
function frame(Wd,H,D,t,post){const G=[],xs=[0,Wd],zs=[0,D];xs.forEach(x=>zs.forEach(z=>G.push(bar(x,0,z,x,H,z,t))));[0,H].forEach(y=>{zs.forEach(z=>G.push(bar(0,y,z,Wd,y,z,t)));xs.forEach(x=>G.push(bar(x,y,0,x,y,D,t)))});if(post)G.push(bar(Wd/2,0,0,Wd/2,H,0,t));const g=fin(mergeG(G));g.userData.nGen=G.length;return g}
const ext=g=>{g.computeBoundingBox();const b=g.boundingBox;return [b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z].map(v=>Math.round(v*10)/10)};
[[1,1,1,0],[2.1,0.86,1.14,0],[0.69,0.94,0.95,1],[1.7,1.2,0.6,1]].forEach(([sx,sy,sz,rot],ii)=>{let g=frame(431,745,1079,20,ii===2);const nb=g.userData.nGen;g.scale(sx,sy,sz);if(rot)g.rotateY(Math.PI/2);g=fin(g);const e0=ext(g);
 const r=K.rebuild(g,{w:40,h:40,t:3});if(r.skip){T('przebudowa '+ii+' '+r.skip,false);return}const g2=fin(r.geo),e1=ext(g2);
 T('gabaryt bez zmian '+ii+' '+e0+' = '+e1,e0.every((v,i)=>Math.abs(v-e1[i])<0.2));
T('pręty '+ii+': '+r.members+' prętów, '+r.plates+' brył',r.members===nb&&r.plates===4*nb);
 // przekrój każdego pręta po przebudowie: grupy po 4 ścianki – obrys 40×40, ścianka 3
 const B=K.bars(g2);let okS=true;for(let i=0;i<B.length;i+=4){const q=B.slice(i,i+4),mn=[0,1,2].map(d=>Math.min(...q.map(b=>b.mn[d]))),mx=[0,1,2].map(d=>Math.max(...q.map(b=>b.mx[d]))),ax=q[0].ax;
  const cr=[0,1,2].filter(d=>d!==ax).map(d=>Math.round((mx[d]-mn[d])*100)/100);const th=q.map(b=>Math.round(Math.min(...b.e)*100)/100);if(cr[0]!==40||cr[1]!==40||th.some(x=>x!==3))okS=false}
 T('przekrój każdego pręta 40×40, ścianka 3 (przypadek '+ii+')',okS);
 // jednakowy przekrój niezależnie od skalowania osi (przed przebudową przekrój był różny w osiach)
 T('przed: przekrój zniekształcony '+ii+' '+r.tOld, ii===0||new Set(r.tOld.map(Math.round)).size>1);});
// pełny przekrój, gdy ścianka nieznana
{const g=frame(500,300,400,20);const r=K.rebuild(g,{w:60,h:40,t:null});T('pełny przekrój bez t: '+r.plates+' brył = prętów z generatora',r.plates===g.userData.nGen);const B=K.bars(fin(r.geo));const posts=B.filter(b=>b.ax===1);T('słup 60 wzdłuż X, 40 wzdłuż Z',posts.every(b=>Math.round(b.e[0])===60&&Math.round(b.e[2])===40));const rails=B.filter(b=>b.ax!==1);T('poziome: 60 pionowo',rails.every(b=>Math.round(b.e[1])===60));}
// za duży profil względem ramy → bez zmian
{const g=frame(300,200,250,20);const r=K.rebuild(g,{w:120,h:120,t:5});T('profil za duży → '+r.skip,!!r.skip)}
// geometria nie z prętów → bez zmian
{const g=fin(new THREE.BoxGeometry(100,100,100));const r=K.rebuild(g,{w:40,h:40,t:3});T('bryła nie-rama → '+r.skip,!!r.skip)}
// applyPick: tylko wybrana rama z izometrii; wybór kandydata i inni kandydaci nietknięci
{global.window.finalize=fin;const g=frame(431,745,1079,20);const P={name:'rama przestrzenna (izometria – ISO first)',geo:g,how:'ISO-first: P2: rama + izometria – krawędzie izo 1/2/3 px → 1×2×3 mm, profil 20×20',p2iso:1};const O={name:'rama z profili',geo:frame(100,100,100,10),how:'x'};const g1=O.geo;
 const m={allText:owbOk,pick:P,geo:g,cands:[P,O]};const L=K.applyPick(m);T('applyPick: opis '+P.how.slice(-90),/profil RHS 40×40×3 \(z opisu/.test(P.how)&&!/profil 20×20/.test(P.how));T('applyPick: m.geo = nowa geometria pręta',m.geo===P.geo&&m.geo!==g);T('applyPick: inny kandydat nietknięty',O.geo===g1&&O.how==='x');
 T('applyPick: m.size = gabaryt sprzed przebudowy '+m.size.map(Math.round),m.size.map(Math.round).join()===ext(g).map(Math.round).join());
 const m2={allText:owbOk,pick:O,geo:O.geo,cands:[P,O]};T('applyPick: wybrany inny kandydat → nic',K.applyPick(m2)===null&&m2.geo===O.geo);
 const P3={name:'rama przestrzenna (izometria – ISO first)',geo:frame(431,745,1079,20),how:'P2: rama + izometria, profil 20×20',p2iso:1};const gg=P3.geo;const m3={allText:'1200 800',pick:P3,geo:gg};K.applyPick(m3);T('applyPick bez opisu: geometria ta sama, opis „szacunkowy”',m3.geo===gg&&P3.geo===gg&&/profil szacunkowy/.test(P3.how));
 const P4={name:'rama płaska drabinkowa (izometria – ISO first)',geo:frame(431,745,1079,20),how:'ISO-first · APPROXIMATE: x',p2iso:1};const g4=P4.geo;K.applyPick({allText:owbOk,pick:P4,geo:g4});T('drabinka (własny profil) nietknięta',P4.geo===g4);}
// ===== GPT v2 =====
// parser – różne zapisy (dodatkowe)
[['RHS-40x40x3','40/40/3'],['RHS: 40 × 40 × 3','40/40/3'],['rhs40x40x3mm','40/40/3'],['RHS 40,0x40,0x3,0','40/40/3'],['RHS 40x20x2','40/20/2'],['VIERKANTROHR 30x30x2','30/30/2'],['HOHLPROFIL 60x60x4','60/60/4'],['40×40×3 SHS','40/40/3']].forEach(([s0,e0])=>{const g=P1(s0);T('parse v2 „'+s0+'” → '+g,g===e0)});
// pewność profilu: nazwa RHS tylko dla rury ze ścianką
p=K.pickProf('RHS 40x40x3');T('RHS ze ścianką → pewny „'+p.prof.name+'”',p.prof.certain===true&&p.prof.name==='RHS 40×40×3');
p=K.pickProf('RHS 40x40');T('RHS bez ścianki → niepewny „'+p.prof.name+'” ('+p.prof.unsure+')',p.prof.certain===false&&!/RHS/.test(p.prof.name)&&/ścianki/.test(p.prof.unsure));
p=K.pickProf('PROFIL 40x40x3');T('„PROFIL 40x40x3” → nie wiadomo, czy rura: '+p.prof.name,p.prof.certain===false&&!/RHS/.test(p.prof.name));
p=K.pickProf('VIERKANT 40x40');T('VIERKANT (pręt pełny) → niepewny',p.prof.certain===false);
p=K.pickProf('RHS 40x40x3 RHS 40x40x4');T('ten sam przekrój, dwie ścianki → t nieznane, niepewny: '+p.prof.unsure,p.prof.t===null&&p.prof.certain===false);
// wiele profili
p=K.pickProf('RHS 40x40x3 RHS 40x40x3 RHS 40x40x3 RHS 60x40x3');T('3×40 + 1×60 → niepewne (nie najczęstszy)',!p.prof&&/kilka różnych/.test(p.why));
p=K.pickProf('RHS 40x40x3 RHS 40x40x3 L 50x5');T('RHS + kątownik → niepewne',!p.prof&&/inne kształty/.test(p.why));
// geometria po finalize: bars na geometrii z prawdziwego toNonIndexed/finalize; po skalowaniu i obrocie 90°
{const g=frame(500,300,400,20);const B=K.bars(g);T('bars po finalize: tyle prętów, ile w generatorze ('+g.userData.nGen+')',B&&B.length===g.userData.nGen);
 const g2=g.clone();g2.scale(1.3,0.8,1.1);g2.rotateY(Math.PI/2);T('bars po scale+rotateY(90°): tyle prętów, ile w generatorze',(K.bars(g2)||[]).length===g.userData.nGen);
 const g3=g.clone();g3.rotateY(0.3);T('obrót o kąt nieprosty → nie pręty osiowe (null)',K.bars(g3)===null);
 const g4=fin(mergeG([g,new THREE.SphereGeometry(10,6,4)]));T('domieszka innej bryły → null',K.bars(g4)===null||K.bars(g4).length!==g.userData.nGen);
 const g5=g.clone();g5.addGroup(0,36,0);g5.addGroup(36,g5.attributes.position.count-36,1);T('grupy materiałów → null (bez przebudowy)',K.bars(g5)===null);
 const g6=g.clone();const n6=g6.attributes.position.count;g6.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n6*2),2));T('atrybut uv → bez przebudowy: '+K.rebuild(g6,{w:40,h:40,t:3}).skip,!!K.rebuild(g6,{w:40,h:40,t:3}).skip);
 const g7=g.clone();const c7=new Float32Array(n6*3);for(let i=0;i<n6;i++){c7[i*3]=0.9;c7[i*3+1]=0.49;c7[i*3+2]=0.13}g7.setAttribute('color',new THREE.BufferAttribute(c7,3));const r7=K.rebuild(g7,{w:40,h:40,t:3});T('kolor jednolity przeniesiony',r7.geo&&r7.geo.attributes.color&&r7.geo.attributes.color.count===r7.geo.attributes.position.count&&Math.abs(r7.geo.attributes.color.array[1]-0.49)<1e-6);
 const g8=g7.clone();g8.attributes.color.array[5]=0.1;T('kolor niejednolity → bez przebudowy',!!K.rebuild(g8,{w:40,h:40,t:3}).skip);
 g.userData={tag:'x'};const r9=K.rebuild(g,{w:40,h:40,t:3});T('userData skopiowane (nie ten sam obiekt), normalne policzone, bez indeksu',r9.geo.userData.tag==='x'&&r9.geo.userData!==g.userData&&!!r9.geo.attributes.normal&&!r9.geo.index);
 // gabaryty: przebudowa nie zmienia gabarytu zewnętrznego, także dla profilu prostokątnego
 const ext2=q=>{q.computeBoundingBox();const b=q.boundingBox;return [b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z].map(Math.round).join()};const g10=frame(1200,800,600,25);const r10=K.rebuild(g10,{w:60,h:40,t:3});T('gabaryt po przebudowie 60×40 = przed: '+ext2(fin(r10.geo))+' vs '+ext2(g10),ext2(fin(r10.geo))===ext2(g10));}
// applyPick: profil niepewny opisany jako niepewny, m.geo = przebudowana
{const g=frame(431,745,1079,20);const P={name:'rama przestrzenna (izometria – ISO first)',geo:g,how:'P2: rama + izometria, profil 20×20',p2iso:1};const m={allText:'RHS 40x40 RHS 40x40',pick:P,geo:g};const L=K.applyPick(m);
 T('applyPick bez ścianki: opis NIEPEWNY, bez „RHS”, BEZ przebudowy: '+P.how.slice(-110),/NIEPEWNY/.test(P.how)&&/bez przebudowy/.test(P.how)&&L.certain===false&&m.geo===g&&P.geo===g);
  {const gp=frame(431,745,1079,20);const PP={name:'rama przestrzenna (izometria – ISO first)',geo:gp,how:'P2: rama + izometria, profil 20×20',p2iso:1};const mp={allText:'RHS 40x40x3 RHS 40x40x3',pick:PP,geo:gp};const Lp=K.applyPick(mp);T('applyPick pewny: przebudowa, geoFinal = tak',Lp.certain===true&&mp.geo!==gp&&Lp.geoFinal==='tak');}
 const P2={name:'rama przestrzenna (izometria – ISO first)',geo:frame(431,745,1079,20),how:'P2: rama + izometria, profil 20×20',p2iso:1};const m2={allText:'RHS 40x40x3 RHS 60x40x3 RHS 60x40x3',pick:P2,geo:P2.geo};const g2=P2.geo;K.applyPick(m2);T('applyPick kilka profili: geometria bez zmian, opis szacunkowy z powodem',m2.geo===g2&&/szacunkowy.*kilka różnych/.test(P2.how));}
// ===== GPT przegląd 2: pewność tylko przy pełnej zgodności oznaczeń =====
{const cs=[['RHS 40x40x3 PROFIL 40x40x3',false,/PROFIL/],['PROFIL 40x40x3 RHS 40x40x3 RHS 40x40x3',false,/PROFIL/],['RHS 40x40x3 RHS 40x40x4 RHS 40x40x3',false,/różne grubości/],['RHS 40x40x3 RHS 40x40x2,5',false,/różne grubości|grubość/],
  ['RHS 40x40x3 RHS 40x40',true,null],['RHS 40x40x3 SHS 40x40x3',true,null],['RHS 40x40x3 RHS 40x40x3 RHS 40x40x3',true,null],['RHS 40x40x3 RHS 40x40x30',false,/ścianki|grubo/],['PROFIL ZAMKNIĘTY 40x40x3 RHS 40x40x3',true,null]];
 cs.forEach(([t0,e,re])=>{const q=K.pickProf(t0);T('pewność „'+t0+'” → '+(q.prof&&q.prof.certain)+' ('+(q.prof&&q.prof.unsure)+')',q.prof&&q.prof.certain===e&&(!re||re.test(q.prof.unsure||'')));
  const gq=frame(431,745,1079,20);const Pq={name:'rama przestrzenna (izometria – ISO first)',geo:gq,how:'P2: rama + izometria, profil 20×20',p2iso:1};const mq={allText:t0,pick:Pq,geo:gq};const Lq=K.applyPick(mq);
  T('  applyPick „'+t0+'”: '+(e?'przebudowa':'BEZ przebudowy geometrii'),e?(mq.geo!==gq&&Lq.certain===true&&mq.geo.userData.profile.certain===true):(mq.geo===gq&&Pq.geo===gq&&Lq.certain===false&&/NIEPEWNY/.test(Pq.how)));});}
// ===== GPT przegląd 3: niekompletne oznaczenia OCR nie głosują =====
{const R3='RHS 40×40×3 ';const ap=(t0)=>{const gq=frame(431,745,1079,20);const Pq={name:'rama przestrzenna (izometria – ISO first)',geo:gq,how:'P2: rama + izometria, profil 20×20',p2iso:1};const mq={allText:t0,pick:Pq,geo:gq};const Lq=K.applyPick(mq);return {rebuilt:mq.geo!==gq,L:Lq,P:Pq,m:mq}};
 // (a) 5 kompletnych + 1 urwane → pewny, urwane jako ignored z tekstem i źródłem
 let t0=R3.repeat(5)+'RHS 40×40× FRONT VIEW';let q=K.pickProf(t0,'test');
 T('(a) 5× RHS 40×40×3 + 1 urwane → pewny '+q.prof.name,q.prof.certain===true&&q.prof.name==='RHS 40×40×3'&&q.prof.n===5&&q.complete===5&&q.incomplete===1);
 T('(a) urwane w diagnostyce: '+JSON.stringify(q.ignored[0]),q.ignored.length===1&&q.ignored[0].status==='incomplete/ignored'&&/^RHS 40X40/.test(q.ignored[0].src)&&q.ignored[0].source==='test'&&typeof q.ignored[0].at==='number'&&/niekompletne/.test(q.ignored[0].why));
 let a=ap(t0);T('(a) applyPick: przebudowa, profil pewny, ignored w userData i w opisie',a.rebuilt&&a.L.certain===true&&a.m.geo.userData.profile.certain===true&&a.m.geo.userData.profile.ignored.length===1&&/pominięto 1 niekompletne/.test(a.P.how)&&/OCR rysunku/.test(a.m.geo.userData.profile.ignored[0].source));
 // (b) 5× 40×40×3 + 1× 40×40×4 → niepewny
 t0=R3.repeat(5)+'RHS 40×40×4';q=K.pickProf(t0);T('(b) 5× RHS 40×40×3 + RHS 40×40×4 → niepewny: '+q.prof.unsure,q.prof.certain===false&&/różne grubości/.test(q.prof.unsure)&&!/RHS/.test(q.prof.name));
 a=ap(t0);T('(b) applyPick: BEZ przebudowy',!a.rebuilt&&a.L.certain===false&&/NIEPEWNY/.test(a.P.how));
 // (c) same niekompletne → niepewny
 t0='RHS 40×40× RHS 40x40 RHS40×40× O1';q=K.pickProf(t0);T('(c) same niekompletne → niepewny: '+q.prof.unsure,q.prof.certain===false&&q.prof.n===0&&q.incomplete===3&&q.ignored.length===3&&/brak kompletnego/.test(q.prof.unsure));
 a=ap(t0);T('(c) applyPick: BEZ przebudowy, w opisie pominięte',!a.rebuilt&&a.L.certain===false&&/pominięto 3/.test(a.P.how));
 // (d) kompletne RHS + niekompletne PROFIL → niekompletne nie głosuje
 t0=R3.repeat(3)+'PROFIL 40×40 PROFIL 40x40x';q=K.pickProf(t0);T('(d) kompletne RHS + niekompletne PROFIL → pewny '+q.prof.name+', ignored '+q.ignored.map(x=>x.src).join('|'),q.prof.certain===true&&q.prof.name==='RHS 40×40×3'&&q.ignored.length===2&&q.ignored.every(x=>/^PROFIL/.test(x.src)));
 a=ap(t0);T('(d) applyPick: przebudowa',a.rebuilt&&a.L.certain===true);
 // (d2) kompletne PROFIL obok kompletnych RHS nadal daje niepewność (typ niejednoznaczny)
 q=K.pickProf(R3.repeat(3)+'PROFIL 40×40×3');T('(d2) kompletne PROFIL 40×40×3 obok RHS → niepewny',q.prof.certain===false&&/PROFIL/.test(q.prof.unsure));
 // (e) dwa kompletne różne profile → niepewny (bez profilu pewnego)
 t0='RHS 40×40×3 RHS 60×40×3';q=K.pickProf(t0);T('(e) dwa różne kompletne profile → brak pewnego profilu: '+q.why,(!q.prof||q.prof.certain===false)&&/kilka różnych/.test(q.why||''));
 a=ap(t0);T('(e) applyPick: BEZ przebudowy',!a.rebuilt);
 // niekompletne innego wymiaru nie unieważnia kompletnych, ale zostaje w diagnostyce
 q=K.pickProf(R3.repeat(2)+'RHS 60×40×');T('niekompletne innego wymiaru → pewny 40×40×3, ignored „RHS 60X40X”',q.prof.certain===true&&q.ignored.length===1&&/60X40/.test(q.ignored[0].src));
 // niepoprawna grubość (40×40×30) to sprzeczność, nie brak → niepewny
 q=K.pickProf(R3.repeat(5)+'RHS 40×40×30');T('niepoprawna grubość głosuje jako sprzeczność → niepewny: '+q.prof.unsure,q.prof.certain===false&&q.incomplete===0);
 q=K.pickProf('RHS 40×40×30');T('sama niepoprawna grubość → niepewny: '+q.prof.unsure,q.prof.certain===false&&/niepoprawna/.test(q.prof.unsure));
 // reguła nie zależy od liczby: 1, 2, 7 kompletnych + 1 urwane
 [1,2,7].forEach(n=>{const z=K.pickProf(R3.repeat(n)+'RHS 40×40×');T('  '+n+' kompletne + 1 urwane → pewny',z.prof.certain===true&&z.prof.n===n&&z.incomplete===1)});
 // skala/jednostki: SHS 50×4 kompletne (zapis 2-liczbowy z grubością) + urwane „SHS 50×” nie psuje
 q=K.pickProf('SHS 50x50x4 SHS 50x50x4 SHS 50x50x');T('SHS 50×50×4 ×2 + urwane → pewny '+q.prof.name,q.prof.certain===true&&q.prof.name==='SHS 50×50×4'&&q.incomplete===1);}
console.log('unit isoprof:',ok+'/'+(ok+bad),bad?'FAIL':'PASS');process.exit(bad?1:0);
