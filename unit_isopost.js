// Testy jednostkowe produkcyjnej naprawy 13. słupka w p2_mid.js (domyślnie aktywna, bez flagi URL)
// Zakres: pasy krawędzi słupa, bezwymiarowe progi (gapTol, maxBandW), okno u∈(0.1,0.9), skala x0.5/x2, odbicie, anty-chaining, window.__noIsoPosts
const fs = require('fs'), path = require('path');
const W = process.argv[2] || '.';
global.THREE = require(path.resolve(W, 'lib/three.min.js'));
let ok = 0, bad = 0;
const T = (n, c) => { if (c) { ok++; } else { bad++; console.log('FAIL:', n); } };

global.window = {
  addEventListener() {},
  finalize(g) { return g; },
};
global.location = { hash: '', search: '' };
global.localStorage = { getItem() { return null; } };
eval(fs.readFileSync(path.resolve(W, 'p2_mid.js'), 'utf8'));

const isoPosts = window.__p2isoPosts;
const isoFrame = window.__p2isoFrame;
T('0 eksport __p2isoPosts i __p2isoFrame', typeof isoPosts === 'function' && typeof isoFrame === 'function');

function calcL(segs) {
  const L = { a: 0, b: 0, v: 0 };
  for (const q of segs) {
    if (q.ang >= 12 && q.ang <= 50) L.a = Math.max(L.a, q.len);
    else if (q.ang >= 130 && q.ang <= 168) L.b = Math.max(L.b, q.len);
    else if (Math.abs(q.ang - 90) < 8) L.v = Math.max(L.v, q.len);
  }
  return L;
}
function scaleSegs(segs, s) {
  return segs.map(q => ({ a: [q.a[0] * s, q.a[1] * s], b: [q.b[0] * s, q.b[1] * s], ang: q.ang, len: q.len * s }));
}
function mirrorSegs(segs, X) {
  return segs.map(q => ({ a: [X - q.a[0], q.a[1]], b: [X - q.b[0], q.b[1]], ang: (180 - q.ang) % 180, len: q.len }));
}
function makeBand(cx, bw, h, bt, n = 3) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? cx : cx - bw / 2 + (bw * i) / (n - 1);
    out.push({ a: [x, bt - h], b: [x, bt], ang: 90, len: h });
  }
  return out;
}
function makeSynthFrame(span, Lv, La, Lb, bw, postUs, opts = {}) {
  const x0 = 100;
  const nLines = opts.nLines || 3;
  const segs = [
    { a: [x0, 500], b: [x0 + La * 0.866, 500 - La * 0.5], ang: 30, len: La },
    { a: [x0, 500], b: [x0 - Lb * 0.866, 500 - Lb * 0.5], ang: 150, len: Lb },
    ...makeBand(x0, bw, Lv, 500, nLines),
    ...makeBand(x0 + span, bw, Lv, 420, nLines),
  ];
  if (opts.leftWall) {
    segs.push(...makeBand(x0 - span, bw, Lv, 420, nLines));
    for (const u of (opts.leftPostUs || [])) {
      segs.push(...makeBand(x0 - u * span, bw, Lv, 500 - 80 * u, nLines));
    }
  }
  for (const u of postUs) {
    const pn = opts.postNLines !== undefined ? opts.postNLines : nLines;
    segs.push(...makeBand(x0 + u * span, bw, Lv, 500 - 80 * u, pn));
  }
  const ob = { x: x0 - span - bw, y: 500 - Lv - 50, w: span * 2 + 2 * bw + 40, h: Lv + 120 };
  return { v: { segs, ob, isoFrac: 0.9 }, L: calcL(segs) };
}
function loadQaIso(fname) {
  const p = path.join('/workspace/testy_oriaweld/qa_254i/res', fname);
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));
  const vs = (j.isoDiag || []).filter(v => v && v.segs && v.segs.length);
  vs.sort((a, b) => (b.isoFrac || 0) * b.ob[2] * b.ob[3] - (a.isoFrac || 0) * a.ob[2] * a.ob[3]);
  const raw = vs[0];
  const segs = raw.segs.map(s => ({ a: [s[0], s[1]], b: [s[2], s[3]], ang: s[4], len: s[5] }));
  const ob = { x: raw.ob[0], y: raw.ob[1], w: raw.ob[2], h: raw.ob[3] };
  return { v: { segs, ob, isoFrac: raw.isoFrac }, L: calcL(segs), qaIsoMem: j.isoMem };
}
const roundU = arr => arr.map(u => +u.toFixed(2));
const eqArr = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// 1. OWB-01 PNG upload (all254__owb_pngup.json): domyślnie bez żadnej flagi -> 0 słupków pośrednich, 12 prętów
{
  const owbUp = loadQaIso('all254__owb_pngup.json');
  const u = roundU(isoPosts(owbUp.v, owbUp.L, 1200, 800));
  T('1a OWB-01 PNG upload domyślnie = []', eqArr(u, []));

  global.location = { hash: '', search: '' }; window.__noIsoPosts = undefined;
  isoFrame({ V: { all: [owbUp.v] } }, []);
  T('1b isoFrame OWB-01 PNG upload domyślnie (bez flagi): 12 prętów, posts=0, u=[]',
    window.__isoMembers.bars === 12 && window.__isoMembers.posts === 0 && eqArr(window.__isoMembers.u, []));
}

