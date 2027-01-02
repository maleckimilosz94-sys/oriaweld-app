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


function parseOcrCutCallouts(allBoxes, tbBox){
  var out=[];
  if(!Array.isArray(allBoxes))return out;
  var seen={};
  for(var i=0;i<allBoxes.length;i++){
    var b=allBoxes[i];
    if(!b||!b.text)continue;
    if(tbBox&&b.x>=tbBox.x-4&&b.y>=tbBox.y-4&&b.x+(b.w||0)<=tbBox.x+tbBox.w+4&&b.y+(b.h||0)<=tbBox.y+tbBox.h+4)continue;
    var t=String(b.text).trim().replace(/,/g,'.');
    // Match optional qty prefix/suffix + Ø/Φ diameter anywhere in token
    var m=/(?:(\d{1,2})\s*[xX×]\s*)?[ØΦøφ]\s*(\d+(?:\.\d+)?)(?:\s*\(\s*(\d{1,2})\s*[xX×]\s*\)|\s*[xX×]\s*(\d{1,2}))?/.exec(t);
    if(m){
      var d=parseFloat(m[2]);
      var qty=parseInt(m[1]||m[3]||m[4]||'1',10);
      if(d>=2&&d<=600&&qty>=1&&qty<=48){
        // Check if previous adjacent box on same line is "<qty>x" or "<qty>×"
        if(qty===1&&i>0){
          var pb=allBoxes[i-1];
          if(pb&&pb.text&&Math.abs((pb.y||0)-(b.y||0))<Math.max(18,(b.h||12)*1.5)&&b.x-(pb.x+(pb.w||0))<40){
            var pm=/^(\d{1,2})\s*[xX×]$/.exec(String(pb.text).trim());
            if(pm){var pq=parseInt(pm[1],10);if(pq>=2&&pq<=48)qty=pq;}
          }
        }
        var key='h_'+d+'_'+qty;
        if(!seen[key]||qty===1){seen[key]=(seen[key]||0)+1;out.push({type:'hole',d:d,qty:qty,x:b.x+(b.w||0)/2,y:b.y+(b.h||0)/2,text:t});}
      }
      continue;
    }
    // Match metric thread M3..M36 (exclude fine pitch shaft threads like M50x1.5)
    m=/(?:^|[\s(])(?:(\d{1,2})\s*[xX×]\s*)?M(\d{1,2})(?:\b|[^0-9])(?:\s*\(\s*(\d{1,2})\s*[xX×]\s*\))?/i.exec(t);
    if(m&&!/M\d+\s*[xX×]\s*[12]\./i.test(t)){
      var md=parseInt(m[2],10);
      var mqty=parseInt(m[1]||m[3]||'1',10);
      if(md>=3&&md<=36&&mqty>=1&&mqty<=24){
        out.push({type:'thread',d:md,qty:mqty,x:b.x+(b.w||0)/2,y:b.y+(b.h||0)/2,text:t});
      }
      continue;
    }
    // Match explicit slot notation e.g. "SLOT 40x10", "FASOLKA 30x9"
    m=/\b(?:SLOT|FASOLK\w*)\s*(\d+(?:\.\d+)?)\s*[xX×]\s*(\d+(?:\.\d+)?)/i.exec(t);
    if(m){
      var sw=parseFloat(m[1]), sh=parseFloat(m[2]);
      if(sw>=4&&sh>=2&&sw<=500&&sh<=200){
        out.push({type:'slot',w:Math.max(sw,sh),h:Math.min(sw,sh),d:Math.min(sw,sh),qty:1,x:b.x+(b.w||0)/2,y:b.y+(b.h||0)/2,text:t});
      }
    }
  }
  return out;
}

function detectFeaturesInView(cv, sheet, v, k, ocrBoxes, isFrame){
  if(!cv||!sheet||!v||!v.ob||!(k>0))return [];
  var b=v.ob;
  var mg=Math.max(2,Math.round(Math.min(b.w,b.h)*0.02));
  var x0=Math.max(0,Math.round(b.x+mg)), y0=Math.max(0,Math.round(b.y+mg));
  var w=Math.min(sheet.width-x0, Math.round(b.w-2*mg));
  var h=Math.min(sheet.height-y0, Math.round(b.h-2*mg));
  if(w<24||h<24)return [];

  var c=document.createElement('canvas');c.width=w;c.height=h;
  c.getContext('2d').drawImage(sheet,x0,y0,w,h,0,0,w,h);
  var src=cv.imread(c), g=new cv.Mat(), mk=new cv.Mat();
  cv.cvtColor(src,g,cv.COLOR_RGBA2GRAY);
  cv.threshold(g,mk,185,255,cv.THRESH_BINARY_INV);

  // Mask out OCR text boxes inside view so letters/digits (0, 8, O) are never detected as holes
  if(Array.isArray(ocrBoxes)){
    for(var bi=0;bi<ocrBoxes.length;bi++){
      var obx=ocrBoxes[bi];
      if(!obx)continue;
      var rx0=Math.floor(obx.x-x0-2), ry0=Math.floor(obx.y-y0-2);
      var rx1=Math.ceil(obx.x+(obx.w||0)-x0+2), ry1=Math.ceil(obx.y+(obx.h||0)-y0+2);
      if(rx1<=0||ry1<=0||rx0>=w||ry0>=h)continue;
      cv.rectangle(mk,new cv.Point(Math.max(0,rx0),Math.max(0,ry0)),new cv.Point(Math.min(w-1,rx1),Math.min(h-1,ry1)),new cv.Scalar(0),-1);
    }
  }

  var cs=new cv.MatVector(), hi=new cv.Mat();
  cv.findContours(mk,cs,hi,cv.RETR_CCOMP,cv.CHAIN_APPROX_SIMPLE);
  var A=b.w*b.h, raw=[];
  var maxAreaFrac=isFrame?0.015:0.42;
  for(var i=0;i<cs.size();i++){
    var ct=cs.get(i), r=cv.boundingRect(ct), ba=r.width*r.height;
    // Minimum 6px on both sides eliminates arrowheads, dots, and tiny noise
    if(r.width<6||r.height<6)continue;
    if(ba<A*0.0003||ba>A*maxAreaFrac)continue;
    if(r.x<2||r.y<2||r.x+r.width>w-2||r.y+r.height>h-2)continue;
    var area=cv.contourArea(ct);
    if(area<20)continue;
    var hull=new cv.Mat();cv.convexHull(ct,hull,false,true);
    var ha=cv.contourArea(hull);hull.delete();
    if(!(ha>0)||ha/ba<0.65)continue;
    var perim=cv.arcLength(ct,true);
    if(!(perim>0))continue;
    var circ=4*Math.PI*area/(perim*perim);
    var aspect=Math.max(r.width,r.height)/Math.max(1,Math.min(r.width,r.height));
    var cxPx=x0+r.x+r.width/2, cyPx=y0+r.y+r.height/2;
    var wMm=r.width*k, hMm=r.height*k;
    var xMm=(cxPx-b.x)*k, yMm=(b.y+b.h-cyPx)*k;

    var type=null, d=null;
    if(aspect<=1.35&&circ>=0.66&&wMm>=2.5&&hMm>=2.5){
      type='hole'; d=(wMm+hMm)/2;
    } else if(!isFrame&&aspect>1.35&&aspect<=7.5&&circ>=0.40&&ha/ba>=0.78&&area/ba>=0.62&&Math.min(wMm,hMm)>=3.5){
      type='slot'; d=Math.min(wMm,hMm);
    } else if(!isFrame&&ba>=A*0.015&&area/ba>=0.75&&aspect<=5.0&&circ>=0.45){
      type='cutout'; d=null;
    }
    if(type){
      raw.push({type:type,d:d,w:Math.max(wMm,hMm),h:Math.min(wMm,hMm),x:xMm,y:yMm,cxPx:cxPx,cyPx:cyPx,rPx:Math.max(r.width,r.height)/2,area:ba,src:'gen2cv'});
    }
  }
  src.delete();g.delete();mk.delete();cs.delete();hi.delete();

  // Merge concentric contours (inner+outer stroke or threaded rings): keep outer
  raw.sort(function(a,b){return b.area-a.area});
  var merged=[];
  for(var i=0;i<raw.length;i++){
    var cur=raw[i];
    var dup=false;
    for(var j=0;j<merged.length;j++){
      var prev=merged[j];
      var dist=Math.hypot(cur.cxPx-prev.cxPx, cur.cyPx-prev.cyPx);
      if(dist<=Math.max(prev.rPx,cur.rPx)*0.85){dup=true;break;}
    }
    if(!dup)merged.push(cur);
  }
  return merged.slice(0,48);
}

function detectFeaturesGen2(m){
  if(!m||!m.info||!(m.mmpx>0))return [];
  var cv=m.info.cv||window.cv, sh=m.info.sheet;
  var views=((m.V&&m.V.ortho)||[]).filter(function(v){return v&&v.ob&&!v.iso&&!v.detail});
  var allBoxes=m.info.allBoxes||[];
  var tbBox=m.info.res&&m.info.res.titleBlockBox||null;
  var callouts=parseOcrCutCallouts(allBoxes,tbBox);
  var isFrame=(m.kind==='frame');

  // Run CV feature detection on all ortho views and pick primary face view
  var bestViewFeats=[];
  var bestScore=-1;
  if(cv&&sh&&views.length){
    for(var i=0;i<views.length;i++){
      var v=views[i];
      var feats=[];
      try{feats=detectFeaturesInView(cv,sh,v,m.mmpx,allBoxes,isFrame);}catch(e){}
      var area=(v.ob.w||0)*(v.ob.h||0);
      var sc=feats.length*1e6+area;
      if(feats.length>0&&sc>bestScore){bestScore=sc;bestViewFeats=feats;}
    }
  }

  // Match detected geometric holes/slots to OCR callouts (snap diameter within ±28% or ±2mm)
  var usedCallouts=new Array(callouts.length).fill(0);
  for(var i=0;i<bestViewFeats.length;i++){
    var f=bestViewFeats[i];
    if(!(f.d>0))continue;
    var bestC=-1, bestErr=1e9;
    for(var j=0;j<callouts.length;j++){
      var co=callouts[j];
      if(!(co.d>0)||usedCallouts[j]>=co.qty)continue;
      var err=Math.abs(f.d-co.d)/Math.max(1,co.d);
      if((err<=0.28||Math.abs(f.d-co.d)<=2.0)&&err<bestErr){bestErr=err;bestC=j;}
    }
    if(bestC>=0){
      f.d=callouts[bestC].d;
      if(callouts[bestC].type==='thread')f.type='thread';
      f.src='gen2cv+ocr';
      usedCallouts[bestC]++;
    }
  }

  // Add remaining explicit OCR callouts not yet matched geometrically (cap at 32 total)
  var out=bestViewFeats.slice();
  for(var j=0;j<callouts.length;j++){
    var co=callouts[j];
    var rem=co.qty-usedCallouts[j];
    for(var r=0;r<rem&&out.length<32;r++){
      out.push({type:co.type,d:co.d||null,w:co.w||null,h:co.h||null,x:null,y:null,src:'gen2ocr'});
    }
  }
  m.features=out;
  return out;
}


function extractMembersGen2(m){
  if(!m||m.kind!=='frame')return null;
  var sz=m.size;
  if(!Array.isArray(sz)||sz.length<3)return null;
  var sx=Number(sz[0])||0, sy=Number(sz[1])||0, sh=Number(sz[2])||0;
  if(!(sx>0&&sy>0&&sh>0))return null;

  // Determine profile width pw (mm) from OCR profile parser or geo userData
  var pw=0, profName='';
  try{
    var pf=(typeof window.parseProf==='function'&&m.info&&m.info.allText)?window.parseProf(m.info.allText,false):null;
    var pfa=pf&&(pf.a||pf.w||0), pfb=pf&&(pf.b||pf.h||pfa);
    if(pfa>0||pfb>0){
      pw=Math.min(pfa||pfb, pfb||pfa);
      profName=(pf.txt)||((pf.k||pf.type||'RHS').toUpperCase()+' '+(pfa||pw)+'x'+(pfb||pw)+(pf.t?'x'+pf.t:''));
    }
  }catch(e){}
  if(!(pw>0)&&m.pick&&m.pick.geo&&m.pick.geo.userData&&m.pick.geo.userData.profile){
    var up=m.pick.geo.userData.profile;
    pw=Math.min(up.w||up.h||0, up.h||up.w||0);
    if(pw>0)profName=up.raw||((up.type||'RHS')+' '+pw+'x'+pw);
  }
  if(!(pw>=10&&pw<=300))return null;

  // Wysoka pewność: profil ramy jest jawnie opisany jako RHS/SHS i na arkuszu jest tylko jeden przekrój profilu.
  // Kilka różnych przekrojów oznacza ramę niejednorodną (np. słupy i stężenia), dla której topologia 12 prętów nie obowiązuje.
  var tx=String((m.info&&m.info.allText)||m.allText||'');
  if(!/\b(?:RHS|SHS)\b/i.test(tx) && !/RHS|SHS/i.test(profName))return null;
  var secs={}, re=/(\d{2,3})\s*[x×]\s*(\d{2,3})\s*[x×]\s*(\d+(?:[.,]\d+)?)/gi, mm;
  while((mm=re.exec(tx))){
    var a=+mm[1], b=+mm[2];
    var key=Math.min(a,b)+'x'+Math.max(a,b);
    secs[key]=1;
  }
  if(Object.keys(secs).length>1)return null;

  var out=[];
  var dims=[sx,sy,sh];
  var mn=Math.min(sx,sy,sh), mx=Math.max(sx,sy,sh);

  // Check if a clean 3D box frame (all 3 axes >= 3.5*pw, reasonable aspect <= 12)
  // Standard welded 3D box-frame corner-joint topology (same rule as members.js):
  // 4 continuous vertical posts (H = sz[2]), 4 X-rails trimmed by 2*pw, 4 Y-rails trimmed by 2*pw.
  // General confidence guard: only synthesize 3D box / 2D frame members when axes are real calibrated dimensions
  // (not uncalibrated equal-float fallbacks like [2000, 700.7, 700.7] from a single-axis view)
  var isNearInt=function(v){return Math.abs(v-Math.round(v))<0.2};
  var nInt=(isNearInt(sx)?1:0)+(isNearInt(sy)?1:0)+(isNearInt(sh)?1:0);
  var dupFloat=(Math.abs(sx-sy)<0.5&&!isNearInt(sx))||(Math.abs(sy-sh)<0.5&&!isNearInt(sy))||(Math.abs(sx-sh)<0.5&&!isNearInt(sx));
  var nOrtho=(m.V&&m.V.ortho)?m.V.ortho.length:2;
  if(dupFloat||nInt<2)return null;

  if(nOrtho>=2&&nInt===3&&mn>=3.5*pw&&mx<=12*mn){
    // Oś pionowa silnika to Y = size[1] (układ three.js). Słupy biegną ciągiem i mają długość gabarytu Y.
    // Belki są docięte do lica słupa: długość = gabaryt osi − 2 × szerokość profilu.
    var Lx=Math.round(sx-2*pw);
    var Ly=Math.round(sy);
    var Lz=Math.round(sh-2*pw);
    if(Lx>pw&&Ly>pw&&Lz>pw){
      // Group equal lengths
      var map={};
      [[4,Lz],[4,Lx],[4,Ly]].forEach(function(pair){
        var k=String(pair[1]);
        map[k]=(map[k]||0)+pair[0];
      });
      Object.keys(map).sort(function(a,b){return Number(b)-Number(a)}).forEach(function(k){
        out.push({qty:map[k],len:Number(k),prof:profName,src:'gen2box3d'});
      });
    }
  } else if(nInt===3&&mn<3.5*pw&&mx>=4*pw){
    // Flat 2D frame (depth/thickness ~ 1 profile width): 2 outer rails + 2 inner cross-rails
    var sorted=dims.slice().sort(function(a,b){return b-a});
    var L1=Math.round(sorted[0]);
    var L2=Math.round(sorted[1]-2*pw);
    if(L1>pw&&L2>pw){
      out.push({qty:2,len:L1,prof:profName,src:'gen2box2d'});
      out.push({qty:2,len:L2,prof:profName,src:'gen2box2d'});
    }
  }

  if(out.length){
    m.membersList=out;
    // Also populate human-readable partsList on geo userData if currently a single uninformative summary line
    if(m.pick&&m.pick.geo&&m.pick.geo.userData){
      var curPl=m.pick.geo.userData.partsList;
      if(!Array.isArray(curPl)||curPl.length<=1){
        m.pick.geo.userData.partsList=out.map(function(e){return e.qty+' × profil '+e.prof+', dł. '+e.len+' mm'});
      }
    }
  }
  return out;
}

window.__gen2Core={isOn:isOn,cleanScaleOutliersGen2:cleanScaleOutliersGen2,snapAxesGen2:snapAxesGen2,parseOcrCutCallouts:parseOcrCutCallouts,detectFeaturesGen2:detectFeaturesGen2,extractMembersGen2:extractMembersGen2};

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
      if(m){/* snapAxesGen2 wyłączone: dociąganie osi z cc48410 psuło regresję Chrome */ detectFeaturesGen2(m);extractMembersGen2(m);}
    }catch(e){window.__gen2SnapErr=String(e)}
    return m;
  };
}
})();
