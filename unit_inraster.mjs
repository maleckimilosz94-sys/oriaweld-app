// test jednostkowy #inraster (node): wykrywanie „PDF = obraz” ze struktury strony (pdf.js – ta sama wersja co aplikacja) i wyciąganie JPEG
import fs from 'fs';import {pathToFileURL} from 'url';import path from 'path';const W=path.resolve(process.argv[2]||'.');let ok=0,bad=0;const VB=process.argv.includes("-v");const T=(n,c)=>{if(VB)console.log((c?"ok   ":"FAIL ")+n);if(c){ok++}else{bad++;console.log('FAIL',n)}};
globalThis.window={addEventListener(){throw new Error('listener przy OFF')}};globalThis.location={hash:'#inraster=0',search:''};/* oria-249-owbon: domyślnie ON, OFF = #inraster=0 */const orig=function(){};window.__pdfRasterJpeg=orig;
new Function(fs.readFileSync(W+'/inraster.js','utf8'))();T('OFF nie podmienia __pdfRasterJpeg',window.__pdfRasterJpeg===orig);const K=window.__inrasterCore;
// 1. czysta klasyfikacja
const V=[0,0,1000,700];
let c=K.classify(['save','transform','paintImageXObject','restore'],[[],[1000,0,0,700,0,0],['img',3000,2100],[]],V);T('pełna strona → raster '+JSON.stringify(c.cover),c.raster&&c.upright&&Math.abs(c.native-3)<1e-9);
c=K.classify(['save','transform','paintImageXObject','restore','constructPath','stroke'],[[],[1000,0,0,700,0,0],['i',10,7],[],[],[]],V);T('obraz + linia → nie raster: '+c.why,!c.raster&&/wektorow/.test(c.why));
c=K.classify(['transform','paintImageXObject','beginText','setFont','showText','endText'],[[1000,0,0,700,0,0],['i',10,7],[],[],[],[]],V);T('widoczny tekst → nie: '+c.why,!c.raster);
c=K.classify(['transform','paintImageXObject','beginText','setTextRenderingMode','showText','endText'],[[1000,0,0,700,0,0],['i',10,7],[],[3],[],[]],V);T('tekst niewidoczny (OCR) → raster',c.raster&&c.n.textHidden===1);
c=K.classify(['transform','paintImageXObject'],[[500,0,0,350,0,0],['i',10,7]],V);T('pół strony → nie: '+c.why,!c.raster&&/pokrywa/.test(c.why));
c=K.classify(['transform','paintImageXObject','transform','paintImageXObject'],[[1000,0,0,700,0,0],['i',10,7],[1,0,0,1,0,0],['j',1,1]],V);T('dwa obrazy → nie',!c.raster);
c=K.classify(['constructPath','endPath','save','transform','paintImageXObject','restore'],[[],[],[],[1000,0,0,700,0,0],['i',10,7],[]],V);T('ścieżka tylko do przycięcia → raster',c.raster);
c=K.classify(['save','transform','save','transform','paintImageXObject','restore','restore'],[[],[2,0,0,2,0,0],[],[500,0,0,350,0,0],['i',10,7],[],[]],V);T('macierze składane (cm×cm) → raster',c.raster);
c=K.classify(['save','transform','restore','transform','paintImageXObject'],[[],[2,0,0,2,0,0],[],[500,0,0,350,0,0],['i',10,7]],V);T('restore cofa macierz → pół strony, nie raster',!c.raster);
c=K.classify(['paintFormXObjectBegin','transform','paintImageXObject','paintFormXObjectEnd'],[[[1,0,0,1,0,0],[0,0,1000,700]],[1000,0,0,700,0,0],['i',10,7],[]],V);T('obraz w formie → raster',c.raster);
c=K.classify(['transform','paintImageXObject'],[[0,700,-1000,0,1000,0],['i',10,7]],V);T('obraz obrócony 90° pokrywający stronę → raster, nie „prosto” (render)',c.raster&&!c.upright);
c=K.classify(['transform','paintImageXObject'],[[1000,100,0,700,0,0],['i',10,7]],V);T('pochylony → nie',!c.raster);
c=K.classify(['transform','paintImageMaskXObject'],[[1000,0,0,700,0,0],[{}]],V);T('maska (stencil) → nie',!c.raster);
c=K.classify(['transform','paintInlineImageXObject'],[[1000,0,0,700,0,0],[{}]],V);T('obraz inline → raster (render)',c.raster);
c=K.classify(['transform','shadingFill','paintImageXObject'],[[1000,0,0,700,0,0],[],['i',1,1]],V);T('cieniowanie → nie',!c.raster);
// 2. prawdziwe pliki przez pdf.js
const pj=await import(W+'/vendor/pdfjs/pdf.min.mjs');pj.GlobalWorkerOptions.workerSrc=pathToFileURL(W+'/vendor/pdfjs/pdf.worker.min.mjs').href;const inv={};Object.keys(pj.OPS).forEach(k=>inv[pj.OPS[k]]=k);
async function cls(f){const d=await pj.getDocument({data:new Uint8Array(fs.readFileSync(f)),isEvalSupported:false,disableFontFace:true}).promise;const pg=await d.getPage(1);const ol=await pg.getOperatorList();const r=K.classify(ol.fnArray.map(x=>inv[x]),ol.argsArray,pg.view);await d.destroy();return r}
const P='/workspace/oria_inraster/pdf/',OWB='/workspace/oriaweld_benchmark/OWB-01/wyniki_silnik/OWB-01_rysunek.pdf';
const exp=[[OWB,true],[P+'owb_ocrtext.pdf',true],[P+'owb_clip.pdf',true],[P+'owb_flate.pdf',true],[P+'t001_raster.pdf',true],[P+'06_blech_raster.pdf',true],[P+'owb_vistext.pdf',false],[P+'owb_border.pdf',false],[P+'owb_half.pdf',false]];
for(const f of fs.readdirSync('/workspace/rama_test/public_v2/1_ramy_profile_blacha').filter(x=>/^c1_ppk_.*\.pdf$/.test(x)))exp.push(['/workspace/rama_test/public_v2/1_ramy_profile_blacha/'+f,false]);
for(const [f,e] of exp){try{const r=await cls(f);T((f.split('/').pop())+' → '+(r.raster?'raster '+r.cover+' natywnie '+(r.native&&r.native.toFixed(3)):'nie: '+r.why),!!r.raster===e)}catch(err){T(f+' błąd '+err,false)}}
// 3. JPEG z pliku
let J=K.jpegBytes(new Uint8Array(fs.readFileSync(OWB)));T('OWB-01: JPEG '+(J.dims&&J.dims.join('×'))+' EXIF '+J.exif,J.jpeg&&J.dims[0]===3264&&J.dims[1]===2111&&J.exif===1);
const e=new Uint8Array(fs.readFileSync('/tmp/owb_inraster_e.jpg'));T('OWB-01: bajty = obraz z pdfimages',J.jpeg.length===e.length&&J.jpeg.every((v,i)=>v===e[i]));
J=K.jpegBytes(new Uint8Array(fs.readFileSync(P+'owb_flate.pdf')));T('Flate → brak JPEG ('+J.why+') → render',!J.jpeg);
J=K.jpegBytes(new TextEncoder().encode('1 0 obj << /Subtype /Image /Filter /DCTDecode /ColorSpace [/ICCBased 5 0 R] /Length 4 >>\nstream\n\xff\xd8\xff\xd9\nendstream'));T('JPEG z ICC → render ('+J.why+')',!J.jpeg);
// ===== GPT v2 =====
// stan graficzny: tryb tekstu zapisywany/odtwarzany z save/restore i formą
c=K.classify(['transform','paintImageXObject','save','setTextRenderingMode','showText','restore','showText'],[[1000,0,0,700,0,0],['i',10,7],[],[3],[],[],[]],V);T('q 3 Tr … Q, potem tekst → widoczny (tryb nie przecieka): '+c.why,!c.raster&&c.n.textHidden===1&&c.n.text===1);
c=K.classify(['transform','paintImageXObject','paintFormXObjectBegin','setTextRenderingMode','showText','paintFormXObjectEnd','showText'],[[1000,0,0,700,0,0],['i',10,7],[[1,0,0,1,0,0],[0,0,1000,700]],[7],[],[],[]],V);T('tryb tekstu w formie nie przecieka poza formę',!c.raster&&c.n.text===1);
c=K.classify(['setTextRenderingMode','save','transform','paintImageXObject','restore','showText'],[[3],[],[1000,0,0,700,0,0],['i',10,7],[],[]],V);T('tryb 3 sprzed q obowiązuje po Q',c.raster&&c.n.textHidden===1);
// pełna lista operatorów pdf.js 4.10.38: każdy przypisany do jednej grupy, rysujące = reszta
{const all=Object.keys(pj.OPS),S=new Set(K.SAFE),Tx=new Set(K.TEXT),Im=new Set(K.IMG);const draw=all.filter(k=>!S.has(k)&&!Tx.has(k)&&!Im.has(k));
 T('pdf.js '+pj.version+': '+all.length+' operatorów = '+K.SAFE.filter(k=>all.includes(k)).length+' niemalujących + '+K.TEXT.length+' tekst + '+K.IMG.length+' obraz + '+draw.length+' rysujących ['+draw.join(',')+']',all.length===90&&K.SAFE.every(k=>all.includes(k))&&draw.length+K.SAFE.length+K.TEXT.length+K.IMG.length===all.length);
 draw.forEach(o=>{const cc=K.classify(['transform','paintImageXObject',o],[[1000,0,0,700,0,0],['i',10,7],[]],V);if(cc.raster)T('operator '+o+' musi blokować',false)});T('każdy operator rysujący blokuje ścieżkę obrazu ('+draw.length+')',true);}