// 2. OWB-01 PDF i PNG demo -> domyślnie posts=0, 12 prętów
for (const [label, fname] of [['OWB-01 PDF', 'all254__owb_pdf.json'], ['OWB-01 PNG demo', 'all254__owb_pngdemo.json']]) {
  const d = loadQaIso(fname);
  T('2a ' + label + ' isoPosts = []', eqArr(roundU(isoPosts(d.v, d.L, 1200, 800)), []));
  isoFrame({ V: { all: [d.v] } }, []);
  T('2b ' + label + ' isoFrame: 12 prętów, posts=0', window.__isoMembers.bars === 12 && window.__isoMembers.posts === 0);
}

// 3. Niezmienniczość przesunięcia c0 (lewa, środkowa, prawa krawędź pasa narożnego)
{
  const owbUp = loadQaIso('all254__owb_pngup.json');
  const resultsOwb = [1646.5, 1656.0, 1665.5].map(cx => {
    const segs = owbUp.v.segs.concat([{ a: [cx, 1100], b: [cx, 1180], ang: 90, len: 80 }]);
    return roundU(isoPosts({ segs }, owbUp.L, 1200, 800));
  });
  T('3a OWB-01 niezmienniczość c0 (lewa/środek/prawa krawędź pasa) -> []', resultsOwb.every(r => eqArr(r, [])));

  const f = makeSynthFrame(300, 250, 340, 200, 18, [1 / 3, 2 / 3]);
  const resultsFrame = [91, 100, 109].map(cx => {
    const segs = f.v.segs.concat([{ a: [cx, 440], b: [cx, 520], ang: 90, len: 80 }]);
    return roundU(isoPosts({ segs }, f.L, 1200, 800));
  });
  T('3b Rama 1/3+2/3 niezmienniczość c0 (lewa/środek/prawa) -> identyczne [0.33, 0.67]', resultsFrame.every(r => eqArr(r, [0.33, 0.67])));
}

// 4. Rama z prawdziwymi słupkami pośrednimi w 1/3 i 2/3 (2 i 3 linie na słup)
for (const nLines of [2, 3]) {
  const f = makeSynthFrame(300, 280, 340, 200, 14, [1 / 3, 2 / 3], { nLines });
  const u = roundU(isoPosts(f.v, f.L, 1200, 800));
  T('4a Rama 1/3 i 2/3 (' + nLines + ' linie/słup) -> [0.33, 0.67]', eqArr(u, [0.33, 0.67]));
  isoFrame({ V: { all: [f.v] } }, []);
  T('4b isoFrame Rama 1/3 i 2/3 (' + nLines + ' linie/słup) -> 14 prętów, posts=2', window.__isoMembers.bars === 14 && window.__isoMembers.posts === 2);
}

