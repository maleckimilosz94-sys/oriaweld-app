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

// Helper: create synthetic white gray image with dark lines
function mkImg(W, H) {
  const g = new Uint8Array(W * H);
  g.fill(255);
  return {
    g, W, H,
    hline(x0, x1, y) { for (let x = x0; x <= x1; x++) if (x >= 0 && x < W && y >= 0 && y < H) g[y * W + x] = 20; },
    vline(x, y0, y1) { for (let y = y0; y <= y1; y++) if (x >= 0 && x < W && y >= 0 && y < H) g[y * W + x] = 20; }
  };
}

// 1. Horizontal outer dim line spanning view width + extension lines -> verified!
const im1 = mkImg(300, 200);
im1.hline(50, 250, 30); // dim line spanning ob.x=50..250 (w=200)
im1.vline(50, 30, 50);  // left extension line toward view
im1.vline(250, 30, 50); // right extension line toward view
const r1 = K.verifyOuterDimLine(im1.g, 300, 200, { x: 50, y: 55, w: 200, h: 100 }, { x: 140, y: 20, w: 24, h: 12 }, 'h');
T('verifyOuterDimLine: pozioma linia zewnętrzna z liniami pomocniczymi -> wykryta', !!r1 && r1.span >= 195);

// 2. Internal short dim line (only 60% of view width) -> REJECTED!
const im2 = mkImg(300, 200);
im2.hline(80, 200, 30);
im2.vline(80, 30, 50);
im2.vline(200, 30, 50);
const r2 = K.verifyOuterDimLine(im2.g, 300, 200, { x: 50, y: 55, w: 200, h: 100 }, { x: 130, y: 20, w: 24, h: 12 }, 'h');
T('verifyOuterDimLine: wewnętrzny wymiar (60% szer.) -> odrzucony', r2 === null);

// 3. Floating number with NO dimension line -> REJECTED (prevents szpula 205->214, kolano 590->620!)
const im3 = mkImg(300, 200);
const r3 = K.verifyOuterDimLine(im3.g, 300, 200, { x: 50, y: 55, w: 200, h: 100 }, { x: 140, y: 20, w: 24, h: 12 }, 'h');
T('verifyOuterDimLine: liczba bez linii wymiarowej -> odrzucona', r3 === null);

// 4. Vertical outer dim line spanning view height -> verified!
const im4 = mkImg(300, 200);
im4.vline(30, 50, 150);
im4.hline(30, 48, 50);
im4.hline(30, 48, 150);
const r4 = K.verifyOuterDimLine(im4.g, 300, 200, { x: 50, y: 50, w: 200, h: 100 }, { x: 16, y: 92, w: 12, h: 20 }, 'v');
T('verifyOuterDimLine: pionowa linia zewnętrzna -> wykryta', !!r4 && r4.span >= 95);

console.log('unit gen3: ' + ok + '/' + (ok + bad) + (bad ? ' FAIL' : ' PASS'));
process.exit(bad ? 1 : 0);
