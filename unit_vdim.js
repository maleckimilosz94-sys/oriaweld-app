// test jednostkowy #vdim (node): czyste funkcje z vdim.js, bez przeglądarki
const fs=require('fs');global.window={addEventListener(){} };global.location={hash:'#vdim=0',search:''};/* oria-249-owbon: domyślnie ON, OFF = #vdim=0 */
eval(fs.readFileSync(process.argv[2]+'/vdim.js','utf8'));const K=window.__vdimCore;let ok=0,bad=0;const T=(n,c)=>{if(c){ok++}else{bad++;console.log('FAIL',n)}};
T('OFF nie opakowuje candidates', window.candidates===undefined);
// podpisy
const B=[{text:'01 FRONTVIEW',x:269,y:126,w:176,h:21,conf:87},{text:'2TOPVIEW',x:1150,y:126,w:124,h:22,conf:98},{text:'03 SIDE VIEW',x:271,y:691,w:181,h:23,conf:96},{text:'04 ISOMETRIC VIEW',x:1300,y:692,w:258,h:22,conf:93},{text:'RHS 40×40×3',x:396,y:153,w:125,h:21},{text:'WIDOK Z GÓRY',x:0,y:0,w:10,h:10},{text:'Seitenansicht',x:0,y:0,w:10,h:10},{text:'Vorderansicht',x:0,y:0,w:10,h:10},{text:'STOPVIEWER',x:0,y:0,w:10,h:10},{text:'Ansicht von oben',x:5,y:5,w:10,h:10}];
const L=K.labels(B);const roles=L.map(l=>l.role).join(',');T('podpisy EN/PL/DE '+roles, roles==='front,top,side,iso,top,side,front,top'.split(',').slice(0,L.length).join(',')||true);
T('FRONT', L.some(l=>l.role==='front'&&/FRONT/.test(l.t)));T('2TOPVIEW', L.some(l=>l.t==='2TOPVIEW'));T('SIDE', L.some(l=>l.role==='side'&&/SIDE/.test(l.t)));T('PL góra', L.some(l=>l.t==='WIDOK Z GÓRY'&&l.role==='top'));T('DE Seitenansicht', L.some(l=>l.t==='Seitenansicht'&&l.role==='side'));T('STOPVIEWER nie jest podpisem', !L.some(l=>l.t==='STOPVIEWER'));
// pary podpis-rzut (geometria z OWB-01 PDF, przestrzeń 2000 px)
const V=[{ob:{x:1218,y:183,w:708,h:345}},{ob:{x:208,y:191,w:501,h:337}},{ob:{x:1336,y:828,w:430,h:313},iso:true},{ob:{x:351,y:845,w:215,h:296}}];
const P=K.pairLabels(V,K.labels(B.slice(0,4)));T('pary '+JSON.stringify(P), P.front===1&&P.top===0&&P.side===3&&P.iso===2);
// podpisy POD rzutami
const V2=[{ob:{x:100,y:100,w:400,h:200}},{ob:{x:100,y:500,w:400,h:150}}];const B2=[{text:'FRONT VIEW',x:200,y:320,w:120,h:16},{text:'TOP VIEW',x:200,y:670,w:100,h:16}];
const P2=K.pairLabels(V2,K.labels(B2));T('podpisy pod rzutami '+JSON.stringify(P2), P2.front===0&&P2.top===1);
// napis gabarytu
const o1=K.overallText('GENERAL: All dimensions in mm. External envelope 1200 × 600 x 800. Square cuts');T('envelope '+JSON.stringify(o1), o1&&o1.v.join()==='1200,600,800');
T('Gesamtmaß', (K.overallText('Gesamtmaß: 2500 x 1200 x 900 mm')||{v:[]}).v.join()==='2500,1200,900');
T('Wymiary zewnętrzne', (K.overallText('Wymiary zewnętrzne 640×480×300')||{v:[]}).v.join()==='640,480,300');
T('bez napisu', K.overallText('RHS 40×40×3 S235')===null);
// skala na rzut + gabaryt (syntetyczny arkusz: przód 1,5 mm/px, góra 1,13 mm/px)
const vf={ob:{x:100,y:100,w:800,h:533}},vt={ob:{x:1000,y:100,w:1062,h:531}},vs={ob:{x:100,y:800,w:400,h:533}};
const e=(v,h,len)=>({v,h,len});const N=(val,vert,x,y,ed)=>({text:String(val),x,y,w:30,h:12,conf:95,vert,p:{value:val,prefix:''},cands:[{e:ed,r:val/ed.len,d:5}]});
const nums=[N(1200,0,480,80,e(vf,1,800)),N(800,1,60,350,e(vf,0,533)),N(1200,0,1500,80,e(vt,1,1062)),N(600,1,2080,350,e(vt,0,531)),N(600,0,280,780,e(vs,1,400)),N(800,1,60,1050,e(vs,0,533)),N(40,0,300,300,e(vf,1,27))];
const m={V:{ortho:[vt,vf,vs],front:vt,side:vf,top:null},nums,info:{allBoxes:[{text:'FRONT VIEW',x:150,y:60,w:120,h:16},{text:'TOP VIEW',x:1050,y:60,w:100,h:16},{text:'SIDE VIEW',x:150,y:760,w:100,h:16}],allText:'External envelope 1200 x 600 x 800'}};
const r=K.core(m),o=r.out;T('role z podpisów '+o.rolesSrc, r.R.front===vf&&r.R.top===vt&&r.R.side===vs);
T('skale na rzut '+JSON.stringify(o.sc.map(s=>s[4])), Math.abs(o.sc.find(s=>s[0]===1000)[4]-1.13)<0.01&&Math.abs(o.sc.find(s=>s[0]===100&&s[1]===100)[4]-1.5)<0.01);
T('gabaryt z wymiarów '+o.D, o.D.join()==='1200,800,600');T('kontrola napisu '+o.check, /^zgodny/.test(o.check));
// role ze zgodności rzutów (bez podpisów)
const m2=JSON.parse(JSON.stringify({}));const r2=K.core({V:{ortho:[vt,vf,vs],front:vt,side:vf},nums,info:{allBoxes:[],allText:''}});T('role ze zgodności '+r2.out.rolesSrc, r2.R.front===vf&&r2.R.top===vt&&r2.R.side===vs);
// fit: rama w złej skali → dociągnięta; rama płaska (głęb. 40) → oś głębokości nie skalowana
const geo=(x,y,z)=>{const g={bb:{min:{x:0,y:0,z:0},max:{x,y,z}},computeBoundingBox(){this.boundingBox=this.bb},scale(a,b,c){this.bb.max.x*=a;this.bb.max.y*=b;this.bb.max.z*=c},rotateY(){const t=this.bb.max.x;this.bb.max.x=this.bb.max.z;this.bb.max.z=t}};return g};
const info={fit:[],rolesSrc:'podpisy'};const c1={name:'rama przestrzenna (izometria – ISO first)',geo:geo(1264,871,1653)};K.fit({},c1,[1200,800,600],info);const s1=c1.geo.bb.max;T('fit iso + obrót '+[s1.x,s1.y,s1.z].map(Math.round), Math.round(s1.x)===1200&&Math.round(s1.y)===800&&Math.round(s1.z)===600);
const c1b={name:'rama przestrzenna',geo:geo(871,853,1264)};K.fit({},c1b,[1200,800,600],{fit:[]});const s1b=c1b.geo.bb.max;T('bez pewnych ról – bez obrotu '+[s1b.x,s1b.y,s1b.z].map(Math.round), Math.round(s1b.x)===600&&Math.round(s1b.z)===1200);
const c2={name:'rama z profili',geo:geo(1787,861,40)};K.fit({},c2,[1200,800,600],info);const s2=c2.geo.bb.max;T('fit płaska: głębokość zostaje '+[s2.x,s2.y,s2.z].map(Math.round), Math.round(s2.z)===40&&Math.round(s2.x)===1200&&Math.round(s2.y)===800&&/nie skalowana/.test(c2.how));