// 5. Prawdziwy słupek blisko naroża (zachowany vs scalony)
{
  // span=300, maxL=340, bw=12 => gapTol = min(42, 20.4) = 20.4 px
  const nearKept = makeSynthFrame(300, 250, 340, 200, 12, [0.12]); // edgeGap = 24 px > 20.4 px
  const nearMerged = makeSynthFrame(300, 250, 340, 200, 12, [0.08]); // edgeGap = 12 px <= 20.4 px
  const nearRightKept = makeSynthFrame(300, 250, 340, 200, 12, [0.88]);
  T('5a Słupek blisko naroża zachowany (u=0.12, edgeGap=24px > gapTol=20.4px)', eqArr(roundU(isoPosts(nearKept.v, nearKept.L, 1200, 800)), [0.12]));
  T('5b Słupek bardzo blisko naroża scalony (u=0.08, edgeGap=12px <= gapTol=20.4px)', eqArr(roundU(isoPosts(nearMerged.v, nearMerged.L, 1200, 800)), []));
  T('5c Słupek blisko prawego naroża zachowany (u=0.88)', eqArr(roundU(isoPosts(nearRightKept.v, nearRightKept.L, 1200, 800)), [0.88]));
}

// 6. Różne szerokości profilu (6 px i 30 px) i różne szerokości ściany (120, 200, 350 px)
for (const bw of [6, 30]) {
  for (const span of [120, 200, 350]) {
    const La = Math.round(span / 0.866);
    const f = makeSynthFrame(span, 250, La, 300, bw, []);
    T('6 Profil ' + bw + 'px, ściana ' + span + 'px -> posts=0', eqArr(roundU(isoPosts(f.v, f.L, 1200, 800)), []));
  }
}

// 7. cyl_base_mount, extruder_main_frame, owb_half (zapisane JSON z qa_254i) -> domyślnie []
for (const [label, fname] of [
  ['cyl_base_mount', 'all254__c1_ose_lifetrac_cyl_base_mount.json'],
  ['extruder_main_frame', 'pdfoff254__c1_ppk_extruder_main_frame.json'],
  ['owb_half', 'pdfoff254__owb_half.json'],
]) {
  const d = loadQaIso(fname);
  T('7 ' + label + ' domyślnie = []', eqArr(roundU(isoPosts(d.v, d.L, 1200, 800)), []));
}

// 8. Skala x0.5 i x2 oraz odbicie lustrzane
{
  const realFiles = [
    'all254__owb_pdf.json',
    'all254__owb_pngdemo.json',
    'all254__owb_pngup.json',
    'all254__c1_ose_lifetrac_cyl_base_mount.json',
    'pdfoff254__c1_ppk_extruder_main_frame.json',
    'pdfoff254__owb_half.json',
  ];
  for (const fname of realFiles) {
    const d = loadQaIso(fname);
    for (const s of [0.5, 2]) {
      const sSegs = scaleSegs(d.v.segs, s);
      const u = roundU(isoPosts({ segs: sSegs }, calcL(sSegs), 1200, 800));
      T('8a Skala x' + s + ' ' + fname.replace('.json', '') + ' -> []', eqArr(u, []));
    }
  }
  const sym = makeSynthFrame(300, 250, 340, 340, 14, [1 / 3, 2 / 3], { leftWall: true, leftPostUs: [1 / 3, 2 / 3] });
  for (const s of [0.5, 2]) {
    const sSegs = scaleSegs(sym.v.segs, s);
    T('8b Skala x' + s + ' Rama 1/3+2/3 -> [0.33, 0.67]', eqArr(roundU(isoPosts({ segs: sSegs }, calcL(sSegs), 1200, 800)), [0.33, 0.67]));
  }
  const mirSegs = mirrorSegs(sym.v.segs, 1000);
  T('8c Odbicie lustrzane Rama 1/3+2/3 -> [0.33, 0.67]', eqArr(roundU(isoPosts({ segs: mirSegs }, calcL(mirSegs), 1200, 800)), [0.33, 0.67]));

  for (const fname of ['all254__owb_pdf.json', 'all254__owb_pngdemo.json', 'pdfoff254__c1_ppk_extruder_main_frame.json', 'pdfoff254__owb_half.json']) {
    const d = loadQaIso(fname);
    const mSegs = mirrorSegs(d.v.segs, 2000);
    T('8d Odbicie ' + fname.replace('.json', '') + ' -> []', eqArr(roundU(isoPosts({ segs: mSegs }, calcL(mSegs), 1200, 800)), []));
  }
}

