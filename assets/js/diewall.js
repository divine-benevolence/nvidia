/* The Die Wall: every die at one scale. Also draws the strip on the home page. */
(function () {
  'use strict';
  var R = V.rect, T = V.t, H = V.h, RET = [26, 33];
  function size(d) { if (!d.mm) return RET; var w = Math.sqrt(d.mm / 1.18); return [w, d.mm / w]; }
  function width(d) { return size(d)[0] * d.n + (d.st ? 26 : 0); }
  function chip(d, x, base, k, tag) {
    var s = size(d), w = s[0] * k, h = s[1] * k, g = [], hb = 11 * k, ox = d.st ? 13 * k : 0, i;
    for (i = 0; i < d.st; i++) { var per = d.st / 2, r = i % per, side = i < per ? 0 : 1, top = -h + (h - hb) * (per > 1 ? r / (per - 1) : .5); g.push(R(side ? ox + w * d.n + 2 * k : 0, top, hb, Math.min(hb, h / per) * .92, 'd4', { style: 'opacity:.8' })); }
    for (i = 0; i < d.n; i++) g.push(V.g(ox + i * w, -h, V.dieArt(w - (d.n > 1 ? .4 * k : 0), h, d.sm / d.n, { k: d.yr % 5 + i })));
    if (!d.mm) g.push(R(ox - 1, -h - 1, w * d.n + 2, h + 2, '', { style: 'fill:none;stroke:var(--gold);stroke-dasharray:4 3' }));
    return V.s(tag || 'g', { transform: 'translate(' + x + ' ' + base + ')', class: 'dz', 'data-id': d.id }, g);
  }
  addEventListener('DOMContentLoaded', function () {
    var src = document.getElementById('dies'); if (!src) return; var D = JSON.parse(src.textContent), strip = document.getElementById('strip'), box = document.getElementById('dw');
    if (strip) { var P = D.filter(function (d) { return ['gt200', 'gp100', 'gv100', 'ga100', 'gh100', 'b200', 'rubin'].indexOf(d.id) >= 0; }), k = 3.05, x = 6, W = P.reduce(function (a, d) { return a + width(d) * k + 16; }, 0), s = V.svg(W, 150); P.forEach(function (d) { var a = V.s('a', { href: strip.dataset.href + '#' + d.id, 'aria-label': d.name }, [chip(d, x, 112, k), T(x + (d.st ? 13 * k : 0), 128, d.name, 'b'), T(x + (d.st ? 13 * k : 0), 142, d.yr + ', ' + d.t + ' bn', 'sm dim')]); s.appendChild(a); x += width(d) * k + 16; }); strip.appendChild(s); }
    if (!box) return;
    var st = { o: 'yr', life: false, cal: 1, id: (location.hash || '#gh100').slice(1) }; if (!D.some(function (d) { return d.id === st.id; })) st.id = 'gh100';
    var bar = H('div', { class: 'dw-c' }), wall = H('div', { class: 'dw-w', tabindex: 0, 'aria-label': 'Dies drawn to one scale' }), sheet = H('div', { class: 'sheet', 'aria-live': 'polite' }), note = H('p', { class: 'dim' });
    function seg(l, opts, get, set) { var g = H('div', { class: 'seg', role: 'radiogroup', 'aria-label': l }, opts.map(function (o) { return H('button', { type: 'button', role: 'radio', on: { click: function () { set(o[0]); all(); } } }, o[1]); })); bar.appendChild(H('div', { class: 'ct ct-seg' }, [H('span', { class: 'cl' }, l), g])); return function () { [].forEach.call(g.children, function (b, i) { b.setAttribute('aria-checked', get() === opts[i][0]); }); }; }
    var u1 = seg('Order by', [['yr', 'Year'], ['mm', 'Size'], ['t', 'Transistors'], ['den', 'Packing density']], function () { return st.o; }, function (v) { st.o = v; }), u2 = seg('Scale', [[false, 'Fit the page'], [true, 'Life size']], function () { return st.life; }, function (v) { st.life = v; });
    var rg = H('input', { type: 'range', min: .7, max: 1.6, step: .01, value: 1, 'aria-label': 'Calibrate', on: { input: function () { st.cal = +rg.value; draw(); } } }), cal = H('label', { class: 'ct' }, [H('span', { class: 'cl' }, 'Match the outline to a bank card'), rg]); bar.appendChild(cal);
    function area(d) { return d.mm ? d.mm * d.n : 858 * d.n; }
    function val(d) { return st.o === 'mm' ? area(d) : st.o === 't' ? d.t : st.o === 'den' ? d.t * 1000 / area(d) : d.yr; }
    function draw() {
      cal.style.display = st.life ? '' : 'none'; var W = Math.max(300, wall.clientWidth - 34), k = st.life ? 96 / 25.4 * st.cal : Math.max(2.7, Math.min(4.4, W / 230)), L = D.slice().sort(function (a, b) { return val(a) - val(b) || a.yr - b.yr; }), x = 4, y = 34 * k + 8, rows = [[]], g = [], G = 22; if (st.life) { g.push(R(4, 4, 85.6 * k, 53.98 * k, '', { rx: 3.2 * k, style: 'fill:none;stroke:#C99A3B;stroke-dasharray:6 4' })); g.push(T(16, 24, 'a bank card, 85.6 mm wide', 'dim')); y += 58 * k; }
      L.forEach(function (d) { var w = Math.max(width(d) * k, 86); if (x + w > W && x > 4) { x = 4; y += 34 * k + 62; } var c = chip(d, x, y, k); c.setAttribute('tabindex', 0); c.setAttribute('role', 'button'); c.setAttribute('aria-label', d.name); if (d.id === st.id) c.classList.add('sel'); function pick() { st.id = d.id; history.replaceState(null, '', '#' + d.id); all(); } c.addEventListener('click', pick); c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); wall.querySelector('[data-id="' + d.id + '"]').focus(); } }); g.push(c); g.push(T(x, y + 17, d.name, 'b')); g.push(T(x, y + 32, st.o === 'yr' ? d.yr : st.o === 'mm' ? (d.mm ? d.mm + ' mm²' : 'not published') : st.o === 't' ? d.t + ' billion' : (d.mm ? '' : 'at least ') + V.fmt(val(d), 0) + ' M/mm²', 'sm dim')); x += w + G; });
      wall.textContent = ''; var s = V.svg(W, y + 44, g); s.style.width = W + 'px'; s.style.height = (y + 44) + 'px'; wall.appendChild(s);
    }
    function card() {
      var d = D.filter(function (q) { return q.id === st.id; })[0], M = { t: 336, a: 1716, bw: 19200, w: 2300 }; function row(a, b, r) { return '<tr><td>' + a + (r ? '<span class="bar" style="width:' + Math.max(1, r * 100).toFixed(1) + '%"></span>' : '') + '</td><td>' + b + '</td></tr>'; }
      sheet.innerHTML = '<div><h3>' + d.name + '</h3><p>' + d.arch + ', ' + d.yr + '. Sold as the ' + d.p + '.</p><p>' + d.why + '</p></div><div><table>' + row('Transistors', d.t + ' billion', d.t / M.t) + row('Silicon area', d.mm ? d.mm * d.n + ' mm²' : 'not published; drawn at the printing limit', d.mm ? area(d) / M.a : 0) + row('Process', d.nm) + row('SMs on the full chip', d.sm) + row('Memory', d.mem) + row('Memory speed', d.bw >= 1000 ? V.fmt(d.bw / 1000) + ' TB/s' : d.bw + ' GB/s', d.bw / M.bw) + row('Power of the ' + d.p, d.w + ' W', d.w / M.w) + '</table></div>';
    }
    function all() { u1(); u2(); draw(); card(); }
    box.appendChild(bar); box.appendChild(wall); box.appendChild(sheet); all(); addEventListener('resize', draw);
    addEventListener('hashchange', function () { var h = location.hash.slice(1); if (D.some(function (d) { return d.id === h; })) { st.id = h; all(); } });
  });
})();
