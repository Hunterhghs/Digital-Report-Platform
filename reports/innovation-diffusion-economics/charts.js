/* Interactive Charts, Reading Progress & Diffusion Value Engine
   Standalone runtime for Innovation Diffusion Economics (2026-90) */

(function () {
  'use strict';

  function boot() {
    initProgressAndNav();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initProgressAndNav() {
    var fill = document.getElementById('ide-progress-fill');
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.ide-topbar__chapters a[href^="#"]'));
    var sections = navLinks
      .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
      .filter(Boolean);

    function onScroll() {
      var doc = document.documentElement;
      var scrollable = doc.scrollHeight - window.innerHeight;
      var pct = scrollable > 0 ? Math.max(0, Math.min(100, (window.scrollY / scrollable) * 100)) : 0;
      if (fill) fill.style.width = pct + '%';

      var active = -1;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].getBoundingClientRect().top <= 120) active = i;
      }
      navLinks.forEach(function (a, idx) {
        a.classList.toggle('is-active', idx === active);
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initCharts() {
    Chart.defaults.font.family = 'Inter, -apple-system, BlinkMacSystemFont, sans-serif';
    Chart.defaults.font.size = 11.5;
    Chart.defaults.maintainAspectRatio = false;
    Chart.defaults.responsive = true;

    /* -------------------------------------------------------------------
       Figure 1: Historical vs. Modular S-Curves
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-scurves');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'line',
        data: {
          labels: ['0', '5', '10', '15', '20', '25', '30', '35', '40', '45', '50'],
          datasets: [
            {
              label: 'Smartphones (Modular Digital)',
              data: [5, 42, 78, 88, 92, null, null, null, null, null, null],
              borderColor: '#2563eb',
              backgroundColor: '#2563eb',
              borderWidth: 3,
              tension: 0.35,
              pointRadius: 3.5,
            },
            {
              label: 'Mobile Phones (Leapfrog Infra)',
              data: [5, 19, 52, 79, 89, 93, 95, null, null, null, null],
              borderColor: '#059669',
              backgroundColor: '#059669',
              borderWidth: 2.8,
              tension: 0.35,
              pointRadius: 3,
            },
            {
              label: 'Grid Electricity (Legacy)',
              data: [5, 11, 20, 35, 53, 68, 76, 85, 92, 96, 98],
              borderColor: '#64748b',
              backgroundColor: '#64748b',
              borderWidth: 2,
              borderDash: [6, 4],
              tension: 0.32,
              pointRadius: 2,
            },
            {
              label: 'Landline Telephony (Wireline)',
              data: [5, 10, 16, 25, 34, 41, 46, 55, 68, 78, 85],
              borderColor: '#cbd5e1',
              backgroundColor: '#cbd5e1',
              borderWidth: 2,
              borderDash: [3, 4],
              tension: 0.3,
              pointRadius: 2,
            },
          ],
        },
        options: {
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { position: 'top', align: 'start', labels: { usePointStyle: true, boxWidth: 8, padding: 14 } },
            tooltip: {
              backgroundColor: '#0c0f17',
              padding: 10,
              cornerRadius: 8,
              callbacks: {
                title: function (items) { return 'Year ' + items[0].label + ' after 5% penetration'; },
                label: function (ctx) { return ctx.parsed.y === null ? null : ' ' + ctx.dataset.label + ': ' + ctx.parsed.y + '%'; },
              },
            },
          },
          scales: {
            x: { grid: { display: false }, title: { display: true, text: 'Years Since 5% Penetration', color: '#64748b' } },
            y: {
              min: 0,
              max: 100,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { callback: function (v) { return v + '%'; }, color: '#64748b' },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Six Constraints Diagnostic
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-constraints');
    if (el2) {
      new Chart(el2.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Financial Constraints',
            'Infrastructure Limitations',
            'Unequal Last-Mile Access',
            'Institutional Capacity',
            'Education & Absorptive Cap.',
            'Market Incentives & Lock-In',
          ],
          datasets: [
            {
              label: 'Emerging & Developing Economies',
              data: [88, 84, 80, 74, 72, 62],
              backgroundColor: '#2563eb',
              borderRadius: 6,
              barPercentage: 0.75,
            },
            {
              label: 'Advanced Economies',
              data: [34, 38, 42, 54, 36, 68],
              backgroundColor: '#94a3b8',
              borderRadius: 6,
              barPercentage: 0.75,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          plugins: {
            legend: { position: 'top', align: 'start', labels: { usePointStyle: true, boxWidth: 8, padding: 14 } },
            tooltip: { backgroundColor: '#0c0f17', padding: 10, cornerRadius: 8 },
          },
          scales: {
            x: { min: 0, max: 100, grid: { color: 'rgba(12,15,23,0.06)' }, ticks: { color: '#64748b' } },
            y: { grid: { display: false }, ticks: { color: '#0c0f17', font: { weight: '500' } } },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 3: Interactive Dark-Studio Diffusion Value Engine
       ------------------------------------------------------------------- */
    var el3 = document.getElementById('chart-simulator');
    if (!el3) return;

    var inFinance = document.getElementById('sim-finance');
    var inInfra = document.getElementById('sim-infra');
    var inInst = document.getElementById('sim-inst');
    var outFinance = document.getElementById('out-finance');
    var outInfra = document.getElementById('out-infra');
    var outInst = document.getElementById('out-inst');
    var mHalf = document.getElementById('m-half');
    var mHalfSub = document.getElementById('m-half-sub');
    var mReach = document.getElementById('m-reach');
    var mValue = document.getElementById('m-value');
    var mEquity = document.getElementById('m-equity');
    var mEquitySub = document.getElementById('m-equity-sub');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.ide-preset'));

    var PRESETS = {
      stalled: { f: 25, i: 25, g: 25 },
      baseline: { f: 60, i: 55, g: 55 },
      convergence: { f: 90, i: 85, g: 85 },
    };

    var years = [];
    for (var t = 0; t <= 20; t++) years.push('Yr ' + t);

    function compute(fin, inf, inst) {
      var nf = fin / 100;
      var ni = inf / 100;
      var ng = inst / 100;
      var ceiling = Math.min(97, Math.max(24, 18 + 38 * nf + 28 * ni + 16 * ng));
      var p = 0.008 + 0.052 * (0.45 * nf + 0.30 * ng + 0.25 * ni);
      var q = 0.09 + 0.44 * (0.40 * ni + 0.35 * nf + 0.25 * ng);
      var series = [];
      var cumArea = 0;
      var halfYear = null;

      for (var yr = 0; yr <= 20; yr++) {
        var expTerm = Math.exp(-(p + q) * yr);
        var frac = (1 - expTerm) / (1 + (q / p) * expTerm);
        var pct = Math.round(ceiling * frac * 10) / 10;
        series.push(pct);
        if (yr > 0) cumArea += pct;
        if (halfYear === null && pct >= 50) halfYear = yr;
      }

      var spillover = 1 + 0.35 * (series[20] / 100) * (0.5 * nf + 0.5 * ng);
      var equity = Math.round(Math.min(98, Math.max(15, 0.42 * fin + 0.33 * inf + 0.25 * inst)));

      return { series: series, halfYear: halfYear, year20: series[20], valueIndex: cumArea * spillover, equity: equity };
    }

    var stalledRef = compute(25, 25, 25);

    var simChart = new Chart(el3.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Scenario (%)',
            data: [],
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.22)',
            fill: true,
            borderWidth: 3,
            tension: 0.35,
            pointRadius: 2.5,
            pointBackgroundColor: '#60a5fa',
          },
          {
            label: 'High-Friction Stalled Baseline (%)',
            data: stalledRef.series,
            borderColor: '#64748b',
            borderWidth: 2,
            borderDash: [5, 5],
            tension: 0.35,
            pointRadius: 0,
          },
        ],
      },
      options: {
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', align: 'start', labels: { color: '#cbd5e1', usePointStyle: true, boxWidth: 8, padding: 14 } },
          tooltip: {
            backgroundColor: '#1e293b',
            titleColor: '#f8fafc',
            bodyColor: '#e2e8f0',
            padding: 10,
            cornerRadius: 8,
            callbacks: { label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y + '%'; } },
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
      var f = Number(inFinance.value);
      var i = Number(inInfra.value);
      var g = Number(inInst.value);
      outFinance.textContent = f + ' / 100';
      outInfra.textContent = i + ' / 100';
      outInst.textContent = g + ' / 100';

      var res = compute(f, i, g);
      mHalf.textContent = res.halfYear !== null ? 'Year ' + res.halfYear : '>20 yrs';
      mHalfSub.textContent = res.halfYear !== null ? 'Baseline never hits 50%' : 'Below 50% at Year 20';
      mReach.textContent = Math.round(res.year20) + '%';
      mValue.textContent = Math.max(1, res.valueIndex / stalledRef.valueIndex).toFixed(1) + '×';
      mEquity.textContent = res.equity + ' / 100';
      mEquitySub.textContent = res.equity >= 75 ? 'Broad Inclusion' : res.equity >= 50 ? 'Partial Reach' : 'Enclave Only';

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var p = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(p && p.f === f && p.i === i && p.g === g));
      });
    }

    [inFinance, inInfra, inInst].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = PRESETS[btn.getAttribute('data-preset')];
        if (!p) return;
        inFinance.value = p.f;
        inInfra.value = p.i;
        inInst.value = p.g;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