c=K.classify(['transform','paintImageXObject','opXYZ'],[[1000,0,0,700,0,0],['i',10,7],[]],V);T('nieznany operator → blokuje',!c.raster);
// przycięcie
c=K.classify(['constructPath','clip','endPath','transform','paintImageXObject'],[[[],[],[0,0,500,700]],[],[],[1000,0,0,700,0,0],['i',10,7]],V);T('przycięcie do połowy → nie raster: '+c.why,!c.raster&&/przycięciu/.test(c.why));
c=K.classify(['save','constructPath','clip','endPath','restore','transform','paintImageXObject'],[[],[[],[],[0,0,500,700]],[],[],[],[1000,0,0,700,0,0],['i',10,7]],V);T('przycięcie w q…Q nie obowiązuje po Q',c.raster);
c=K.classify(['moveTo','clip','endPath','transform','paintImageXObject'],[[0,0],[],[],[1000,0,0,700,0,0],['i',10,7]],V);T('przycięcie o nieznanym obrysie → nie raster',!c.raster);
// pliki: skan, mieszane, wektorowe, OCR, obrócone
for(const [f,e,extra] of [[P+'owb_rot90page.pdf',true,'rot'],[P+'owb_rotimg.pdf',true,'rotimg'],[P+'owb_ocr_q.pdf',false],[P+'owb_ocr_q_ok.pdf',true],[P+'owb_cliphalf.pdf',false]]){
 const d=await pj.getDocument({data:new Uint8Array(fs.readFileSync(f)),isEvalSupported:false,disableFontFace:true}).promise;const pg=await d.getPage(1);const ol=await pg.getOperatorList();const rr=K.classify(ol.fnArray.map(x=>inv[x]),ol.argsArray,pg.view);
 T(f.split('/').pop()+' → '+(rr.raster?'raster'+(rr.upright?'':' (nie prosto → render)'):'nie: '+rr.why)+(extra==='rot'?' rotate='+pg.rotate:''),!!rr.raster===e&&(extra!=='rot'||pg.rotate===90)&&(extra!=='rotimg'||rr.upright===false));await d.destroy();}
