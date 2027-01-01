// test jednostkowy #members (node): pręty z geometrii, połączenia (przelot / naroże), długości cięcia, gabaryt; OFF bez instalacji
const fs=require('fs');const W=process.argv[2];global.THREE=require(W+'/lib/three.min.js');let ok=0,bad=0;const T=(n,c)=>{if(c){ok++}else{bad++;console.log('FAIL',n)}};
global.window={addEventListener(){throw new Error('listener przy OFF')}};global.location={hash:'#vdim=1&isoprof=0&members=0',search:''};/* oria-249-owbon: domyślnie ON, OFF = #members=0 */window.rebuild=function(){};const r0=window.rebuild;
eval(fs.readFileSync(W+'/isoprof.js','utf8'));eval(fs.readFileSync(W+'/members.js','utf8'));T('OFF nie opakowuje rebuild',window.rebuild===r0);const K=window.__membersCore,IP=window.__isoprofCore;
function bar(x0,y0,z0,x1,y1,z1,t){const g=new THREE.BoxGeometry(Math.abs(x1-x0)||t,Math.abs(y1-y0)||t,Math.abs(z1-z0)||t);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return g}
function mergeG(G){let n=0;G=G.map(g=>g.index?g.toNonIndexed():g);G.forEach(g=>n+=g.attributes.position.count);const a=new Float32Array(n*3);let o=0;G.forEach(g=>{a.set(g.attributes.position.array,o);o+=g.attributes.position.array.length});const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(a,3));return r}
function fin(g){if(g.index)g=g.toNonIndexed();g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.computeVertexNormals();return g}
function frame(Wd,H,D,t,posts){const G=[],xs=[0,Wd],zs=[0,D];xs.forEach(x=>zs.forEach(z=>G.push(bar(x,0,z,x,H,z,t))));[0,H].forEach(y=>{zs.forEach(z=>G.push(bar(0,y,z,Wd,y,z,t)));xs.forEach(x=>G.push(bar(x,y,0,x,y,D,t)))});(posts||[]).forEach(u=>G.push(bar(u*Wd,0,0,u*Wd,H,0,t)));const g=fin(mergeG(G));g.userData.nGen=G.length;return g}
const ext=g=>{g.computeBoundingBox();const b=g.boundingBox;return [b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z].map(v=>Math.round(v*10)/10)};
const grp=r=>r.groups.map(x=>x[2]+'x'+x[1]).sort().join(',');
// rama w złej skali (jak z izometrii) → #isoprof (przekrój z opisu, gabaryt docelowy) → #members
function pipe(Wd,H,D,prof,sc,posts){let g=frame(431,745,1079,20,posts);const nG=g.userData.nGen;g.scale(Wd/451,H/765,D/1099);g=fin(g);const r=IP.rebuild(g,prof);const o=fin(r.geo);o.userData.nGen=nG;return o}
[[1200,800,600,40,40,3],[2000,1000,500,60,60,4],[900,1500,700,50,50,2],[3000,600,1200,80,80,5],[500,500,500,30,30,2]].forEach(([Wd,H,D,a,b,t])=>{
 const g=pipe(Wd,H,D,{w:a,h:b,t:t});const e0=ext(g);const r=K.analyse(g,{name:'RHS'});if(r.skip){T('analiza '+Wd+' '+r.skip,false);return}
 T('rama '+Wd+'×'+H+'×'+D+' profil '+a+': '+r.n+' elementów = prętów z generatora ('+g.userData.nGen+')',r.n===g.userData.nGen);
 const cnt={};[[H,4],[Wd-2*a,4],[D-2*a,4]].forEach(([v,n])=>cnt[v]=(cnt[v]||0)+n);const exp=Object.keys(cnt).map(k=>cnt[k]+'x'+k).sort().join(',');T('cięcia '+grp(r)+' (oczek. '+exp+')',grp(r)===exp);
 T('gabaryt bez zmian '+e0+' = '+ext(r.geo),ext(r.geo).every((v,i)=>Math.abs(v-e0[i])<0.6));
 T('słupy ciągłe, belki docięte',r.el.filter(e=>e.ax==='Y').every(e=>e.ends.every(x=>x==='ciągły w narożu'))&&r.el.filter(e=>e.ax!=='Y').every(e=>e.ends.every(x=>x==='docięty w narożu')));});
