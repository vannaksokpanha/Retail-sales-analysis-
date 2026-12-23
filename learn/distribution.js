/* distribution.js — interactive labs for Slide 4 (normal, Q-Q, Shapiro-Wilk, CLT)
   Offline vanilla JS. Exposes window.drawDistribution(el, id, step).
   Scoped CSS is embedded below (all classes prefixed .dist-). */
(function () {
  'use strict';

  /* ---------- constants from the project (lessons.js / notebook) ---------- */
  var SALES_MEAN = 229.86, SALES_SD = 623.25;
  var W_SALES = 0.4438, W_PROFIT = 0.4311, W_MONTH = 0.9553, P_MONTH = 0.0653;

  /* ---------- helpers ---------- */
  var COL = { navy: '#1e2a4a', orange: '#e2622b', teal: '#0f8b7e', blue: '#2f6db5', ivory: '#fff8f1' };
  var GRID = '#eadfd2';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function fmt(x, d) { return Number(x).toLocaleString('en-US', { minimumFractionDigits: d == null ? 0 : d, maximumFractionDigits: d == null ? 0 : d }); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function mean(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return a.length ? s / a.length : 0; }
  function sd(a) { var m = mean(a), s = 0; for (var i = 0; i < a.length; i++) { var d = a[i] - m; s += d * d; } return a.length > 1 ? Math.sqrt(s / (a.length - 1)) : 0; }
  function mulberry32(seed) { // deterministic PRNG: every reload tells the same story
    var a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // Normal CDF (Abramowitz & Stegun 7.1.26, error < 7.5e-8)
  function phi(z) {
    var s = z < 0 ? -1 : 1, x = Math.abs(z) / Math.SQRT2;
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return 0.5 * (1 + s * y);
  }
  function normalPdf(x, m, s) { var z = (x - m) / s; return Math.exp(-0.5 * z * z) / (s * Math.sqrt(2 * Math.PI)); }
  function zToPct(z) { return Math.round((phi(z) - phi(-z)) * 100); }
  function path(pts, closeY) {
    var d = '';
    for (var i = 0; i < pts.length; i++) d += (i ? 'L' : 'M') + (Math.round(pts[i][0] * 10) / 10) + ',' + (Math.round(pts[i][1] * 10) / 10);
    if (closeY != null && pts.length) d += 'L' + (Math.round(pts[pts.length - 1][0] * 10) / 10) + ',' + closeY + 'L' + (Math.round(pts[0][0] * 10) / 10) + ',' + closeY + 'Z';
    return d;
  }
  function scaleX(x0, x1, w, padL, padR) { return function (x) { return padL + (x - x0) / (x1 - x0) * (w - padL - padR); }; }

  /* ---------- shared skeleton ---------- */
  function wrap(html) { return '<div class="dist-root">' + html + '</div>'; }
  function labHead(kicker, title, sub) {
    return '<div class="dist-head"><span class="dist-kicker">' + esc(kicker) + '</span>' +
      '<h3 class="dist-title">' + esc(title) + '</h3>' + (sub ? '<p class="dist-sub">' + esc(sub) + '</p>' : '') + '</div>';
  }
  function labNote(html) { return '<div class="dist-note">' + html + '</div>'; }
  function sliderHtml(k, label, min, max, stepv, val, valText, aria) {
    return '<label class="dist-slider"><span>' + label + ' <b data-out="' + k + '">' + valText + '</b></span>' +
      '<input type="range" min="' + min + '" max="' + max + '" step="' + stepv + '" value="' + val + '" data-k="' + k + '" aria-label="' + esc(aria) + '"></label>';
  }

  /* ======================================================================
     NORMAL LAB — drag mean / SD / cut point and watch the bell and the
     shaded area respond. x-axis is dollars so the shape is concrete.
     ====================================================================== */
  function normalLab(el, step) {
    var W = 480, H = 250, padL = 40, padR = 14, padT = 26, padB = 42;
    var x0 = -400, x1 = 850;
    var X = scaleX(x0, x1, W, padL, padR);
    var state = { mean: 230, sd: 62, z: step === 3 ? 3 : 1, mode: 'middle' };

    el.innerHTML = wrap(
      labHead('Normal curve', 'Bend the bell, then slice it', 'Drag the sliders: the mean slides the bell left or right; the SD makes it narrow or wide. The height rescales so the shape stays visible.') +
      '<div class="dist-lab">' +
        '<div data-slot="svg"></div>' +
        '<div data-slot="stats" aria-live="polite"></div>' +
        '<div class="dist-controls">' +
          sliderHtml('mean', 'Mean $', 0, 450, 5, state.mean, '$230', 'Mean') +
          sliderHtml('sd', 'SD $', 20, 120, 2, state.sd, '$62', 'Standard deviation') +
          sliderHtml('z', 'Cut point', -3, 3, 0.1, state.z, '+1.0σ', 'Cut point in standard deviations') +
        '</div>' +
        '<div class="dist-seg" role="group" aria-label="Which area to shade">' +
          '<button type="button" class="dist-segbtn' + (state.mode === 'middle' ? ' is-on' : '') + '" data-mode="middle" aria-pressed="' + (state.mode === 'middle') + '">Central area ±z</button>' +
          '<button type="button" class="dist-segbtn' + (state.mode === 'tail' ? ' is-on' : '') + '" data-mode="tail" aria-pressed="' + (state.mode === 'tail') + '">Right tail only</button>' +
        '</div>' +
      '</div>' +
      labNote('<b>68–95–99.7 rule.</b> Set the cut to ±1σ and the shaded centre holds about <b>68%</b> of the data; at ±2σ it is about <b>95%</b>; at ±3σ it is <b>99.7%</b>. That is the whole bell in three numbers.')
    );

    var root = el.querySelector('.dist-root');
    var svgSlot = root.querySelector('[data-slot=svg]');
    var statSlot = root.querySelector('[data-slot=stats]');
    var outMean = root.querySelector('[data-out=mean]');
    var outSd = root.querySelector('[data-out=sd]');
    var outZ = root.querySelector('[data-out=z]');
    var modeBtns = root.querySelectorAll('[data-mode]');

    function update() {
      var m = state.mean, s = state.sd, z = state.z, mode = state.mode;
      var peak = 1 / (s * Math.sqrt(2 * Math.PI));
      var yMax = peak * 1.18;
      var Y = function (v) { return padT + (1 - Math.min(v, yMax) / yMax) * (H - padT - padB); };

      var grids = '', ticks = '';
      [0.25, 0.5, 0.75, 1].forEach(function (f) {
        var y = Y(yMax * f);
        grids += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="' + GRID + '"/>';
      });
      [-400, -200, 0, 200, 400, 600, 800].forEach(function (v) {
        var x = X(v);
        grids += '<line x1="' + x + '" y1="' + padT + '" x2="' + x + '" y2="' + (H - padB) + '" stroke="' + GRID + '"/>';
        ticks += '<text x="' + x + '" y="' + (H - padB + 20) + '" text-anchor="middle" class="dist-tick">' + v + '</text>';
      });

      function curvePts(from, to, n) {
        var pts = [], lo = Math.max(x0, from), hi = Math.min(x1, to), dx;
        if (hi <= lo) return pts;
        dx = (hi - lo) / (n || 96);
        for (var x = lo; x <= hi + 1e-9; x += dx) pts.push([X(x), Y(normalPdf(x, m, s))]);
        return pts;
      }

      var cut = m + z * s;
      var shadePath = '', linePath = '';
      if (mode === 'middle') {
        if (Math.abs(z) > 0.01) {
          var mid = curvePts(m - z * s, m + z * s, 80);
          shadePath = path(mid, Y(0));
          linePath = path(mid);
        }
      } else {
        var tail = curvePts(cut, x1, 70);
        shadePath = path(tail, Y(0));
        linePath = path(tail);
      }
      var pct = mode === 'middle' ? zToPct(z) : Math.round((1 - phi(z)) * 100);

      var svg = '<svg class="dist-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Normal curve with mean ' + fmt(m) + ', SD ' + fmt(s) + ', cut at ' + (z > 0 ? '+' : '') + z.toFixed(1) + ' sigma">' +
        '<defs><linearGradient id="distNrmGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + COL.orange + '" stop-opacity="0.55"/><stop offset="100%" stop-color="' + COL.orange + '" stop-opacity="0.10"/></linearGradient></defs>' +
        grids + ticks +
        '<line x1="' + padL + '" y1="' + Y(0) + '" x2="' + (W - padR) + '" y2="' + Y(0) + '" stroke="' + COL.navy + '" stroke-width="1.4"/>' +
        (shadePath ? '<path d="' + shadePath + '" fill="url(#distNrmGrad)"/>' : '') +
        '<path d="' + path(curvePts(m - 4.2 * s, m + 4.2 * s, 140)) + '" fill="none" stroke="' + COL.navy + '" stroke-width="2.6" stroke-linecap="round"/>' +
        (linePath ? '<path d="' + linePath + '" fill="none" stroke="' + COL.orange + '" stroke-width="3" stroke-linecap="round"/>' : '') +
        '<line x1="' + X(m) + '" y1="' + padT + '" x2="' + X(m) + '" y2="' + Y(0) + '" stroke="' + COL.teal + '" stroke-width="1.6" stroke-dasharray="4 4"/>' +
        '<circle cx="' + X(m) + '" cy="' + Y(peak) + '" r="4" fill="' + COL.teal + '"/>' +
        '<line x1="' + X(cut) + '" y1="' + (padT - 4) + '" x2="' + X(cut) + '" y2="' + Y(0) + '" stroke="' + COL.orange + '" stroke-width="1.6"/>' +
        '<circle cx="' + X(cut) + '" cy="' + (padT - 8) + '" r="5" fill="' + COL.orange + '" stroke="' + COL.ivory + '" stroke-width="1.8"/>' +
        '<text x="' + (X(cut) > W - 80 ? X(cut) - 9 : X(cut) + 9) + '" y="' + (padT - 4) + '" text-anchor="' + (X(cut) > W - 80 ? 'end' : 'start') + '" class="dist-tag" fill="' + COL.orange + '">cut $' + fmt(cut) + '</text>' +
        '<text x="' + (padL + 2) + '" y="' + (padT + 2) + '" class="dist-axis-note">sales per order ($)</text>' +
        '</svg>';

      svgSlot.innerHTML = svg;
      statSlot.innerHTML = '<div class="dist-stats">' +
        '<div class="dist-stat"><span>Mean</span><b>' + fmt(m) + '</b></div>' +
        '<div class="dist-stat"><span>SD</span><b>' + fmt(s) + '</b></div>' +
        '<div class="dist-stat"><span>Cut at</span><b>' + fmt(cut) + '</b></div>' +
        '<div class="dist-stat dist-stat-hi"><span>' + (mode === 'middle' ? 'Inside ±z' : 'Right of cut') + '</span><b>' + pct + '%</b></div>' +
        '</div>';

      outMean.textContent = '$' + fmt(m);
      outSd.textContent = '$' + fmt(s);
      outZ.textContent = (z > 0 ? '+' : '') + z.toFixed(1) + 'σ';
      Array.prototype.forEach.call(modeBtns, function (b) {
        var on = b.getAttribute('data-mode') === mode;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', String(on));
      });
    }

    Array.prototype.forEach.call(root.querySelectorAll('input[data-k]'), function (inp) {
      inp.addEventListener('input', function () {
        state[inp.getAttribute('data-k')] = parseFloat(inp.value);
        update();
      });
    });
    Array.prototype.forEach.call(modeBtns, function (b) {
      b.addEventListener('click', function () { state.mode = b.getAttribute('data-mode'); update(); });
    });

    update();
  }

  /* ======================================================================
     Q-Q LAB — the real figure (4164×1290) has three panels; each button
     shows one real panel through a CSS crop window (overflow hidden + a
     scaled <img> shifted with transform).
     Crop window: 32% of image width, 84% of image height.
     Image shown at 312.5% of the window width (1 / 0.32).
     ====================================================================== */
  function qqLab(el, step) {
    var IMG = '../figures/fig05b_normality_qq.png';
    var SCALE = 3.125;                 // image width / window width
    var CROP_H = 0.84;                 // fraction of image height shown
    var PAD_TOP = (CROP_H * SCALE * 1290 / 4164 * 100).toFixed(2) + '%'; // 81.32%

    var panels = [
      {
        key: 'A', name: 'Order Sales (n = 500 sample)', short: 'Order Sales', color: COL.blue,
        ox: 0.004, oy: 0.150,
        head: 'Order Sales — a long right tail',
        note: 'Flat on the left, then <b>curving far above</b> the orange line on the right. That upward bend is the huge right tail: a few orders are worth thousands.',
        stats: [['W', W_SALES.toFixed(4)], ['p', '< 0.001']], shape: 'Right-skewed', verdict: 'Not normal', vcol: COL.orange
      },
      {
        key: 'B', name: 'Order Profit (n = 500 sample)', short: 'Order Profit', color: COL.orange,
        ox: 0.336, oy: 0.150,
        head: 'Order Profit — heavy on both sides',
        note: 'An <b>S shape</b>: it dives below the line on the left and shoots above it on the right. Both tails are fatter than a normal bell — big losses and big gains.',
        stats: [['W', W_PROFIT.toFixed(4)], ['p', '< 0.001']], shape: 'Heavy both tails', verdict: 'Not normal', vcol: COL.orange
      },
      {
        key: 'C', name: 'Monthly Total Sales (n = 48)', short: 'Monthly Sales', color: COL.teal,
        ox: 0.664, oy: 0.150,
        head: 'Monthly Total Sales — close to the line',
        note: 'Dots <b>hug the orange line</b> for most months, with only small wiggles at the ends. Nothing here screams “not normal”.',
        stats: [['W', W_MONTH.toFixed(4)], ['p', P_MONTH.toFixed(4)]], shape: 'Nearly straight', verdict: 'Fail to reject', vcol: COL.teal
      }
    ];
    var idx = (step >= 1 && step <= 3) ? step - 1 : 0;

    var tabsHtml = '';
    panels.forEach(function (q, k) {
      tabsHtml += '<button type="button" role="tab" aria-selected="false" class="dist-tab" data-i="' + k + '"><b>' + q.key + '</b><span>' + esc(q.short) + '</span></button>';
    });

    el.innerHTML = wrap(
      labHead('Q-Q plot', 'Read the real Q-Q plot, panel by panel', 'Blue dots = your sorted data. Orange line = what a normal distribution would predict. Dots on the line mean normal; bends mean the shape differs.') +
      '<div class="dist-tabs" role="tablist" aria-label="Q-Q panels">' + tabsHtml + '</div>' +
      '<div class="dist-qqwrap">' +
        '<button type="button" class="dist-arrow" data-nav="-1" aria-label="Previous panel">‹</button>' +
        '<div class="dist-qqstage"><div class="dist-qqcrop" data-slot="crop" style="padding-top:' + PAD_TOP + '">' +
          '<img class="dist-qqimg" data-slot="img" src="' + IMG + '" alt="Figure 5b: normal Q-Q plots for Order Sales, Order Profit and Monthly Total Sales" draggable="false" style="width:' + (SCALE * 100) + '%">' +
        '</div></div>' +
        '<button type="button" class="dist-arrow" data-nav="1" aria-label="Next panel">›</button>' +
      '</div>' +
      '<div class="dist-qqcap" data-slot="cap" aria-live="polite"></div>' +
      '<div class="dist-stats dist-stats-qq" data-slot="metrics"></div>' +
      labNote('<b>How to read one:</b> look at the <b>middle</b> (should sit on the line), the <b>ends</b> (bends = heavy tails) and the <b>slope</b> (steep = wide spread). Panel A bends up at the right → right tail. Panel B makes an S → both tails. Panel C sits near the line → consistent with normal, but that is <b>not proof</b> of normality.') +
      '<p class="dist-fine">Source: <code>figures/fig05b_normality_qq.png</code> — every button shows one real panel of the original figure.</p>'
    );

    var root = el.querySelector('.dist-root');
    var img = root.querySelector('[data-slot=img]');
    var crop = root.querySelector('[data-slot=crop]');
    var capSlot = root.querySelector('[data-slot=cap]');
    var metricSlot = root.querySelector('[data-slot=metrics]');
    var tabBtns = root.querySelectorAll('.dist-tab');

    img.addEventListener('error', function () {
      crop.innerHTML = '<div class="dist-qqmiss">Figure not found:<br><code>figures/fig05b_normality_qq.png</code></div>';
    });

    function update() {
      var p = panels[idx];
      img.style.transform = 'translate(' + (-p.ox * 100) + '%,' + (-p.oy * 100) + '%)';
      capSlot.innerHTML = '<h4 style="color:' + p.color + '">Panel ' + p.key + ' — ' + esc(p.head) + '</h4><p>' + p.note + '</p>';
      metricSlot.innerHTML = '<div class="dist-stat"><span>W</span><b>' + p.stats[0][1] + '</b></div>' +
        '<div class="dist-stat"><span>p-value</span><b>' + p.stats[1][1] + '</b></div>' +
        '<div class="dist-stat"><span>Shape</span><b>' + esc(p.shape) + '</b></div>' +
        '<div class="dist-stat dist-stat-hi" style="border-color:' + p.vcol + '"><span>Shapiro-Wilk, α 0.05</span><b style="color:' + p.vcol + '">' + esc(p.verdict) + '</b></div>';
      Array.prototype.forEach.call(tabBtns, function (t, k) {
        var on = k === idx;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', String(on));
        t.setAttribute('tabindex', on ? '0' : '-1');
      });
    }

    Array.prototype.forEach.call(tabBtns, function (t) {
      t.addEventListener('click', function () { idx = parseInt(t.getAttribute('data-i'), 10); update(); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          idx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + panels.length) % panels.length;
          update();
          tabBtns[idx].focus();
        }
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-nav]'), function (b) {
      b.addEventListener('click', function () {
        idx = (idx + parseInt(b.getAttribute('data-nav'), 10) + panels.length) % panels.length;
        update();
      });
    });

    update();
  }

  /* ======================================================================
     SHAPIRO LAB — pick a real dataset, drag alpha, see the p-marker and
     the verdict move. The alpha slider is never destroyed (DOM is stable
     so dragging keeps working).
     ====================================================================== */
  function shapiroLab(el, step) {
    var sets = [
      { name: 'Order Sales (n = 500)', W: W_SALES, p: 0.0004, pLabel: '< 0.001', why: 'Violently right-skewed: most orders are small, a few are huge.' },
      { name: 'Order Profit (n = 500)', W: W_PROFIT, p: 0.0004, pLabel: '< 0.001', why: 'Heavy tails on both sides: very big losses and very big gains.' },
      { name: 'Monthly Sales (n = 48)', W: W_MONTH, p: P_MONTH, pLabel: P_MONTH.toFixed(4), why: 'Close to the line on the Q-Q plot; with only 48 months the test has little power.' }
    ];
    var state = { i: 0, alpha: 0.05 };
    var W = 480, H = 168, padL = 24, padR = 24, padT = 48, padB = 40;
    var axisY = H - padB;
    var pMin = 0.00001, pMax = 0.99;
    var L0 = Math.log10(pMin), L1 = Math.log10(pMax);
    var X = function (p) { return padL + (Math.log10(clamp(p, pMin, pMax)) - L0) / (L1 - L0) * (W - padL - padR); };
    var ticksAt = [0.0001, 0.001, 0.01, 0.05, 0.50];

    var pick = '<div class="dist-seg dist-seg-wrap" role="group" aria-label="Choose a dataset">';
    sets.forEach(function (q, k) { pick += '<button type="button" class="dist-segbtn" data-set="' + k + '" aria-pressed="false">' + esc(q.name) + '</button>'; });
    pick += '</div>';

    el.innerHTML = wrap(
      labHead('Shapiro-Wilk', 'Where is p? Where is α?', 'H0 says “the data are normal”. W runs 0 → 1 (1 = perfect match). If p is smaller than your chosen α, you reject H0.') +
      pick +
      '<div class="dist-lab">' +
        '<div data-slot="svg"></div>' +
        '<p class="dist-fine dist-scale-note">p-value shown on a log scale — each step is ×10.</p>' +
      '</div>' +
      '<label class="dist-slider dist-slider-wide"><span>Your decision line α = <b data-out="alpha">0.05</b></span>' +
      '<input type="range" min="0.01" max="0.20" step="0.01" value="0.05" data-k="alpha" aria-label="Alpha decision threshold"></label>' +
      '<div data-slot="verdict" aria-live="polite"></div>' +
      labNote('<b>Try it:</b> push α down to 0.01 or up to 0.20 and watch Monthly Sales (p = 0.0653) switch sides. The test did not change — your decision line did. And “fail to reject” only means <b>not enough evidence</b>; it is never proof of normality.') +
      '<p class="dist-fine">Real outputs from the project notebook (the report uses α = 0.05).</p>'
    );

    var root = el.querySelector('.dist-root');
    var svgSlot = root.querySelector('[data-slot=svg]');
    var verdictSlot = root.querySelector('[data-slot=verdict]');
    var outAlpha = root.querySelector('[data-out=alpha]');
    var setBtns = root.querySelectorAll('[data-set]');

    function update() {
      var s = sets[state.i], a = state.alpha;
      var reject = s.p < a;
      var vcol = reject ? COL.orange : COL.teal;
      var verdict = reject ? 'Reject H0 — evidence of non-normality' : 'Fail to reject H0 — not enough evidence against normality';

      var grid = '', ticks = '';
      ticksAt.forEach(function (t) {
        var x = X(t);
        grid += '<line x1="' + x + '" y1="' + padT + '" x2="' + x + '" y2="' + axisY + '" stroke="' + GRID + '"/>';
        ticks += '<text x="' + x + '" y="' + (axisY + 18) + '" text-anchor="middle" class="dist-tick">' + (t < 0.001 ? t.toFixed(4) : t >= 0.1 ? t.toFixed(2) : t.toFixed(3)) + '</text>';
      });

      var px = X(s.p), ax = X(a), midY = (padT + axisY) / 2;
      var svg = '<svg class="dist-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="p-value against alpha on a log scale: p ' + s.pLabel + ', alpha ' + a.toFixed(2) + '">' +
        '<rect x="' + padL + '" y="' + padT + '" width="' + Math.max(0, ax - padL) + '" height="' + (axisY - padT) + '" fill="' + COL.orange + '" opacity="0.09"/>' +
        '<rect x="' + ax + '" y="' + padT + '" width="' + Math.max(0, W - padR - ax) + '" height="' + (axisY - padT) + '" fill="' + COL.teal + '" opacity="0.08"/>' +
        grid +
        '<line x1="' + padL + '" y1="' + axisY + '" x2="' + (W - padR) + '" y2="' + axisY + '" stroke="' + COL.navy + '" stroke-width="1.4"/>' +
        ticks +
        '<line x1="' + ax + '" y1="' + (padT - 8) + '" x2="' + ax + '" y2="' + axisY + '" stroke="' + COL.navy + '" stroke-width="2" stroke-dasharray="5 4"/>' +
        '<text x="' + clamp(ax, padL + 34, W - padR - 34) + '" y="' + (padT - 16) + '" text-anchor="middle" class="dist-tag" fill="' + COL.navy + '">α = ' + a.toFixed(2) + '</text>' +
        '<line x1="' + px + '" y1="' + (midY + 6) + '" x2="' + px + '" y2="' + axisY + '" stroke="' + vcol + '" stroke-width="1.4" stroke-dasharray="3 3"/>' +
        '<circle cx="' + px + '" cy="' + midY + '" r="7" fill="' + vcol + '" stroke="' + COL.ivory + '" stroke-width="2"/>' +
        '<text x="' + clamp(px, padL + 46, W - padR - 46) + '" y="' + (midY - 16) + '" text-anchor="middle" class="dist-tag" fill="' + vcol + '">p ' + s.pLabel + '</text>' +
        '</svg>';

      svgSlot.innerHTML = svg;
      outAlpha.textContent = a.toFixed(2);
      verdictSlot.innerHTML = '<div class="dist-verdict" style="border-left-color:' + vcol + '">' +
        '<div class="dist-verdict-top"><span>W = <b>' + s.W.toFixed(4) + '</b></span><span>p ' + s.pLabel + '</span><span>α = ' + a.toFixed(2) + '</span><span>n = ' + (s.name.match(/n = (\d+)/) || [])[1] + '</span></div>' +
        '<h4 style="color:' + vcol + '">' + esc(verdict) + '</h4>' +
        '<p>' + esc(s.why) + '</p>' +
        '</div>';
      Array.prototype.forEach.call(setBtns, function (b, k) {
        var on = k === state.i;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', String(on));
      });
    }

    Array.prototype.forEach.call(setBtns, function (b) {
      b.addEventListener('click', function () { state.i = parseInt(b.getAttribute('data-set'), 10); update(); });
    });
    root.querySelector('input[data-k=alpha]').addEventListener('input', function (e) {
      state.alpha = parseFloat(e.target.value);
      update();
    });

    update();
  }

  /* ======================================================================
     CLT LAB — a right-skewed "receipt" population (exponential core plus
     rare big orders, tuned to mean ≈ $230 and SD ≈ $620). Each of 700
     dots is one sample average of n receipts. Raise n: the pile-up
     becomes a narrow bell whose SD follows 623.25 / √n.
     ====================================================================== */
  function cltLab(el, step) {
    var CORE = 40, P_BIG = 0.1705, BIG = 1113.6; // tuned: mean ≈ 230, SD ≈ 623
    var W = 480, H = 250, padL = 44, padR = 16, padT = 22, padB = 44;
    var xMax = 2400, N_SAMPLES = 700;
    var X = scaleX(0, xMax, W, padL, padR);
    var initN = step === 1 || step === 3 ? 100 : step === 2 ? 5 : 1;
    var state = { n: initN, samples: [] };

    var rnd = mulberry32(20261223);
    function drawReceipt() {
      var x = CORE * -Math.log(1 - rnd());
      if (rnd() < P_BIG) x += BIG * -Math.log(1 - rnd());
      return x;
    }
    function drawAverages(n, count) {
      var out = [];
      for (var c = 0; c < count; c++) { var s = 0; for (var j = 0; j < n; j++) s += drawReceipt(); out.push(s / n); }
      return out;
    }
    function skewness(a) {
      var m = mean(a), v = 0, t = 0;
      for (var i = 0; i < a.length; i++) { var d = a[i] - m; v += d * d; t += d * d * d; }
      v /= a.length; t /= a.length;
      return v > 0 ? t / Math.pow(v, 1.5) : 0;
    }
    function histogram(a, bins, bw) {
      var out = new Array(bins).fill(0);
      for (var i = 0; i < a.length; i++) out[Math.min(bins - 1, Math.max(0, Math.floor(a[i] / bw)))]++;
      return out;
    }

    var nValues = [1, 2, 5, 10, 30, 100, 200];
    var nBtnsHtml = nValues.map(function (v) {
      return '<button type="button" class="dist-nbtn" data-n="' + v + '" aria-pressed="false">n = ' + v + '</button>';
    }).join('');

    el.innerHTML = wrap(
      labHead('Central limit theorem', 'Messy receipts → tidy averages', '700 simulated sample averages of the same lumpy Sales data, drawn as a histogram. Raise n and watch it become a narrow bell.') +
      '<div class="dist-nrow" role="group" aria-label="Sample size">' + nBtnsHtml + '</div>' +
      '<div class="dist-lab">' +
        '<div data-slot="svg"></div>' +
        '<div data-slot="stats" aria-live="polite"></div>' +
        '<div data-slot="gauge"></div>' +
      '</div>' +
      labNote('<b>What to notice:</b> these are <i>simulated</i> averages, not the real 9,994 rows — and the orange curve is not fitted to the bars, it is simply the bell with the <i>same mean and SD</i> the 700 averages happen to have. At n = 1 that bell is almost flat: raw receipts are far too skewed for it. By n = 100 the average is about $' + fmt(SALES_MEAN, 2) + ' with SD 623.25 ÷ √100 = $62.33, so a sample mean of $500 would be about 4.3 SD away — very surprising.') +
      '<p class="dist-fine">Simulated illustration, tuned to the project\'s Sales mean ($229.86) and SD ($623.25); the real Sales skew is 12.97, this simulator is a lighter-tailed cousin so you can see convergence quickly. CLT applies to the <b>average</b>, never to a single receipt — and only when rows are independent.</p>'
    );

    var root = el.querySelector('.dist-root');
    var svgSlot = root.querySelector('[data-slot=svg]');
    var statSlot = root.querySelector('[data-slot=stats]');
    var gaugeSlot = root.querySelector('[data-slot=gauge]');
    var nBtns = root.querySelectorAll('[data-n]');

    function update() {
      var a = state.samples, n = state.n;
      var m = mean(a), s = sd(a);
      var theoSD = SALES_SD / Math.sqrt(n);
      var sk = skewness(a);
      // fewer bins for tiny n so the extreme spike stays readable, finer bins for the bell
      var BINS = n <= 5 ? 72 : 160;
      var BW = xMax / BINS;
      var bins = histogram(a, BINS, BW);

      // y-scale: fit the taller of the bell and the tallest bar, with headroom
      var peakDens = s > 0.001 ? 1 / (s * Math.sqrt(2 * Math.PI)) : 0.001;
      var topBin = 0;
      for (var b = 0; b < BINS; b++) if (bins[b] > topBin) topBin = bins[b];
      var yMax = Math.max(peakDens, topBin / (N_SAMPLES * BW)) * 1.18;
      var Y = function (v) { return padT + (1 - Math.min(v, yMax) / yMax) * (H - padT - padB); };
      var grid = '', ticks = '';
      [0.25, 0.5, 0.75, 1].forEach(function (f) {
        var y = Y(yMax * f);
        grid += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="' + GRID + '"/>';
      });
      [0, 400, 800, 1200, 1600, 2000, 2400].forEach(function (v) {
        var x = X(v);
        grid += '<line x1="' + x + '" y1="' + padT + '" x2="' + x + '" y2="' + (H - padB) + '" stroke="' + GRID + '"/>';
        ticks += '<text x="' + x + '" y="' + (H - padB + 20) + '" text-anchor="middle" class="dist-tick">$' + v + '</text>';
      });

      // histogram bars in density units so the bell curve can be compared directly
      var bars = '';
      var dens = 1 / (a.length * BW);
      for (var i = 0; i < BINS; i++) {
        if (!bins[i]) continue;
        var x1 = X(i * BW), x2 = X((i + 1) * BW);
        var w = Math.max(1.2, x2 - x1 - 0.6);
        var hgt = Math.min(H - padB - padT, (H - padB) - Y(bins[i] * dens));
        bars += '<rect x="' + (x1 + 0.3) + '" y="' + (H - padB - hgt) + '" width="' + w + '" height="' + hgt + '" rx="1" fill="' + COL.blue + '" opacity="0.72"/>';
      }

      // normal curve with the same mean and SD
      var pts = [];
      if (s > 0.001) {
        var lo = Math.max(0, m - 4.2 * s), hi = Math.min(xMax, m + 4.2 * s);
        var dx = (hi - lo) / 120;
        for (var x = lo; x <= hi + 1e-9; x += dx) pts.push([X(x), Y(normalPdf(x, m, s))]);
      }
      var meanLabelX = clamp(X(m) + 7, padL, W - padR - 96);

      var svg = '<svg class="dist-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Histogram of 700 sample averages of ' + n + ' receipts each">' +
        grid +
        '<text x="' + (padL + 2) + '" y="' + (padT + 2) + '" class="dist-axis-note">histogram of 700 averages ($) — bars bin many dots</text>' +
        bars +
        '<line x1="' + padL + '" y1="' + (H - padB) + '" x2="' + (W - padR) + '" y2="' + (H - padB) + '" stroke="' + COL.navy + '" stroke-width="1.4"/>' +
        (pts.length ? '<path d="' + path(pts) + '" fill="none" stroke="' + COL.ivory + '" stroke-width="5.5" stroke-linecap="round" opacity="0.9"/>' : '') +
        (pts.length ? '<path d="' + path(pts) + '" fill="none" stroke="' + COL.orange + '" stroke-width="2.6" stroke-linecap="round"/>' : '') +
        '<line x1="' + X(m) + '" y1="' + padT + '" x2="' + X(m) + '" y2="' + (H - padB) + '" stroke="' + COL.orange + '" stroke-width="1.6" stroke-dasharray="4 4"/>' +
        '<text x="' + meanLabelX + '" y="' + (padT + 14) + '" class="dist-tag" fill="' + COL.orange + '">mean $' + fmt(m) + '</text>' +
        (peakDens / yMax < 0.4 ? '<text x="' + clamp(X(m) + 12, padL, W - padR - 150) + '" y="' + (padT + 32) + '" class="dist-tag" fill="' + COL.orange + '">bell of same mean &amp; SD = flat here</text>' : '') +
        ticks +
        '</svg>';

      svgSlot.innerHTML = svg;

      statSlot.innerHTML = '<div class="dist-stats">' +
        '<div class="dist-stat"><span>Mean of averages</span><b>$' + fmt(m, 1) + '</b></div>' +
        '<div class="dist-stat"><span>SD of averages</span><b>$' + fmt(s, 1) + '</b></div>' +
        '<div class="dist-stat"><span>623.25 ÷ √n</span><b>$' + theoSD.toFixed(1) + '</b></div>' +
        '<div class="dist-stat dist-stat-hi"><span>Skew</span><b>' + sk.toFixed(2) + '</b></div>' +
        '</div>';

      var bellWord = sk > 1.5 ? 'Still very skewed' : sk > 0.6 ? 'Bending toward a bell' : 'Almost a bell';
      gaugeSlot.innerHTML = '<div class="dist-gauge">' +
        '<div class="dist-gauge-head"><span>How bell-shaped is it? (skew of the dots)</span><b>' + bellWord + '</b></div>' +
        '<div class="dist-gauge-track"><i style="width:' + Math.round(clamp(1 - sk / 3, 0.02, 1) * 100) + '%"></i></div>' +
        '<div class="dist-gauge-scale"><span>0 = perfect bell</span><span>3+ = very skewed</span></div>' +
        '</div>';

      Array.prototype.forEach.call(nBtns, function (b) {
        var on = parseInt(b.getAttribute('data-n'), 10) === n;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', String(on));
      });
    }

    function resample(n) {
      state.n = n;
      state.samples = drawAverages(n, N_SAMPLES);
      update();
    }

    Array.prototype.forEach.call(nBtns, function (b) {
      b.addEventListener('click', function () { resample(parseInt(b.getAttribute('data-n'), 10)); });
    });

    resample(state.n);
  }

  /* ---------- embedded scoped CSS (every selector starts with .dist-) ---------- */
  var CSS = '' +
    '.dist-root{--ivory:#fff8f1;--navy:#1e2a4a;--orange:#e2622b;--teal:#0f8b7e;--line:#eadfd2;background:#fffaf4;color:#1e2a4a;font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.5;border:1px solid var(--line);border-radius:18px;padding:18px 18px 16px;box-shadow:0 1px 0 rgba(30,42,74,.04);max-width:820px;margin:0 auto;box-sizing:border-box;font-size:15px}' +
    '.dist-root *{box-sizing:border-box}' +
    '.dist-head{margin:0 0 12px}' +
    '.dist-kicker{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--teal);background:rgba(15,139,126,.10);border-radius:999px;padding:3px 10px;margin-bottom:6px}' +
    '.dist-title{margin:2px 0 2px;font-size:20px;line-height:1.25;font-weight:800;color:#1e2a4a;letter-spacing:-.01em}' +
    '.dist-sub{margin:0;color:#5c667c;font-size:13.5px}' +
    '.dist-lab{background:#fffdfa;border:1px solid var(--line);border-radius:14px;padding:10px 12px 12px}' +
    '.dist-svg{display:block;width:100%;height:auto;overflow:visible}' +
    '.dist-tick{font:600 10px ui-monospace,SFMono-Regular,Menlo,monospace;fill:#8a7f70}' +
    '.dist-tag{font:800 11px ui-sans-serif,system-ui,sans-serif}' +
    '.dist-axis-note{font:600 9.5px ui-sans-serif,system-ui,sans-serif;fill:#a09480;letter-spacing:.02em}' +
    '.dist-note{margin:12px 0 0;padding:10px 12px;background:#fff;border-left:3px solid var(--teal);border-radius:0 10px 10px 0;color:#3c4760;font-size:13.5px}' +
    '.dist-note b{color:#1e2a4a}' +
    '.dist-fine{margin:8px 2px 0;color:#8a7f70;font-size:11.5px}' +
    '.dist-fine code{font:600 11px ui-monospace,Menlo,monospace;background:#f6ecdf;padding:1px 4px;border-radius:4px;color:#5a4a34}' +
    '.dist-scale-note{margin:4px 2px 0}' +
    '.dist-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0 0}' +
    '.dist-stat{background:#fff8f1;border:1px solid var(--line);border-radius:10px;padding:7px 9px;min-width:0}' +
    '.dist-stat span{display:block;font-size:10.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#8a7f70;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.dist-stat b{display:block;font-size:17px;font-weight:800;color:#1e2a4a;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.dist-stat-hi{background:#fff;border-color:rgba(226,98,43,.45)}' +
    '.dist-stat-hi b{color:var(--orange)}' +
    '.dist-controls{display:grid;grid-template-columns:1fr;gap:9px;margin:12px 0 10px}' +
    '.dist-slider{display:block;font-size:12.5px;color:#3c4760;font-weight:600}' +
    '.dist-slider span{display:block;margin-bottom:2px}' +
    '.dist-slider b{color:var(--orange);font-variant-numeric:tabular-nums}' +
    '.dist-slider input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:26px;background:transparent;cursor:pointer;margin:0}' +
    '.dist-slider input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:999px;background:linear-gradient(90deg,#f0d8c3,#eadfd2)}' +
    '.dist-slider input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;margin-top:-8px;border-radius:50%;background:var(--orange);border:3px solid #fff;box-shadow:0 1px 5px rgba(30,42,74,.28)}' +
    '.dist-slider input[type=range]::-moz-range-track{height:6px;border-radius:999px;background:#eadfd2}' +
    '.dist-slider input[type=range]::-moz-range-thumb{width:18px;height:18px;border-radius:50%;background:var(--orange);border:3px solid #fff}' +
    '.dist-slider input[type=range]:focus-visible{outline:2px solid var(--teal);outline-offset:3px;border-radius:8px}' +
    '.dist-slider-wide{margin:10px 0 0}' +
    '.dist-seg{display:flex;gap:8px;flex-wrap:wrap}' +
    '.dist-seg-wrap{margin:0 0 10px}' +
    '.dist-segbtn{font:700 12.5px ui-sans-serif,system-ui,sans-serif;color:#3c4760;background:#fff;border:1.5px solid var(--line);border-radius:999px;padding:7px 13px;cursor:pointer;min-height:36px;transition:background .15s,border-color .15s,color .15s}' +
    '.dist-segbtn:hover{border-color:var(--orange);color:var(--orange)}' +
    '.dist-segbtn.is-on{background:var(--orange);border-color:var(--orange);color:#fff}' +
    '.dist-segbtn:focus-visible,.dist-tab:focus-visible,.dist-nbtn:focus-visible,.dist-arrow:focus-visible{outline:2px solid var(--teal);outline-offset:2px}' +
    '.dist-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 10px}' +
    '.dist-tab{display:flex;flex-direction:column;align-items:flex-start;gap:1px;background:#fff;border:1.5px solid var(--line);border-radius:12px;padding:7px 10px;cursor:pointer;text-align:left;color:#3c4760;font:700 12.5px ui-sans-serif,system-ui,sans-serif;min-height:48px;transition:background .15s,border-color .15s}' +
    '.dist-tab b{font-size:15px;color:var(--orange)}' +
    '.dist-tab span{font-size:11px;font-weight:600;color:#8a7f70;line-height:1.25}' +
    '.dist-tab:hover{border-color:var(--orange)}' +
    '.dist-tab.is-on{background:#fff1e6;border-color:var(--orange);box-shadow:inset 0 -2px 0 var(--orange)}' +
    '.dist-tab.is-on span{color:#7a4a2c}' +
    '.dist-qqwrap{display:flex;align-items:center;gap:6px}' +
    '.dist-qqstage{flex:1;min-width:0;border:1px solid var(--line);border-radius:14px;background:#fff;padding:6px;overflow:hidden}' +
    '.dist-qqcrop{position:relative;overflow:hidden;border-radius:10px;background:#fff;width:100%}' +
    '.dist-qqcrop .dist-qqimg{position:absolute;top:0;left:0;height:auto;max-width:none;transform-origin:0 0;user-select:none;-webkit-user-drag:none;will-change:transform}' +
    '.dist-qqmiss{padding:30px 12px;text-align:center;color:#8a7f70;font-size:12.5px;border:1px dashed var(--line);border-radius:10px}' +
    '.dist-arrow{flex:0 0 34px;height:52px;border-radius:12px;border:1.5px solid var(--line);background:#fff;color:var(--orange);font:800 22px/1 ui-sans-serif,system-ui,sans-serif;cursor:pointer;padding:0}' +
    '.dist-arrow:hover{background:#fff1e6;border-color:var(--orange)}' +
    '.dist-qqcap{margin:10px 0 0;padding:10px 12px;background:#fff;border:1px solid var(--line);border-radius:12px}' +
    '.dist-qqcap h4{margin:0 0 3px;font-size:14.5px;font-weight:800}' +
    '.dist-qqcap p{margin:0;font-size:13.5px;color:#3c4760}' +
    '.dist-stats-qq{grid-template-columns:repeat(4,1fr)}' +
    '.dist-stats-qq .dist-stat b{font-size:15px}' +
    '.dist-nrow{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}' +
    '.dist-nbtn{font:700 12px ui-sans-serif,system-ui,sans-serif;color:#3c4760;background:#fff;border:1.5px solid var(--line);border-radius:8px;padding:6px 10px;cursor:pointer;min-height:36px;font-variant-numeric:tabular-nums}' +
    '.dist-nbtn:hover{border-color:var(--orange);color:var(--orange)}' +
    '.dist-nbtn.is-on{background:var(--orange);border-color:var(--orange);color:#fff}' +
    '.dist-gauge{margin:10px 0 0;padding:9px 11px;background:#fff;border:1px solid var(--line);border-radius:12px}' +
    '.dist-gauge-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:12.5px;color:#5c667c;font-weight:600}' +
    '.dist-gauge-head b{color:var(--teal);font-weight:800;text-align:right}' +
    '.dist-gauge-track{height:8px;border-radius:999px;background:#f0e6da;margin:6px 0 4px;overflow:hidden}' +
    '.dist-gauge-track i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,var(--orange),var(--teal));transition:width .25s ease}' +
    '.dist-gauge-scale{display:flex;justify-content:space-between;font-size:10.5px;color:#a09480;font-weight:600}' +
    '.dist-verdict{margin:12px 0 0;padding:11px 13px;background:#fff;border:1px solid var(--line);border-left:4px solid var(--orange);border-radius:0 12px 12px 0}' +
    '.dist-verdict-top{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12.5px;color:#5c667c;font-weight:600;font-variant-numeric:tabular-nums}' +
    '.dist-verdict-top b{color:#1e2a4a}' +
    '.dist-verdict h4{margin:5px 0 2px;font-size:16px;font-weight:800;line-height:1.3}' +
    '.dist-verdict p{margin:0;font-size:13.5px;color:#3c4760}' +
    '@media (max-width:560px){' +
      '.dist-root{padding:13px 11px 12px;border-radius:15px;font-size:14px}' +
      '.dist-title{font-size:17.5px}' +
      '.dist-sub{font-size:12.5px}' +
      '.dist-stats,.dist-stats-qq{grid-template-columns:repeat(2,1fr)}' +
      '.dist-stat b{font-size:16px}' +
      '.dist-tab{padding:6px 7px;min-height:52px}' +
      '.dist-tab span{font-size:10px}' +
      '.dist-tab b{font-size:13.5px}' +
      '.dist-arrow{flex-basis:28px;height:46px;font-size:18px}' +
      '.dist-qqstage{padding:4px}' +
      '.dist-segbtn{font-size:12px;padding:6px 10px}' +
      '.dist-verdict h4{font-size:15px}' +
      '.dist-gauge-head{font-size:11.5px}' +
    '}' +
    '@media (max-width:380px){' +
      '.dist-root{padding:11px 9px 10px}' +
      '.dist-title{font-size:16.5px}' +
      '.dist-stats,.dist-stats-qq{grid-template-columns:repeat(2,1fr);gap:6px}' +
      '.dist-stat{padding:6px 7px}' +
      '.dist-stat span{font-size:9.5px}' +
      '.dist-stat b{font-size:15px}' +
      '.dist-tab span{display:none}' +
      '.dist-tab{align-items:center;min-height:38px;padding:6px 4px}' +
      '.dist-arrow{flex-basis:24px}' +
      '.dist-nbtn{padding:6px 7px;font-size:11.5px}' +
      '.dist-qqwrap{gap:4px}' +
    '}';

  /* ---------- inject CSS once ---------- */
  function injectCss() {
    if (document.getElementById('dist-css')) return;
    var st = document.createElement('style');
    st.id = 'dist-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- public API ---------- */
  function drawDistribution(el, id, step) {
    if (!el) return false;
    injectCss();
    var s = step == null ? 0 : step;
    if (id === 'normal') { normalLab(el, s); return true; }
    if (id === 'qq') { qqLab(el, s); return true; }
    if (id === 'shapiro') { shapiroLab(el, s); return true; }
    if (id === 'clt') { cltLab(el, s); return true; }
    return false;
  }

  window.drawDistribution = drawDistribution;
  window.distributionIDs = { normal: true, qq: true, shapiro: true, clt: true };
})();
