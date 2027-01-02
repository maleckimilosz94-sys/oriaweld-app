/* oria-254-gen3 #gen3 (domyślnie ON; wyłącznik #gen3=0 lub #def28=0):
   Ogólne poprawki silnika rozpoznawania (KROK 3):
   (a) assignDimLineAxesGen3: przypisywanie wymiaru do osi na podstawie zweryfikowanej
       zewnętrznej linii wymiarowej i jej zakończeń (strzałki / linie pomocnicze) w danym rzucie.
   (b) refineKindGen3: ogólna poprawa klasyfikacji rodzaju elementu (plate / rot / bent)
       na podstawie tekstu technicznego, wymiarów Ø/kątów i geometrii rzutów ortogonalnych.
   OFF (#gen3=0): plik nie instaluje żadnych opakowań funkcji. */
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
function isOn(){return defOn('gen3')}

function verifyOuterDimLine(grayData, W, H, ob, n, orient){
  if(!grayData||!(W>0)||!(H>0)||!ob||!n)return null;
  var thr=195;
  var dark=function(x,y){
    if(x<0||y<0||x>=W||y>=H)return false;
    return grayData[y*W+x]<thr;
  };
  var nx0=Math.floor((n.x||0)-6), nx1=Math.ceil((n.x||0)+(n.w||0)+6);
  var ny0=Math.floor((n.y||0)-6), ny1=Math.ceil((n.y||0)+(n.h||0)+6);
  var ncx=(n.x||0)+(n.w||0)/2, ncy=(n.y||0)+(n.h||0)/2;

  if(orient==='h'){
    var xStart=Math.max(0,Math.floor(ob.x-ob.w*0.08));
    var xEnd=Math.min(W-1,Math.ceil(ob.x+ob.w*1.08));
    var yLo=Math.max(0,Math.floor(ncy-32)), yHi=Math.min(H-1,Math.ceil(ncy+32));
    var best=null;
    for(var y=yLo;y<=yHi;y++){
      if(y>ob.y+6&&y<ob.y+ob.h-6)continue;
      var runStart=-1, bestL=-1, bestR=-1, gap=0;
      for(var x=xStart;x<=xEnd;x++){
        var isD=dark(x,y)||dark(x,y-1)||dark(x,y+1)||(x>=nx0&&x<=nx1&&y>=ny0-8&&y<=ny1+8);
        if(isD){
          if(runStart<0)runStart=x;
          gap=0;
        } else {
          if(runStart>=0){
            gap++;
            if(gap>5){
              var rEnd=x-gap;
              if(rEnd-runStart>bestR-bestL){bestL=runStart;bestR=rEnd;}
              runStart=-1;gap=0;
            }
          }
        }
      }
      if(runStart>=0){
        var rEnd=xEnd-gap;
        if(rEnd-runStart>bestR-bestL){bestL=runStart;bestR=rEnd;}
      }
      var span=bestR-bestL;
      if(span>=ob.w*0.84&&span<=ob.w*1.12){
        var errL=Math.abs(bestL-ob.x)/ob.w;
        var errR=Math.abs(bestR-(ob.x+ob.w))/ob.w;
        if(errL<=0.10&&errR<=0.10){
          var dir=(y<ob.y)?1:-1;
          var hasEnd=function(ex){
            var ext=0, arr=0;
            for(var dy=1;dy<=14;dy++){
              if(dark(ex,y+dir*dy)||dark(ex-1,y+dir*dy)||dark(ex+1,y+dir*dy))ext++;
            }
            for(var dx=0;dx<=8;dx++){
              var xx=ex+(ex<ncx?dx:-dx);
              if(dark(xx,y-2)||dark(xx,y+2)||dark(xx,y-3)||dark(xx,y+3))arr++;
            }
            return ext>=4||arr>=3;
          };
          if(hasEnd(bestL)&&hasEnd(bestR)){
            var sc=errL+errR+Math.abs(y-ncy)/120;
            if(!best||sc<best.sc)best={span:span,l:bestL,r:bestR,y:y,errL:errL,errR:errR,sc:sc};
          }
        }
      }
    }
    return best;
  } else {
    var yStart=Math.max(0,Math.floor(ob.y-ob.h*0.08));
    var yEnd=Math.min(H-1,Math.ceil(ob.y+ob.h*1.08));
    var xLo=Math.max(0,Math.floor(ncx-32)), xHi=Math.min(W-1,Math.ceil(ncx+32));
    var best=null;
    for(var x=xLo;x<=xHi;x++){
      if(x>ob.x+6&&x<ob.x+ob.w-6)continue;
      var runStart=-1, bestT=-1, bestB=-1, gap=0;
      for(var y=yStart;y<=yEnd;y++){
        var isD=dark(x,y)||dark(x-1,y)||dark(x+1,y)||(y>=ny0&&y<=ny1&&x>=nx0-8&&x<=nx1+8);
        if(isD){
          if(runStart<0)runStart=y;
          gap=0;
        } else {
          if(runStart>=0){
            gap++;
            if(gap>5){
              var rEnd=y-gap;
              if(rEnd-runStart>bestB-bestT){bestT=runStart;bestB=rEnd;}
              runStart=-1;gap=0;
            }
          }
        }
      }
      if(runStart>=0){
        var rEnd=yEnd-gap;
        if(rEnd-runStart>bestB-bestT){bestT=runStart;bestB=rEnd;}
      }
      var span=bestB-bestT;
      if(span>=ob.h*0.84&&span<=ob.h*1.12){
        var errT=Math.abs(bestT-ob.y)/ob.h;
        var errB=Math.abs(bestB-(ob.y+ob.h))/ob.h;
        if(errT<=0.10&&errB<=0.10){
          var dir=(x<ob.x)?1:-1;
          var hasEnd=function(ey){
            var ext=0, arr=0;
            for(var dx=1;dx<=14;dx++){
              if(dark(x+dir*dx,ey)||dark(x+dir*dx,ey-1)||dark(x+dir*dx,ey+1))ext++;
            }
            for(var dy=0;dy<=8;dy++){
              var yy=ey+(ey<ncy?dy:-dy);
              if(dark(x-2,yy)||dark(x+2,yy)||dark(x-3,yy)||dark(x+3,yy))arr++;
            }
            return ext>=4||arr>=3;
          };
          if(hasEnd(bestT)&&hasEnd(bestB)){
            var sc=errT+errB+Math.abs(x-ncx)/120;
            if(!best||sc<best.sc)best={span:span,t:bestT,b:bestB,x:x,errL:errT,errR:errB,sc:sc};
          }
        }
      }
    }
    return best;
  }
}