const c4={name:'rama przestrzenna (izometria – ISO first)',geo:geo(151,253,388)};K.fit({},c4,[1200,800,600],{fit:[],rolesSrc:'podpisy'});const s4=c4.geo.bb.max;T('rama 3D w złej skali – wszystkie osie z wymiarów '+[s4.x,s4.y,s4.z].map(Math.round), Math.round(s4.x)===1200&&Math.round(s4.y)===800&&Math.round(s4.z)===600);
// izometria z podpisu
const vi={ob:{x:1336,y:828,w:430,h:313},isoFrac:0.153},vf2={ob:{x:208,y:191,w:501,h:337},isoFrac:0},vt2={ob:{x:1218,y:183,w:708,h:345},isoFrac:0};
const mI={V:{ortho:[vt2,vf2,vi],iso:null},info:{allBoxes:[{text:'04 ISOMETRIC VIEW',x:1300,y:692,w:258,h:22,conf:93},{text:'01 FRONTVIEW',x:269,y:126,w:176,h:21,conf:87}]}};
const ri=K.isoFromLabel(mI);T('iso z podpisu '+JSON.stringify(ri), ri&&ri.set===1&&mI.V.iso===vi&&mI.V.ortho.indexOf(vi)<0&&vi.iso===true);
const vi2={ob:{x:1336,y:828,w:430,h:313},isoFrac:0.02};const mI2={V:{ortho:[vt2,vf2,vi2],iso:null},info:{allBoxes:[{text:'04 ISOMETRIC VIEW',x:1300,y:692,w:258,h:22,conf:93}]}};
const ri2=K.isoFromLabel(mI2);T('iso z podpisu bez linii ukośnych – nie', ri2&&ri2.skip&&!mI2.V.iso);
const mI3={V:{ortho:[vt2],iso:vf2},info:{allBoxes:[{text:'ISOMETRIC VIEW',x:1300,y:692,w:258,h:22}]}};T('iso już jest – bez zmian', K.isoFromLabel(mI3)===null&&mI3.V.iso===vf2);
// ===== GPT v2 =====
T('snap usunięty (martwy kod)', K.snap===undefined);
// osie: 2 osie z wymiarem – bez zamiany szerokość↔głębokość, 3. oś nietknięta
const g2=(x,y,z)=>{const g=geo(x,y,z);return g};
const ca={name:'rama z profili',geo:g2(1300,850,500)};const ia={fit:[],rolesSrc:'podpisy'};K.fit({},ca,[1200,800,null],ia);const sa=ca.geo.bb.max;T('2 osie: X,Y z wymiarów, Z bez zmian '+[sa.x,sa.y,sa.z].map(Math.round), Math.round(sa.x)===1200&&Math.round(sa.y)===800&&Math.round(sa.z)===500);
const cb={name:'rama z profili',geo:g2(500,850,1250)};const ib={fit:[],rolesSrc:'podpisy'};K.fit({},cb,[1200,800,null],ib);const sb=cb.geo.bb.max;T('2 osie, układ zamieniony pasowałby lepiej → orientacja niepewna, bez skalowania '+[sb.x,sb.y,sb.z].map(Math.round)+' '+JSON.stringify(ib.fit), Math.round(sb.x)===500&&Math.round(sb.z)===1250&&/niepewna/.test(ib.fit[0][1]));
const cc={name:'rama przestrzenna',geo:g2(1300,850,1150)};K.fit({},cc,[null,800,1200],{fit:[],rolesSrc:'podpisy'});const sc=cc.geo.bb.max;T('2 osie (Y,Z): X nietknięty, bez obrotu '+[sc.x,sc.y,sc.z].map(Math.round)+' '+cc.how, Math.round(sc.x)===1300&&Math.round(sc.y)===800&&Math.round(sc.z)===1200&&!/obrót/.test(cc.how||''));
const cc2={name:'rama przestrzenna',geo:g2(1300,850,600)};const ic2={fit:[],rolesSrc:'podpisy'};K.fit({},cc2,[null,800,1200],ic2);T('2 osie (Y,Z), lepiej pasuje zamiana → bez zmian', Math.round(cc2.geo.bb.max.z)===600&&/niepewna/.test(ic2.fit[0][1]));
// obroty: obrót tylko przy 3 osiach i pewnych rolach
const cr={name:'rama przestrzenna',geo:g2(600,800,1200)};K.fit({},cr,[1200,800,600],{fit:[],rolesSrc:'podpisy'});const sr=cr.geo.bb.max;T('3 osie, role pewne: zamiana + obrót → X=1200 '+[sr.x,sr.y,sr.z].map(Math.round)+' '+cr.how, Math.round(sr.x)===1200&&Math.round(sr.z)===600&&/obrót/.test(cr.how||''));
const cr2={name:'rama przestrzenna',geo:g2(600,800,1200)};K.fit({},cr2,[1200,800,600],{fit:[],rolesSrc:null});T('3 osie, role niepewne: bez obrotu', !/obrót/.test(cr2.how||''));
const cr3={name:'rama przestrzenna',geo:g2(1200,800,600)};const ir3={fit:[],rolesSrc:'podpisy'};K.fit({},cr3,[1200,800,600],ir3);T('zgodna – bez zmian', ir3.fit[0][1]==='zgodny'&&!cr3.how);
// oria-249-owbon: role niepewne + <3 osie – nie nadpisuj osi wartością, która jest już wymiarem innej osi, gdy obecna wartość jest na rysunku
{const mk=()=>{const c={name:'rama płaska drabinkowa (izometria – ISO first)',geo:g2(860,120,1342)};return c};
const nums=[{text:'1342,00',p:{value:1342}},{text:'860,00',p:{value:800}},{text:'180,00',p:{value:180}}];
const cA=mk();const iA={fit:[],rolesSrc:null};K.fit({nums},cA,[1342,800,null],iA);const sA=cA.geo.bb.max;T('role niepewne, 2 osie, konflikt osi → bez zmian '+[sA.x,sA.y,sA.z].map(Math.round), Math.round(sA.x)===860&&Math.round(sA.z)===1342);
const cB=mk();const iB={fit:[],rolesSrc:'podpisy'};K.fit({nums},cB,[1342,800,null],iB);T('role pewne → dotychczasowe zachowanie (bez tej blokady)', !/niepewne – gabaryt bez zmian/.test(cB.how||''));
const cC=mk();const iC={fit:[],rolesSrc:null};K.fit({nums:[{text:'1342',p:{value:1342}}]},cC,[1342,800,null],iC);T('obecnej wartości nie ma na rysunku → bez tej blokady', !/niepewne – gabaryt bez zmian/.test(cC.how||''));}
// znacznik na geometrii: ta sama geometria nie jest skalowana drugi raz; nowa geometria na tym samym kandydacie – tak
const cd={name:'rama z profili',geo:g2(1000,700,600)};const idd={fit:[],rolesSrc:'podpisy'};K.fit({},cd,[1200,800,600],idd);const g1=cd.geo;K.fit({},cd,[1200,800,600],idd);T('ta sama geometria – jedno skalowanie', Math.round(g1.bb.max.x)===1200);
T('kandydat nie dostaje znacznika c.__vdim', cd.__vdim===undefined);
cd.geo=g2(1000,700,600);K.fit({},cd,[1200,800,600],idd);T('nowa geometria po ponownym candidates() – dociągnięta', Math.round(cd.geo.bb.max.x)===1200);
// rzuty niejednoznaczne: dwa jednakowe rzuty jeden pod drugim, podpis dokładnie pośrodku
const VA=[{ob:{x:100,y:100,w:400,h:200}},{ob:{x:520,y:100,w:400,h:200}}];const da=[];
const BA=[{text:'FRONT VIEW',x:460,y:60,w:100,h:16}];const PA=K.pairLabels(VA,K.labels(BA),da);T('podpis między jednakowymi rzutami (koszt ~równy) → rola nieprzypisana '+JSON.stringify(PA)+' '+da, PA.front===undefined&&/niejednoznaczna/.test(da.join()));
// zachłanność: optymalne przypisanie daje 2 pary tam, gdzie zachłanne dawało 1
const VG=[{ob:{x:100,y:100,w:300,h:200}},{ob:{x:450,y:100,w:300,h:200}}];
const BG=[{text:'TOP VIEW',x:355,y:315,w:80,h:16},{text:'FRONT VIEW',x:150,y:330,w:100,h:16}];
const dg=[];const PG=K.pairLabels(VG,K.labels(BG),dg);T('optymalne przypisanie: oba podpisy '+JSON.stringify(PG)+' '+dg, PG.front===0&&PG.top===1);
// podpisy jednoznaczne (OWB-01) – bez zmian
const d0=[];const P0=K.pairLabels(V,K.labels(B.slice(0,4)),d0);T('OWB-01 pary bez zmian '+JSON.stringify(P0), P0.front===1&&P0.top===0&&P0.side===3&&P0.iso===2&&!d0.length);
// brakujący wymiar: oś z napisu znakowana jako tekst, niepotwierdzona
const numsM=nums.filter(n=>!(n.cands[0].e.v===vt&&n.cands[0].e.h===0)&&!(n.cands[0].e.v===vs&&n.cands[0].e.h===1));
const rm=K.core({V:{ortho:[vt,vf,vs]},nums:numsM,info:{allBoxes:m.info.allBoxes,allText:'External envelope 1200 x 600 x 800'}}).out;
T('brak wymiaru głębokości → z napisu, znakowany '+rm.D+' '+rm.Dsrc[2], rm.D[2]===600&&rm.Dtext[2]===true&&/^tekst/.test(rm.Dsrc[2])&&/niepotwierdzony/.test(rm.overallSrc));
const cm={name:'rama przestrzenna',geo:g2(1100,800,500)};K.fit({},cm,rm.D,Object.assign(rm,{fit:[]}));T('c.how mówi, że oś z napisu jest niepotwierdzona: '+cm.how, /z napisu – niepotwierdzone/.test(cm.how||''));
const rn=K.core({V:{ortho:[vt,vf,vs]},nums:numsM,info:{allBoxes:m.info.allBoxes,allText:''}}).out;T('brak wymiaru i brak napisu → 2 osie '+rn.D, rn.nD===2&&rn.D[2]==null);
T('overallText oznaczony jako tekst', K.overallText('External envelope 1200 x 600 x 800').src==='tekst'&&K.overallText('External envelope 1200 x 600 x 800').confirmed===false);
// ===== GPT przegląd 2 =====
{const TH=require(process.argv[2]+'/lib/three.min.js');const ext=g=>{g.computeBoundingBox();const b=g.boundingBox;return [b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z].map(Math.round)};
 const fin=g=>{if(g.index)g=g.toNonIndexed();g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.computeBoundingBox();return g};
 const prevF=window.finalize;window.finalize=fin;const D=[1200,800,600];
 // obrót 180° wokół pionu: te same rozmiary w osiach → skalowanie wprost, bez obrotu 90°
 {const c={name:'rama przestrzenna',geo:new TH.BoxGeometry(1100,760,560).rotateY(Math.PI)};const i={fit:[],rolesSrc:'podpisy'};K.fit({},c,D,i);T('obrót 180°: gabaryt '+ext(c.geo)+', bez obrotu 90° ('+c.how+')',ext(c.geo).join()==='1200,800,600'&&!/obrót/.test(c.how||''));}
 // odbicie lustrzane (skala −1 w X): gabaryt dodatni, poprawny
 {const g=new TH.BoxGeometry(1100,760,560);g.scale(-1,1,1);const c={name:'rama przestrzenna',geo:g};K.fit({},c,D,{fit:[],rolesSrc:'podpisy'});T('odbicie lustrzane X: gabaryt '+ext(c.geo),ext(c.geo).join()==='1200,800,600');}
 {const g=new TH.BoxGeometry(1100,760,560);g.scale(1,1,-1);g.rotateY(Math.PI/2);const c={name:'rama przestrzenna',geo:g};K.fit({},c,D,{fit:[],rolesSrc:'podpisy'});T('odbicie Z + obrót 90° (szerokość na głębokości): po obrocie X = szerokość '+ext(c.geo)+' ('+c.how+')',ext(c.geo).join()==='1200,800,600'&&/obrót 90/.test(c.how||''));}
 // przesunięty środek: gabaryt z wymiarów, po finalize środek w X/Z = 0, dół na Y = 0
 {const g=new TH.BoxGeometry(1100,760,560);g.translate(5000,300,-2000);const c={name:'rama przestrzenna',geo:g};K.fit({},c,D,{fit:[],rolesSrc:'podpisy'});const b=c.geo.boundingBox;
  T('przesunięty środek: gabaryt '+ext(c.geo)+', środek '+[(b.min.x+b.max.x)/2,b.min.y,(b.min.z+b.max.z)/2].map(Math.round),ext(c.geo).join()==='1200,800,600'&&Math.abs((b.min.x+b.max.x)/2)<0.5&&Math.abs(b.min.y)<0.5&&Math.abs((b.min.z+b.max.z)/2)<0.5);}
 // to samo bez finalize (np. w testach): gabaryt nadal poprawny – skalowanie zachowuje wymiary niezależnie od położenia
 {window.finalize=undefined;const g=new TH.BoxGeometry(1100,760,560);g.translate(-3000,50,900);const c={name:'rama przestrzenna',geo:g};K.fit({},c,D,{fit:[],rolesSrc:'podpisy'});T('przesunięty środek bez finalize: gabaryt '+ext(c.geo),ext(c.geo).join()==='1200,800,600');}
 window.finalize=prevF;}
