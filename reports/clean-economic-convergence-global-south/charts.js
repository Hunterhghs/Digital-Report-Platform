/* Charts & Interactive Global South Clean Leapfrog Simulator (2026-104) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('cegs-progress-bar');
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
       Figure 1: Regional Clean-Energy Financing Cost (WACC)
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-wacc');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Sub-Saharan Africa',
            'Latin America (Emerging)',
            'South Asia (India / Peers)',
            'Southeast Asia',
            'United States (Reference)',
            'European Union (Reference)',
          ],
          datasets: [
            {
              label: 'Typical Utility-Scale Clean-Energy WACC (% nominal)',
              data: [14.2, 11.4, 10.2, 9.5, 5.4, 4.6],
              backgroundColor: ['#d97706', '#ea580c', '#15803d', '#16a34a', '#94a3b8', '#94a3b8'],
              borderRadius: 6,
              barPercentage: 0.66,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0c0f17',
              padding: 10,
              cornerRadius: 8,
              callbacks: { label: function (ctx) { return ' ~' + ctx.parsed.x.toFixed(1) + '% nominal WACC'; } },
            },
          },
          scales: {
            x: {
              min: 0,
              max: 16,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v + '%'; } },
            },
            y: { grid: { display: false }, ticks: { color: '#0c0f17', font: { weight: '500' } } },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2050 Global South Leapfrog Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-cegs-sim');
    if (!el2) return;

    var inWacc = document.getElementById('in-wacc');
    var inDiff = document.getElementById('in-diff');
    var inGrid = document.getElementById('in-grid');
    var outWacc = document.getElementById('out-wacc');
    var outDiff = document.getElementById('out-diff');
    var outGrid = document.getElementById('out-grid');
    var kClean = document.getElementById('k-clean');
    var kFx = document.getElementById('k-fx');
    var kConv = document.getElementById('k-conv');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      stalled: { w: 13.5, d: 25, g: 25 },
      reform: { w: 8.0, d: 60, g: 55 },
      leapfrog: { w: 5.0, d: 90, g: 85 },
    };

    var years = ['2025', '2030', '2035', '2040', '2045', '2050'];

    function runCurve(wacc, diff, grid) {
      // Lower WACC directly boosts clean capital deployment score (15% -> 0.1, 4% -> 1.0)
      var nw = Math.max(0.1, Math.min(1, (15.5 - wacc) / 11.5));
      var nd = diff / 100;
      var ng = grid / 100;
      var composite = 0.38 * nw + 0.34 * nd + 0.28 * ng;
      var rate = 0.015 + 0.036 * composite;
      var series = years.map(function (_, idx) {
        var t = idx * 5;
        return Math.round(100 * Math.pow(1 + rate, t) * 10) / 10;
      });
      return { series: series, composite: composite, nw: nw, nd: nd };
    }

    var stalledRef = runCurve(13.5, 25, 25);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Global South Clean Leapfrog Path (Index)',
            data: [],
            borderColor: '#22c55e',
            backgroundColor: 'rgba(34, 197, 94, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.34,
            pointRadius: 3,
            pointBackgroundColor: '#86efac',
          },
          {
            label: 'High-WACC Fossil Lock-In Baseline (Index)',
            data: stalledRef.series,
            borderColor: '#64748b',
            borderWidth: 2.2,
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
            min: 95,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8' },
          },
        },
      },
    });

    function sync() {
      var w = Number(inWacc.value);
      var d = Number(inDiff.value);
      var g = Number(inGrid.value);

      outWacc.textContent = w.toFixed(1) + '%';
      outDiff.textContent = d + ' / 100';
      outGrid.textContent = g + ' / 100';

      var res = runCurve(w, d, g);
      var cleanShare = Math.round(28 + 64 * res.composite);
      var fxSaved = (0.7 + 3.6 * res.composite).toFixed(1);
      var endIdx = Math.round(res.series[5]);
      var verdict = res.composite >= 0.72 ? 'Clean Leapfrog' : res.composite >= 0.48 ? 'Transitioning' : 'Fossil Lock-In';

      kClean.textContent = cleanShare + '%';
      kFx.textContent = fxSaved + '% GDP';
      kConv.textContent = String(endIdx);
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle(
          'is-on',
          Boolean(pr && Math.abs(pr.w - w) < 0.01 && pr.d === d && pr.g === g),
        );
      });
    }

    [inWacc, inDiff, inGrid].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inWacc.value = pr.w;
        inDiff.value = pr.d;
        inGrid.value = pr.g;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