function getSheetGray(sheet){
  if(!sheet||!(sheet.width>0)||!(sheet.height>0))return null;
  var ctx=sheet.getContext('2d');
  if(!ctx)return null;
  var img=ctx.getImageData(0,0,sheet.width,sheet.height);
  var d=img.data, n=sheet.width*sheet.height;
  var g=new Uint8Array(n);
  for(var i=0;i<n;i++){
    var o=i*4;
    g[i]=(d[o]*77+d[o+1]*150+d[o+2]*29)>>8;
  }
  return {data:g,w:sheet.width,h:sheet.height};
}

function assignDimLineAxesGen3(m){
  if(!m||!Array.isArray(m.size)||m.size.length!==3)return null;
  if(!m.info||!m.info.sheet||!m.V||!Array.isArray(m.V.ortho)||!m.V.ortho.length)return null;
  if(m.kind==='mixed')return null;
  var nums=m.nums||[];
  if(!nums.length)return null;

  var gray=getSheetGray(m.info.sheet);
  if(!gray)return null;

  var isRot=(m.kind==='rot');
  var views=m.V.ortho.filter(function(v){return v&&v.ob&&!v.iso&&!v.detail&&v.ob.w>=20&&v.ob.h>=20});
  if(!views.length)return null;

  var verified=[];
  for(var vi=0;vi<views.length;vi++){
    var v=views[vi], ob=v.ob;
    var bandH=Math.max(100, ob.h*0.50);
    var bandW=Math.max(100, ob.w*0.50);
    for(var ni=0;ni<nums.length;ni++){
      var n=nums[ni];
      if(!n||!n.p||n.p.tol||!(n.p.value>2)||n.p.value>25000)continue;
      var pfx=String(n.p.prefix||'').toUpperCase();
      if(pfx==='R'||pfx==='M')continue;
      if((pfx==='Ø'||pfx==='Φ')&&!isRot)continue;
      var cx=(n.x||0)+(n.w||0)/2, cy=(n.y||0)+(n.h||0)/2;

      if(!n.vert&&cx>=ob.x+ob.w*0.12&&cx<=ob.x+ob.w*0.88&&
         ((cy>=ob.y-bandH&&cy<=ob.y+12)||(cy>=ob.y+ob.h-12&&cy<=ob.y+ob.h+bandH))){
        var lh=verifyOuterDimLine(gray.data,gray.w,gray.h,ob,n,'h');
        if(lh){
          verified.push({line:lh,v:v,orient:'h',val:n.p.value,span:ob.w,lineSpan:lh.span,k:n.p.value/ob.w,errL:lh.errL,errR:lh.errR,sc:lh.sc});
        }
      }
      if(cy>=ob.y+ob.h*0.12&&cy<=ob.y+ob.h*0.88&&
         ((cx>=ob.x-bandW&&cx<=ob.x+12)||(cx>=ob.x+ob.w-12&&cx<=ob.x+ob.w+bandW))){
        var lv=verifyOuterDimLine(gray.data,gray.w,gray.h,ob,n,'v');
        if(lv){
          verified.push({line:lv,v:v,orient:'v',val:n.p.value,span:ob.h,lineSpan:lv.span,k:n.p.value/ob.h,errL:lv.errL,errR:lv.errR,sc:lv.sc});
        }
      }
    }
  }
  if(!verified.length)return null;

  // Linia lezaca wewnatrz innego rzutu (lub na jego krawedzi) nalezy do tego rzutu:
  // nie moze sluzyc jako zewnetrzna linia wymiarowa sasiedniego rzutu.
  verified=verified.filter(function(it){
    if(!it.line)return true;
    for(var j=0;j<views.length;j++){
      var other=views[j];
      if(other===it.v)continue;
      var b=other.ob;
      if(it.orient==='h'){
        var yy=it.line.y;
        var ov=Math.min(it.line.r,b.x+b.w)-Math.max(it.line.l,b.x);
        if(yy>=b.y-2&&yy<=b.y+b.h+2&&ov>=it.lineSpan*0.5)return false;
      }else{
        var xx=it.line.x;
        var ov2=Math.min(it.line.b,b.y+b.h)-Math.max(it.line.t,b.y);
        if(xx>=b.x-2&&xx<=b.x+b.w+2&&ov2>=it.lineSpan*0.5)return false;
      }
    }
    return true;
  });
  if(!verified.length)return null;

  var perVO={};
  for(var i=0;i<verified.length;i++){
    var it=verified[i];
    var key=views.indexOf(it.v)+'_'+it.orient;
    if(!perVO[key]||it.sc<perVO[key].sc)perVO[key]=it;
  }
  var clean=Object.values(perVO);

  var kCons=null;
  if(clean.length>=2){
    var bestCluster=[];
    for(var i=0;i<clean.length;i++){
      var cl=clean.filter(function(x){return Math.abs(x.k-clean[i].k)/clean[i].k<=0.05});
      if(cl.length>bestCluster.length)bestCluster=cl;
    }
    if(bestCluster.length>=2){
      var ks=bestCluster.map(function(x){return x.k}).sort(function(a,b){return a-b});
      kCons=ks[Math.floor(ks.length/2)];
      clean=bestCluster;
    }
  }

  var lowConf=(!m.scaleConf||m.scaleConf==='niska'||m.scaleConf==='brak'||m.scaleConf==='domyślna');
  if(!kCons&&lowConf&&clean.length===1){
    var only=clean[0];
    if(only.errL<=0.06&&only.errR<=0.06&&only.lineSpan>=only.span*0.88){
      kCons=only.k;
    }
  }

  var curK=m.mmpx>0?m.mmpx:0;
  var newSize=m.size.slice();
  var oldSize=m.size.slice();
  var changed=false;

  if(kCons>0&&curK>0){
    var ratio=kCons/curK;
    if(ratio>=0.25&&ratio<=4.0&&Math.abs(ratio-1)>0.015&&m.scaleConf!=='wysoka'){
      newSize[0]*=ratio; newSize[1]*=ratio; newSize[2]*=ratio;
      m.mmpx=kCons;
      curK=kCons;
      changed=true;
    }
  }

  var usedAx={};
  for(var i=0;i<clean.length;i++){
    var it=clean[i];
    if(curK>0&&Math.abs(it.k-curK)/curK>0.10)continue;
    var est=it.span*(curK||it.k);
    var bestAx=-1, bestErr=1e9;
    for(var ax=0;ax<3;ax++){
      if(usedAx[ax])continue;
      var err=Math.abs(newSize[ax]-est)/Math.max(1,newSize[ax]);
      var valErr=Math.abs(newSize[ax]-it.val)/Math.max(1,newSize[ax]);
      if(err<=0.10&&valErr<=0.10&&valErr<bestErr){bestErr=valErr;bestAx=ax;}
    }
    if(bestAx>=0){
      usedAx[bestAx]=1;
      if(Math.abs(newSize[bestAx]-it.val)/Math.max(1,it.val)>0.004){
        newSize[bestAx]=it.val;
        changed=true;
      }
    }
  }

  if(!changed)return null;
  var fx=newSize[0]/oldSize[0], fy=newSize[1]/oldSize[1], fz=newSize[2]/oldSize[2];
  m.size=newSize;
  if(m.geo&&m.geo.scale&&typeof m.geo.scale.set==='function'){
    m.geo.scale.set(m.geo.scale.x*fx, m.geo.scale.y*fy, m.geo.scale.z*fz);
  }
  m.__gen3Axes={old:oldSize.map(function(v){return Math.round(v*10)/10}),now:newSize.map(function(v){return Math.round(v*10)/10}),nLines:clean.length};
  return m.__gen3Axes;
}

