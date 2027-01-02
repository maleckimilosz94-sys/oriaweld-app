/* oria-252-gen1 #gen1 (domyślnie ON; wyłącznik #gen1=0 lub #def28=0):
   Ogólne poprawki silnika rozpoznawania (Klasa 1 + Klasa 2 z pomiaru bazy 9b17880):
   1) filterMetaNums: filtr liczb pozawymiarowych przed wyznaczaniem skali (normy ISO/DIN/EN/PN/ASTM/ASME/ANSI + sąsiedni token,
      strefa tabliczki rysunkowej, skale 1:N, daty/lata, masy z kg/g, gatunki stali S235/S355/C45, kody rysunków, izolowane outliery).
   2) parseProfGen1: tokenowy parser profilu i grubości blachy bez sklejania sąsiednich słów (naprawia m.in. RHS 40x40x3 + 04 → RHS40x40x304),
      obsługuje Square tube / Rectangular tube / RHS / SHS / L angle / IPE-HEA-HEB-UPN / rura ØDxT / grubość blachy t=X i X mm steel,
      z walidacją grubości ścianki (t <= 0.45 * min(a,b)).
   OFF (#gen1=0): plik nie instaluje żadnych opakowań funkcji. */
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
function isOn(){return defOn('gen1')}

var STD_KW=/^(?:ISO|DIN|EN|PN|PN-EN|ASTM|ASME|ANSI|JIS|BS|GOST|CSN|SN|UNI|NF)$/i;
var STD_INLINE=/(?:^|[^A-Z])(?:ISO|DIN|EN|PN|ASTM|ASME|ANSI|JIS|BS)\s*[-]?\s*\d{3,5}/i;
var TB_KW=/\b(?:SCALE|SKALA|DATE|DATA|WEIGHT|MASA|MATERIAL|MATERIA[ŁL]|DRAWING|RYSUNEK|SHEET|ARKUSZ|UNITS|PROJECTION|TOLERANCE|TOLERANCJ|GENERAL|REV|RELEASE|DESCRIPTION|NAZWA|DOC\.?\s*TYPE)\b/i;
var UNIT_MASS=/^(?:KG|G|LB|LBS|GRAM|KGS)$/i;
var STEEL_GRADE=/^(?:S\s?(?:235|275|355|420|460)|C\s?(?:45|35|20)|AISI|DC0[1-4]|DX51|1\.4\d{3}|304L?|316L?)$/i;

function sameLineNear(a,b,maxGapMul){
  if(!a||!b)return false;
  var ay=a.y+(a.h||12)/2, by=b.y+(b.h||12)/2;
  var mh=Math.max(a.h||12,b.h||12,10);
  if(Math.abs(ay-by)>mh*1.1)return false;
  var gap=Math.max(b.x-(a.x+(a.w||0)), a.x-(b.x+(b.w||0)));
  return gap>=-mh*0.5 && gap<=mh*(maxGapMul||4.0);
}

function detectTitleZone(allBoxes,tbBox,W,H){
  if(tbBox&&tbBox.w>20&&tbBox.h>20){
    return {x:tbBox.x-6,y:tbBox.y-6,x2:tbBox.x+tbBox.w+6,y2:tbBox.y+tbBox.h+6};
  }
  if(!allBoxes||!allBoxes.length||!(W>0)||!(H>0))return null;
  var br=allBoxes.filter(function(b){return b&&b.x>W*0.52&&b.y>H*0.72});
  var kwHits=0;
  br.forEach(function(b){if(TB_KW.test(String(b.text||'')))kwHits++});
  if(kwHits>=2){
    var x0=W,y0=H,x1=0,y1=0;
    br.forEach(function(b){
      if(b.x<x0)x0=b.x; if(b.y<y0)y0=b.y;
      if(b.x+(b.w||0)>x1)x1=b.x+(b.w||0);
      if(b.y+(b.h||0)>y1)y1=b.y+(b.h||0);
    });
    return {x:Math.max(W*0.50,x0-10),y:Math.max(H*0.70,y0-10),x2:Math.min(W,x1+10),y2:Math.min(H,y1+10)};
  }
  return null;
}

