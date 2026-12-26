/* diag29.js — oria-249: diagnostyczny JSON przebiegu za flagą #diag29=1 / ?diag29=1 (domyślnie OFF).
   OFF: każda funkcja od razu wychodzi; nic nie jest zapisywane do modelu, liczb ani DOM; brak sortowania i nowych kroków asynchronicznych.
   ON: dane trafiają wyłącznie do window.__diag29Log (kopia odczytanych wartości); pobranie: window.__diag29Download() lub przycisk „diag29 JSON”. */
(function(){
'use strict';
var W=window;
function on(){try{var s=String(location.search||'')+'&'+String(location.hash||'').replace(/^#/,'');
  if(/(^|[&#?])diag29=0(&|$)/.test(s))return false;
  if(/(^|[&#?])diag29=1(&|$)/.test(s))return true;
  return W.__diag29On===1||W.__diag29On===true;}catch(e){return false;}}
W.__diag29IsOn=on;
function num(v){v=+v;return isFinite(v)?Math.round(v*1000)/1000:null;}
function L(){var l=W.__diag29Log;if(!l){l=W.__diag29Log={v:'diag29-1',app:(W.VERSION||null),runs:[],errors:[]};}return l;}
function err(where,e){try{L().errors.push(where+': '+String(e&&e.message||e));}catch(x){}}
function runFor(m,create){var l=L(),r=l.runs.length?l.runs[l.runs.length-1]:null;
  if(!m){if(r&&!r.final)return r;}
  else{if(r&&r._m===m)return r;
    if(r&&!r._m){r._m=m;return r;}}
  if(!create)return r;
  r={_m:m||null,id:l.runs.length+1,t:new Date().toISOString(),input:null,flags:null,numbers:[],numbersStage:{},p1:[],c1:[],pdfText:null,
     scale:null,scale500:false,g0:[],isoElbow:null,isoFuse:null,rebuilds:[],candidates:[],selected:null,corrections:[],warnings:[],final:null};
  l.runs.push(r);return r;}
function srcOf(n){
  if(!n)return 'nieznane';
  if(n.dc)return 'uzytkownik (dimconfirm)';
  if(n.c1!=null)return 'C1 (korekta cyfry)';
  if(n.src==='pdftxt')return 'tekst PDF';
  if(n.src2==='pdfmix')return 'OCR dołożony przy tekście PDF (pdfmix)';
  if(n.src)return 'OCR/'+n.src;
  return 'OCR';}
function numRec(n,i){var p=n&&n.p||{};
  return {i:i,value:num(p.value),text:n&&n.text!=null?String(n.text):null,prefix:p.prefix||null,conf:n&&n.conf!=null?num(n.conf):null,
    src:n&&n.src||null,src2:n&&n.src2||null,source:srcOf(n),c1prev:n&&n.c1!=null?n.c1:null,dc:n&&n.dc!=null?n.dc:null,
    vert:!!(n&&n.vert),x:n&&n.x!=null?Math.round(n.x):null,y:n&&n.y!=null?Math.round(n.y):null};}
function snapshotNumbers(m,stage){var r=runFor(m,true),a=(m&&m.nums)||[],out=[];
  for(var i=0;i<a.length;i++)out.push(numRec(a[i],i));
  r.numbers=out;r.numbersStage[stage]=out.length;}
function flags(){var f={};['diag29','hot28d','approx','bound','p2gate','vlmfirst','viewc','elemcls','pdftxt','pdfmix','a4b','def28'].forEach(function(k){
  var s=String(location.search||'')+'&'+String(location.hash||'').replace(/^#/,'');var q=new RegExp('(^|[&#?])'+k+'=([01])(&|$)').exec(s);f[k]=q?+q[2]:null;});
  f.pdfMixDrop=W.__pdfMixDrop!=null?W.__pdfMixDrop:null;f.pdfUpload=W.__pdfUpload===true;return f;}

/* ---- P1: filtry i C1 (log window.__p1log) ---- */
function wrapP1(){var o=W.__P1nums;if(typeof o!=='function'||o.__d29)return;var w=function(nums,info){
  if(!on())return o.apply(this,arguments);
  var lg,n0=0,before=0,res,r=null;
  try{lg=W.__p1log;n0=lg&&lg.length||0;before=(nums||[]).length;}catch(e){err('p1',e)}
  res=o.apply(this,arguments);
  function collect(out,async){try{
    if(!r)r=runFor(null,true);if(!r)return;
    var add=(W.__p1log||[]).slice(n0).map(String);
    add.forEach(function(s){if(r.p1.indexOf(s)<0)r.p1.push(s);});
    add.forEach(function(s){if(/^C1 /.test(s)&&!/err/.test(s)&&r.c1.indexOf(s)<0)r.c1.push(s);});
    if(Array.isArray(out)){
      r.numbersStage.p1in=before;r.numbersStage.p1out=out.length;
      out.forEach(function(n){if(n&&n.c1!=null){var e='c1 '+n.c1+'\u2192'+(n.p&&n.p.value);if(r.c1.indexOf(e)<0)r.c1.push(e);}});
    } else if(out!=null){r.numbersStage.p1in=before;}
    if(async)r.numbersStage.p1async=true;
  }catch(e){err('p1',e)}}
  try{
    if(res&&typeof res.then==='function'){
      collect(null,false);
      res.then(function(out){collect(out,true);},function(e){try{if(!r)r=runFor(null,true);if(r)r.p1.push('P1 odrzucone: '+String(e&&e.message||e));}catch(x){err('p1',x)}});
    } else collect(res,false);
  }catch(e){err('p1',e)}
  return res;};w.__d29=1;W.__P1nums=w;}

/* ---- tekst PDF: conf:99, pdfmixdrop ---- */
function wrapPdf(){var o=W.__pdfTxtMerge;if(typeof o!=='function'||o.__d29)return;var w=function(nums,info){
  if(!on())return o.apply(this,arguments);
  var before=(nums||[]).length,res=o.apply(this,arguments);
  try{var r=runFor(null,true),st=W.__pdfTxtSt||{},cnt=0,vals=[];
    (res||[]).forEach(function(n){if(n&&n.src==='pdftxt'){cnt++;if(vals.length<200)vals.push([n.p&&n.p.value,n.conf]);}});
    var drop=W.__pdfMixDrop!=null?W.__pdfMixDrop:null;
    r.pdfText={ran:W.__pdfUpload===true&&!!W.__pdfTxtRes,why:st.why||null,ocrIn:before,out:(res||[]).length,pdftxtCount:cnt,pdftxtValues:vals,
      conf99:cnt>0,symDrop:st.symDrop!=null?st.symDrop:null,pdfMixDrop:drop,pdfMixDropActive:drop>1,skip:st.skip||null,mix:st.mix?{ok:st.mix.ok,cand:st.mix.cand}:null,err:st.err||null};
    r.numbersStage.pdfMerge=(res||[]).length;
  }catch(e){err('pdf',e)}
  return res;};w.__d29=1;W.__pdfTxtMerge=w;}

/* ---- G0: źródło grubości (zaczep w index.html, przed „||4”) ---- */
W.__diag29G0=function(path,tp,mt,gt){if(!on())return;try{var src=tp?'P2/plateT (__tpNum)':mt?'model (m.thicknessMm)':gt?'metadane PDF (g.thicknessMm)':'domyślna 4 mm';
  var v=tp||mt||gt||4;var r=runFor(null,true);r.g0.push({path:path,thicknessMm:num(v),source:src,isDefault:src==='domyślna 4 mm',
    inputs:{tpNum:tp||null,mThickness:mt||null,gThickness:gt||null}});}catch(e){err('g0',e)}};

/* ---- kandydaci ---- */
function candRec(c,i,pick){var o={i:i,name:c&&c.name||null,iou:c&&c.iou!=null?num(c.iou):null,viou:c&&c.viou!=null?num(c.viou):null,force:c&&c.force!=null?c.force:null,
  how:c&&c.how?String(c.how).slice(0,300):null,selected:!!(pick&&c===pick)};
  try{if(c&&c.geo&&c.geo.userData){var u=c.geo.userData;if(u.missing)o.elbowMissing=u.missing.slice();if(u.minorDefault)o.elbowMinorDefault=u.minorDefault.slice();if(u.dimSrc)o.elbowDimSrc=JSON.parse(JSON.stringify(u.dimSrc));
    if(u.partsList)o.partsList=u.partsList.slice(0,30).map(String);}}catch(e){}
  if(c&&c.g0)o.g0=1;if(c&&c.isoElbow)o.isoElbow=1;if(c&&c.fuse)o.fuse=c.fuse;return o;}

function scaleInfo(m){var s={mmpx:m.mmpx!=null?num(m.mmpx):null,scaleSrc:m.scaleSrc||null,scaleConf:m.scaleConf||null,scaleSrc2:m.scaleSrc2||null};
  s.fallback500=/500 mm/.test(String(m.scaleSrc||''));s.guessed=m.scaleConf==='zgadnięta';return s;}

function corrections(m){var c=[];
  if(m.sizeSnap)c.push({kind:'snap gabarytu (sizeSnap)',k:[].slice.call(m.sizeSnap).map(num),note:'dociągnięcie osi do dowolnej liczby ≥50 mm (≤3 mm i ≤0,5%), bez przypisania liczby do osi'});
  if(m.p2Snap)c.push({kind:'snap P2 (p2Snap)',k:[].slice.call(m.p2Snap).map(num)});
  if(m.manAx)c.push({kind:'dopasowanie osi do wpisanych wymiarów (manAx)',k:[].slice.call(m.manAx).map(num)});
  if(m.dimwin&&!m.dimwin.skip)c.push({kind:'dimwin',info:JSON.parse(JSON.stringify(m.dimwin))});
  if(m.dimwin2&&m.dimwin2.k)c.push({kind:'dimwin2',info:{k:m.dimwin2.k,from:m.dimwin2.from}});
  if(/500 mm/.test(String(m.scaleSrc||'')))c.push({kind:'fallback skali 500 mm',scaleSrc:m.scaleSrc});
  return c;}

function warnings(m,r){var w=[],ir=m.isoRef;
  if(/500 mm/.test(String(m.scaleSrc||'')))w.push('skala 500 mm – wymiary szacunkowe ('+m.scaleSrc+')');
  if(m.scaleConf==='niska')w.push('skala o niskiej pewności: '+m.scaleSrc);
  if(ir&&ir.status&&ir.status!=='OK')w.push('isoRef '+ir.status+': '+((ir.notes||[]).join('; ')).slice(0,300));
  (r.g0||[]).forEach(function(g){if(g.isDefault)w.push('G0 ('+g.path+'): grubość domyślna 4 mm');});
  if(r.isoElbow&&r.isoElbow.missing&&r.isoElbow.missing.length)w.push('ISO_ELBOW: wymiary domyślne '+r.isoElbow.missing.join(','));
  if(r.isoFuse&&r.isoFuse.defaults&&r.isoFuse.defaults.length)w.push('ISO_FUSE: wartości domyślne '+r.isoFuse.defaults.join(', '));
  if(r.c1&&r.c1.length)w.push('C1 zmienił cyfry: '+r.c1.join(', '));
  if(m.sizeSnap)w.push('snap gabarytu zmienił geometrię');
  return w;}

function isoElbowInfo(m,C){var e=null;(C||[]).forEach(function(c){if(c&&c.isoElbow)e=c;});
  if(!e&&!m.isoElbow)return null;var u=e&&e.geo&&e.geo.userData||{};
  return {candidatePresent:!!e,selected:!!(e&&m.pick===e),dims:m.isoElbow&&m.isoElbow.dims&&m.isoElbow.dims.P?JSON.parse(JSON.stringify(m.isoElbow.dims.P)):null,
    dimSrc:u.dimSrc||(m.isoElbow&&m.isoElbow.dims&&m.isoElbow.dims.S)||null,missing:(u.missing||[]).slice(),minorDefault:(u.minorDefault||[]).slice(),how:e&&e.how||null};}
function isoFuseInfo(m){if(!m.isoFuse)return null;var f=m.isoFuse,tx=String(m.allText||''),parts=(m.pick&&m.pick.geo&&m.pick.geo.userData&&m.pick.geo.userData.partsList)||[],defs=[];
  if(f.why==='frameFA'){if(!/(?:FLAT\s?BAR|P[ŁL]ASKOWNIK)\s*\d+(?:[.,]\d+)?\s*[X×]\s*\d+/i.test(tx))defs.push('płaskownik 20×5');
    if(!/(?:L[\s-]?ANGLE|K[ĄA]TOWNIK)\s*\d+(?:[.,]\d+)?\s*[X×]\s*\d+(?:[.,]\d+)?\s*[X×]\s*\d+/i.test(tx))defs.push('kątownik L 20×20×3');}
  if(f.why==='tubePlates'){defs.push('blachy 5 mm (standard)');}
  return {from:f.from,to:f.to,why:f.why,partsList:parts.slice(0,30).map(String),defaults:defs,
    defaultsNote:'domyślne ustalone z braku zapisu profilu w tekście arkusza (ta sama reguła co w iso_fuse.js)'};}

function afterRebuild(m){if(!on())return;try{if(!m)return;var r=runFor(m,true),C=m.cands||[],pick=m.pick||null;
  if(!r.flags){r.flags=flags();r.input={pdfUpload:W.__pdfUpload===true,sheet:m.info&&m.info.sheet?[m.info.sheet.width,m.info.sheet.height]:null};}
  var cs=[];for(var i=0;i<C.length;i++)cs.push(candRec(C[i],i,pick));
  var sel=pick?candRec(pick,C.indexOf(pick),pick):null;
  var rec={n:r.rebuilds.length+1,kind:m.kind||null,kindWhy:(m.kindWhy||[]).slice().map(String),size:(m.size||[]).map(num),scale:scaleInfo(m),selected:sel,
    competitors:cs.filter(function(c){return !c.selected;}),corrections:corrections(m)};
  r.rebuilds.push(rec);r.candidates=cs;r.selected=sel;r.scale=rec.scale;r.scale500=rec.scale.fallback500;
  r.isoElbow=isoElbowInfo(m,C);r.isoFuse=isoFuseInfo(m);
  snapshotNumbers(m,'rebuild');
 }catch(e){err('rebuild',e)}}

function finalSnap(m,stage){if(!on())return;try{if(!m||m.asm)return;var r=runFor(m,true);
  snapshotNumbers(m,stage);
  r.final={stage:stage,kind:m.kind||null,kindWhy:(m.kindWhy||[]).slice().map(String),size:(m.size||[]).map(num),pick:m.pick&&m.pick.name||null,
    how:m.pick&&m.pick.how?String(m.pick.how).slice(0,400):null,scale:scaleInfo(m),corrections:corrections(m),manual:(m.manual||[]).length,p2:m.p2?{kind:m.p2.kind||null}:null,
    partsList:m.pick&&m.pick.geo&&m.pick.geo.userData&&m.pick.geo.userData.partsList?m.pick.geo.userData.partsList.slice(0,30).map(String):null};
  r.scale=r.final.scale;r.scale500=r.final.scale.fallback500;r.corrections=corrections(m);r.isoFuse=isoFuseInfo(m)||r.isoFuse;
  r.warnings=warnings(m,r);ui();}catch(e){err('final',e)}}

function wrapRebuild(){var o=W.rebuild;if(typeof o!=='function'||o.__d29)return;var w=function(m){var r=o.apply(this,arguments);afterRebuild(m);return r;};
  w.__d29=1;['__mid','__isoRef','__isoElbow','__iso204','__isoLock'].forEach(function(k){if(o[k])w[k]=o[k];});W.rebuild=w;}
function wrapAsk(){var o=W.askMissing;if(typeof o!=='function'||o.__d29)return;var w=function(m,i){if(i===0||i==null)finalSnap(m,'przed pytaniami o wymiary');return o.apply(this,arguments);};
  w.__d29=1;if(o.__dc)w.__dc=o.__dc;W.askMissing=w;}
function wrapShow(){var o=W.showAuto2;if(typeof o!=='function'||o.__d29)return;var w=function(m){finalSnap(m,'pokazanie wyniku');var x=o.apply(this,arguments);return x;};
  w.__d29=1;W.showAuto2=w;}
function install(){try{wrapP1();wrapPdf();wrapRebuild();wrapAsk();wrapShow();}catch(e){err('install',e)}}

/* ---- pobranie ---- */
function clean(){var l=L();return JSON.parse(JSON.stringify(l,function(k,v){return k==='_m'?undefined:v;}));}
W.__diag29Download=function(){if(!on())return null;try{var txt=JSON.stringify(clean(),null,1);var b=new Blob([txt],{type:'application/json'});var a=document.createElement('a');
  a.href=URL.createObjectURL(b);a.download='diag29_'+Date.now()+'.json';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1000);return txt;}catch(e){err('download',e);return null;}};
W.__diag29Get=function(){if(!on())return null;return clean();};
function ui(){if(!on()||document.getElementById('diag29btn'))return;try{var b=document.createElement('button');b.id='diag29btn';b.textContent='diag29 JSON';
  b.style.cssText='position:fixed;right:6px;bottom:6px;z-index:99999;font:12px sans-serif;opacity:.85';b.onclick=function(){W.__diag29Download();};document.body.appendChild(b);}catch(e){}}

install();
document.addEventListener('DOMContentLoaded',install);
W.addEventListener('load',function(){install();setTimeout(install,0);setTimeout(install,600);setTimeout(install,1500);});
if(typeof module!=='undefined'&&module.exports)module.exports={on:on};
})();
