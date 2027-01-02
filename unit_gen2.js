// Test jednostkowy #gen2 (node): cleanScaleOutliersGen2, snapAxesGen2 i wyłącznik #gen2=0
const fs = require('fs');
const path = require('path');
const W = process.argv[2] || '.';
let ok = 0, bad = 0;
const T = (name, cond) => { if (cond) ok++; else { bad++; console.log('FAIL:', name); } };

// 1. OFF (#gen2=0)
global.window = { linkNums: () => 'orig', analyze: () => 'orig' };
global.location = { hash: '#gen2=0', search: '' };
eval(fs.readFileSync(path.join(W, 'gen2.js'), 'utf8'));
T('OFF: isOn() === false', window.__gen2Core.isOn() === false);
T('OFF: nie opakowuje linkNums', window.linkNums() === 'orig');
T('OFF: nie opakowuje analyze', window.analyze() === 'orig');

// 2. ON
global.window = { linkNums: (m) => m, analyze: (i) => i };
global.location = { hash: '', search: '' };
eval(fs.readFileSync(path.join(W, 'gen2.js'), 'utf8'));
const K = window.__gen2Core;
T('ON: isOn() === true', K.isOn() === true);

// 3. cleanScaleOutliersGen2
const r1 = K.cleanScaleOutliersGen2([
  { text: '2768', p: { value: 2768, prefix: '' } },
  { text: '578', p: { value: 578, prefix: '' } },
  { text: '385', p: { value: 385, prefix: '' } }
], 'Allgemeintoleranzen 2768');
T('drop standalone 2768', r1.nums.length === 2 && !r1.nums.some(n => n.p.value === 2768));

const r2 = K.cleanScaleOutliersGen2([
  { text: '4815', p: { value: 4815, prefix: '' } },
  { text: '638', p: { value: 638, prefix: '' } },
  { text: '232', p: { value: 232, prefix: '' } }
], 'flange');
T('repair OCR decimal-drop 4815 -> 481.5', r2.nums.some(n => Math.abs(n.p.value - 481.5) < 0.1));

const r3 = K.cleanScaleOutliersGen2([
  { text: '2000', p: { value: 2000, prefix: '' } },
  { text: '1200', p: { value: 1200, prefix: '' } },
  { text: '300', p: { value: 300, prefix: '' } }
], 'rama');
T('nie rusza normalnych wymiarów 2000/1200/300', r3.nums.length === 3 && r3.fixed.length === 0);

// 4. snapAxesGen2
const m1 = {
  kind: 'frame',
  size: [1299.2, 979.3, 686.8],
  mmpx: 1.0,
  nums: [
    { text: '1200', p: { value: 1200, prefix: '' }, conf: 95 },
    { text: '800', p: { value: 800, prefix: '' }, conf: 95 },
    { text: '600', p: { value: 600, prefix: '' }, conf: 95 },
    { text: '40', p: { value: 40, prefix: '' }, conf: 95 }
  ]
};
K.snapAxesGen2(m1);
T('snapAxesGen2: 1299x979x687 -> 1200x800x600', m1.size[0] === 1200 && m1.size[1] === 800 && m1.size[2] === 600);

const m2 = {
  kind: 'bent',
  size: [110, 89.4, 76.6],
  mmpx: 0.5,
  nums: [
    { text: '110', p: { value: 110, prefix: '' }, conf: 95 },
    { text: '95', p: { value: 95, prefix: '' }, conf: 95 },
    { text: '70', p: { value: 70, prefix: '' }, conf: 95 },
    { text: 'Ø6.5', p: { value: 6.5, prefix: 'Ø' }, conf: 95 }
  ]
};
K.snapAxesGen2(m2);
T('snapAxesGen2: 110x89.4x76.6 -> 110x95x70', m2.size[0] === 110 && m2.size[1] === 95 && m2.size[2] === 70);

