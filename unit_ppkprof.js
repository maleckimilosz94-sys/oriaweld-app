// test jednostkowy #ppkprof (node): rzeczywista funkcja frameGeo z js/app_main.js, dane OCR z zapisanych biegów; bez przeglądarki
const fs=require('fs'),path=require('path'),vm=require('vm');
const W=process.argv[2]||'.';
const FX={"c1_ppk_bottom":{"file":"c1_ppk_sheetpress_bottom_frame.pdf","source":"testy_oriaweld/qa_owb_def_on/pdfs/cand__c1_ppk_sheetpress_bottom_frame.json","allText":"8 180,00 SCALE 1 :8 A-A SECTION 8 00 1:8 A-A VZ Laser-cut parts 8  parts A A A - 29. 00' 180,00 29,00 29 00  29,00 00'098 → A 860,00 A 7 8  8 SCALE 1 :8 A-A SECTION  @ 18,00 6 8 0 6 3 A-A Laser-cut parts 218,00 4 5 4４ 5 3 1342,00  一 Q 5 C RE 0  c .00  Projection method: Sheetpress   0 cl Machine 37 Weight arts ４ 4  d: Ｒ n iS 山 D kg M R D M1 4 5 8 2/34 11/2019 37 1342,00 29 29.00 2.00 18d.00 0 18.00 4 1 7 2- 3- 5- 8-  F 8 SECT 7 6  A-A CTION Laser-  @ 18,00 5 9 er-cut parts 4 3 2  F 1 D E 00\" 1 SCA SECT 00 00 180,00 SCALE 1 :8 A-A :CTION Laser- er-cut parts D E c A A 29,   00' 29,00 29, 2.00 θ U7 5 A A 0078 860,00 c B 13 1342,00 - First a Projection R Sheet  RRE 10 c Machine 37 Weight  st anale 11/2 ction method: Release eetpress Bott Descripti hine 120x kg 7 Material ht SPR-V1 0000 1/2019 Drawing no. lease date ottom frame scription 20x60x3 RHS Steel terial 00001-A 一 B 8 A 7 6 9 5 ４ ISO 27 $ A L TIC General to First a  Projection 3  Part 2768-m Doc. typ ral tolerances st angle 11/2 日0 ction method: Release 乙 mm art 1:8 A3 specified c. type Sheet size Scale Units unless SPR-V1 0000 1/2019 Drawing no. lease date 2 . 1 2/34 Sheet A 000.01-A - 3 Part u Doc. type 11/2C 0 Release d Botto 5 Descriptio 120x kg Material ）  2 mm A3 specified ype Sheet Units unless SPR-V1 2019 Drawing no. se date itom frame ption )x60x3 RHS St ial  1 2/34 1:8 Sheet Scale Sheet size /1 0000.01-A 10. Steel A A B c D ","info":{"sheetBoxes":[{"x":1156.02,"y":1187.03,"w":88.47,"h":29.32,"text":"Sheet","conf":99.95},{"x":1156.93,"y":1112.12,"w":43.88,"h":33.39,"text":"37","conf":99.98},{"x":1467.9,"y":1187.48,"w":72.14,"h":27.93,"text":"Bott","conf":99.91},{"x":1462.02,"y":1156.27,"w":78.43,"h":21.4,"text":"Descripti","conf":88.15},{"x":1191.41,"y":1154.16,"w":34.98,"h":21.7,"text":"hine","conf":78.19},{"x":1465.75,"y":1114.94,"w":73.95,"h":25.8,"text":"120x","conf":93.15},{"x":1413.74,"y":1110.73,"w":40.74,"h":34.22,"text":"kg","conf":83.21},{"x":1192.68,"y":1116.28,"w":5.59,"h":10.39,"text":"7","conf":93.44},{"x":1461.77,"y":1088.03,"w":75.95,"h":17.0,"text":"Material","conf":92.36},{"x":1192.27,"y":1086.53,"w":23.82,"h":20.99,"text":"ht","conf":99.91},{"x":1494.43,"y":1189.91,"w":193.48,"h":22.58,"text":"ottom frame","conf":97.13},{"x":1490.15,"y":1156.35,"w":77.26,"h":21.23,"text":"scription","conf":93.59},{"x":1494.64,"y":1115.77,"w":299.46,"h":23.16,"text":"20x60x3 RHS Steel","conf":98.86},{"x":1490.44,"y":1087.67,"w":48.35,"h":18.22,"text":"terial","conf":97.01},{"x":1788.9,"y":1113.54,"w":8.89,"h":27.61,"text":"一","conf":37.31}],"allBoxes":[{"x":1158.27,"y":1188.5,"w":170.93,"h":27.85,"text":"Sheetpress","vert":false,"conf":95.67},{"x":1158.58,"y":1112.86,"w":40.64,"h":31.16,"text":"37","vert":false,"conf":76.74},{"x":1468.44,"y":1188.83,"w":8.95,"h":13.42,"text":"山","vert":true,"conf":11.18},{"x":1460.11,"y":1156.73,"w":14.67,"h":18.19,"text":"D","vert":true,"conf":91.21},{"x":1412.16,"y":1110.11,"w":41.34,"h":37.43,"text":"kg","vert":false,"conf":98.99},{"x":1459.89,"y":1087.25,"w":15.91,"h":17.83,"text":"M","vert":false,"conf":88.42},{"x":1463.06,"y":1157.23,"w":9.99,"h":13.65,"text":"D","vert":true,"conf":98.06},{"x":1460.0,"y":1088.14,"w":14.9,"h":47.54,"text":"M1","vert":true,"conf":95.33},{"x":1156,"y":1109,"w":47,"h":38,"text":"37","vert":false,"conf":100}]},"pdf":{"W":2000,"H":1414,"items":[{"s":"120x60x3","x":1466.8,"y":1106.8,"w":162.99,"h":40.44}]},"members":[{"h":true,"c1":453,"c2":491,"lo":267,"hi":1259,"s":38},{"h":true,"c1":1003,"c2":1034,"lo":267,"hi":1259,"s":31}]},"c1_ppk_upper":{"file":"c1_ppk_sheetpress_plate_frame_upper.pdf","source":"testy_oriaweld/qa_owb_def_on/pdfs/cand__c1_ppk_sheetpress_plate_frame_upper.json","allText":" - 60,00 1330,00 60,00 350,00 - 350,00  - - - - -   12,50 350,00 350,00 112,50 -  AI  12,50 112,50 A $ A T pl 1c S 口  RRE 0 - 6 V    上 s   120,00 1 的  1330,00 1330,00  40,00 350,00 0e 350,00  80 112,50 02 40,00 350,00 350,00 112,50 6  41 kg Weight 60,00 th gl. Z  二 12,50  由 6N 6 112,50 120x6 kg Mater the pl gland Note: 4 7 5 8 1:10 11/2019 112 250 1330.00 140.00 350.00 60.00 1330.00 120.00 1 4 7 2- 3- 5- 8- 026.00  120,00 F 8 7 6 9  1330,00 5 4  3 2  F 1 1330,00 D 由 E 田 母 - - 60,00 350,00 40,00 oe 0 D E  由 1 0 - - - 1  2 2,50 112,50 gland k Note: Ii  nd before welding e: Install the cable - c B   First a Projection R Sheet  RRE 10 c Machine 41 Weight D  st anale 11/2 ction method: Release eetpress Plate Descripti ine 120x kg Material ht the pla 60,00 gland k SPR-V1 2100 1/2019 Drawing no. lease date late frame upper scription 20x60x3 RHS Steel plate frame id before welding - 10001-A 一 B 8 A 7 6 9 5 ４ ISO 27 $ A L TIC General to First a  Projection 3  Part 2768-m Doc. typ ral tolerances st angle 11/2 日0 ction method: Release 乙 mm art 1:1 A3 specified c. type Sheet size Scale Units unless SPR-V1 2100 1/2019 Drawing no. lease date 2 1 15/34 Sheet A 100.01-A 3 Part u Doc. type 11/2C 0 Release d S Plate Descriptio 120x kg Material the plat 2,00 gland b Note: In  5  .. 2 mm 1 A3 specified ype Sheet Units unless SPR-V1 2019 Drawing no. se date te frame upper ption Dx60x3 RHS St ial ate frame before weldin Install the cab 1 15/34 1:10 Sheet Scale /1 2100.01-A 10. ser Steel ling able r   A A B c D ","info":{"sheetBoxes":[{"x":1156.34,"y":1187.35,"w":87.83,"h":28.2,"text":"Sheet","conf":86.05},{"x":1156.13,"y":1112.31,"w":43.49,"h":32.52,"text":"41","conf":92.76},{"x":1467.02,"y":1186.13,"w":74.9,"h":28.69,"text":"Plate","conf":99.81},{"x":1462.09,"y":1156.33,"w":78.29,"h":20.78,"text":"Descripti","conf":90.9},{"x":1191.48,"y":1154.23,"w":34.84,"h":21.56,"text":"ine","conf":99.27},{"x":1466.08,"y":1114.77,"w":73.3,"h":25.64,"text":"120x","conf":91.27},{"x":1413.72,"y":1110.71,"w":40.79,"h":34.26,"text":"kg","conf":89.16},{"x":1461.67,"y":1087.93,"w":76.64,"h":16.71,"text":"Material","conf":87.99},{"x":1192.05,"y":1086.31,"w":24.25,"h":21.9,"text":"ht","conf":99.94},{"x":1494.27,"y":1188.77,"w":258.94,"h":27.31,"text":"late frame upper","conf":94.07},{"x":1490.44,"y":1156.15,"w":77.67,"h":20.65,"text":"scription","conf":95.87},{"x":1494.48,"y":1115.62,"w":299.27,"h":22.97,"text":"20x60x3 RHS Steel","conf":98.75},{"x":1788.94,"y":1113.58,"w":8.82,"h":27.54,"text":"一","conf":37.34}],"allBoxes":[{"x":1150.27,"y":1088.95,"w":15.91,"h":3.83,"text":"AI","vert":false,"conf":71.64},{"x":1157.16,"y":1113.31,"w":41.06,"h":29.36,"text":"41","vert":false,"conf":99.86},{"x":1412.24,"y":1109.84,"w":41.98,"h":37.5,"text":"kg","vert":false,"conf":98.2},{"x":1430.3,"y":1115.22,"w":21.37,"h":29.56,"text":"6","vert":true,"conf":54.02},{"x":1468.77,"y":1116.73,"w":98.59,"h":25.96,"text":"120x6","vert":false,"conf":97.68},{"x":1413.67,"y":1110.08,"w":40.58,"h":35.03,"text":"kg","vert":false,"conf":94.72},{"x":1461.42,"y":1088.33,"w":53.99,"h":16.39,"text":"Mater","vert":false,"conf":86.04}]},"pdf":{"W":2000,"H":1414,"items":[{"s":"120x60x3","x":1466.8,"y":1106.8,"w":162.99,"h":40.44}]},"members":[{"h":true,"c1":320,"c2":352,"lo":480,"hi":1113,"s":32},{"h":true,"c1":925,"c2":955,"lo":480,"hi":1113,"s":30},{"h":false,"c1":480,"c2":510,"lo":352,"hi":925,"s":30},{"h":false,"c1":1085,"c2":1113,"lo":352,"hi":925,"s":28}]},"07_ppk_frame":{"file":"07_ppk_frame.jpg","source":"testy_oriaweld/qa_owb_def_on/switches/live_def__07_ppk_frame.json","allText":"8 180,00 SCALE 1:8 A-A SECTION 8 8 00 1:8 A-A Z Laser-cut parts 8 parts A A A  29, 00' 180,00 29,00 29 00' 0 29,00 00'098 A A 860,00 A 7 8 7 8 SCALE 1 : 8 A-A SECTION   @ 18,00 6 8 0 9  A-A Laser-cut parts 218,00 ４ 5 4 5 3 1342,00  - 5 c RRE 0 -  0  Projection method: Sheetpress S  c10 Machine 37 Weight 7   irts ４ 4 d: Ｒ H is U D kg M   R M‘ 6 K 4 6 5 8 2/34 11/2019 37 1342,00 29.00 29.00 18d,00 018.00 4 1 2- 3- 5- 8-  F 8 SECT 7 6 9 A-A CTION Laser-{  @ 18,00 5 er-cut parts 4 3 2  F 1 D E 00' 一 SCA SECT 00 180,00 SCALE 1 : 8 A-A :CTION Laser- er-cut parts   D E  A A 29, 00'  29, 00 a U7 55 A A 860,00  B 13 1342,00 First a Projection  Sheet  RRE 0 - Machine 37 Weight D st anale 11/2 ction method: Release eetpress Bott Descripti ine 120x kg Material ht SPR-V1 0000 1/2019 Drawing no. lease date ottom frame scription 20x60x3 RHS Steel terial 000.01-A  B 8 A 7 6 9 5 4 ISO 27 S A PL STIC General to First a w Projection 3 Part 2768-m Doc. type ral tolerances st angle 11/2 日0 Release ction method: 2 mm art 1:8 A3 specified c. type Scale Sheet size Units unless SPR-V1 0000 1/2019 Drawing no. lease date 1 2/34 Sheet A 000.01-A  3 Part u Doc. type 11/2C  Release d Botto 5 Descriptio 120x kg Material ） 2 mm A specified ype Sheet Units unless SPR-V1 2019 Drawing no. se date :tom frame ption )x60x3 RHS St ial   1 2/34 1:8 A3 Sheet Scale /1 0000.01-A 10. Steel 江 34 A A B c D ","info":{"sheetBoxes":[{"x":1155.6,"y":1186.63,"w":88.79,"h":29.15,"text":"Sheet","conf":95.77},{"x":1156.62,"y":1111.33,"w":43.01,"h":33.02,"text":"37","conf":99.98},{"x":1197.47,"y":1189.96,"w":130.75,"h":26.9,"text":"eetpress","conf":96.75},{"x":1467.36,"y":1186.95,"w":72.23,"h":28.02,"text":"Bott","conf":91.65},{"x":1461.75,"y":1156.01,"w":78.46,"h":20.94,"text":"Descripti","conf":91.54},{"x":1191.25,"y":1153.02,"w":35.31,"h":22.51,"text":"ine","conf":59.19},{"x":1465.35,"y":1114.05,"w":75.25,"h":26.59,"text":"120x","conf":93.77},{"x":1412.86,"y":1110.35,"w":40.52,"h":34.0,"text":"kg","conf":81.4},{"x":1461.15,"y":1087.42,"w":76.69,"h":17.24,"text":"Material","conf":89.52},{"x":1191.81,"y":1086.56,"w":23.74,"h":20.43,"text":"ht","conf":99.92},{"x":1493.76,"y":1189.26,"w":193.82,"h":23.41,"text":"ottom frame","conf":96.4},{"x":1490.42,"y":1156.13,"w":76.72,"h":20.21,"text":"scription","conf":96.01},{"x":1494.42,"y":1115.07,"w":298.4,"h":23.58,"text":"20x60x3 RHS Steel","conf":93.64},{"x":1490.43,"y":1087.18,"w":48.35,"h":18.71,"text":"terial","conf":94.33}],"allBoxes":[{"x":1158.41,"y":1187.72,"w":169.88,"h":28.49,"text":"Sheetpress","vert":false,"conf":95.51},{"x":1156.44,"y":1110.96,"w":42.97,"h":33.73,"text":"37","vert":false,"conf":99.97},{"x":1178.88,"y":1113.15,"w":15.2,"h":19.59,"text":"7","vert":true,"conf":99.8},{"x":1467.93,"y":1188.54,"w":8.47,"h":11.81,"text":"U","vert":true,"conf":14.97},{"x":1459.89,"y":1157.27,"w":14.89,"h":17.9,"text":"D","vert":true,"conf":92.24},{"x":1411.16,"y":1109.23,"w":42.02,"h":38.41,"text":"kg","vert":false,"conf":98.41},{"x":1459.48,"y":1086.98,"w":15.31,"h":18.72,"text":"M","vert":true,"conf":99.32},{"x":1461.04,"y":1088.56,"w":12.19,"h":38.72,"text":"M‘","vert":true,"conf":59.52},{"x":1429.51,"y":1115.59,"w":21.8,"h":28.54,"text":"6","vert":true,"conf":53.48},{"x":1415.16,"y":1110.43,"w":21.96,"h":29.1,"text":"K","vert":true,"conf":46.37},{"x":1153,"y":1109,"w":49,"h":33,"text":"37","vert":false,"conf":100}]},"members":[{"h":false,"c1":576,"c2":614,"lo":486,"hi":1038,"s":38},{"h":false,"c1":722,"c2":758,"lo":486,"hi":1038,"s":36}]}};
let ok=0,bad=0;const T=(n,c,extra)=>{if(c)ok++;else{bad++;console.log('FAIL',n,extra===undefined?'':JSON.stringify(extra))}};
const src=fs.readFileSync(path.join(W,'js/app_main.js'),'utf8');
const start=src.indexOf('/* oria-252-ppkcross #ppkprof');
const end=src.indexOf('/* oria-198 mixpp:',src.indexOf('function frameGeo(m){'));
if(end<0)throw new Error('brak końca frameGeo');
const code=src.slice(start<0?src.indexOf('function frameGeo(m){'):start,end);
const TH=require(path.resolve(W,'lib/three.min.js'));
const loc={hash:'',search:''};const win={};
let calls=[];
const ctx={window:win,location:loc,THREE:TH,console:{log(){}},
 memberGeo(w,d,t,len,h,kind){calls.push([w,d,t,len,!!h,kind]);const g=new TH.BoxGeometry(h?len:w,h?w:len,d).toNonIndexed();return g;},
 frameStrips(m,v){return v.__strips||null;},
 frameClose(){return null;},
 finalize(g){return g;}};
