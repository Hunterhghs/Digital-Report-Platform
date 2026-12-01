/* Charts & Interactive Digital Infrastructure Spillover Model (2026-95) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('die-progress-bar');
    var links = Array.prototype.slice.call(document.querySelectorAll('.hh-topbar__chapters a[href^="#"]'));
    var sections = links
      .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
      .filter(Boolean);

    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.max(0, Math.min(100, (window.scrollY / max) * 100)) : 0;
      if (bar) bar.style.width = pct + '%';

      var active = -1;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].getBoundingClientRect().top <= 120) active = i;
      }
      links.forEach(function (a, idx) {
        a.classList.toggle('is-active', idx === active);
      });
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  function initCharts() {
    Chart.defaults.font.family = 'Inter, -apple-system, BlinkMacSystemFont, sans-serif';
    Chart.defaults.font.size = 11.5;
    Chart.defaults.maintainAspectRatio = false;
    Chart.defaults.responsive = true;

    /* -------------------------------------------------------------------
       Figure 1: Cross-Pillar Spillover Intensity Across Outcomes
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-pillars');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ['Financial Inclusion', 'Public Service Delivery', 'SME Formation', 'Intersectoral Productivity'],
          datasets: [
            { label: 'Connectivity', data: [72, 68, 86, 92], backgroundColor: '#2563eb', borderRadius: 4 },
            { label: 'Digital Identity', data: [90, 94, 74, 65], backgroundColor: '#6d28d9', borderRadius: 4 },
            { label: 'Payment Systems', data: [96, 84, 88, 78], backgroundColor: '#059669', borderRadius: 4 },
            { label: 'Data Infrastructure', data: [68, 86, 82, 90], backgroundColor: '#d97706', borderRadius: 4 },
          ],
        },
        options: {
          plugins: {
            legend: { position: 'top', align: 'start', labels: { usePointStyle: true, boxWidth: 8, padding: 12 } },
            tooltip: { backgroundColor: '#0c0f17', padding: 10, cornerRadius: 8 },
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: '#0c0f17', font: { weight: '500' } } },
            y: {
              min: 0,
              max: 100,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b' },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 15-Year Digital Infrastructure Spillover Model
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-infra-sim');
    if (!el2) return;

    var inInterop = document.getElementById('in-interop');
    var inCapex = document.getElementById('in-capex');
    var inRural = document.getElementById('in-rural');
    var outInterop = document.getElementById('out-interop');
    var outCapex = document.getElementById('out-capex');
    var outRural = document.getElementById('out-rural');
    var kIndex = document.getElementById('k-index');
    var kSme = document.getElementById('k-sme');
    var kLeak = document.getElementById('k-leak');
    var kInc = document.getElementById('k-inc');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      siloed: { i: 20, c: 30, r: 25 },
      hybrid: { i: 60, c: 55, r: 55 },
      open: { i: 90, c: 85, r: 85 },
    };

    var years = ['Yr 0', 'Yr 3', 'Yr 6', 'Yr 9', 'Yr 12', 'Yr 15'];

    function computeCurve(interop, capex, rural) {
      var ni = interop / 100;
      var nc = capex / 100;
      var nr = rural / 100;
      // Network-effect compounding exponent rises with interoperability & last-mile reach
      var growthPower = 0.28 + 0.55 * ni + 0.35 * nc + 0.28 * nr;
      var series = years.map(function (_, idx) {
        var t = idx * 3;
        if (t === 0) return 10;
        var val = 10 + 14 * Math.pow(t, 0.72 + 0.42 * growthPower) * (0.45 + 0.55 * ni);
        return Math.round(val);
      });
      return series;
    }

    var siloedRef = computeCurve(20, 30, 25);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Infrastructure Architecture (Index)',
            data: [],
            borderColor: '#a78bfa',
            backgroundColor: 'rgba(167, 139, 250, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.34,
            pointRadius: 3,
            pointBackgroundColor: '#c4b5fd',
          },
          {
            label: 'Siloed Proprietary Baseline (Index)',
            data: siloedRef,
            borderColor: '#64748b',
            borderWidth: 2,
            borderDash: [5, 5],
            tension: 0.34,
            pointRadius: 0,
          },
        ],
      },
      options: {
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', align: 'start', labels: { color: '#cbd5e1', usePointStyle: true, boxWidth: 8, padding: 12 } },
          tooltip: {
            backgroundColor: '#1e293b',
            padding: 10,
            cornerRadius: 8,
            callbacks: { label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y; } },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: {
            min: 0,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8' },
          },
        },
      },
    });

    function sync() {
      var i = Number(inInterop.value);
      var c = Number(inCapex.value);
      var r = Number(inRural.value);

      outInterop.textContent = i + ' / 100';
      outCapex.textContent = c + ' / 100';
      outRural.textContent = r + ' / 100';

      var active = computeCurve(i, c, r);
      var mult = Math.max(1, active[5] / siloedRef[5]);
      var smeLift = Math.round(6 + 0.24 * i + 0.18 * c + 0.14 * r);
      var leakCut = Math.round(10 + 0.38 * i + 0.26 * c + 0.12 * r);
      var yrsSaved = Math.max(0, Math.round(((i + c + r) / 3 - 25) * 0.18));

      kIndex.textContent = mult.toFixed(1) + '×';
      kSme.textContent = '+' + smeLift + '%';
      kLeak.textContent = '−' + Math.min(78, leakCut) + '%';
      kInc.textContent = yrsSaved + ' yrs';

      simChart.data.datasets[0].data = active;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.i === i && pr.c === c && pr.r === r));
      });
    }

    [inInterop, inCapex, inRural].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inInterop.value = pr.i;
        inCapex.value = pr.c;
        inRural.value = pr.r;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
