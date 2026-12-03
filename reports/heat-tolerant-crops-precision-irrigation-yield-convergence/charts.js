/* Charts & Interactive +2°C Staple Yield Convergence Simulator (2026-119) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('crop-progress-bar');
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
       Figure 1: Agronomy, Adaptation Potential & Irrigation Benchmarks (%)
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-crop-benchmarks');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Maize Heat-Loss Adaptation Offset Potential (PMC 2025)',
            'Projected Global Food Demand Growth by 2050 (World Bank)',
            'Wheat & Rice Adaptation Offset Potential (PMC 2025)',
            'Share of Global Food Produced on Irrigated Farmland (World Bank)',
            'Drought-Tolerant Maize Yield Gain Under Drought (CIMMYT DTMA)',
            'Global Share of Farmland Currently Irrigated (World Bank)',
            'Sub-Saharan Africa Share of Farmland Irrigated (World Bank)',
          ],
          datasets: [
            {
              label: 'Verified Benchmark (%)',
              data: [77, 70, 46, 40, 25, 20, 6],
              backgroundColor: [
                '#4d7c0f',
                '#b45309',
                '#65a30d',
                '#0284c7',
                '#0d9488',
                '#64748b',
                '#dc2626',
              ],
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
              backgroundColor: '#13180f',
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
              max: 85,
              grid: { color: 'rgba(19,24,15,0.06)' },
              ticks: { color: '#66705d', callback: function (v) { return v + '%'; } },
            },
            y: {
              grid: { display: false },
              ticks: { color: '#13180f', font: { weight: '500' } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2050 Staple Yield Convergence Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-crop-sim');
    if (!el2) return;

    var inSeed = document.getElementById('in-seed');
    var inDrip = document.getElementById('in-drip');
    var inTel = document.getElementById('in-tel');
    var outSeed = document.getElementById('out-seed');
    var outDrip = document.getElementById('out-drip');
    var outTel = document.getElementById('out-tel');
    var kYield = document.getElementById('k-yield');
    var kOffset = document.getElementById('k-offset');
    var kRoi = document.getElementById('k-roi');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      unadapted: { s: 15, d: 6, t: 15 },
      seeds: { s: 70, d: 34, t: 60 },
      converge: { s: 90, d: 54, t: 85 },
    };

    var years = ['2025', '2028', '2031', '2034', '2037', '2040', '2043', '2046', '2050'];
    var offsets = [0, 3, 6, 9, 12, 15, 18, 21, 25];

    function runModel(seedPct, dripPct, telPct) {
      var ns = seedPct / 100;
      var nd = (dripPct - 6) / 54; // normalized 0 to 1 over 6%–60% irrigated share
      var nt = telPct / 100;
      // Synergy between genetics and moisture management
      var synergy = Math.sqrt(ns * Math.max(0.05, nd));
      var offsetShare = Math.min(92, Math.round(10 + 42 * ns + 26 * nd + 18 * nt));
      // Baseline 2.1 t/ha in 2025; +2C unadapted drags yield down ~17% by 2050 (to ~1.74 t/ha)
      var series = offsets.map(function (t) {
        var frac = t / 25;
        var heatDrag = 1 - 0.173 * frac * (1 - offsetShare / 100);
        var techLift = 1 + frac * (0.45 * ns + 0.85 * nd + 0.30 * nt + 0.25 * synergy);
        var yld = 2.1 * heatDrag * techLift;
        return Number(yld.toFixed(2));
      });
      // Portfolio ROI ($ per $1): seeds ~14.5:1, telemetry ~11:1, solar drip ~5.5:1
      var roi = (14.5 * ns + 10.5 * nt + 5.5 * Math.max(0.1, nd)) / (ns + nt + Math.max(0.1, nd));
      return { series: series, offsetShare: offsetShare, roi: roi };
    }

    var unadaptedRef = runModel(15, 6, 15);
    var globalBench = years.map(function () { return 5.5; });

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Adaptation Bundle Yield (t/ha)',
            data: [],
            borderColor: '#84cc16',
            backgroundColor: 'rgba(132, 204, 22, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.32,
            pointRadius: 3.5,
            pointBackgroundColor: '#bef264',
          },
          {
            label: 'Unadapted +2°C Warming Baseline (t/ha)',
            data: unadaptedRef.series,
            borderColor: '#f59e0b',
            borderWidth: 2.2,
            borderDash: [5, 5],
            tension: 0.32,
            pointRadius: 0,
          },
          {
            label: 'Global Maize Average Benchmark (5.5 t/ha)',
            data: globalBench,
            borderColor: '#64748b',
            borderWidth: 1.8,
            borderDash: [2, 4],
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
              label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y.toFixed(2) + ' t/ha'; },
            },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: {
            min: 1.0,
            max: 6.2,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8', callback: function (v) { return v.toFixed(1) + ' t/ha'; } },
          },
        },
      },
    });

    function sync() {
      var s = Number(inSeed.value);
      var d = Number(inDrip.value);
      var t = Number(inTel.value);

      outSeed.textContent = s + '%';
      outDrip.textContent = d + '%';
      outTel.textContent = t + '%';

      var res = runModel(s, d, t);
      var endYld = res.series[res.series.length - 1];
      var verdict = endYld >= 4.5 ? 'Yield Convergence' : endYld >= 3.0 ? 'Heat-Buffered' : 'Eroding Yields';

      kYield.textContent = endYld.toFixed(2) + ' t/ha';
      kOffset.textContent = res.offsetShare + '%';
      kRoi.textContent = res.roi.toFixed(1) + ':1';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.s === s && pr.d === d && pr.t === t));
      });
    }

    [inSeed, inDrip, inTel].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inSeed.value = pr.s;
        inDrip.value = pr.d;
        inTel.value = pr.t;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