vm.createContext(ctx);
vm.runInContext(code+'\nthis.__api={frameGeo,ppkProfFix:typeof ppkProfFix==="function"?ppkProfFix:null};',ctx);
const A=ctx.__api;
// mapowanie i scalanie warstwy tekstowej PDF z index.html
const html=fs.readFileSync(path.join(W,'index.html'),'utf8');
const hs=html.indexOf('window.__pdfTxtMap='),he=html.indexOf('/* oria-184 LOAD-1b');
vm.runInContext(html.slice(hs,he),ctx);

const clone=x=>JSON.parse(JSON.stringify(x));
function make(name){const f=clone(FX[name]);return {allText:f.allText,info:Object.assign({__sq:{W:2000,H:1414}},f.info),nums:[],mmpx:1.6796875,
 V:{front:{ob:{x:267,y:453,w:992,h:584},pairs:f.members},ortho:[]}};}
function run(m,hash='',search=''){loc.hash=hash;loc.search=search;calls=[];const mm=Object.assign({},m);const r=A.frameGeo(mm);loc.hash='';loc.search='';
 return {list:r&&r.geo.userData.partsList,how:r&&r.how,calls:JSON.stringify(calls),pos:r&&Array.from(r.geo.attributes.position.array).join(','),P:JSON.stringify(mm.frameP0)};}