// jpegBytes: granice strumieni
const enc=s0=>Uint8Array.from(s0,ch=>ch.charCodeAt(0));const cat=(...a)=>{const n=a.reduce((x,y)=>x+y.length,0),o=new Uint8Array(n);let k=0;a.forEach(y=>{o.set(y,k);k+=y.length});return o};
const jpg=enc('\xff\xd8\xff\xe0\x00\x10JFIF\x00endstream\nstream\n junk \xff\xd9');
let u=cat(enc('%PDF-1.4\n5 0 obj << /Subtype /Image /Filter /DCTDecode /Width 1 /Height 1 /ColorSpace /DeviceRGB /Length '+jpg.length+' >>\nstream\n'),jpg,enc('\nendstream\nendobj\n'));
let J2=K.jpegBytes(u);T('„endstream” w danych JPEG: /Length bezpośrednie → cały strumień ('+(J2.jpeg&&J2.jpeg.length)+'/'+jpg.length+')',J2.jpeg&&J2.jpeg.length===jpg.length);T('zwracana kopia, nie widok na plik',J2.jpeg&&J2.jpeg.buffer!==u.buffer);
u=cat(enc('%PDF-1.4\n4 0 obj << /Length 20 >>\nstream\nxx stream\nyy endst\nendstream\nendobj\n'),u.subarray(9));J2=K.jpegBytes(u);T('„stream” w treści innego obiektu nie tworzy drugiego kandydata',!!J2.jpeg);
const jpg2=enc('\xff\xd8\xff\xe0\x00\x10JFIF\x00abc\xff\xd9');u=cat(enc('%PDF-1.4\n5 0 obj << /Subtype /Image /Filter /DCTDecode /Length 9 0 R >>\nstream\r\n'),jpg2,enc('\r\nendstream\nendobj\n'));J2=K.jpegBytes(u);T('/Length pośrednie → do „endstream” bez EOL',J2.jpeg&&J2.jpeg.length===jpg2.length);
u=cat(enc('%PDF-1.4\n5 0 obj << /Subtype /Image /Filter /DCTDecode /Length 6 >>\nstream\n'),enc('\xff\xd8abcd'),enc('\nendstream\nendobj\n'));J2=K.jpegBytes(u);T('JPEG bez FFD9 → uszkodzony, render ('+J2.why+')',!J2.jpeg&&/uszkodzony/.test(J2.why));
u=enc('%PDF-1.4\n5 0 obj << /Subtype /Image /Filter /DCTDecode /Length 50 >>\nstream\n\xff\xd8ab');J2=K.jpegBytes(u);T('urwany plik (brak endstream) → bez wyjątku, brak JPEG',!J2.jpeg);
// renderNative: toBlob = null → błąd (stara ścieżka), płótno zwolnione
{const cv={width:0,height:0,getContext:()=>({fillRect(){},set fillStyle(v){}}),toBlob(cb){cb(null)}};globalThis.document={createElement:()=>cv};const pgm={getViewport:({scale})=>({width:100*scale,height:70*scale}),render:()=>({promise:Promise.resolve()})};
 let err=null;try{await K.renderNative(pgm,{native:2})}catch(e){err=String(e.message)}T('toBlob null → odrzucone ('+err+'), płótno zwolnione',/pusty/.test(err||'')&&cv.width===0&&cv.height===0);
 const cv2={width:0,height:0,getContext:()=>({fillRect(){}}),toBlob(){}};globalThis.document={createElement:()=>cv2};const pge={getViewport:({scale})=>({width:100*scale,height:70*scale}),render:()=>({promise:Promise.reject(new Error('render padł'))})};
 err=null;try{await K.renderNative(pge,{native:2})}catch(e){err=String(e.message)}T('błąd renderu → płótno zwolnione',err==='render padł'&&cv2.width===0);
 const cv3={width:0,height:0,getContext:()=>({fillRect(){}}),toBlob(cb){cb({size:5})}};globalThis.document={createElement:()=>cv3};const pgb={getViewport:({scale})=>({width:3000*scale,height:3000*scale}),render:()=>({promise:Promise.resolve()})};
 const R3=await K.renderNative(pgb,{native:3});T('limit 9 Mpx przy dużym skanie: '+R3.size,R3.size[0]*R3.size[1]<=9e6+6000);}
