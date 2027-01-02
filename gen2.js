/* oria-253-gen2 #gen2 (domyślnie ON; wyłącznik #gen2=0 lub #def28=0):
   Ogólne poprawki silnika rozpoznawania (KROK 2):
   (a) cleanScaleOutliersGen2 + snapAxesGen2:
       - odrzucanie wolnostojącego 2768 (ISO 2768) i korekta zgubionego przecinka OCR (np. 4815 -> 481.5 gdy >4x drugi wymiar);
       - ogólne dociąganie 3 osi bryły (m.size + m.geo.scale) do wymiarów z m.nums z proporcjonalnym przeskalowaniem po osi głównej.
   OFF (#gen2=0): plik nie instaluje żadnych opakowań funkcji. */
(function(){'use strict';
function q(){try{return (location.hash||'')+'&'+(location.search||'')}catch(e){return ''}}
function defOn(n){
  try{
    var h=q()+'&';
    var m=new RegExp('[#&?]'+n+'=([01])(?:&|$)').exec(h);
    if(m)return m[1]==='1';
    var w=window['__'+n];
    if(w===0||w===false)return false;
    if(w===1||w===true)return true;
    if(/[#&?]def28=0(?:&|$)/.test(h))return false;
    return true;
  }catch(e){return false}
}
function isOn(){return defOn('gen2')}

function cleanScaleOutliersGen2(nums, allText){
  if(!Array.isArray(nums)||!nums.length)return {nums:nums||[],fixed:[]};
  var tx=String(allText||'').toUpperCase();
  var hasTolKw=/\b(?:ISO|DIN|EN|TOLERAN|GENERAL|ALLGEMEIN|2768)\b/.test(tx);
  var fixed=[];
  // Collect distinct positive values
  var vals=nums.map(function(n){return n&&n.p&&n.p.value>0?n.p.value:0}).filter(Boolean).sort(function(a,b){return b-a});
  var uniq=[];
  vals.forEach(function(v){if(!uniq.length||Math.abs(v-uniq[uniq.length-1])/Math.max(1,v)>0.02)uniq.push(v)});

  var out=[];
  for(var i=0;i<nums.length;i++){
    var n=nums[i];
    if(!n||n.manual||!n.p){out.push(n);continue;}
    var v=n.p.value;
    var t=String(n.text||'').trim();
    // 1. Standalone 2768 (ISO 2768 general tolerance) when tolerance keywords exist or 2768 > 2.5x next dimension
    if(Math.abs(v-2768)<0.5&&!n.p.prefix){
      var nextV=uniq.find(function(x){return Math.abs(x-2768)>=1})||0;
      if(hasTolKw||(nextV>0&&2768>nextV*2.5)){
        fixed.push([t,v,'drop2768']);
        continue;
      }
    }
    out.push(n);
  }

  // Recompute distinct values after drop2768
  vals=out.map(function(n){return n&&n.p&&n.p.value>0&&!n.p.tol?n.p.value:0}).filter(Boolean).sort(function(a,b){return b-a});
  uniq=[];
  vals.forEach(function(v){if(!uniq.length||Math.abs(v-uniq[uniq.length-1])/Math.max(1,v)>0.02)uniq.push(v)});

  // 2. OCR missing decimal point repair: topV >= 4.0 * secondV, integer >= 500, no dot/comma in text, topV/10 in [0.25*secondV, 1.35*secondV]
  if(uniq.length>=2&&uniq[0]>=500&&uniq[0]>=uniq[1]*4.0){
    var topV=uniq[0], secV=uniq[1];
    if(topV/10>=secV*0.25&&topV/10<=secV*1.35){
      out=out.map(function(n){
        if(!n||n.manual||!n.p)return n;
        var t=String(n.text||'').trim();
        if(Math.abs(n.p.value-topV)/topV<=0.01&&!/[.,]/.test(t)&&Math.round(n.p.value)===n.p.value){
          fixed.push([t,n.p.value,'dec10->'+(n.p.value/10)]);
          return Object.assign({},n,{p:Object.assign({},n.p,{value:n.p.value/10})});
        }
        return n;
      });
    }
  }
  if(!out.length&&nums.length)return {nums:nums,fixed:[]};
  return {nums:out,fixed:fixed};
}

function snapAxesGen2(m){
  if(!m||!Array.isArray(m.size)||m.size.length!==3)return null;
  var nums=m.nums||[];
  if(nums.length<2)return null;
  var isRot=(m.kind==='rot');
  var isPlate=(m.kind==='plate');
  var minVal=(isPlate||m.kind==='bent')?1:5;

  // Gather candidate linear dimension values (for rot, also allow Ø diameters!)
  var cands=[];
  for(var i=0;i<nums.length;i++){
    var n=nums[i];
    if(!n||!n.p||n.p.tol)continue;
    var v=n.p.value;
    if(!(v>=minVal)||v>20000)continue;
    var pfx=String(n.p.prefix||'').toUpperCase();
    if(pfx==='R'||pfx==='M')continue;
    if((pfx==='Ø'||pfx==='Φ')&&!isRot)continue;
    // Skip clearly low-confidence single OCR digits
    if((n.conf!=null&&n.conf<55)&&v<20)continue;
    cands.push(v);
  }
  if(!cands.length)return null;
  // Deduplicate values within 0.5%
  cands.sort(function(a,b){return b-a});
  var uniq=[];
  cands.forEach(function(v){if(!uniq.length||Math.abs(v-uniq[uniq.length-1])/Math.max(1,v)>0.005)uniq.push(v)});

  // Sort axis indices descending by current m.size
  var ord=[0,1,2].sort(function(a,b){return m.size[b]-m.size[a]});
  var s0=m.size[ord[0]], s1=m.size[ord[1]], s2=m.size[ord[2]];
  if(!(s0>0)||!(s1>0)||!(s2>0))return null;

  function bestMatch(target, maxRel, maxAllowed, usedVals, preferLarger){
    var best=null, bestScore=1e9;
    for(var i=0;i<uniq.length;i++){
      var v=uniq[i];
      if(maxAllowed!=null&&v>maxAllowed*1.01)continue;
      var rel=Math.abs(v-target)/target;
      if(rel>maxRel)continue;
      var alreadyUsed=usedVals.some(function(u){return Math.abs(u-v)/Math.max(1,v)<0.005});
      // Allow reuse if two axes are nearly equal (e.g. square frame 1330x1330 or rot 638x638)
      var sc=rel+(alreadyUsed?0.04:0)-(preferLarger&&v>=target*0.98?0.015:0);
      if(sc<bestScore){bestScore=sc;best=v;}
    }
    return best;
  }

  var used=[];
  var t0=s0, t1=s1, t2=s2;
  var snapped=0;

  // Axis 0 (largest envelope dimension): within ±18%
  var m0=bestMatch(s0, 0.18, null, used, true);
  var r0=1;
  if(m0!=null){
    t0=m0; r0=m0/s0; used.push(m0); snapped++;
    // Rescale remaining axes by r0 to remove uniform mmpx drift
    t1=s1*r0; t2=s2*r0;
  }

  // Axis 1 (middle dimension): within ±20% of rescaled t1 (or raw s1)
  var m1=bestMatch(t1, 0.20, t0, used, false);
  if(m1==null&&r0!==1)m1=bestMatch(s1, 0.15, t0, used, false);
  if(m1!=null){
    t1=m1; used.push(m1); snapped++;
  }

  // Axis 2 (smallest dimension): within ±22% of rescaled t2 (or raw s2)
  var m2=bestMatch(t2, 0.22, t1, used, false);
  if(m2==null&&r0!==1)m2=bestMatch(s2, 0.15, t1, used, false);
  if(m2!=null){
    t2=m2; used.push(m2); snapped++;
  } else if(isPlate&&m.prof){
    // Plate thickness from parsed profile (e.g. BL3, BL6, BL10)
    var pm=/^BL(\d+(?:\.\d+)?)/.exec(String(m.prof));
    if(pm){
      var pt=parseFloat(pm[1]);
      if(pt>0&&pt<=50&&pt<t1*0.35){t2=pt;snapped++;}
    }
  }

  if(!snapped)return null;

  var newSize=m.size.slice();
  newSize[ord[0]]=t0; newSize[ord[1]]=t1; newSize[ord[2]]=t2;

  // Apply to m.geo.scale if present
  var fx=newSize[0]/m.size[0], fy=newSize[1]/m.size[1], fz=newSize[2]/m.size[2];
  var oldSize=m.size.slice();
  m.size=newSize;
  if(m.geo&&m.geo.scale&&typeof m.geo.scale.set==='function'){
    m.geo.scale.set(m.geo.scale.x*fx, m.geo.scale.y*fy, m.geo.scale.z*fz);
  }
  if(r0!==1&&m.mmpx>0)m.mmpx=m.mmpx*r0;
  m.__gen2Snap={old:oldSize.map(function(v){return Math.round(v*10)/10}),now:newSize.map(function(v){return Math.round(v*10)/10}),snapped:snapped};
  return m.__gen2Snap;
}

window.__gen2Core={isOn:isOn,cleanScaleOutliersGen2:cleanScaleOutliersGen2,snapAxesGen2:snapAxesGen2};

if(!isOn())return;

var _origLinkNums2=window.linkNums;
if(typeof _origLinkNums2==='function'){
  window.linkNums=function(m){
    try{
      if(m&&Array.isArray(m.nums)){
        var r=cleanScaleOutliersGen2(m.nums,m.allText||(m.info&&m.info.allText)||'');
        m.__gen2Outliers=r.fixed;
        m.nums=r.nums;
      }
    }catch(e){window.__gen2LinkErr=String(e)}
    return _origLinkNums2.apply(this,arguments);
  };
}

var _origAnalyze2=window.analyze;
if(typeof _origAnalyze2==='function'){
  window.analyze=function(info){
    var m=_origAnalyze2.apply(this,arguments);
    try{
      if(m)snapAxesGen2(m);
    }catch(e){window.__gen2SnapErr=String(e)}
    return m;
  };
}
})();