// profil prostokątny 60×40: słup 60 wzdłuż X, 40 wzdłuż Z
{let g=frame(431,745,1079,20);g.scale(1500/451,900/765,700/1099);g=fin(g);g=fin(IP.rebuild(g,{w:60,h:40,t:3}).geo);const r=K.analyse(g,{name:'RHS 60×40×3'});const exp=['4x900','4x'+(1500-120),'4x'+(700-80)].sort().join(',');T('60×40: '+grp(r)+' (oczek. '+exp+')',grp(r)===exp);}
// słupek pośredni na przedniej ścianie: docięty między belkami (H−2a), belki przelotowe bez zmian
{let g=frame(431,745,1079,20,[0.5]);const nG=g.userData.nGen;g.scale(1200/451,800/765,600/1099);g=fin(g);g=fin(IP.rebuild(g,{w:40,h:40,t:3}).geo);const r=K.analyse(g,{name:'RHS'});
 T('słupek pośredni: '+r.n+' el. = prętów z generatora '+grp(r),r.n===nG&&grp(r)===['1x720','4x800','4x1120','4x520'].sort().join(','));const mid=r.el.filter(e=>e.cut===720)[0];T('słupek pośredni docięty do belek przelotowych',mid&&mid.ends.every(x=>x==='docięty do pręta ciągłego'));}
// pełne pręty (bez ścianki)
{let g=frame(500,300,400,20);const nG=g.userData.nGen;g=fin(IP.rebuild(g,{w:40,h:40,t:null}).geo);const r=K.analyse(g,{name:'kw'});T('pełny przekrój: '+grp(r),r.n===nG&&grp(r)===['4x'+(300+20),'4x'+(500+20-80),'4x'+(400+20-80)].sort().join(','));}
// pręty od węzła do węzła z p2_mid (bez #isoprof): węzły w środkach, przekrój t
{const g=frame(1000,600,400,20);const r=K.analyse(g,{name:'t'});T('surowa rama p2_mid: '+grp(r),grp(r)===['4x620','4x980','4x380'].sort().join(','));}
// rama płaska drabinkowa (bez słupów): ciągły najdłuższy
{const G=[bar(0,0,0,1000,0,0,40),bar(0,0,400,1000,0,400,40),bar(0,0,0,0,0,400,40),bar(1000,0,0,1000,0,400,40),bar(500,0,0,500,0,400,40)];const g=fin(mergeG(G));const r=K.analyse(g,{name:'p'});
 T('drabinka: '+grp(r),grp(r)===['2x1040','3x360'].sort().join(','));}
// za mało prętów / nie rama
{const r=K.analyse(fin(new THREE.BoxGeometry(100,100,100)),{name:'x'});T('bryła → '+r.skip,!!r.skip)}
// meet / winner
{const B={ax:0,a0:0,a1:1000,c:[500,0,0],sz:[0,40,40]};T('meet przelot',K.meet([500,0,0],B)==='przelot');T('meet koniec',K.meet([1000,10,0],B)==='koniec');T('meet brak',K.meet([500,200,0],B)===null);
 const P={ax:1,a0:0,a1:500},X={ax:0,a0:0,a1:2000},Z={ax:2,a0:0,a1:3000};T('naroże: słup wygrywa',K.winner([X,Z,P])===P);T('naroże bez słupa: najdłuższy',K.winner([X,Z])===Z);}
