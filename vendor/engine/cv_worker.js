/* oria-248n #hot28d&h8n: worker OpenCV – pojedyncze ciężkie wywołania (HoughLinesP, HoughCircles) poza wątkiem głównym. Ten sam plik opencv.js co w stronie → ten sam wynik bajtowo.
   Wejście: {id, op:'HLP'|'HC', rows, cols, buf:Uint8Array (CV_8UC1), a:[parametry jak w wywołaniu]}. Wyjście: {id, ok, rows, cols, type, out:Uint8Array (surowe bajty macierzy wyniku)}. */
var base=self.location.href.replace(/[^\/]*$/,''),cvR=null;
function ld(){if(cvR)return cvR;cvR=new Promise(function(res,rej){try{importScripts(base+'opencv.js');}catch(e){rej(e);return;}var c=self.cv;/* Module emscripten ma własne then – rozwiązywać obiektem {c}, nie samym Module (inaczej pętla thenable) */if(c&&c.Mat)return res({c:c});if(c){c.onRuntimeInitialized=function(){res({c:self.cv})};}else rej(new Error('brak cv'));});return cvR;}
self.onmessage=function(ev){var m=ev.data||{};if(m.op==='ping'){ld().then(function(){self.postMessage({id:m.id,ok:1})},function(e){self.postMessage({id:m.id,ok:0,err:String(e&&e.message||e)})});return;}
 ld().then(function(o){var cv=o.c,s=new cv.Mat(m.rows,m.cols,cv.CV_8UC1),d=new cv.Mat(),a=m.a||[];try{s.data.set(m.buf);
  if(m.op==='HLP')cv.HoughLinesP(s,d,a[0],a[1],a[2],a[3],a[4]);else if(m.op==='HC')cv.HoughCircles(s,d,a[0],a[1],a[2],a[3],a[4],a[5],a[6]);else throw new Error('op '+m.op);
  var out=d.data.slice();self.postMessage({id:m.id,ok:1,rows:d.rows,cols:d.cols,type:d.type(),out:out},[out.buffer]);}
  catch(e){self.postMessage({id:m.id,ok:0,err:String(e&&e.message||e)});}finally{s.delete();d.delete();}},function(e){self.postMessage({id:m.id,ok:0,err:String(e&&e.message||e)})});};
