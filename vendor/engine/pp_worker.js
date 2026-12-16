/* oria-248 #hot28d: PP-OCR (onnxruntime-web 1.17.3) w osobnym Web Workerze – model, sesje i wasm poza głównym wątkiem.
   Główny wątek przygotowuje tensory (jak dotąd) i przekazuje je jako transferable; worker zwraca wyjście sesji. Główny wątek może workera zabić (terminate) po limicie czasu. */
var S={};
function err(id,e){try{postMessage({id:id,ok:0,err:String(e&&e.message||e).slice(0,200)});}catch(_){}}
self.onmessage=function(e){var m=e.data||{};
 if(m.t==='init'){try{if(typeof ort==='undefined')importScripts(m.base+'ort/ort.min.js');}catch(x){return err(m.id,'importScripts ort: '+(x&&x.message||x));}
  function mk(n){ort.env.wasm.wasmPaths=m.base+'ort/';ort.env.wasm.numThreads=n;ort.env.wasm.proxy=false;
   return Promise.all([ort.InferenceSession.create(m.base+'ppocr/ch_PP-OCRv3_det_infer.onnx',{executionProviders:['wasm']}),ort.InferenceSession.create(m.base+'ppocr/ch_PP-OCRv3_rec_infer.onnx',{executionProviders:['wasm']}),fetch(m.base+'ppocr/keys.txt').then(function(r){if(!r.ok)throw new Error('keys.txt '+r.status);return r.text()})]).then(function(a){S.det=a[0];S.rec=a[1];return {n:n,keys:a[2]};});}
  var n=Math.max(1,m.n|0);(n>1?mk(n).catch(function(){return mk(1)}):mk(1)).then(function(r){postMessage({id:m.id,ok:1,n:r.n,keys:r.keys,det:{i:S.det.inputNames,o:S.det.outputNames},rec:{i:S.rec.inputNames,o:S.rec.outputNames}});},function(x){err(m.id,'init: '+(x&&x.message||x));});return;}
 if(m.t==='run'){var s=S[m.s];if(!s)return err(m.id,'brak sesji '+m.s);var f={};try{f[s.inputNames[0]]=new ort.Tensor('float32',m.data,m.dims);}catch(x){return err(m.id,x);}
  s.run(f).then(function(o){var t=o[s.outputNames[0]],d=t.data;try{postMessage({id:m.id,ok:1,data:d,dims:t.dims},[d.buffer]);}catch(x){postMessage({id:m.id,ok:1,data:d,dims:t.dims});}},function(x){err(m.id,x);});return;}
 err(m.id,'nieznane polecenie');};