function filterMetaNums(nums,allBoxes,res,V,sheetW,sheetH){
  if(!Array.isArray(nums)||!nums.length)return {nums:nums||[],dropped:[]};
  var boxes=Array.isArray(allBoxes)?allBoxes:[];
  var W=sheetW||(res&&res.sheetBox&&res.sheetBox.w)||0;
  var H=sheetH||(res&&res.sheetBox&&res.sheetBox.h)||0;
  var tbZone=detectTitleZone(boxes,res&&res.titleBlockBox,W,H);
  var stdBoxes=boxes.filter(function(b){return b&&STD_KW.test(String(b.text||'').trim())});
  var massBoxes=boxes.filter(function(b){return b&&UNIT_MASS.test(String(b.text||'').trim())});
  var scaleBoxes=boxes.filter(function(b){return b&&/^(?:SCALE|SKALA|MA[Sß]STAB|1\s*:\s*\d+|\d+\s*:\s*1)$/i.test(String(b.text||'').trim())});
  var views=(V&&V.ortho||[]).filter(function(v){return v&&v.ob&&!v.iso&&!v.detail});

  var kept=[],dropped=[];
  for(var i=0;i<nums.length;i++){
    var n=nums[i];
    if(!n||n.manual){kept.push(n);continue;}
    var t=String(n.text||'').trim();
    var v=n.p&&n.p.value;
    var reason=null;

    // 1. Inside detected title block zone
    if(tbZone&&n.x>=tbZone.x&&n.y>=tbZone.y&&n.x+(n.w||0)<=tbZone.x2&&n.y+(n.h||0)<=tbZone.y2){
      reason='titleBlock';
    }
    // 2. Inline engineering standard (ISO 2768-m, DIN 2768, EN 10025, etc.)
    if(!reason&&STD_INLINE.test(t))reason='stdInline';
    // 3. Token like 2768-m / 2768-mK / 10025-2 / 00001-A (4-5 digits + dash + letters/digits)
    if(!reason&&/^\d{4,5}-[A-Za-z0-9]+$/.test(t))reason='codeHyphen';
    // 4. Number immediately adjacent to ISO/DIN/EN/PN/ASTM/ASME/ANSI keyword
    if(!reason&&v>=100){
      for(var j=0;j<stdBoxes.length;j++){
        if(sameLineNear(stdBoxes[j],n,4.5)){reason='stdAdj';break;}
      }
    }
    // 5. Drawing scale ratio like 1:8, 1:5, 1:10 or adjacent to SCALE
    if(!reason&&/^\d+\s*:\s*\d+$/.test(t))reason='scaleRatio';
    if(!reason&&v<=50){
      for(var j=0;j<scaleBoxes.length;j++){
        if(sameLineNear(scaleBoxes[j],n,3.0)){reason='scaleAdj';break;}
      }
    }
    // 6. Date / year (11/2019, 2026-12-08, or 1990..2035 with slash/dot/dash)
    if(!reason&&(/\b\d{1,2}\/\d{4}\b/.test(t)||/\b(?:19|20)\d{2}[-/.]\d{1,2}\b/.test(t)))reason='date';
    // 7. Mass value (adjacent to kg / g / lb)
    if(!reason&&!n.p.prefix){
      for(var j=0;j<massBoxes.length;j++){
        var mb=massBoxes[j];
        if(sameLineNear(n,mb,2.5)&&mb.x>=n.x){reason='massAdj';break;}
      }
    }
    // 8. Steel grade token (S235, S355, C45, 304L, etc.)
    if(!reason&&STEEL_GRADE.test(t))reason='steelGrade';
    // 9. Drawing number / part code with leading zeros (00001, 00001-A)
    if(!reason&&/^0{2,}\d/.test(t))reason='leadingZeros';

    if(reason)dropped.push({n:n,reason:reason});
    else kept.push(n);
  }

  // 10. Isolated extreme outlier far from all ortho views (e.g. stray OCR number in sheet margin > 4x 2nd largest)
  if(kept.length>=4&&views.length>=1){
    var vals=kept.map(function(n){return n.p&&n.p.value||0}).filter(function(v){return v>0}).sort(function(a,b){return b-a});
    var uniq=[];vals.forEach(function(v){if(!uniq.length||Math.abs(v-uniq[uniq.length-1])/Math.max(1,v)>0.02)uniq.push(v)});
    if(uniq.length>=3&&uniq[0]>uniq[1]*4.0){
      var topV=uniq[0];
      kept=kept.filter(function(n){
        if(!n.p||Math.abs(n.p.value-topV)/topV>0.02)return true;
        var cx=n.x+(n.w||0)/2, cy=n.y+(n.h||0)/2;
        var nearV=views.some(function(v){
          var o=v.ob, mg=Math.max(o.w,o.h)*0.45;
          return cx>=o.x-mg&&cx<=o.x+o.w+mg&&cy>=o.y-mg&&cy<=o.y+o.h+mg;
        });
        if(!nearV){dropped.push({n:n,reason:'farOutlier'});return false;}
        return true;
      });
    }
  }

  if(kept.length<1&&nums.length>0)return {nums:nums,dropped:[]};
  return {nums:kept,dropped:dropped};
}

