/* Testy jednostkowe dla gen3.js (oria-254-gen3) */
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const dir = process.argv[2] || '.';
const code = fs.readFileSync(path.join(dir, 'gen3.js'), 'utf8');
const sb = {
  window: {},
  location: { hash: '', search: '' },
  console, Math, Array, Object, String, Number, RegExp, Uint8Array, parseFloat, parseInt, isNaN
};
sb.window = sb;
vm.runInNewContext(code, sb);
const K = sb.__gen3Core;

let ok = 0, bad = 0;
function T(name, cond) {
  if (cond) ok++;
  else { bad++; console.error('FAIL:', name); }
}

function mkImg(W, H) {
  const g = new Uint8Array(W * H);
  g.fill(255);
  return {
    g, W, H,
    hline(x0, x1, y) { for (let x = x0; x <= x1; x++) if (x >= 0 && x < W && y >= 0 && y < H) g[y * W + x] = 20; },
    vline(x, y0, y1) { for (let y = y0; y <= y1; y++) if (x >= 0 && x < W && y >= 0 && y < H) g[y * W + x] = 20; }
  };
}

// (a) verifyOuterDimLine
const im1 = mkImg(300, 200);
im1.hline(50, 250, 30); im1.vline(50, 30, 50); im1.vline(250, 30, 50);
const r1 = K.verifyOuterDimLine(im1.g, 300, 200, { x: 50, y: 55, w: 200, h: 100 }, { x: 140, y: 20, w: 24, h: 12 }, 'h');
T('verifyOuterDimLine: pozioma linia zewnętrzna -> wykryta', !!r1 && r1.span >= 195);

const im2 = mkImg(300, 200);
im2.hline(80, 200, 30); im2.vline(80, 30, 50); im2.vline(200, 30, 50);
T('verifyOuterDimLine: wewnętrzny wymiar (60%) -> odrzucony', K.verifyOuterDimLine(im2.g, 300, 200, { x: 50, y: 55, w: 200, h: 100 }, { x: 130, y: 20, w: 24, h: 12 }, 'h') === null);

const im3 = mkImg(300, 200);
T('verifyOuterDimLine: liczba bez linii wymiarowej -> odrzucona', K.verifyOuterDimLine(im3.g, 300, 200, { x: 50, y: 55, w: 200, h: 100 }, { x: 140, y: 20, w: 24, h: 12 }, 'h') === null);

const im4 = mkImg(300, 200);
im4.vline(30, 50, 150); im4.hline(30, 48, 50); im4.hline(30, 48, 150);
const r4 = K.verifyOuterDimLine(im4.g, 300, 200, { x: 50, y: 50, w: 200, h: 100 }, { x: 16, y: 92, w: 12, h: 20 }, 'v');
T('verifyOuterDimLine: pionowa linia zewnętrzna -> wykryta', !!r4 && r4.span >= 95);

// (b) refineKindGen3
const mPlate = { kind: 'solid', kindScores: { solid: 0.8, plate: 0, bent: 0, frame: 0, rot: 0 }, size: [180, 100, 10], allText: 'MOTOR MOUNTING PLATE 10MM STEEL', nums: [] };
K.refineKindGen3(mPlate);
T('refineKindGen3: słaby solid + MOUNTING PLATE -> plate', mPlate.kind === 'plate');

const mRot = { kind: 'solid', kindScores: { solid: 0.8, plate: 0, bent: 0, frame: 0, rot: 0 }, size: [140, 140, 26], allText: 'FLANGE SPACER Ø140', nums: [{ p: { prefix: 'Ø', value: 140 } }, { p: { prefix: 'Ø', value: 80 } }] };
K.refineKindGen3(mRot);
T('refineKindGen3: słaby solid + FLANGE SPACER -> rot', mRot.kind === 'rot');

const mFrame = { kind: 'frame', kindScores: { solid: 0.2, frame: 2.9 }, size: [1200, 800, 600], allText: 'MAIN FRAME RHS 40x40x3', parsedProf: { k: 'rhs' }, nums: [] };
K.refineKindGen3(mFrame);
T('refineKindGen3: rama z RHS -> bez zmian (frame)', mFrame.kind === 'frame');

const mMixed = { kind: 'mixed', kindScores: { mixed: 2.0 }, size: [164, 205, 205], allText: 'FLANGE PLATE', nums: [] };
K.refineKindGen3(mMixed);
T('refineKindGen3: chroniony mixed -> bez zmian', mMixed.kind === 'mixed');

console.log('unit gen3: ' + ok + '/' + (ok + bad) + (bad ? ' FAIL' : ' PASS'));
process.exit(bad ? 1 : 0);