// (b) General kind refinement based on CAD text cues, Ø/angle dimensions, profile, and ortho view proportions.
function refineKindGen3(m){
  if(!m||!m.kind)return null;
  // Never touch manual overrides or protected multi-body / pipe kinds
  if(m.p2||m.certoLow||m.b2e||m.kind==='mixed'||m.kind==='pipe'||m.kindAlias==='mixpp')return null;
  if((m.kindWhy||[]).indexOf('wybrane ręcznie')>=0)return null;

  var T=String(m.allText||'').toUpperCase().replace(/\s+/g,' ');
  var sc=m.kindScores||{};
  var sz=Array.isArray(m.size)&&m.size.length===3?m.size.slice().sort(function(a,b){return a-b}):[0,0,0];
  var thinRatio=(sz[2]>0)?(sz[0]/sz[2]):1;

  // Profile check: structural profile (RHS/SHS/L/IPE/HEA/HEB/UNP/UPN) vs sheet metal (BL)
  var pTxt=String(m.profRaw&&(m.profRaw.name||m.profRaw.src||m.profRaw)||'').toUpperCase();
  var pKind=String(m.parsedProf&&m.parsedProf.k||'').toLowerCase();
  var hasStructProf=/^(rhs|shs|l|ipe|hea|heb|unp|upn|c|u)$/.test(pKind)||
    /\b(RHS|SHS|IPE|HEA|HEB|UNP|UPN|SQUARE\s+TUBE|RECTANGULAR\s+TUBE|L-?ANGLE|KĄTOWNIK|KATOWNIK)\b/.test(T+' '+pTxt);
  var hasBL=(pKind==='bl')||/\bBL\s?\d+(?:[.,]\d)?\b/.test(T+' '+pTxt)||
    /\b\d{1,2}(?:[.,]\d)?\s?MM\s+(?:S\d{3}|DC0\d|STAL|STEEL|STAHL|ALU|PLATE|SHEET)\b/.test(T);

  var hasElbow=/\b(ELBOW|KOLANO|KRÜMMER|ROHRBOGEN)\b/.test(T);
  if(hasElbow)return null;

  var hasFrameTxt=/\b(?:MAIN|SIDE|TOP|BASE|UPPER|LOWER|PLATE|BOTTOM)\s+FRAME\b|\bRAMA\b|\bRAHMEN\b|\bFRAME\b/.test(T);
  var hasBendTxt=/\b(BEND|BENT|BENDING|GIĘT|GIET|GIĘC|GIEC|ABKANT|KANTUNG|BIEG|FOLDED|K-?FACTOR|DEVELOPED\s+LENGTH|ROZWINIĘC|ROZWINIEC)\b/.test(T);
  var hasRotTxt=/\b(SHAFT|WAŁ|WAL|WELLE|SPINDLE|WRZECIONO|FLANGE|KOŁNIERZ|KOLNIERZ|FLANSCH|BUSHING|TULEJ[AK]|BUCHSE|SPACER|DYSTANS|PULLEY|RING|PIERŚCIEŃ|PIERSCIEN|TURNED|TOCZON|LATHE|AXLE|OŚKA)\b/.test(T);
  var hasPlateTxt=/\b(LASER[\s-]?CUT\s?PART(?!S)|PLATE|BLACHA|BLECH|SHEET|PLYWOOD|SKLEJKA|SPERRHOLZ|GUSSET|WASHER|PODKŁADKA|PODKLADKA|WINDOW|COVER|SLOT|SHIM|INSULATION)\b/.test(T);

  // Check angle dimensions (bend indicators) and Ø dimensions (rotational indicators)
  var nums=m.nums||[];
  var hasBendAngle=false;
  var diams=[];
  for(var i=0;i<nums.length;i++){
    var n=nums[i];
    if(!n||!n.p)continue;
    var raw=String(n.raw||n.txt||'');
    if(/°/.test(raw)&&(n.p.value===90||n.p.value===45||n.p.value===135||n.p.value===60||n.p.value===30))hasBendAngle=true;
    var pfx=String(n.p.prefix||'').toUpperCase();
    if((pfx==='Ø'||pfx==='Φ')&&n.p.value>0)diams.push(n.p.value);
  }
  var hasBendEvidence=hasBendTxt||hasBendAngle||((sc.bent||0)>=1.8);

  // Ortho view aspect ratios
  var views=(m.V&&Array.isArray(m.V.ortho))?m.V.ortho.filter(function(v){return v&&v.ob&&!v.iso&&!v.detail&&v.ob.w>10&&v.ob.h>10}):[];
  var hasThinView=false, hasFlatView=false;
  for(var vi=0;vi<views.length;vi++){
    var ar=Math.min(views[vi].ob.w,views[vi].ob.h)/Math.max(views[vi].ob.w,views[vi].ob.h);
    if(ar<=0.16)hasThinView=true;
    if(ar>=0.35)hasFlatView=true;
  }

  var oldKind=m.kind;
  var newKind=null, reason=null;

  // Rule 1: Rotational parts (shaft / flange / spacer / bushing / ring)
  if((oldKind==='solid'&&(sc.solid||0)<=0.95)||(oldKind==='bent'&&!hasBL&&!hasBendTxt&&!hasBendAngle&&(sc.bent||0)<=1.5)){
    if(!hasStructProf&&!hasFrameTxt&&!hasBendTxt){
      var maxD=diams.length?Math.max.apply(null,diams):0;
      var bigDiam=(diams.length>=2&&sz[2]>0&&(maxD>=sz[2]*0.65||(sz[2]/Math.max(1,sz[1])>=2.2&&maxD>=sz[1]*0.65)));
      if(hasRotTxt||bigDiam){
        newKind='rot';
        reason=hasRotTxt?'gen3: tekst części obrotowej':'gen3: wymiary Ø główne';
      }
    }
  }

  // Rule 2: Flat plate (sheet/laser-cut/mounting plate without bends or structural profile)
  if(!newKind&&!hasStructProf&&!hasFrameTxt){
    var weakSolid=(oldKind==='solid'&&(sc.solid||0)<=0.95&&(sc.frame||0)<0.5&&(sc.rot||0)<0.5);
    var bentByA3A4b=/A3\/A4b/.test(((m.kindWhy||[]).join(' '))+' '+String((m.pick&&m.pick.name)||''));
    var weakBentNoBend=(oldKind==='bent'&&!hasBendEvidence&&!hasRotTxt&&!bentByA3A4b);
    var thinFakeFrame=(oldKind==='frame'&&!hasStructProf&&!hasFrameTxt&&thinRatio<=0.08&&sz[0]>0&&sz[0]<=12);
    if(weakSolid||weakBentNoBend||thinFakeFrame){
      if(hasPlateTxt&&!hasBendEvidence){
        newKind='plate';
        reason='gen3: tekst płyty/blachy bez gięć';
      } else if(hasBL&&!hasBendEvidence){
        newKind='plate';
        reason='gen3: grubość blachy BL bez gięć';
      } else if(thinFakeFrame){
        newKind='plate';
        reason='gen3: cienka płyta bez profilu ramy';
      } else if(weakSolid&&hasThinView&&hasFlatView&&!hasBendEvidence&&!hasRotTxt){
        newKind='plate';
        reason='gen3: płaska geometria (rzut cienki + czołowy)';
      }
    }
  }

  // Rule 3: Bent sheet metal when stuck in weak solid fallback with explicit bend cues
  if(!newKind&&oldKind==='solid'&&(sc.solid||0)<=0.95&&!hasStructProf&&!hasFrameTxt&&!hasRotTxt){
    if(hasBendTxt||(hasBL&&hasBendAngle)){
      newKind='bent';
      reason='gen3: tekst/kąty gięcia blachy';
    }
  }

  if(!newKind||newKind===oldKind)return null;
  m.kindFrom=oldKind;
  m.kind=newKind;
  m.kindWhy=(m.kindWhy||[]).concat([reason]);
  m.__gen3Kind={old:oldKind,now:newKind,reason:reason};
  return m.__gen3Kind;
}


