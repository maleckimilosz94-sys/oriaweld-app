// Test jednostkowy #gen1 (node): filterMetaNums i parseProfGen1 + wyłącznik #gen1=0
const fs = require('fs');
const path = require('path');
const W = process.argv[2] || '.';
let ok = 0, bad = 0;
const T = (name, cond) => { if (cond) ok++; else { bad++; console.log('FAIL:', name); } };

// 1. Test OFF (#gen1=0)
global.window = { parseProf: () => 'orig', linkNums: () => 'orig', analyze: () => 'orig' };
global.location = { hash: '#gen1=0', search: '' };
eval(fs.readFileSync(path.join(W, 'gen1.js'), 'utf8'));
T('OFF: isOn() === false', window.__gen1Core.isOn() === false);
T('OFF: nie opakowuje parseProf', window.parseProf() === 'orig');
T('OFF: nie opakowuje linkNums', window.linkNums() === 'orig');

// 2. Test ON (domyślnie)
global.window = { parseProf: () => null, linkNums: (m) => m, analyze: (i) => ({ kind: 'frame', allText: i.allText }) };
global.location = { hash: '', search: '' };
eval(fs.readFileSync(path.join(W, 'gen1.js'), 'utf8'));
const K = window.__gen1Core;
T('ON: isOn() === true', K.isOn() === true);

// 3. parseProfGen1 tests
const p1 = K.parseProfGen1('01 FRONT VIEW RHS 40x40x3 04 ISOMETRIC VIEW', false);
T('OWB brak sklejenia 3+04 -> RHS40x40x3', p1 && p1.k === 'rhs' && p1.a === 40 && p1.b === 40 && p1.t === 3 && p1.txt === 'RHS40x40x3');

const p2 = K.parseProfGen1('Material: 120x60x3 RHS Steel', false);
T('suffix RHS 120x60x3', p2 && p2.k === 'rhs' && p2.a === 120 && p2.b === 60 && p2.t === 3);

const p3 = K.parseProfGen1('120x 20x60x3 RHS Steel', false);
T('rozbity OCR 120x 20x60x3 RHS -> 120x60x3', p3 && p3.k === 'rhs' && p3.a === 120 && p3.b === 60 && p3.t === 3);

const p4 = K.parseProfGen1('Square tube 40 x 40 x 2.6 mm Mild steel', false);
T('Square tube 40 x 40 x 2.6', p4 && p4.k === 'rhs' && p4.a === 40 && p4.b === 40 && p4.t === 2.6);

const p5 = K.parseProfGen1('L angle 20 x 20 x 3 mm', false);
T('L angle 20x20x3', p5 && p5.k === 'L' && p5.a === 20 && p5.b === 20 && p5.t === 3);

const p6 = K.parseProfGen1('Ø18 (8x) blacha stopy', false);
T('otwór Ø18 nie jest profilem rury', p6 === null);

const p7 = K.parseProfGen1('Rura Ø114,3x5,0 L=800', false);
T('Rura Ø114.3x5 -> tube', p7 && p7.k === 'tube' && p7.d === 114.3 && p7.t === 5);

const p8 = K.parseProfGen1('S355 t=3 mm bent bracket', true);
T('blacha t=3 -> BL3', p8 && p8.k === 'bl' && p8.t === 3);

const p9 = K.parseProfGen1('6mm S355 structural steel', true);
T('6mm S355 -> BL6', p9 && p9.k === 'bl' && p9.t === 6);

const p10 = K.parseProfGen1('0.5 mm thick steel sheet', true);
T('0.5 mm thick steel sheet -> BL0.5', p10 && p10.k === 'bl' && p10.t === 0.5);

// 4. filterMetaNums tests
const allBoxes = [
  { text: 'ISO', x: 1100, y: 950, w: 30, h: 16 },
  { text: '2768-m', x: 1138, y: 950, w: 55, h: 16 },
  { text: 'kg', x: 1250, y: 900, w: 20, h: 16 },
  { text: 'SCALE', x: 1100, y: 980, w: 45, h: 16 },
  { text: '1:8', x: 1152, y: 980, w: 25, h: 16 },
  { text: '180', x: 300, y: 200, w: 30, h: 16 },
  { text: '100', x: 300, y: 400, w: 30, h: 16 }
];
const nums = [
  { text: '2768-m', x: 1138, y: 950, w: 55, h: 16, p: { value: 2768, prefix: '' } },
  { text: 'ISO 2768', x: 1100, y: 950, w: 90, h: 16, p: { value: 2768, prefix: '' } },
  { text: '11/2019', x: 1200, y: 980, w: 60, h: 16, p: { value: 11, prefix: '' } },
  { text: '37', x: 1220, y: 900, w: 22, h: 16, p: { value: 37, prefix: '' } },
  { text: 'S355', x: 1150, y: 920, w: 40, h: 16, p: { value: 355, prefix: '' } },
  { text: '00001-A', x: 1300, y: 980, w: 65, h: 16, p: { value: 1, prefix: '' } },
  { text: '180', x: 300, y: 200, w: 30, h: 16, p: { value: 180, prefix: '' } },
  { text: '100', x: 300, y: 400, w: 30, h: 16, p: { value: 100, prefix: '' } }
];
const fr = K.filterMetaNums(nums, allBoxes, { sheetBox: { w: 1600, h: 1131 }, titleBlockBox: null }, { ortho: [{ ob: { x: 100, y: 100, w: 500, h: 400 } }] }, 1600, 1131);
T('odfiltrowano wszystkie 6 liczb pozawymiarowych', fr.dropped.length === 6);
T('zostały wyłącznie wymiary 180 i 100', fr.nums.length === 2 && fr.nums[0].p.value === 180 && fr.nums[1].p.value === 100);

console.log('unit gen1: ' + ok + '/' + (ok + bad) + (bad ? ' FAIL' : ' PASS'));
process.exit(bad ? 1 : 0);
