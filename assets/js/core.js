/* Arithmetic for every lab and every worked number. Pure functions, no DOM. Tested by tools/test_core.js. */
(function (root) {
  'use strict';
  var C = {};
  /* chips: mem GB, bw TB/s, pf = dense petaflops at 8 bits (and 4), nv = NVLink GB/s per GPU both ways, w = watts */
  C.chips = { p100: { name: 'P100', yr: 2016, mem: 16, bw: .732, w: 300, nv: 160, tf: 21.2, bits: 'FP16' }, v100: { name: 'V100', yr: 2017, mem: 16, bw: .9, w: 300, nv: 300, tf: 125, bits: 'FP16' }, a100: { name: 'A100', yr: 2020, mem: 80, bw: 2.039, w: 400, nv: 600, tf: 312, bits: 'FP16' }, h100: { name: 'H100', yr: 2022, mem: 80, bw: 3.35, w: 700, nv: 900, tf: 1979, bits: 'FP8' }, b200: { name: 'B200', yr: 2024, mem: 180, bw: 8, w: 1000, nv: 1800, tf: 9000, bits: 'NVFP4' }, rubin: { name: 'Rubin', yr: 2026, mem: 288, bw: 19.2, w: 2300, nv: 3000, tf: 50000, bits: 'NVFP4, claimed for inference' } };
  /* ch 1 */
  C.amdahl = function (p, s) { return 1 / ((1 - p) + p / s); };
  C.race = function (n, o) { return Math.ceil(n / o.lanes) * o.step + (o.start || 0); };
  C.roof = function (tf, tb, x) { return Math.min(tf, tb * x); };            /* TFLOP/s, TB/s, FLOP per byte */
  /* ch 2: one warp of 32 lanes. t = lanes taking the branch, a,b = instructions on each side */
  C.simt = function (t, a, b) { var cyc = (t > 0 ? a : 0) + (t < 32 ? b : 0); return { cycles: cyc, util: cyc ? (t * a + (32 - t) * b) / (32 * cyc) : 1 }; };
  C.sm = { warps: 64, regs: 65536, sh: 228 * 1024, blocks: 32 };
  C.occupancy = function (block, regs, shKB) {
    var m = C.sm, wpb = Math.ceil(block / 32), r = Math.max(8, Math.ceil(regs / 8) * 8), by = { warps: Math.floor(m.warps / wpb), registers: Math.floor(Math.floor(m.regs / (r * 32)) / wpb), memory: shKB ? Math.floor(m.sh / (shKB * 1024)) : m.blocks, blocks: m.blocks }, n = Math.min(by.warps, by.registers, by.memory, by.blocks), lim = n === by.warps ? 'warps' : n === by.registers ? 'registers' : n === by.memory ? 'memory' : 'blocks';
    return { wpb: wpb, blocks: n, warps: n * wpb, occ: n * wpb / m.warps, lim: lim, by: by };
  };
  /* ch 3 */
  C.yield = function (mm2, d) { return Math.exp(-mm2 / 100 * d); };                   /* Poisson, d = defects per cm² */
  C.perWafer = function (mm2) { var r = 150; return Math.floor(Math.PI * r * r / mm2 - Math.PI * 2 * r / Math.sqrt(2 * mm2)); };
  /* ch 4 */
  C.reads = function (n, t) { return 2 * n * n * n / t; };                            /* values fetched from global memory, tile t */
  C.pipe = function (k, c, streams) {                                                 /* k chunks, c = [in, run, out] ms, one engine each */
    var free = [0, 0, 0], str = [], ev = []; for (var s = 0; s < streams; s++) str.push(0);
    for (var i = 0; i < k; i++) { s = i % streams; var t = str[s]; for (var e = 0; e < 3; e++) { var b = Math.max(t, free[e]); t = b + c[e]; free[e] = t; ev.push({ i: i, s: s, e: e, a: b, b: t }); } str[s] = t; }
    return { t: Math.max.apply(null, str), ev: ev };
  };
  /* ch 7: small floats. e exponent bits, m mantissa bits; kind 'ieee' keeps the top exponent for infinity, 'fn' (E4M3) loses one code, 'all' (E2M1) loses none */
  C.formats = { fp32: { e: 8, m: 23, k: 'ieee' }, fp16: { e: 5, m: 10, k: 'ieee' }, bf16: { e: 8, m: 7, k: 'ieee' }, e5m2: { e: 5, m: 2, k: 'ieee' }, e4m3: { e: 4, m: 3, k: 'fn' }, e2m1: { e: 2, m: 1, k: 'all' } };
  C.fmax = function (f) { var bias = Math.pow(2, f.e - 1) - 1, top = Math.pow(2, f.e) - 1; if (f.k === 'ieee') return (2 - Math.pow(2, -f.m)) * Math.pow(2, top - 1 - bias); var fr = f.k === 'fn' ? 2 - 2 * Math.pow(2, -f.m) : 2 - Math.pow(2, -f.m); return fr * Math.pow(2, top - bias); };
  C.quant = function (x, f) {
    if (x === 0) return 0; var bias = Math.pow(2, f.e - 1) - 1, s = x < 0 ? -1 : 1, a = Math.abs(x), E = Math.max(Math.floor(Math.log2(a)), 1 - bias), u = Math.pow(2, E - f.m), q = a / u, r = Math.floor(q), d = q - r; if (d > .5 || (d === .5 && r % 2)) r++; return s * Math.min(r * u, C.fmax(f));
  };
  C.block = function (xs, kind) {                                                    /* nvfp4: 16 values share an E4M3 scale; mxfp4: a power of two */
    var mx = Math.max.apply(null, xs.map(Math.abs)), sc = kind === 'mxfp4' ? Math.pow(2, Math.ceil(Math.log2(mx / 6))) : C.quant(mx / 6, C.formats.e4m3); if (!sc) sc = 1; var q = xs.map(function (x) { return C.quant(x / sc, C.formats.e2m1); }), o = q.map(function (v) { return v * sc; }), se = 0, p = 0; xs.forEach(function (x, i) { se += (x - o[i]) * (x - o[i]); p += x * x; }); return { scale: sc, q: q, out: o, err: Math.sqrt(se / p) };
  };
  C.bitsPer = { fp32: 32, bf16: 16, fp8: 8, nvfp4: 4 + 8 / 16, mxfp4: 4 + 8 / 32 };
  /* ch 8 */
  C.trainGB = function (B, dp, tp, zero) { var w = B * 2, g = B * 2, s = B * 12; return { w: w / tp, g: g / tp, s: s / tp / (zero ? dp : 1), all: (w + g + s / (zero ? dp : 1)) / tp }; }; /* B = billions of parameters; 2+2+12 bytes each */
  C.ring = function (n, GB, gbs, us) { return 2 * (n - 1) / n * GB / gbs * 1000 + 2 * (n - 1) * us / 1000; };  /* ms */
  C.ringSteps = function (n) {                                                       /* state after each step: have[i][chunk] = how many contributions */
    var h = [], out = [], i, c, s; for (i = 0; i < n; i++) { h.push([]); for (c = 0; c < n; c++) h[i].push(1); } var snap = function () { return h.map(function (r) { return r.slice(); }); }; out.push({ h: snap(), sent: [] });
    for (s = 0; s < 2 * (n - 1); s++) { var sent = []; for (i = 0; i < n; i++) { c = s < n - 1 ? ((i - s) % n + n) % n : ((i + 1 - (s - n + 1)) % n + n) % n; sent.push({ from: i, to: (i + 1) % n, c: c, v: h[i][c] }); } sent.forEach(function (x) { h[x.to][x.c] = s < n - 1 ? h[x.to][x.c] + x.v : x.v; }); out.push({ h: snap(), sent: sent }); }
    return out;
  };
  /* ch 9: one-way GB/s of common roads */
  C.links = [['HBM4 on Rubin', 19200], ['HBM3e on B200', 8000], ['NVLink 6 (one way)', 1500], ['NVLink 5 (one way)', 900], ['NVLink-C2C, Vera (one way)', 900], ['PCIe 6 ×16', 128], ['800 Gb/s network port', 100], ['PCIe 5 ×16', 64], ['NVMe drive', 14]];
  /* ch 11, 13 */
  C.site = function (racks, kw, pue, price) { var mw = racks * kw * pue / 1000; return { mw: mw, year: mw * 1000 * 8760 * price }; };
  C.own = function (o) { var h = o.years * 8760, cap = o.capex / h, pw = o.kw * o.pue * o.price, run = o.capex * o.ops / 8760; return { cap: cap, pw: pw, run: run, full: cap + pw + run, used: (cap + pw + run) / o.use }; };
  C.perMillion = function (hour, tps) { return hour / (tps * 3600) * 1e6; };
  /* ch 14: an n × n weight-stationary array. Row r of x enters r cycles late. */
  C.systolic = function (W, x) { var n = W.length, a = [], p = [], out = [], fr = [], i, j; for (i = 0; i < n; i++) { a.push(Array(n).fill(null)); p.push(Array(n).fill(null)); out.push(null); }
    for (var t = 0; t < 2 * n; t++) { var a2 = [], p2 = []; for (i = 0; i < n; i++) { a2.push([]); p2.push([]); for (j = 0; j < n; j++) { var v = j ? a[i][j - 1] : (t === i ? x[i] : null), up = i ? p[i - 1][j] : 0; a2[i][j] = v; p2[i][j] = v == null ? null : (up || 0) + W[i][j] * v; } } a = a2; p = p2; for (j = 0; j < n; j++) if (p[n - 1][j] != null) out[j] = p[n - 1][j]; fr.push({ a: a, p: p, out: out.slice() }); } return fr; };
  root.C = C; if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