const pp=name=>{const m=make(name);return m;};
const PROF=t=>String(t).toUpperCase().match(/\b(\d{2,3})\s?[X×]\s?(\d{2,3})(?:\s?[X×]\s?(\d+(?:[.,]\d+)?))?/);
const fix=m=>A.ppkProfFix?A.ppkProfFix(m,PROF(m.allText)):null;

for(const n of Object.keys(FX)){
 const m=make(n),on=run(m),off=run(m,'#ppkprof=0'),q=run(m,'','?ppkprof=0');
 const f=fix(m);
 T(n+': OCR sklejony 120X60X3',f&&f.text==='120X60X3'&&f.src==='OCR',f);
 T(n+': lista profil 120×60×3',on.list&&on.list.length>0&&on.list.every(x=>x.startsWith('profil 120×60×3, dł. ')),on.list);
 T(n+': #ppkprof=0 zostawia 20×60×3',off.list&&off.list.length===on.list.length&&off.list.every(x=>x.startsWith('profil 20×60×3, dł. ')),off.list);
 T(n+': ?ppkprof=0 jak #ppkprof=0',JSON.stringify(q)===JSON.stringify(off));
 T(n+': te same długości',on.list&&off.list&&on.list.map(x=>x.split(', dł. ')[1]).join('|')===off.list.map(x=>x.split(', dł. ')[1]).join('|'));
 T(n+': geometria i pręty bez zmian',on.pos===off.pos&&on.calls===off.calls&&on.P===off.P);
 T(n+': opis z opisu 120X60X3',/z opisu 120X60X3/.test(on.how||'')&&/z opisu 20X60X3/.test(off.how||''),[on.how,off.how]);
 win.__ppkprof=0;const wo=run(m);delete win.__ppkprof;T(n+': window.__ppkprof=0',JSON.stringify(wo)===JSON.stringify(off));
 if(FX[n].pdf){
   const mp=make(n);win.__pdfTxtRes=clone(FX[n].pdf);win.__pdfUpload=true;
   loc.hash='';loc.search='';win.__pdfTxtMerge([],mp.info);
   let fp=fix(mp);T(n+': warstwa PDF ma pierwszeństwo',fp&&fp.text==='120X60X3'&&fp.src==='PDF',fp);
   // sam ucięty odczyt OCR, bez fragmentu „120x”: pełny PDF nadal poprawia napis
   const only=make(n);only.info.sheetBoxes=only.info.sheetBoxes.filter(b=>b.text!=='120x');only.info.allBoxes=only.info.allBoxes.filter(b=>b.text!=='120x'&&b.text!=='120x6');
   T(n+': bez fragmentu OCR i bez PDF – bez zmian',fix(only)===null,fix(only));
   win.__pdfTxtMerge([],only.info);fp=fix(only);T(n+': sam PDF poprawia ucięty OCR',fp&&fp.text==='120X60X3'&&fp.src==='PDF',fp);
   // konflikt: PDF wygrywa z OCR
   const mc=make(n);win.__pdfTxtRes={W:2000,H:1414,items:[Object.assign({},FX[n].pdf.items[0],{s:'220x60x3 RHS Steel'})]};
   win.__pdfTxtMerge([],mc.info);fp=fix(mc);T(n+': PDF sprzeczny z OCR – wygrywa PDF',fp&&fp.text==='220X60X3'&&fp.src==='PDF',fp);
   // PDF z innego miejsca arkusza nie steruje napisem
   const md=make(n);md.info.sheetBoxes=md.info.sheetBoxes.filter(b=>b.text!=='120x');md.info.allBoxes=[];
   win.__pdfTxtRes={W:2000,H:1414,items:[Object.assign({},FX[n].pdf.items[0],{x:100,y:100})]};
   win.__pdfTxtMerge([],md.info);T(n+': PDF w innym miejscu – bez zmian',fix(md)===null,fix(md));
   // wyłącznik przy zapisie PDF
   const mo=make(n);loc.hash='#ppkprof=0';win.__pdfTxtRes=clone(FX[n].pdf);win.__pdfTxtMerge([],mo.info);loc.hash='';
   T(n+': wyłącznik nie zapisuje warstwy PDF',mo.info.__ppkPdfProf===undefined);
   win.__pdfTxtRes=null;win.__pdfUpload=false;
 }
}