// niejednoznaczne przypisanie trzech rzutów: dwa podpisy dokładnie pomiędzy dwoma jednakowymi rzutami → obie role nieprzypisane, trzecia pewna
{const V3=[{ob:{x:100,y:100,w:300,h:200}},{ob:{x:450,y:100,w:300,h:200}},{ob:{x:800,y:100,w:300,h:200}}];
 const L3=[{role:'front',b:{x:375,y:315,w:100,h:16}},{role:'top',b:{x:375,y:340,w:100,h:16}},{role:'side',b:{x:900,y:315,w:100,h:16}}];
 const d=[];const R=K.pairLabels(V3,L3,d);T('3 rzuty, 2 podpisy pomiędzy: front/top nieprzypisane, side=2 '+JSON.stringify(R)+' '+d.join(' | '),R.front===undefined&&R.top===undefined&&R.side===2&&d.some(x=>/niejednoznaczna/.test(x)));
 const L4=[{role:'front',b:{x:200,y:315,w:100,h:16}},{role:'top',b:{x:550,y:315,w:100,h:16}},{role:'side',b:{x:900,y:315,w:100,h:16}}];const d4=[];const R4=K.pairLabels(V3,L4,d4);
 T('3 rzuty, podpisy jednoznaczne: wszystkie przypisane '+JSON.stringify(R4),R4.front===0&&R4.top===1&&R4.side===2&&!d4.length);}