// applyPick
{global.window.finalize=fin;let g=frame(431,745,1079,20);const nG=g.userData.nGen;g.scale(1200/451,800/765,600/1099);g=fin(g);g=fin(IP.rebuild(g,{w:40,h:40,t:3}).geo);g.userData={profile:{name:'RHS 40×40×3',w:40,h:40,t:3,certain:true}};
 const P={name:'rama przestrzenna (izometria – ISO first)',geo:g,how:'ISO-first: P2: rama + izometria – x',p2iso:1},O={name:'rama z profili',geo:frame(10,10,10,2),how:'o'},go=O.geo;const m={pick:P,geo:g,cands:[P,O]};
 const L=K.applyPick(m);T('applyPick: '+L.n+' el. = prętów z generatora '+JSON.stringify(L.groups),L.n===nG);T('partsList '+P.geo.userData.partsList[0],P.geo.userData.partsList.length===4&&/dł\. cięcia/.test(P.geo.userData.partsList[0]));T('m.geo nowe, profil zachowany',m.geo===P.geo&&m.geo!==g&&P.geo.userData.profile.name==='RHS 40×40×3');T('inny kandydat nietknięty',O.geo===go);
 T('m.size = gabaryt '+m.size.map(Math.round),m.size.map(Math.round).join()==='1200,800,600');
 const g2=frame(500,300,400,20),P2={name:'rama przestrzenna (izometria – ISO first)',geo:g2,how:'P2: rama + izometria',p2iso:1},m2={pick:P2,geo:g2};const L2=K.applyPick(m2);T('bez profilu z opisu → bez zmian',m2.geo===g2&&/brak profilu/.test(L2.skip));
 T('wybrany inny kandydat → nic',K.applyPick({pick:O,geo:O.geo})===null);}