// (c) Pozycje otworow liczone od obrysu czesci, nie od ramki rzutu v.ob (ramka obejmuje margines i linie).
// Nie dodaje ani nie usuwa cech: przesuwa tylko istniejace pozycje CV o margines miedzy ramka rzutu a obrysem czesci.
function partOutlineInView(cv, sheet, v, ocrBoxes){
  var b=v.ob;
  var x0=Math.max(0,Math.round(b.x)), y0=Math.max(0,Math.round(b.y));
  var w=Math.min(sheet.width-x0, Math.round(b.w)), h=Math.min(sheet.height-y0, Math.round(b.h));
  if(w<24||h<24)return null;
  var c=document.createElement('canvas');c.width=w;c.height=h;
  c.getContext('2d').drawImage(sheet,x0,y0,w,h,0,0,w,h);
  var src=cv.imread(c), g=new cv.Mat(), mk=new cv.Mat();
  cv.cvtColor(src,g,cv.COLOR_RGBA2GRAY);
  cv.threshold(g,mk,185,255,cv.THRESH_BINARY_INV);
  if(Array.isArray(ocrBoxes)){
    for(var bi=0;bi<ocrBoxes.length;bi++){
      var obx=ocrBoxes[bi]; if(!obx)continue;
      var rx0=Math.floor(obx.x-x0-2), ry0=Math.floor(obx.y-y0-2);
      var rx1=Math.ceil(obx.x+(obx.w||0)-x0+2), ry1=Math.ceil(obx.y+(obx.h||0)-y0+2);
      if(rx1<=0||ry1<=0||rx0>=w||ry0>=h)continue;
      cv.rectangle(mk,new cv.Point(Math.max(0,rx0),Math.max(0,ry0)),new cv.Point(Math.min(w-1,rx1),Math.min(h-1,ry1)),new cv.Scalar(0),-1);
    }
  }
  // Domkniecie przerw w obrysie (linie przerywane, przerwy na strzalki)
  var ker=cv.getStructuringElement(cv.MORPH_RECT,new cv.Size(3,3));
  cv.dilate(mk,mk,ker); ker.delete();
  var cs=new cv.MatVector(), hi=new cv.Mat();
  cv.findContours(mk,cs,hi,cv.RETR_EXTERNAL,cv.CHAIN_APPROX_SIMPLE);
  // Najwiekszy kontur, ktorego ramka nie dotyka brzegu wycinka (linie wymiarowe poza czescia zwykle dochodza do brzegu ramki rzutu lub sa osobne)
  var best=null, bestA=0, all=null, allA=0;
  for(var i=0;i<cs.size();i++){
    var r=cv.boundingRect(cs.get(i)), a=r.width*r.height;
    if(a>allA){allA=a;all=r;}
    var touches=(r.x<=1)||(r.y<=1)||(r.x+r.width>=w-1)||(r.y+r.height>=h-1);
    if(!touches&&a>bestA){bestA=a;best=r;}
  }
  var pick=all;
  if(best&&all&&bestA>=allA*0.6)pick=best;
  var out=null;
  if(pick&&pick.width>=w*0.45&&pick.height>=h*0.45){
    out={x0:x0+pick.x,y0:y0+pick.y,x1:x0+pick.x+pick.width,y1:y0+pick.y+pick.height,vw:w,vh:h};
  }
  src.delete();g.delete();mk.delete();cs.delete();hi.delete();
  return out;
}

