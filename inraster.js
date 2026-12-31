/* oria-253 #inraster (od oria-249-owbon domyślnie ON; wyłącznik #inraster=0): PDF, który w praktyce jest jednym obrazem rastrowym (skan/zdjęcie rysunku), idzie tą samą ścieżką co zdjęcie
   wgrane polem pliku (__imgNorm z img_load.js: oryginalne bajty ≤3000 px i ≤9 Mpx, większe → 2400 px JPEG 0,92), zamiast renderu strony przez pdf.js
   (index.html:1935: przeskalowanie do 3000 px PNG + gałęzie __pdfUpload).
   Wykrycie ze STRUKTURY strony (lista operatorów pdf.js): dokładnie jeden obraz, który po złożeniu macierzy (cm, save/restore, formy) pokrywa stronę
   (≥97% w obu osiach – próg z dotychczasowego __pdfRasterJpeg), bez rysowanej grafiki wektorowej (stroke/fill/shading/maski) i bez widocznego tekstu
   (tekst niewidoczny – tryb 3, warstwa OCR skanu – dozwolony). Ścieżki tylko do przycięcia (bez malowania) dozwolone.
   Obraz: JPEG z pliku bez przekodowania, gdy się da (pojedynczy strumień DCT bez masek/ICC/CMYK, bez obrotu, EXIF orientacja 1); inaczej render samej strony
   w natywnej rozdzielczości obrazu (1 px obrazu = 1 px, limit 9 Mpx jak img_load) → PNG → __imgNorm.
   Nie-raster (PDF wektorowy, mieszany) → dotychczasowa funkcja bez zmian. OFF: plik nic nie instaluje. Bez progów pod konkretny rysunek. */