// ===== GPT v2: topologia na małych układach (pręty pełne, osie przez węzły) =====
const B3=(c,sz)=>{const g=new THREE.BoxGeometry(sz[0],sz[1],sz[2]);g.translate(c[0],c[1],c[2]);return g.toNonIndexed()};
const MB=(...G)=>{const M=K.members(K.boxes(mergeG(G)));return M?K.cuts(M):null};
const byAx=(M,ax)=>M.filter(A=>A.ax===ax).map(A=>Math.round(A.cut)).sort((a,b)=>a-b).join(',');
{const M=MB(B3([0,500,0],[40,1000,40]),B3([400,1000,0],[800,40,40]));T('narożnik: słup 1020 (do lica), belka 780 (docięta) → '+byAx(M,1)+'/'+byAx(M,0),byAx(M,1)==='1020'&&byAx(M,0)==='780');}
{const M=MB(B3([400,1000,0],[800,40,40]),B3([400,500,0],[40,1000,40]));T('T: belka przelotowa 800, słup docięty 980 → '+byAx(M,0)+'/'+byAx(M,1),byAx(M,0)==='800'&&byAx(M,1)==='980'&&M.find(A=>A.ax===1).ends.includes('docięty do pręta ciągłego'));}
{const M=MB(B3([400,500,0],[800,40,40]),B3([400,500,0],[40,40,800]));T('skrzyżowanie: oba przelotowe, bez zmian → '+byAx(M,0)+'/'+byAx(M,2),byAx(M,0)==='800'&&byAx(M,2)==='800'&&M.every(A=>A.ends.every(e=>e==='koniec wolny')));}
{const M=MB(B3([0,500,0],[40,1000,40]),B3([400,1000,0],[800,40,40]),B3([3000,20,3000],[600,40,40]));const f=M.find(A=>A.c[0]>2000);T('element wolny: bez zmian 600, końce wolne',Math.round(f.cut)===600&&f.ends.every(e=>e==='koniec wolny'));}
{const M=MB(B3([200,1000,0],[400,40,40]),B3([600,1000,0],[400,40,40]),B3([400,500,0],[40,1000,40]));T('kilka prętów na jednej osi + słup: belki 380+380, słup 1020 → '+byAx(M,0)+'/'+byAx(M,1),byAx(M,0)==='380,380'&&byAx(M,1)==='1020');
 T('kilka prętów na jednej osi: nie scalone w jeden pręt',M.filter(A=>A.ax===0).length===2);}
{const M=MB(B3([200,1000,0],[400,40,40]),B3([600,1000,0],[400,40,40]));T('dwa pręty współliniowe bez słupa: styk odnotowany, długości bez zmian → '+byAx(M,0),byAx(M,0)==='400,400'&&M.every(A=>A.ends.includes('styk z prętem współliniowym (bez zmiany)')));}
{const Ma=MB(B3([0,500,0],[60,1000,40]),B3([400,1000,0],[800,40,40]));const Mb=MB(B3([0,500,0],[40,1000,60]),B3([400,1000,0],[800,40,40]));
 T('profil obrócony: słup 60 wzdłuż belki → belka 770; słup obrócony (40 wzdłuż belki) → 780: '+byAx(Ma,0)+'/'+byAx(Mb,0),byAx(Ma,0)==='770'&&byAx(Mb,0)==='780');
 const Mc=MB(B3([0,500,0],[40,1000,40]),B3([400,1000,0],[800,60,40]));T('belka 60 wysoka → słup do lica +30: '+byAx(Mc,1),byAx(Mc,1)==='1030');}
{const M=K.members(K.boxes(mergeG([B3([0,500,0],[40,1000,40]),B3([40,500,0],[40,1000,40]),B3([400,1000,0],[800,40,40]),B3([400,0,0],[800,40,40])])));T('dwa pręty pełne lico w lico → niejednoznaczne (null)',M===null);}
{const M=K.members(K.boxes(mergeG([B3([0,500,0],[40,1000,40]),B3([30,500,0],[40,1000,40])])));T('pręty przenikające się (nie styk ścian) → nie scalane',M&&M.length===2);}
{const P=[0,1000,0];const Bp={ax:1,a0:0,a1:1000,c:[0,500,0],sz:[60,0,20]};T('meet: tolerancja osobno na osie (z: 10, nie 30)',K.meet([0,1000,25],Bp,{sz:[0,40,40]})===null&&K.meet([25,1000,0],Bp,{sz:[0,40,40]})==='koniec');}
// applyPick: profil niepewny → bez długości cięcia; przekrój ≠ profil → bez listy
{let g=frame(431,745,1079,20);g.scale(1200/451,800/765,600/1099);g=fin(g);g=fin(IP.rebuild(g,{w:40,h:40,t:null}).geo);g.userData={profile:{name:'profil 40×40',w:40,h:40,t:null,certain:false,unsure:'grubość ścianki nieodczytana'}};
 const P={name:'rama przestrzenna (izometria – ISO first)',geo:g,how:'P2: rama + izometria – x',p2iso:1};const m={pick:P,geo:g};const L=K.applyPick(m);T('profil niepewny → bez długości cięcia: '+L.skip,/profil niepewny/.test(L.skip)&&m.geo===g&&!g.userData.partsList);}
{let g=frame(431,745,1079,20);g.scale(1200/451,800/765,600/1099);g=fin(g);g=fin(IP.rebuild(g,{w:40,h:40,t:3}).geo);const r=K.analyse(g,{name:'RHS 50×50×3',w:50,h:50,t:3});T('przekrój prętów ≠ profil → bez listy: '+r.skip,/≠ profil/.test(r.skip||''));}
// ===== GPT przegląd 2: pręty współosiowe (bez zmian algorytmu – testy opisują zachowanie) =====
{const cut2=(M)=>M.map(A=>Math.round(A.cut)).sort((a,b)=>a-b).join(',');
 const cases=[['szczelina 5 mm',[B3([200,0,0],[400,40,40]),B3([605,0,0],[400,40,40])]],['nakładanie 5 mm',[B3([200,0,0],[400,40,40]),B3([595,0,0],[400,40,40])]],
  ['przesunięcie poprzeczne 10 mm',[B3([200,0,0],[400,40,40]),B3([600,10,0],[400,40,40])]],['przesunięcie poprzeczne 30 mm',[B3([200,0,0],[400,40,40]),B3([600,30,0],[400,40,40])]]];
 cases.forEach(([nm,G])=>{const M=MB(...G);T('współosiowe, '+nm+': 2 osobne pręty, długości bez zmian ('+(M&&cut2(M))+'), bez „styku” i bez scalania',M&&M.length===2&&cut2(M)==='400,400'&&M.every(A=>A.ends.every(e=>e==='koniec wolny')));});
 const Mp=MB(B3([200,500,0],[400,40,40]),B3([605,500,0],[400,40,40]),B3([0,250,0],[40,500,40]));T('szczelina 5 mm + słup: tylko pręt przy słupie docięty (380), drugi bez zmian (400): '+cut2(Mp.filter(A=>A.ax===0)),cut2(Mp.filter(A=>A.ax===0))==='380,400');}