function parseProfGen1(t,isPlate){
  var raw=String(t||'');
  if(!raw.trim())return null;
  var norm=raw.toUpperCase()
    .replace(/[×✕✖]/g,'X')
    .replace(/,/g,'.')
    .replace(/\s+/g,' ')
    .trim();

  // Fix split OCR profile like "120x 20x60x3 RHS" -> "120x60x3 RHS"
  norm=norm.replace(/\b(\d{2,3})\s*X\s+\d{1,2}\s*X\s*(\d{2,3})\s*X\s*(\d+(?:\.\d+)?)\s*(RHS|SHS)\b/g,function(all,a,b,th,kw){
    return a+'X'+b+'X'+th+' '+kw;
  });

  var m;
  // 1. Standard structural sections (word-boundary guarded): IPE/HEA/HEB/UPN/UNP
  if((m=/\b(IPE|HEA|HEB|UPN|UNP)\s*(\d{2,3})\b/.exec(norm))){
    var fam=m[1]==='UNP'?'UPN':m[1], num=+m[2];
    if(num>=80&&num<=600){
      var secD=(typeof SEC!=='undefined'&&SEC[fam])?SEC[fam][num]||null:null;
      return {k:'sec',fam:fam,n:num,d:secD,txt:fam+num};
    }
  }

  // 2. Angle profile: L angle 20 x 20 x 3, L 30x30x3, Kątownik 40x40x4
  if((m=/\b(?:L\s*(?:ANGLE|PROFIL|PROFILE)?|K[ĄA]TOWNIK)\s*(\d{2,3})\s*[X*]\s*(\d{2,3})(?:\s*[X*]\s*(\d+(?:\.\d+)?))?\b/.exec(norm))){
    var la=+m[1], lb=+m[2], lt=m[3]?parseFloat(m[3]):null;
    if(la>=10&&la<=300&&lb>=10&&lb<=300&&(!lt||lt<=0.45*Math.min(la,lb))){
      return {k:'L',a:la,b:lb,t:lt||3,txt:'L'+la+'x'+lb+(lt?'x'+lt:'')};
    }
  }

  // 3. RHS / SHS / Square tube / Rectangular tube (prefix or suffix keyword)
  var rhsRe1=/\b(RHS|SHS|PROFIL|KWADRAT|SQUARE\s+TUBE|RECTANGULAR\s+TUBE|HOLLOW\s+SECTION)\s*(\d{2,3})\s*[X*]\s*(\d{2,3})\s*[X*]\s*(\d+(?:\.\d+)?)\b/;
  var rhsRe2=/\b(\d{2,3})\s*[X*]\s*(\d{2,3})\s*[X*]\s*(\d+(?:\.\d+)?)\s*(RHS|SHS|SQUARE\s+TUBE|RECTANGULAR\s+TUBE)\b/;
  var m1=rhsRe1.exec(norm), m2=rhsRe2.exec(norm);
  if(m1||m2){
    var a=m1?+m1[2]:+m2[1], b=m1?+m1[3]:+m2[2], th=parseFloat(m1?m1[4]:m2[3]);
    if(a>=15&&a<=500&&b>=15&&b<=500&&th>=0.8&&th<=0.45*Math.min(a,b)){
      var kw=(m1?m1[1]:m2[4]);
      var pfx=/SHS|SQUARE/.test(kw)?'SHS':'RHS';
      return {k:'rhs',a:a,b:b,t:th,txt:pfx+a+'x'+b+'x'+th};
    }
  }

  // 4. Generic A x B x T without keyword (only if NOT plate/sheet and valid hollow section proportions)
  if(!isPlate&&!/\bBL\b|\bSHEET\b|\bPLATE\b|\bBLACH/.test(norm)){
    var re3=/\b(\d{2,3})\s*[X*]\s*(\d{2,3})\s*[X*]\s*(\d+(?:\.\d+)?)\b/g;
    while((m=re3.exec(norm))){
      var ga=+m[1], gb=+m[2], gt=parseFloat(m[3]);
      if(ga>=20&&ga<=300&&gb>=20&&gb<=300&&gt>=1.5&&gt<=20&&gt<=0.35*Math.min(ga,gb)){
        return {k:'rhs',a:ga,b:gb,t:gt,txt:(ga===gb?'SHS':'RHS')+ga+'x'+gb+'x'+gt};
      }
    }
  }

  // 5. Pipe / circular tube: requires RURA/PIPE/TUBE/CHS keyword OR explicit ØDxT wall thickness
  if((m=/\b(?:RUR[AYE]?|PIPE|CHS|TUBE)\s*[ØΦ@D]?\s*(\d+(?:\.\d+)?)\s*[X*]\s*(\d+(?:\.\d+)?)\b/.exec(norm))||
     (m=/[ØΦ@]\s*(\d+(?:\.\d+)?)\s*[X*]\s*(\d+(?:\.\d+)?)\b/.exec(norm))){
    var pd=parseFloat(m[1]), pt=parseFloat(m[2]);
    if(pd>=10&&pd<=1000&&pt>=0.8&&pt<=0.45*pd){
      return {k:'tube',d:pd,t:pt,txt:'ø'+pd+'x'+pt};
    }
  }

  // 6. Sheet / plate thickness: BL4*100, t=3, t=1.5, 6mm S355, 0.5 mm thick steel sheet
  if((m=/\bBL\s*(\d+(?:\.\d+)?)\s*[X*]\s*(\d+(?:\.\d+)?)\b/.exec(norm))){
    return {k:'bl',t:parseFloat(m[1]),b:parseFloat(m[2]),txt:'BL'+m[1]+'*'+m[2]};
  }
  if(isPlate||/\b(?:SHEET|PLATE|BLACH|BRACKET|COVER|LID|GUARD|CONSOLE|BEND|BENT|S\d{3})\b/.test(norm)){
    if((m=/\bT\s*=\s*(\d+(?:\.\d+)?)\b/.exec(norm))||
       (m=/\b(\d+(?:\.\d+)?)\s*MM\s*(?:THICK|STEEL|SHEET|PLATE|S\d{3}|STRUCTURAL|BLACH)/.exec(norm))||
       (m=/\b(?:THICK(?:NESS)?|GRUBO[ŚS][ĆC]|BLACHA|SHEET|PLATE)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*MM\b/.exec(norm))){
      var st=parseFloat(m[1]);
      if(st>=0.3&&st<=60){
        return {k:'bl',t:st,b:0,txt:'BL'+st};
      }
    }
  }

  // 7. Fallback to legacy compact parsing only for short single-cell BOM strings (< 25 chars)
  if(raw.length<=25){
    var u=norm.replace(/\s+/g,'').replace(/X/g,'*');
    if(isPlate){
      u=u.replace(/^(?:BL|8L|B1|BI)/,'BL').replace(/^0\.?(?=\d)/,'BL').replace(/^8(?=\d)/,'BL').replace(/^B(?=\d)/,'BL');
      u=u.replace(/^(BL\d+(?:\.\d+)?)[-+_](\d+)/,'$1*$2');
      if(/^\d+(?:\.\d+)?\*\d+$/.test(u))u='BL'+u;
    }
    if((m=/BL?(\d+(?:\.\d+)?)\*(\d+)/.exec(u)))return {k:'bl',t:parseFloat(m[1]),b:+m[2],txt:'BL'+m[1]+'*'+m[2]};
  }
  return null;
}