(function(){'use strict';
function q(){try{return location.hash+'&'+location.search}catch(e){return ''}}
/* oria-249-owbon: moduł WŁĄCZONY domyślnie; awaryjny wyłącznik #inraster=0 (hash lub query) albo #def28=0 (wszystkie domyślne naraz). #inraster=1 nadal włącza. */
function defOn(n){try{var h=q()+'&';var m=new RegExp('[#&?]'+n+'=([01])(?:&|$)').exec(h);if(m)return m[1]==='1';var w=window['__'+n];if(w===0||w===false)return false;if(w===1||w===true)return true;if(/[#&?]def28=0(?:&|$)/.test(h))return false;return true}catch(e){return false}}
function on(){return defOn('inraster')}
var COVER=0.97;/* jak __pdfRasterJpeg (index.html:1927) */
/* GPT v2: lista operatorów pdf.js 4.10.38 (vendor/pdfjs, pj.OPS – 90 pozycji) podzielona jawnie. Operator spoza listy NIEMALUJĄCYCH, TEKSTU i OBRAZU
   (stroke/fill/cieniowanie/maski/powtórzenia/grupy obrazów inline/adnotacje/paintXObject/nieznane) = rysowanie → PDF nie jest „samym obrazem”. Lista dozwolonych zamiast listy zakazanych:
   nowy albo przeoczony operator działa bezpiecznie (stara ścieżka). */
var SAFE=['dependency','setLineWidth','setLineCap','setLineJoin','setMiterLimit','setDash','setRenderingIntent','setFlatness','setGState','save','restore','transform',
 'moveTo','lineTo','curveTo','curveTo2','curveTo3','closePath','rectangle','constructPath','endPath','clip','eoClip',
 'beginText','endText','setCharSpacing','setWordSpacing','setHScale','setLeading','setFont','setTextRenderingMode','setTextRise','moveText','setLeadingMoveText','setTextMatrix','nextLine','setCharWidth','setCharWidthAndBounds',
 'setStrokeColorSpace','setFillColorSpace','setStrokeColor','setStrokeColorN','setFillColor','setFillColorN','setStrokeGray','setFillGray','setStrokeRGBColor','setFillRGBColor','setStrokeCMYKColor','setFillCMYKColor','setStrokeTransparent','setFillTransparent',
 'markPoint','markPointProps','beginMarkedContent','beginMarkedContentProps','endMarkedContent','beginCompat','endCompat','paintFormXObjectBegin','paintFormXObjectEnd','beginGroup','endGroup',
 'beginInlineImage','beginImageData','endInlineImage'];
var TEXT=['showText','showSpacedText','nextLineShowText','nextLineSetSpacingShowText'];
var IMG=['paintImageXObject','paintInlineImageXObject'];
var PATHB=['moveTo','lineTo','curveTo','curveTo2','curveTo3','closePath','rectangle','constructPath'];
function mul(a,b){return [a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]]}
function tbox(m,b){var P=[[b[0],b[1]],[b[2],b[1]],[b[0],b[3]],[b[2],b[3]]].map(function(p){return [m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5]]}),xs=P.map(function(p){return p[0]}),ys=P.map(function(p){return p[1]});return [Math.min.apply(0,xs),Math.min.apply(0,ys),Math.max.apply(0,xs),Math.max.apply(0,ys)]}
function isect(a,b){return a?(b?[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])]:a):b}
/* czysta funkcja (testy w node): names – nazwy operatorów, args – argumenty, view – [x0,y0,x1,y1] strony.
   GPT v2: stan graficzny = {macierz, tryb renderowania tekstu, przycięcie} zapisywany i odtwarzany razem (save/restore, formy, grupy) – tryb „niewidoczny” z q…Q nie przecieka dalej;
   przycięcie (W n) zawęża widoczną część obrazu – pokrycie liczone po przycięciu. */
function classify(names,args,view){var G={ctm:[1,0,0,1,0,0],tr:0,clip:null},st=[],imgs=[],n={draw:0,text:0,textHidden:0,img:0,form:0,path:0,clip:0},pb=null,clipP=false,unk={};
 function push(){st.push({ctm:G.ctm.slice(),tr:G.tr,clip:G.clip&&G.clip.slice()})}function pop(){if(st.length)G=st.pop()}
 for(var i=0;i<names.length;i++){var o=names[i],a=args[i]||[];
  if(o==='save'||o==='beginGroup')push();else if(o==='restore'||o==='endGroup')pop();
  else if(o==='transform')G.ctm=mul(G.ctm,a);
  else if(o==='paintFormXObjectBegin'){n.form++;push();if(a[0]&&a[0].length===6)G.ctm=mul(G.ctm,a[0]);if(a[1]&&a[1].length===4)G.clip=isect(G.clip,tbox(G.ctm,a[1]))}
  else if(o==='paintFormXObjectEnd')pop();
  else if(o==='setTextRenderingMode')G.tr=a[0];
  else if(TEXT.indexOf(o)>=0){if(G.tr===3||G.tr===7)n.textHidden++;else n.text++}
  else if(PATHB.indexOf(o)>=0){n.path++;var mm=o==='constructPath'?a[2]:(o==='rectangle'?[Math.min(a[0],a[0]+a[2]),Math.min(a[1],a[1]+a[3]),Math.max(a[0],a[0]+a[2]),Math.max(a[1],a[1]+a[3])]:null);
   if(mm&&mm.length===4&&isFinite(mm[0])&&isFinite(mm[2])){var tb=tbox(G.ctm,mm);pb=pb==='?'?'?':pb?[Math.min(pb[0],tb[0]),Math.min(pb[1],tb[1]),Math.max(pb[2],tb[2]),Math.max(pb[3],tb[3])]:tb}else pb='?'}
  else if(o==='clip'||o==='eoClip'){clipP=true;n.clip++}
  else if(o==='endPath'){if(clipP){G.clip=pb==='?'?[0,0,0,0]:isect(G.clip,pb)}clipP=false;pb=null}
  else if(IMG.indexOf(o)>=0){n.img++;imgs.push({op:o,ctm:G.ctm.slice(),clip:G.clip&&G.clip.slice(),w:+a[1]||null,h:+a[2]||null})}
  else if(SAFE.indexOf(o)>=0){}
  else{n.draw++;unk[o]=(unk[o]||0)+1}}
 var r={n:n};if(n.draw){r.why='grafika wektorowa ('+n.draw+' operacji rysowania: '+Object.keys(unk).slice(0,4).join(',')+')';return r}if(n.text){r.why='widoczny tekst ('+n.text+')';return r}
 if(imgs.length!==1){r.why=imgs.length?'kilka obrazów ('+imgs.length+')':'brak obrazu';return r}
 var I=imgs[0],m=I.ctm,bx=tbox(m,[0,0,1,1]),pw=view[2]-view[0],ph=view[3]-view[1];
 var axis=(Math.abs(m[1])<1e-6&&Math.abs(m[2])<1e-6)?'prosto':(Math.abs(m[0])<1e-6&&Math.abs(m[3])<1e-6)?'90':null;if(!axis){r.why='obraz pochylony';return r}
 var vis=isect(isect(bx,I.clip),view),cx=Math.max(0,vis[2]-vis[0])/pw,cy=Math.max(0,vis[3]-vis[1])/ph,ox=(bx[2]-bx[0])/pw,oy=(bx[3]-bx[1])/ph;
 r.cover=[+cx.toFixed(3),+cy.toFixed(3)];if(!(cx>=COVER&&cy>=COVER)){r.why=(I.clip?'obraz (po przycięciu) nie pokrywa strony (':'obraz nie pokrywa strony (')+r.cover+')';return r}
 if(ox>2-COVER||oy>2-COVER){r.why='obraz dużo większy od strony';return r}
 r.raster=true;r.img={op:I.op,w:I.w,h:I.h,ctm:m.map(function(v){return +(+v).toFixed(4)})};r.upright=axis==='prosto'&&m[0]>0&&m[3]>0;
 /* jednostki strony na 1 px obrazu → skala renderu 1:1 */var uw=axis==='prosto'?Math.abs(m[0]):Math.abs(m[1]);r.native=I.w&&uw?I.w/uw:null;return r}
/* JPEG osadzony w pliku (jak __pdfRasterJpeg: pojedynczy strumień DCT bez masek/ICC/CMYK/indeksów/tablicy filtrów).
   GPT v2: praca na bajtach (bez dekodowania całego pliku do napisu – duże skany), słownik czytany tylko z okna przed „stream”;
   granice strumienia: /Length bezpośrednie, jeśli po nim jest (EOL) „endstream”; inaczej najbliższe „endstream” (w treści binarnej może wystąpić „stream” – po obiekcie skok za jego koniec);
   wynik musi zaczynać się FFD8 i kończyć FFD9; zwracana KOPIA bajtów (nie widok na cały plik – duży bufor może być zwolniony). */
function idx(u8,pat,from){var f=pat.charCodeAt(0),L=pat.length;for(var p=u8.indexOf(f,from);p>=0&&p+L<=u8.length;p=u8.indexOf(f,p+1)){var k=1;while(k<L&&u8[p+k]===pat.charCodeAt(k))k++;if(k===L)return p}return -1}
function lat(u8,a,b){var s='';for(var i=a;i<b;i+=4096)s+=String.fromCharCode.apply(null,u8.subarray(i,Math.min(b,i+4096)));return s}
function jpegBytes(u8){var cand=[],why=null,p=0,WIN=4096;
 while((p=idx(u8,'stream',p))>=0){var st=p,b0=p+6;if(u8[b0]===13)b0++;if(u8[b0]===10)b0++;else if(b0===p+6){p=p+6;continue}/* „stream” musi kończyć się EOL */
  if(st>=3&&u8[st-1]===100&&u8[st-2]===110&&u8[st-3]===101){p=p+6;continue}/* „endstream” */
  var d=lat(u8,Math.max(0,st-WIN),st),ob=d.lastIndexOf(' obj');if(ob<0||d.indexOf('endobj',ob)>=0){p=b0;continue}d=d.slice(ob);
  var lm=/\/Length\s+(\d+)(?!\s+\d+\s+R)/.exec(d),en=-1;if(lm){var e0=b0+(+lm[1]),q=e0;while(q<u8.length&&(u8[q]===13||u8[q]===10||u8[q]===32))q++;if(lat(u8,q,Math.min(u8.length,q+9))==='endstream')en=e0}
  var en2=idx(u8,'endstream',b0);if(en<0){if(en2<0)break;en=en2;while(en>b0&&(u8[en-1]===10||u8[en-1]===13))en--}
  var next=Math.max(en,en2>=0?en2:en)+9;
  if(d.indexOf('/Image')>=0){if(d.indexOf('/DCTDecode')<0)why='obraz nie-JPEG';
   else if(/\/SMask|\/Mask|\/Decode\b|\/DecodeParms|\/Indexed|\/Separation|\/DeviceN|\/DeviceCMYK|\/ICCBased|\/Filter\s*\[/.test(d))return {why:'JPEG z maską/ICC/CMYK/filtrami'};
   else{var e1=en;while(e1>b0+2&&!(u8[e1-2]===0xFF&&u8[e1-1]===0xD9))e1--;if(u8[b0]===0xFF&&u8[b0+1]===0xD8&&e1>b0+2)cand.push([b0,e1]);else why='strumień JPEG uszkodzony (brak FFD8/FFD9)'}}
  p=next}
 if(cand.length!==1)return {why:cand.length?'kilka strumieni JPEG':(why||'brak strumienia JPEG')};var jb=u8.slice(cand[0][0],cand[0][1]);
 return {jpeg:jb,dims:jpegDims(jb),exif:exifOrient(jb)}}
function jpegDims(b){var p=2;while(p+9<b.length&&b[p]===0xFF){var mk=b[p+1],L=(b[p+2]<<8)|b[p+3];if(mk>=0xC0&&mk<=0xCF&&mk!==0xC4&&mk!==0xC8&&mk!==0xCC)return [(b[p+7]<<8)|b[p+8],(b[p+5]<<8)|b[p+6]];if(mk===0xD9||mk===0xDA)break;p+=2+L}return null}
function exifOrient(jb){var p=2;while(p+10<Math.min(jb.length,70000)&&jb[p]===0xFF){var mk=jb[p+1],L=(jb[p+2]<<8)|jb[p+3];if(mk===0xE1&&jb[p+4]===0x45&&jb[p+5]===0x78&&jb[p+6]===0x69&&jb[p+7]===0x66){var t=p+10,le=jb[t]===0x49,r16=function(o){return le?(jb[o]|(jb[o+1]<<8)):((jb[o]<<8)|jb[o+1])},r32=function(o){return le?(jb[o]|(jb[o+1]<<8)|(jb[o+2]<<16)|(jb[o+3]*16777216)):(jb[o]*16777216+((jb[o+1]<<16)|(jb[o+2]<<8)|jb[o+3]))},io=t+r32(t+4);if(!(io+2<=jb.length))return 1;var n=r16(io);for(var q=0;q<n&&q<64;q++){var e=io+2+q*12;if(e+10>jb.length)break;if(r16(e)===0x0112)return r16(e+8)}return 1}if(mk===0xDA||mk===0xD9)break;p+=2+L}return 1}
var MAXPIX=9e6;/* jak img_load (rawURL: ≤9 Mpx) */
function renderNative(pg,c){var v0=pg.getViewport({scale:1}),sc=c.native||(3000/Math.max(v0.width,v0.height));if(v0.width*sc*v0.height*sc>MAXPIX)sc=Math.sqrt(MAXPIX/(v0.width*v0.height));
 var vp=pg.getViewport({scale:sc}),cv=document.createElement('canvas');cv.width=Math.round(vp.width);cv.height=Math.round(vp.height);var x=cv.getContext('2d');if(!x)return Promise.reject(new Error('brak kontekstu 2d (pamięć?)'));x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);
 /* GPT v2: toBlob może oddać null (brak pamięci / za duże płótno) → błąd → stara ścieżka; płótno zwalniane zawsze (także przy błędzie renderu) */
 var free=function(){cv.width=0;cv.height=0};
 return pg.render({canvasContext:x,viewport:vp}).promise.then(function(){return new Promise(function(res,rej){var sz=[cv.width,cv.height];cv.toBlob(function(b){free();if(!b||!b.size)rej(new Error('toBlob zwrócił pusty wynik'));else res({blob:b,size:sz,scale:+sc.toFixed(4)})},'image/png')})},function(e){free();throw e})}
function opsNames(ol,O){var inv={};Object.keys(O).forEach(function(k){inv[O[k]]=k});return ol.fnArray.map(function(f){return inv[f]||('op'+f)})}
function install(){var orig=window.__pdfRasterJpeg;if(typeof orig!=='function'||orig.__inraster)return false;
 var w=function(pg,buf){var log={};window.__inrasterLog=log;/* GPT v2: bez kopii całego PDF (duże skany) – bajty czytane tylko, gdy potrzebny JPEG; bufor odłączony → render */
  return pg.getOperatorList().then(function(ol){var O=window.__pjOPS;if(!O){log.why='brak OPS pdf.js';return null}var c=classify(opsNames(ol,O),ol.argsArray,pg.view);log.cls=c;log.rotate=pg.rotate||0;
   if(!c.raster){log.path='bez zmian (nie raster: '+c.why+')';return 'ORIG'}
   if(!window.__imgNorm){log.path='bez zmian (brak __imgNorm)';return 'ORIG'}
   var u8=null;try{u8=buf&&buf.byteLength?new Uint8Array(buf.buffer||buf,buf.byteOffset||0,buf.byteLength):null}catch(e){}
    var J=c.upright&&!pg.rotate&&c.img.op==='paintImageXObject'?(u8?jpegBytes(u8):{why:'bufor PDF niedostępny'}):{why:pg.rotate?'strona obrócona':c.upright?'obraz w treści strony (inline)':'obraz obrócony/odbity'};u8=null;
   if(!J||typeof J!=='object')J={why:'brak danych JPEG'};/* v3: bezpiecznie, gdy brak wyniku jpegBytes */
   var useJ=!!(J.jpeg&&J.exif===1&&J.dims&&(!c.img.w||(J.dims[0]===c.img.w&&J.dims[1]===c.img.h)));
   /* v3 (regresja v2): powód zapisany LOKALNIE przed wyzerowaniem J – callback renderNative działa później, asynchronicznie, i nie może czytać J */
   var whyNoJ=String(J.why||(J.exif!==1?'EXIF orientacja '+J.exif:'wymiary niezgodne')),jBytes=useJ?J.jpeg:null,jDims=useJ?J.dims:null;J=null;
   var src=useJ?Promise.resolve({file:new File([jBytes],'pdf_raster.jpg',{type:'image/jpeg'}),how:'JPEG z pliku bez przekodowania',size:jDims})
    :renderNative(pg,c).then(function(R){if(!R||!R.blob)throw new Error('render strony bez wyniku');return {file:new File([R.blob],'pdf_raster.png',{type:'image/png'}),how:'render strony 1:1 z obrazem (JPEG niedostępny: '+whyNoJ+')',size:R.size,scale:R.scale}});
   return src.then(function(S){log.path=S.how;log.src=S.size;log.scale=S.scale||null;var f=S.file;S=null;return window.__imgNorm(f)}).then(function(u){
    /* jak zdjęcie: bez wyniku wektorowego i warstwy tekstu PDF (strona nie ma treści wektorowej) */window.__pdfVecRes=null;window.__pdfTxtRes=null;log.used=1;return u})})
  .catch(function(e){log.err=String(e&&e.message||e);return 'ORIG'})
  .then(function(u){return u==='ORIG'?orig(pg,buf):u})};
 w.__inraster=1;w.__orig=orig;window.__pdfRasterJpeg=w;return true}
window.__inrasterCore={classify:classify,jpegBytes:jpegBytes,jpegDims:jpegDims,exifOrient:exifOrient,renderNative:renderNative,SAFE:SAFE,TEXT:TEXT,IMG:IMG};
if(!on())return;
function inst(n){if(!install()&&!(window.__pdfRasterJpeg&&window.__pdfRasterJpeg.__inraster)&&n<60)setTimeout(function(){inst(n+1)},50)}
window.addEventListener('load',function(){inst(0)});
})();