function reoriginFeaturesGen3(m){
  if(!m||!m.info||!(m.mmpx>0)||!Array.isArray(m.features))return null;
  var cv=m.info.cv||window.cv, sh=m.info.sheet;
  if(!cv||!sh)return null;
  var views=((m.V&&m.V.ortho)||[]).filter(function(v){return v&&v.ob&&!v.iso&&!v.detail});
  if(!views.length)return null;
  var boxes=m.info.allBoxes||[];
  var k=m.mmpx, cache={}, moved=0, log=[];
  for(var i=0;i<m.features.length;i++){
    var f=m.features[i];
    if(!f||f.cxPx==null||f.cyPx==null||f.x==null||f.y==null)continue;
    var vi=-1;
    for(var j=0;j<views.length;j++){
      var b=views[j].ob;
      if(f.cxPx>=b.x&&f.cxPx<=b.x+b.w&&f.cyPx>=b.y&&f.cyPx<=b.y+b.h){vi=j;break;}
    }
    if(vi<0)continue;
    if(!(vi in cache)){try{cache[vi]=partOutlineInView(cv,sh,views[vi],boxes);}catch(e){cache[vi]=null;}}
    var p=cache[vi]; if(!p)continue;
    var b2=views[vi].ob;
    var nx=(f.cxPx-p.x0)*k, ny=(p.y1-f.cyPx)*k;
    var dx=nx-f.x, dy=ny-f.y;
    // Margines musi byc niewielki wzgledem rzutu; duzy skok oznacza zly kontur.
    if(Math.abs(dx)>0.25*b2.w*k||Math.abs(dy)>0.25*b2.h*k)continue;
    if(nx< -1||ny< -1)continue;
    if(Math.abs(dx)<0.3&&Math.abs(dy)<0.3)continue;
    log.push([+f.x.toFixed(1),+f.y.toFixed(1),+nx.toFixed(1),+ny.toFixed(1)]);
    f.x=Math.max(0,nx); f.y=Math.max(0,ny); f.src=(f.src||'')+'+g3org';
    moved++;
  }
  if(!moved)return null;
  m.__gen3Origin={moved:moved,log:log};
  return m.__gen3Origin;
}

window.__gen3Core={
  isOn:isOn,
  verifyOuterDimLine:verifyOuterDimLine,
  assignDimLineAxesGen3:assignDimLineAxesGen3,
  refineKindGen3:refineKindGen3,
  reoriginFeaturesGen3:reoriginFeaturesGen3
};

if(!isOn())return;

var _origAnalyze3=window.analyze;
if(typeof _origAnalyze3==='function'){
  window.analyze=function(info){
    var m=_origAnalyze3.apply(this,arguments);
    try{
      if(m){
        refineKindGen3(m);
        assignDimLineAxesGen3(m);
        reoriginFeaturesGen3(m);
      }
    }catch(e){window.__gen3Err=String(e)}
    return m;
  };
}
})();