window.__gen1Core={isOn:isOn,filterMetaNums:filterMetaNums,parseProfGen1:parseProfGen1,detectTitleZone:detectTitleZone};

if(!isOn())return;

var _origParseProf=window.parseProf;
window.parseProf=function(t,isPlate){
  try{
    var r=parseProfGen1(t,isPlate);
    if(r)return r;
  }catch(e){window.__gen1ProfErr=String(e)}
  return _origParseProf?_origParseProf.apply(this,arguments):null;
};

var _origLinkNums=window.linkNums;
if(typeof _origLinkNums==='function'){
  window.linkNums=function(m){
    try{
      if(m&&Array.isArray(m.nums)){
        var info=m.info||{};
        var sh=info.sheet||{};
        var f=filterMetaNums(m.nums,info.allBoxes||[],info.res||m.res,m.V,sh.width,sh.height);
        m.__gen1Drop=f.dropped.map(function(d){return [String(d.n.text||'').slice(0,16),d.n.p&&d.n.p.value,d.reason]});
        m.nums=f.nums;
      }
    }catch(e){window.__gen1LinkErr=String(e)}
    return _origLinkNums.apply(this,arguments);
  };
}

var _origAnalyze=window.analyze;
if(typeof _origAnalyze==='function'){
  window.analyze=function(info){
    var m=_origAnalyze.apply(this,arguments);
    try{
      if(m&&!m.prof){
        var isP=(m.kind==='plate'||m.kind==='bent');
        var p=parseProfGen1(m.allText||(info&&info.allText)||'',isP);
        if(p)m.prof=p.txt;
      }
    }catch(e){window.__gen1AnErr=String(e)}
    return m;
  };
}
})();