// testy negatywne: inne napisy nie są sklejane
const B=(x,y,w,h,text,ex)=>Object.assign({x,y,w,h,text,conf:95},ex||{});
function neg(name,boxes,text){const m={allText:text||boxes.map(b=>b.text).join(' '),info:{sheetBoxes:boxes,allBoxes:[]}};const r=fix(m);T('nie skleja: '+name,r===null,r);}
const Y=1115;
neg('osobne komórki w tym samym wierszu',[B(1400,Y,50,25,'120x'),B(1470,Y,250,25,'20x60x3 RHS Steel')]);
neg('duży odstęp, sąsiednie komórki',[B(1300,Y,70,25,'120x'),B(1500,Y,250,25,'20x60x3 RHS Steel')]);
neg('różne wiersze',[B(1466,1085,74,25,'120x'),B(1495,1115,299,23,'20x60x3 RHS Steel')]);
neg('sąsiednia komórka tabliczki kg',[B(1414,1110,41,34,'kg'),B(1495,1116,299,23,'20x60x3 RHS Steel')]);
neg('liczba wielokrotności 2x',[B(1466,Y,74,25,'2x'),B(1495,Y,299,23,'20x60x3 RHS Steel')]);
neg('inny wymiar 140x',[B(1466,Y,74,25,'140x'),B(1495,Y,299,23,'20x60x3 RHS Steel')]);
neg('cztery cyfry 1120x',[B(1466,Y,74,25,'1120x'),B(1495,Y,299,23,'20x60x3 RHS Steel')]);
neg('wynik niepoprawny – ścianka większa niż profil',[B(1466,Y,74,25,'120x'),B(1495,Y,299,23,'20x60x35 RHS Steel')]);
neg('cztery wymiary',[B(1466,Y,74,25,'120x'),B(1495,Y,299,23,'20x60x3x4')]);
neg('tekst pionowy',[B(1466,Y,74,25,'120x',{vert:true}),B(1495,Y,299,23,'20x60x3 RHS Steel',{vert:true})]);
neg('niska pewność fragmentu',[B(1466,Y,74,25,'120x',{conf:20}),B(1495,Y,299,23,'20x60x3 RHS Steel')]);
neg('poprawny pełny profil 40x40x3',[B(1466,Y,74,25,'40x'),B(1460,Y,299,23,'40x40x3 RHS Steel')]);
neg('poprawny pełny profil wybrany w tekście',[B(1466,Y,74,25,'120x'),B(1495,Y,299,23,'20x60x3 RHS Steel')],'RHS 80x40x3 20x60x3');
neg('dwa różne sklejenia',[B(1466,Y,74,25,'120x'),B(1467,Y,60,25,'220x'),B(1495,Y,299,23,'20x60x3 RHS Steel')]);
neg('brak pól OCR',[],'120x kg 20x60x3 RHS Steel');
{
 const m=make('c1_ppk_bottom');m.info={sheetBoxes:[B(1300,Y,70,25,'120x'),B(1500,Y,250,25,'20x60x3 RHS Steel')],allBoxes:[]};
 const on=run(m),off=run(m,'#ppkprof=0');T('nie skleja: frameGeo zostawia listę przy osobnych komórkach',JSON.stringify(on)===JSON.stringify(off)&&on.list.every(x=>x.startsWith('profil 20×60×3,')),on.list);
}
T('brak błędów funkcji',!win.__ppkprofErr,win.__ppkprofErr);
console.log('ppkprof unit '+ok+'/'+(ok+bad));process.exit(bad?1:0);
