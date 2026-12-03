/* Charts & Interactive Emerging-Market AI Diffusion & Compute Simulator (2026-114) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('aidc-progress-bar');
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
       Figure 1: AI Optimism & Adoption vs. Regional GPU Rental Market Share (%)
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-aidc-benchmarks');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Global Organizational AI Adoption (Stanford HAI 2026)',
            'AI Optimism: Indonesia (More Beneficial Than Harmful)',
            'AI Optimism: Thailand (More Beneficial Than Harmful)',
            'Global GPU Rental Revenue Share: North America (2025)',
            'Global GPU Rental Revenue Share: Asia-Pacific (2025)',
            'Global GPU Rental Revenue Share: Europe (2025)',
            'Global GPU Rental Revenue Share: Middle East & Africa (2025)',
            'Global GPU Rental Revenue Share: Latin America (2025)',
          ],
          datasets: [
            {
              label: 'Verified Share (%)',
              data: [88, 80, 77, 41, 28, 23, 5, 4],
              backgroundColor: [
                '#6d28d9',
                '#7c3aed',
                '#8b5cf6',
                '#0891b2',
                '#0e7490',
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
              backgroundColor: '#0f0d1a',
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
              max: 95,
              grid: { color: 'rgba(15,13,26,0.06)' },
              ticks: { color: '#64617a', callback: function (v) { return v + '%'; } },
            },
            y: {
              grid: { display: false },
              ticks: { color: '#0f0d1a', font: { weight: '500' } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2050 AI Diffusion & Compute Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-aidc-sim');
    if (!el2) return;

    var inGpu = document.getElementById('in-gpu');
    var inSlm = document.getElementById('in-slm');
    var inDpi = document.getElementById('in-dpi');
    var outGpu = document.getElementById('out-gpu');
    var outSlm = document.getElementById('out-slm');
    var outDpi = document.getElementById('out-dpi');
    var kAdopt = document.getElementById('k-adopt');
    var kCost = document.getElementById('k-cost');
    var kProd = document.getElementById('k-prod');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      excluded: { g: 20, s: 25, d: 25 },
      shared: { g: 65, s: 65, d: 60 },
      leapfrog: { g: 90, s: 90, d: 85 },
    };

    var years = ['2025', '2028', '2031', '2034', '2037', '2040', '2043', '2046', '2050'];
    var offsets = [0, 3, 6, 9, 12, 15, 18, 21, 25];

    function runModel(gpu, slm, dpi) {
      var ng = gpu / 100;
      var ns = slm / 100;
      var nd = dpi / 100;
      var composite = 0.38 * ng + 0.34 * ns + 0.28 * nd;
      var K = 32 + 62 * composite;
      var r = 0.12 + 0.24 * composite;
      var t0 = 18.0 - 11.0 * composite;
      var series = offsets.map(function (t) {
        var val = K / (1 + Math.exp(-r * (t - t0)));
        return Math.round(val * 10) / 10;
      });
      var costDrop = Math.round(25 + 65 * (0.55 * ng + 0.45 * ns));
      var prodLift = (4 + 22 * composite).toFixed(1);
      return { series: series, composite: composite, costDrop: costDrop, prodLift: prodLift };
    }

    var excludedRef = runModel(20, 25, 25);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Emerging-Market AI Adoption (%)',
            data: [],
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139, 92, 246, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.36,
            pointRadius: 3,
            pointBackgroundColor: '#c4b5fd',
          },
          {
            label: 'Compute-Excluded Baseline (%)',
            data: excludedRef.series,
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
      var g = Number(inGpu.value);
      var s = Number(inSlm.value);
      var d = Number(inDpi.value);

      outGpu.textContent = g + ' / 100';
      outSlm.textContent = s + ' / 100';
      outDpi.textContent = d + ' / 100';

      var res = runModel(g, s, d);
      var endAdopt = Math.round(res.series[res.series.length - 1]);
      var verdict = res.composite >= 0.72 ? 'AI Leapfrog' : res.composite >= 0.48 ? 'Shared Scaling' : 'Compute-Excluded';

      kAdopt.textContent = endAdopt + '%';
      kCost.textContent = '-' + res.costDrop + '%';
      kProd.textContent = '+' + res.prodLift + '%';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.g === g && pr.s === s && pr.d === d));
      });
    }

    [inGpu, inSlm, inDpi].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inGpu.value = pr.g;
        inSlm.value = pr.s;
        inDpi.value = pr.d;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