// ===== GPT przegląd 2: pełny łańcuch #isoprof → #members (obrót 90°, nierówne skalowanie) =====
{global.window.finalize=fin;const ext0=g=>{g.computeBoundingBox();const b=g.boundingBox;return [b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z].map(Math.round)};
 [[1200,800,600,0,null],[1200,800,600,1,null],[2000,1000,500,1,null],[900,1500,700,0,[0.5]],[1500,700,1100,1,[0.5]]].forEach(([Wd,H,D,rot,posts])=>{
  let g=frame(431,745,1079,20,posts);const nG=g.userData.nGen;g.scale(Wd/451,H/765,D/1099);if(rot)g.rotateY(Math.PI/2);g=fin(g);const E=ext0(g);
  const P={name:'rama przestrzenna (izometria – ISO first)',geo:g,how:'ISO-first: P2: rama + izometria – x, profil 20×20',p2iso:1};const m={allText:'RHS 40x40x3 RHS 40x40x3 RHS 40×40×3',pick:P,geo:g,cands:[P]};
  const Li=IP.applyPick(m);const Lm=K.applyPick(m);const tag=Wd+'×'+H+'×'+D+(rot?' obrót 90°':'')+(posts?' + słupek':'');
  T('łańcuch '+tag+': profil pewny, geometria przebudowana',Li&&Li.certain===true&&m.geo!==g);
  T('łańcuch '+tag+': gabaryt bez zmian '+ext0(m.geo)+' = '+E,ext0(m.geo).every((v,i)=>Math.abs(v-E[i])<=1)&&m.size.map(Math.round).every((v,i)=>Math.abs(v-E[i])<=1));
  T('łańcuch '+tag+': liczba elementów '+(Lm&&Lm.n)+' = prętów z generatora '+nG,Lm&&Lm.n===nG);
  // przekroje: każdy pręt 40×40 (analiza odrzuciłaby inny przekrój), długości cięcia z gabarytu (X,Z po obrocie zamienione)
  const X=E[0],Y=E[1],Z=E[2],a=40,cnt={};const add=(v,n)=>cnt[v]=(cnt[v]||0)+n;add(Y,4);add(X-2*a,4);add(Z-2*a,4);if(posts)add(Y-2*a,1);
  const exp=Object.keys(cnt).map(k=>cnt[k]+'x'+k).sort().join(','),got=Lm.groups.map(x=>x[2]+'x'+x[1]).sort().join(',');
  T('łańcuch '+tag+': długości cięcia '+got+' (oczek. '+exp+')',got===exp);
  T('łańcuch '+tag+': lista części z profilem RHS 40×40×3',(m.geo.userData.partsList||[]).length>0&&m.geo.userData.partsList.every(x=>/RHS 40×40×3/.test(x)));});
 // łańcuch z profilem niepewnym (różne ścianki) → #isoprof bez przebudowy, #members bez listy
 {let g=frame(431,745,1079,20);g.scale(1200/451,800/765,600/1099);g=fin(g);const P={name:'rama przestrzenna (izometria – ISO first)',geo:g,how:'ISO-first: P2: rama + izometria – x, profil 20×20',p2iso:1};const m={allText:'RHS 40x40x3 RHS 40x40x4',pick:P,geo:g};
  const Li=IP.applyPick(m);const Lm=K.applyPick(m);T('łańcuch, różne ścianki: bez przebudowy i bez listy cięć ('+(Lm&&Lm.skip)+')',Li.certain===false&&m.geo===g&&(!Lm||!!Lm.skip)&&!(g.userData&&g.userData.partsList));}}