// v3: pełna ścieżka opakowania (ON) – regresja v2: J zerowane przed końcem asynchronicznego renderNative (flate, strona /Rotate 90, obraz obrócony)
{const src=fs.readFileSync(W+'/inraster.js','utf8');globalThis.requestAnimationFrame=cb=>setTimeout(cb,0);globalThis.cancelAnimationFrame=clearTimeout;window.requestAnimationFrame=globalThis.requestAnimationFrame;
 let ncv=null;for(const cp of ['/opt/sand/sand-host/node_modules/@napi-rs/canvas/index.js']){try{ncv=await import(pathToFileURL(cp).href);break}catch(e){}}
 if(ncv&&!process.env.NODE_PATH){/* pdf.js w node ładuje płótno przez require('@napi-rs/canvas') – dołóż ścieżkę i odśwież */const M=await import('module');process.env.NODE_PATH='/opt/sand/sand-host/node_modules';M.default._initPaths();}
 if(ncv)for(const g of ['ImageData','Image','Path2D','DOMMatrix','DOMPoint','DOMRect'])if(!globalThis[g]&&ncv[g])globalThis[g]=ncv[g];
 const mk=(blobOk=true)=>{if(!ncv)return {width:0,height:0};const cv=ncv.createCanvas(1,1);cv.toBlob=cb=>setTimeout(()=>cb(blobOk?{size:7}:null),5);return cv};
 async function runWrap(file,opt={}){const listeners=[];const win={__pjOPS:pj.OPS,addEventListener(ev,fn){listeners.push(fn)},__imgNorm:async f=>({norm:true,type:f.type,size:f.size}),__pdfRasterJpeg:async()=>({ORIG:true})};
  const loc={hash:opt.off?'#inraster=0':(opt.dflt?'':'#inraster=1'),search:''};const cv=mk(opt.blobOk!==false);
  const doc={createElement:(t)=>{cv.made=(cv.made||0)+1;return cv}};const FF=class{constructor(parts,name,o){this.parts=parts;this.type=o&&o.type;this.size=parts.reduce((a,x)=>a+(x.size||x.length||x.byteLength||0),0)}};
  new Function('window','location','document','File','setTimeout',src)(win,loc,doc,FF,setTimeout);
  if(opt.off)return {off:!listeners.length&&!(win.__pdfRasterJpeg.__inraster)};
  listeners.forEach(f=>f());await new Promise(r=>setTimeout(r,30));
  const d=await pj.getDocument({data:new Uint8Array(fs.readFileSync(file)),isEvalSupported:false,disableFontFace:true}).promise;const pg=await d.getPage(1);
  const buf=new Uint8Array(fs.readFileSync(file));const out=await win.__pdfRasterJpeg(pg,buf.buffer);const log=win.__inrasterLog||{};await d.destroy();return {out,log};}
 for(const [nm,why] of [['owb_flate','obraz nie-JPEG'],['owb_rot90page','strona obrócona'],['owb_rotimg','obraz obrócony']]){
  const r=await runWrap(P+nm+'.pdf');const L=r.log;
  T('v3 '+nm+': bez błędu ('+(L.err||'brak')+'), ścieżka: '+L.path,!L.err&&L.used===1&&/^render strony 1:1/.test(L.path||'')&&r.out&&r.out.norm===true&&r.out.type==='image/png');
  T('v3 '+nm+': powód w opisie zawiera „'+why+'”',(L.path||'').includes(why));}
 {const r=await runWrap(OWB);T('v3 OWB-01 PDF (JPEG): bez przekodowania, bez błędu ('+(r.log.path)+')',!r.log.err&&r.log.path==='JPEG z pliku bez przekodowania'&&r.out.type==='image/jpeg');}
 {const r=await runWrap(P+'owb_flate.pdf',{blobOk:false});T('v3 flate, toBlob null → bezpieczny powrót do starej ścieżki ('+(r.log.err)+')',r.out&&r.out.ORIG===true&&/pusty/.test(r.log.err||''));}
 {const r=await runWrap(P+'owb_flate.pdf',{off:true});T('v3 OFF: brak instalacji opakowania',r.off===true);}
}
console.log('unit inraster:',ok+'/'+(ok+bad),bad?'FAIL':'PASS');process.exit(bad?1:0);
