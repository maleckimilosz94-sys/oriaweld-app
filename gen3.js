/* oria-254-gen3 #gen3 (domyślnie ON; wyłącznik #gen3=0 lub #def28=0):
   Ogólne poprawki silnika rozpoznawania (KROK 3):
   (a) assignDimLineAxesGen3: przypisywanie wymiaru do osi na podstawie zweryfikowanej
       zewnętrznej linii wymiarowej i jej zakończeń (strzałki / linie pomocnicze) w danym rzucie.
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
          verified.push({v:v,orient:'h',val:n.p.value,span:ob.w,lineSpan:lh.span,k:n.p.value/ob.w,errL:lh.errL,errR:lh.errR,sc:lh.sc});
        }
      }
      if(cy>=ob.y+ob.h*0.12&&cy<=ob.y+ob.h*0.88&&
         ((cx>=ob.x-bandW&&cx<=ob.x+12)||(cx>=ob.x+ob.w-12&&cx<=ob.x+ob.w+bandW))){
        var lv=verifyOuterDimLine(gray.data,gray.w,gray.h,ob,n,'v');
        if(lv){
          verified.push({v:v,orient:'v',val:n.p.value,span:ob.h,lineSpan:lv.span,k:n.p.value/ob.h,errL:lv.errL,errR:lv.errR,sc:lv.sc});
        }
      }
    }
  }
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

  // Fallback rescue: if scale had low/no confidence and we have a tightly aligned outer dim line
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

window.__gen3Core={isOn:isOn,verifyOuterDimLine:verifyOuterDimLine,assignDimLineAxesGen3:assignDimLineAxesGen3};

if(!isOn())return;

var _origAnalyze3=window.analyze;
if(typeof _origAnalyze3==='function'){
  window.analyze=function(info){
    var m=_origAnalyze3.apply(this,arguments);
    try{
      if(m){assignDimLineAxesGen3(m);}
    }catch(e){window.__gen3Err=String(e)}
    return m;
  };
}
})();