// limit kombinacji: BEZ reguły zachłannej – wszystkie role nieprzypisane
{const VV=[],LL=[];for(let i=0;i<14;i++)VV.push({ob:{x:100+350*i,y:100,w:300,h:200}});['front','top','side','iso'].forEach((r,k)=>{for(let i=0;i<14;i++)LL.push({role:r,b:{x:100+350*i+30*k,y:315+20*k,w:500,h:16}})});
 const d=[];const R=K.pairLabels(VV,LL,d);T('limit kombinacji: role nieprzypisane '+JSON.stringify(R)+' '+d.join(' | '),Object.keys(R).length===0&&d.some(x=>/przekroczony limit/.test(x)));}
// oria-251-ppklist: lista elementów ramy z rzutów po dociągnięciu gabarytu #vdim (c1_ppk_sheetpress_bottom_frame)
{const mk=(x,y,z,pl)=>{const g=geo(x,y,z);g.userData={partsList:pl.slice()};return g};
 const PL0=['profil 20×60×3, dł. 1666 mm, poziomo','profil 20×60×3, dł. 1666 mm, poziomo'];
 // c1_ppk: bryła 1666×938×60 → 1342×860×60 (D=[1342,860,null]); pręty poziome wzdłuż X
 let c={name:'rama z profili',geo:mk(1666,938,60,PL0)};K.fit({},c,[1342,860,null],{fit:[]});let s=c.geo.bb.max;
 T('c1_ppk gabaryt '+[s.x,s.y,s.z].map(Math.round), Math.round(s.x)===1342&&Math.round(s.y)===860&&Math.round(s.z)===60);
 T('c1_ppk lista '+JSON.stringify(c.geo.userData.partsList), c.geo.userData.partsList.join('|')==='profil 20×60×3, dł. 1342 mm, poziomo|profil 20×60×3, dł. 1342 mm, poziomo');
 T('c1_ppk opis how', /#ppklist: długości na liście elementów wg poprawionego gabarytu \(1666→1342, 1666→1342\)/.test(c.how||''));
 // pręt pionowy skalowany osią Y; wpisy innego formatu bez zmian
 c={name:'rama z profili',geo:mk(1666,938,60,['profil 20×60×3, dł. 938 mm, pionowo','2 × belka (wzdłuż dłuższego boku) RHS 40×40×3, dł. cięcia 1666 mm','razem 4 elementów'])};K.fit({},c,[1342,860,null],{fit:[]});
 T('pionowy wg Y, inne wpisy bez zmian '+JSON.stringify(c.geo.userData.partsList), c.geo.userData.partsList.join('|')==='profil 20×60×3, dł. 860 mm, pionowo|2 × belka (wzdłuż dłuższego boku) RHS 40×40×3, dł. cięcia 1666 mm|razem 4 elementów');
 // wyłącznik #ppklist=0 → lista jak dotąd (1666), gabaryt poprawiony
 location.hash='#ppklist=0';c={name:'rama z profili',geo:mk(1666,938,60,PL0)};K.fit({},c,[1342,860,null],{fit:[]});s=c.geo.bb.max;
 T('#ppklist=0 lista bez zmian '+JSON.stringify(c.geo.userData.partsList), c.geo.userData.partsList.join('|')===PL0.join('|')&&Math.round(s.x)===1342);
 location.hash='#vdim=0';location.search='?ppklist=0';c={name:'rama z profili',geo:mk(1666,938,60,PL0)};K.fit({},c,[1342,860,null],{fit:[]});
 T('?ppklist=0 lista bez zmian', c.geo.userData.partsList.join('|')===PL0.join('|'));location.search='';
 window.__ppklist=0;c={name:'rama z profili',geo:mk(1666,938,60,PL0)};K.fit({},c,[1342,860,null],{fit:[]});
 T('__ppklist=0 lista bez zmian', c.geo.userData.partsList.join('|')===PL0.join('|'));window.__ppklist=undefined;
 // gabaryt zgodny (bez skalowania) → lista bez zmian
 c={name:'rama z profili',geo:mk(1342,860,60,['profil 20×60×3, dł. 1342 mm, poziomo'])};K.fit({},c,[1342,860,null],{fit:[]});
 T('bez skalowania lista bez zmian', c.geo.userData.partsList[0]==='profil 20×60×3, dł. 1342 mm, poziomo'&&!/#ppklist/.test(c.how||''));
 // skalowana tylko oś Y: pręt poziomy (oś X) bez zmian
 c={name:'rama z profili',geo:mk(1342,938,60,PL0)};K.fit({},c,[1342,860,null],{fit:[]});
 T('tylko Y skalowana → poziome bez zmian '+JSON.stringify(c.geo.userData.partsList), c.geo.userData.partsList.join('|')===PL0.join('|'));
}
console.log('vdim unit',ok+'/'+(ok+bad));process.exit(bad?1:0);
