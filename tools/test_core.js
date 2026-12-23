// Lab arithmetic, and every worked number quoted in the chapters.  node tools/test_core.js
const a = require('assert'), C = require('../assets/js/core.js'); let n = 0;
const near = (x, y, tol = .01, m) => { n++; a.ok(Math.abs(x - y) <= tol * Math.max(1e-9, Math.abs(y)) + 1e-12, `${m || ''} got ${x}, expected ${y}`); }, eq = (x, y, m) => { n++; a.deepStrictEqual(x, y, m); };
// ch 1
near(C.amdahl(.95, 1e9), 20); near(C.amdahl(.95, 1000), 19.6, .01); near(C.amdahl(.99, 1000), 91, .01); near(C.roof(1979, 3.35, 2), 6.7); near(1979 / 3.35, 591, .01, 'H100 balance point'); near(9000 / 8, 1125);
// ch 2
near(C.simt(32, 10, 10).util, 1); near(C.simt(1, 10, 10).util, .5); eq(C.simt(1, 10, 10).cycles, 20); eq(C.simt(0, 10, 4).cycles, 4);
let o = C.occupancy(256, 32, 0); eq([o.blocks, o.warps, o.lim], [8, 64, 'warps']); o = C.occupancy(256, 64, 0); eq([o.blocks, o.occ, o.lim], [4, .5, 'registers']); o = C.occupancy(256, 32, 48); eq([o.blocks, o.lim], [4, 'memory']); near(256 * 1024 / 4, C.sm.regs); near(132 * 128, 16896, 0, 'H100 FP32 units'); near(132 * 4, 528, 0); near(132 * 64 * 32, 270336, 0, 'threads resident on H100');
// ch 3
near(C.yield(814, .1), .443, .01); near(C.yield(407, .1), .666, .01); near(C.perWafer(814), 63, .02); near(208 / 80, 2.6); near(19200 / 732, 26.2, .01); near(336 / 15.3, 22, .01); near(50000 / 21.2, 2358, .01); near(2300 / 300, 7.67, .01);
// ch 4
near(C.reads(1024, 1) * 4 / 1e9, 8.59, .01, 'GB fetched, naive'); near(C.reads(1024, 32) * 4 / 1e9, .268, .01); eq(C.pipe(4, [2, 4, 2], 1).t, 32); eq(C.pipe(4, [2, 4, 2], 3).t, 20);
// ch 7
const F = C.formats; near(C.fmax(F.fp16), 65504, 0); near(C.fmax(F.e5m2), 57344, 0); near(C.fmax(F.e4m3), 448, 0); near(C.fmax(F.e2m1), 6, 0); near(C.quant(3.14159, F.e4m3), 3.25, 0); near(C.quant(3.14159, F.e5m2), 3, 0); near(C.quant(3.14159, F.bf16), 3.140625, 0); near(C.quant(3.14159, F.fp16), 3.140625, 0); near(C.quant(1000, F.e4m3), 448, 0);
eq([0, .4, .9, 1.3, 1.6, 2.6, 3.6, 5.5].map(x => C.quant(x, F.e2m1)), [0, .5, 1, 1.5, 1.5, 3, 4, 6]);
near(70 * C.bitsPer.nvfp4 / 8, 39.4, .01); near(70 * 2, 140); let b = C.block([.1, -.2, .3, .6], 'nvfp4'); near(b.scale, .1, .05); n++; a.ok(b.err < .05);
near(C.quant(1e-9, F.e4m3), 0, 0); near(C.quant(Math.pow(2, -9), F.e4m3), Math.pow(2, -9), 0);
// ch 8, 9
near(C.trainGB(70, 1, 1, false).all, 1120); near(C.trainGB(70, 8, 1, true).all, 280 + 105); near(C.ring(8, 1, 450, 0), 3.89, .01); near(C.ring(72, 1, 900, 0), 2.19, .01);
for (const k of [3, 4, 6]) { const s = C.ringSteps(k); eq(s.length, 2 * (k - 1) + 1); s.at(-1).h.flat().forEach(v => eq(v, k, 'every GPU ends with the full sum')); s[k - 1].h.forEach((r, i) => eq(r[(i + 1) % k], k)); }
near(140 / 900 * 1000, 156, .01, 'ms to move 140 GB, NVLink 5'); near(140 / 64, 2.19, .01); near(140 / 14, 10);
near(72 * 3, 216); near(72 * 19.2, 1382, .01); near(72 * .288, 20.7, .01); near(72 * 1.8, 130, .01);
// ch 11, 13
near(C.site(100, 120, 1.2, .08).mw, 14.4); near(C.site(100, 120, 1.2, .08).year / 1e6, 10.09, .01); near(120 * 4.2 / 4.2, 120); const w = C.own({ capex: 40000, years: 4, kw: 1.3, pue: 1.25, price: .08, ops: .05, use: .6 }); near(w.cap, 1.142, .01); near(w.pw, .13); near(w.full, 1.5, .01); near(w.used, 2.5, .01); near(C.perMillion(4, 2000), .556, .01);
// ch 14
{ const W = [[1, 2, 3], [4, 5, 6], [7, 8, 9]], x = [1, 2, 3], f = C.systolic(W, x); eq(f.at(-1).out, [30, 36, 42]); eq(f.length, 6); eq(f.findIndex(q => q.out.every(v => v != null)), 4); }
near(.5 * 256, 128); near(150 * 256 / 1000, 38.4);
console.log(n + ' checks passed');