// 9. Wyłącznik awaryjny window.__noIsoPosts
{
  const f = makeSynthFrame(300, 280, 340, 200, 14, [1 / 3, 2 / 3]);
  window.__noIsoPosts = 1;
  isoFrame({ V: { all: [f.v] } }, []);
  T('9a window.__noIsoPosts=1 wyłącza słupki pośrednie (posts=0, bars=12)', window.__isoMembers.posts === 0 && window.__isoMembers.bars === 12);
  window.__noIsoPosts = undefined;
  isoFrame({ V: { all: [f.v] } }, []);
  T('9b bez window.__noIsoPosts słupki są wykrywane (posts=2, bars=14)', window.__isoMembers.posts === 2 && window.__isoMembers.bars === 14);
}

// 10. Ochrona przed chainingiem: gęsty łańcuch linii nie pochłania ściany ponad maxBandW
{
  const segs = [
    { a: [100, 500], b: [100 + 340 * 0.866, 330], ang: 30, len: 340 },
    { a: [100, 500], b: [100 - 200 * 0.866, 400], ang: 150, len: 200 },
    ...makeBand(400, 12, 250, 420, 3),
  ];
  for (let x = 100; x <= 180; x += 8) segs.push({ a: [x, 250], b: [x, x === 100 ? 500 : 490], ang: 90, len: 240 });
  const u = roundU(isoPosts({ segs }, calcL(segs), 1200, 800));
  T('10 Anty-chaining: gęsty ciąg 100..180 co 8px nie zlewa się w jeden pas (maxBandW=40.8px)', u.length === 1 && u[0] > 0.1 && u[0] < 0.25);
}

// 11. Domknięcie uwagi QA R&D (Ryzyko #3 / pkt 9c): okno u∈(0.1,0.9) na szerokiej ramie odrzuca pary pomocnicze przy 0.09 / 0.91
{
  // Szeroka rama: span=600, maxL=650 => gapTol=39px; cienki profil bw=10px => u=0.09 (x=154, gap=44px > 39px) tworzy osobny pas, ale okno (0.1, 0.9) go odrzuca
  const wideFalse = makeSynthFrame(600, 300, 650, 300, 10, [0.09, 0.91], { nLines: 2 });
  T('11a Szeroka rama: para pomocnicza przy u=0.09 i u=0.91 odrzucona przez okno (0.1,0.9)', eqArr(roundU(isoPosts(wideFalse.v, wideFalse.L, 1200, 800)), []));

  const wideTrue = makeSynthFrame(600, 300, 650, 300, 10, [0.11, 0.89], { nLines: 2 });
  T('11b Szeroka rama: prawdziwe słupki przy u=0.11 i u=0.89 zachowane', eqArr(roundU(isoPosts(wideTrue.v, wideTrue.L, 1200, 800)), [0.11, 0.89]));
}

// 12. Przypadki brzegowe: pojedynczy odcinek (n=1), deduplikacja środka przy W>1.5*H, za mało pionów
{
  const singleLine = makeSynthFrame(300, 250, 340, 200, 12, [0.5], { postNLines: 1 });
  T('12a Pojedyncza linia pionowa (n=1) odrzucona (filtr bd.n>=2)', eqArr(roundU(isoPosts(singleLine.v, singleLine.L, 1200, 800)), []));

  const wideMid = makeSynthFrame(300, 250, 340, 200, 12, [0.5]);
  T('12b W>1.5*H: słupek przy u=0.50 pominięty przez isoPosts (dodaje go reguła W/2)', eqArr(roundU(isoPosts(wideMid.v, wideMid.L, 1600, 800)), []));

  T('12c Puste segmenty -> []', eqArr(isoPosts({ segs: [] }, { a: 300, b: 200, v: 250 }, 1200, 800), []));
}

console.log('unit isopost: ' + ok + '/' + (ok + bad) + ' PASS');
if (bad) process.exit(1);
