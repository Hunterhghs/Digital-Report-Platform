/* Charts & Interactive Emerging-Market Clean-Tech Diffusion Simulator (2026-112) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('ctde-progress-bar');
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
       Figure 1: 2025–2026 Clean-Tech Inflection vs. Capital-Access Gap (%)
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-cleantech-benchmarks');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Solar + Wind Share of Global Power Demand Growth (2025)',
            'Utility-Scale BESS Cost Reduction Since 2010 (IRENA)',
            'New Utility Renewables Cheaper Than Fossil Plants (2025)',
            'Low-Emissions Share of EMDE Power Investment (IEA 2026)',
            'Electric Share of India 3-Wheeler Sales (2025)',
            'Renewables Share of Global Power Generation (2025)',
            'Electric Share of SE Asia New Car Sales (2025)',
            'Africa Share of Global Energy Investment (2026)',
          ],
          datasets: [
            {
              label: 'Verified Share / Reduction (%)',
              data: [99, 93, 90, 75, 67, 33.8, 20, 3],
              backgroundColor: [
                '#047857',
                '#059669',
                '#10b981',
                '#0d9488',
                '#0284c7',
                '#475569',
                '#d97706',
                '#dc2626',
              ],
              borderRadius: 6,
              barPercentage: 0.68,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0c1412',
              padding: 10,
              cornerRadius: 8,
              callbacks: {
                label: function (ctx) { return ' ' + ctx.parsed.x + '%'; },
              },
            },
          },
          scales: {
            x: {
              min: 0,
              max: 105,
              grid: { color: 'rgba(12,20,18,0.06)' },
              ticks: { color: '#5c6f69', callback: function (v) { return v + '%'; } },
            },
            y: {
              grid: { display: false },
              ticks: { color: '#0c1412', font: { weight: '500' } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2050 Clean-Tech Diffusion Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-ctde-sim');
    if (!el2) return;

    var inWacc = document.getElementById('in-wacc');
    var inGrid = document.getElementById('in-grid');
    var inPaygo = document.getElementById('in-paygo');
    var outWacc = document.getElementById('out-wacc');
    var outGrid = document.getElementById('out-grid');
    var outPaygo = document.getElementById('out-paygo');
    var kHalf = document.getElementById('k-half');
    var kSat = document.getElementById('k-sat');
    var kFuel = document.getElementById('k-fuel');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      stagnant: { w: 25, g: 25, p: 25 },
      derisk: { w: 65, g: 60, p: 60 },
      leapfrog: { w: 90, g: 85, p: 85 },
    };

    var years = ['2025', '2028', '2031', '2034', '2037', '2040', '2043', '2046', '2050'];
    var offsets = [0, 3, 6, 9, 12, 15, 18, 21, 25];

    function runSCurve(wacc, grid, paygo) {
      var nw = wacc / 100;
      var ng = grid / 100;
      var np = paygo / 100;
      var composite = 0.40 * nw + 0.32 * ng + 0.28 * np;
      // Saturation ceiling K (40% to 95%), logistic slope r, midpoint t0
      var K = 40 + 55 * composite;
      var r = 0.11 + 0.24 * composite;
      var t0 = 19.0 - 12.0 * composite;
      var series = offsets.map(function (t) {
        var val = K / (1 + Math.exp(-r * (t - t0)));
        return Math.round(val * 10) / 10;
      });
      var yearsTo50 = null;
      if (K > 51) {
        yearsTo50 = Math.max(3, Math.round(t0 - Math.log(K / 50 - 1) / r));
      }
      return { series: series, composite: composite, K: K, yearsTo50: yearsTo50 };
    }

    var stagnantRef = runSCurve(25, 25, 25);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Clean-Tech S-Curve (% Share)',
            data: [],
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.36,
            pointRadius: 3,
            pointBackgroundColor: '#6ee7b7',
          },
          {
            label: 'High-WACC Stagnation Baseline (% Share)',
            data: stagnantRef.series,
            borderColor: '#64748b',
            borderWidth: 2.2,
            borderDash: [5, 5],
            tension: 0.36,
            pointRadius: 0,
          },
        ],
      },
      options: {
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            align: 'start',
            labels: { color: '#cbd5e1', usePointStyle: true, boxWidth: 8, padding: 12 },
          },
          tooltip: {
            backgroundColor: '#1e293b',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y + '%'; },
            },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: {
            min: 0,
            max: 100,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8', callback: function (v) { return v + '%'; } },
          },
        },
      },
    });

    function sync() {
      var w = Number(inWacc.value);
      var g = Number(inGrid.value);
      var p = Number(inPaygo.value);

      outWacc.textContent = w + ' / 100';
      outGrid.textContent = g + ' / 100';
      outPaygo.textContent = p + ' / 100';

      var res = runSCurve(w, g, p);
      var endAdopt = Math.round(res.series[res.series.length - 1]);
      var fuelAvoided = Math.round(Math.max(0, (res.composite - stagnantRef.composite) * 62));
      var verdict = res.composite >= 0.72 ? 'Clean Leapfrog' : res.composite >= 0.48 ? 'Accelerating' : 'Capital-Stalled';

      kHalf.textContent = res.yearsTo50 ? (res.yearsTo50 + ' yrs') : '>25 yrs';
      kSat.textContent = endAdopt + '%';
      kFuel.textContent = '-' + fuelAvoided + '%';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.w === w && pr.g === g && pr.p === p));
      });
    }

    [inWacc, inGrid, inPaygo].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inWacc.value = pr.w;
        inGrid.value = pr.g;
        inPaygo.value = pr.p;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