const m3 = {
  kind: 'plate',
  prof: 'BL3',
  size: [250, 240, 60],
  mmpx: 0.5,
  nums: [
    { text: '250', p: { value: 250, prefix: '' }, conf: 95 },
    { text: '245', p: { value: 245, prefix: '' }, conf: 95 }
  ]
};
K.snapAxesGen2(m3);
T('snapAxesGen2: plate thickness from BL3 -> 250x245x3', m3.size[0] === 250 && m3.size[1] === 245 && m3.size[2] === 3);

// 5. parseOcrCutCallouts
const co = K.parseOcrCutCallouts([
  { text: '4xØ18', x: 200, y: 200, w: 40, h: 16 },
  { text: 'M6', x: 250, y: 220, w: 24, h: 16 },
  { text: 'Ø9', x: 300, y: 240, w: 24, h: 16 },
  { text: 'M50 x 1.5', x: 400, y: 240, w: 60, h: 16 }
], null);
T('parseOcrCutCallouts: 4xØ18 + M6 + Ø9 (bez M50)', co.length === 3 && co[0].d === 18 && co[0].qty === 4 && co[1].type === 'thread' && co[1].d === 6 && co[2].d === 9);

// 6. extractMembersGen2: 3D box frame & non-frame rejection
const mf3 = { kind: 'frame', size: [1200, 800, 600], V: { ortho: [{}, {}, {}] }, info: { allText: 'RHS 40×40×3' }, pick: { geo: { userData: { profile: { type: 'RHS', w: 40, h: 40, raw: 'RHS 40x40x3' }, partsList: ['24 × profil 40×40 (z opisu)'] } } } };
const ml3 = K.extractMembersGen2(mf3);
T('extractMembersGen2: rama 3D 1200×800×600 RHS 40, słupy wzdłuż Y -> 4×1120, 4×800, 4×520',
  Array.isArray(ml3) && ml3.length === 3 && ml3.some(e => e.len === 1120 && e.qty === 4) && ml3.some(e => e.len === 800 && e.qty === 4) && ml3.some(e => e.len === 520 && e.qty === 4));

const mfPlate = { kind: 'plate', size: [300, 180, 10], pick: { geo: { userData: {} } } };
T('extractMembersGen2: plate -> null (brak FP)', K.extractMembersGen2(mfPlate) === null);

const mfUncal = { kind: 'frame', size: [2000, 700.7, 700.7], pick: { geo: { userData: { profile: { type: 'RHS', w: 100, h: 100 } } } } };
T('extractMembersGen2: nieskalibrowane osie [2000,700.7,700.7] -> null (bez FP)', K.extractMembersGen2(mfUncal) === null);

// 8. pręty: słupy wzdłuż osi Y, jeden przekrój RHS
const mfY = { kind: 'frame', size: [1200, 800, 600], V: { ortho: [{}, {}, {}] }, info: { allText: 'RHS 40×40×3 1200 800 600' }, pick: { geo: { userData: { profile: { type: 'RHS', w: 40, h: 40, raw: 'RHS 40x40x3' } } } } };
const mlY = K.extractMembersGen2(mfY);
T('extractMembersGen2: słupy = oś Y 800, belki 1120 i 520', Array.isArray(mlY) && mlY.some(e => e.len === 800 && e.qty === 4) && mlY.some(e => e.len === 1120 && e.qty === 4) && mlY.some(e => e.len === 520 && e.qty === 4));

const mfMixP = { kind: 'frame', size: [2000, 1200, 1077], V: { ortho: [{}, {}, {}] }, info: { allText: 'RHS100×100×5 RHS80×80×5 2000 1200' }, pick: { geo: { userData: {} } } };
T('extractMembersGen2: dwa przekroje profilu -> brak listy (niska pewność)', !K.extractMembersGen2(mfMixP) || K.extractMembersGen2(mfMixP).length === 0);

console.log('unit gen2: ' + ok + '/' + (ok + bad) + (bad ? ' FAIL' : ' PASS'));
process.exit(bad ? 1 : 0);