// ===== GPT przegląd 3: niezależny wzorzec OWB-01 (expected.json z benchmarku, nie liczba z generatora) =====
{global.window.finalize=fin;const EXP=process.env.OWB_EXPECTED||'/workspace/oriaweld_benchmark/OWB-01/ORIAWELD_PROJEKT_01_OWB-01/02_DANE_TESTOWE/OWB-01_expected.json';
 let J=null;try{J=JSON.parse(fs.readFileSync(EXP,'utf8'))}catch(e){}
 T('wzorzec OWB-01 wczytany z '+EXP,!!J);
 if(J){const od=J.overall_dimensions,pr=J.profile;
  // konwencja osi silnika: X = szerokość, Y = wysokość, Z = głębokość (expected.json: width × depth × height)
  const Wd=od.width,H=od.height,D=od.depth,secName=pr.type+' '+pr.width+'×'+pr.height+'×'+pr.wall_thickness;
  const wantN=J.members.reduce((s,x)=>s+x.qty,0),want=J.members.map(x=>x.qty+'x'+x.cut_length_mm).sort().join(',');
  // tekst OCR jak z przeglądarki (OWB PDF bez #inraster): kompletne oznaczenia + jedno urwane „RHS 40×40× O1”
  const ocr='EW 1200 2 009 RHS 40×40× O1 FRONT VIE RSPACEFNAN 800 RHS40×40×3 IEw 200 1200 600 RHS 40×40×3 600 OWB-01 W 03 SIDE VIEW RHS 40×40×3 01 U BEN RHS 40×40×3 FRONT';
  [0,1].forEach(rot=>{let g=frame(431,745,1079,20);g.scale(Wd/451,H/765,D/1099);if(rot)g.rotateY(Math.PI/2);g=fin(g);
   const P={name:'rama przestrzenna (izometria – ISO first)',geo:g,how:'ISO-first: P2: rama + izometria – x, profil 20×20',p2iso:1};const m={allText:ocr,pick:P,geo:g,cands:[P]};
   const Li=IP.applyPick(m);const Lm=K.applyPick(m);const tag='OWB-01 wzorzec'+(rot?' (obrót 90°)':'');
   T(tag+': profil z OCR z urwanym oznaczeniem → pewny '+(Li&&Li.pick&&Li.pick.prof&&Li.pick.prof.name),Li&&Li.certain===true&&Li.pick.prof.name===secName);
   const got=Lm&&Lm.groups?Lm.groups.map(x=>x[2]+'x'+x[1]).sort().join(','):'brak';
   T(tag+': liczba elementów '+(Lm&&Lm.n)+' = suma qty z expected.json ('+wantN+')',Lm&&Lm.n===wantN);
   T(tag+': długości cięcia '+got+' = expected.json '+want,got===want);
   const pl=m.geo.userData.partsList||[];T(tag+': lista części – profil '+secName+', suma '+wantN,pl.length>0&&pl.every(x=>x.indexOf(secName)>=0)&&pl.some(x=>x.indexOf('razem '+wantN+' ')>=0));
   if(!rot){m.geo.computeBoundingBox();const b=m.geo.boundingBox,S=[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z].map(Math.round);T(tag+': gabaryt X×Y×Z '+S.join('×')+' = width×height×depth '+[Wd,H,D].join('×'),S[0]===Wd&&S[1]===H&&S[2]===D)}});}}
console.log('unit members:',ok+'/'+(ok+bad),bad?'FAIL':'PASS');process.exit(bad?1:0);
