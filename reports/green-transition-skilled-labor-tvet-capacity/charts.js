/* Charts & Interactive Green-Transition Deployment Velocity Simulator (2026-121) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('tvet-progress-bar');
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
       Figure 1: Verified Green-Skills & Energy-Trades Benchmarks (%)
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-tvet-benchmarks');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Green Hires Entering Non-Green Job Titles (LinkedIn 2026)',
            'Workers Willing to Take On More Green Work (LinkedIn 2026)',
            'Higher Hiring Rate for Green Talent vs. Workforce (LinkedIn)',
            'Extra Construction-Trade Intensity in Clean Energy (IEA 2025)',
            'Women’s Share of Global Green Workforce (LinkedIn 2026)',
            'YoY Growth in Green Hiring Demand (LinkedIn 2026)',
            'Workers Receiving Employer Green Training (LinkedIn 2026)',
            'YoY Growth in Green Talent Supply (LinkedIn 2026)',
          ],
          datasets: [
            {
              label: 'Verified Benchmark (%)',
              data: [73.9, 62, 52.7, 50, 30, 25, 15, 13],
              backgroundColor: [
                '#1e40af',
                '#2563eb',
                '#0284c7',
                '#0d9488',
                '#7c3aed',
                '#d97706',
                '#dc2626',
                '#ef4444',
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
              backgroundColor: '#0e1420',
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
              max: 82,
              grid: { color: 'rgba(14,20,32,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v + '%'; } },
            },
            y: {
              grid: { display: false },
              ticks: { color: '#0e1420', font: { weight: '500' } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2040 Deployment Velocity Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-tvet-sim');
    if (!el2) return;

    var inMod = document.getElementById('in-mod');
    var inEmp = document.getElementById('in-emp');
    var inInc = document.getElementById('in-inc');
    var outMod = document.getElementById('out-mod');
    var outEmp = document.getElementById('out-emp');
    var outInc = document.getElementById('out-inc');
    var kVel = document.getElementById('k-vel');
    var kDelay = document.getElementById('k-delay');
    var kTime = document.getElementById('k-time');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      legacy: { m: 20, e: 20, i: 25 },
      modular: { m: 70, e: 60, i: 65 },
      surge: { m: 90, e: 85, i: 90 },
    };

    var years = ['2025', '2027', '2029', '2031', '2033', '2035', '2037', '2040'];
    var offsets = [0, 2, 4, 6, 8, 10, 12, 15];

    function runModel(mod, emp, inc) {
      var nm = mod / 100;
      var ne = emp / 100;
      var ni = inc / 100;
      var composite = 0.40 * nm + 0.32 * ne + 0.28 * ni;
      var annualGrowth = 0.018 + 0.072 * composite;
      var series = offsets.map(function (t) {
        var val = 100 * Math.pow(1 + annualGrowth, t);
        return Math.round(val);
      });
      var delayCut = Math.round(8 + 64 * composite);
      // Average entry-level certification time drops from 36 months (legacy) to ~4 months (modular)
      var months = Math.max(3, Math.round(36 - 32 * nm));
      return { series: series, composite: composite, delayCut: delayCut, months: months };
    }

    var legacyRef = runModel(20, 20, 25);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Modular-TVET Deployment Velocity (2025 = 100)',
            data: [],
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.32,
            pointRadius: 3.5,
            pointBackgroundColor: '#fcd34d',
          },
          {
            label: 'Legacy 3–4 Yr Pipeline Baseline (2025 = 100)',
            data: legacyRef.series,
            borderColor: '#64748b',
            borderWidth: 2.2,
            borderDash: [5, 5],
            tension: 0.32,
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
              label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y; },
            },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: {
            min: 95,
            max: 360,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8' },
          },
        },
      },
    });

    function sync() {
      var m = Number(inMod.value);
      var e = Number(inEmp.value);
      var i = Number(inInc.value);

      outMod.textContent = m + ' / 100';
      outEmp.textContent = e + ' / 100';
      outInc.textContent = i + ' / 100';

      var res = runModel(m, e, i);
      var endVel = res.series[res.series.length - 1];
      var verdict = res.composite >= 0.72 ? 'High-Velocity Surge' : res.composite >= 0.45 ? 'Modular Scaling' : 'Labor-Constrained';

      kVel.textContent = String(endVel);
      kDelay.textContent = '-' + res.delayCut + '%';
      kTime.textContent = res.months + ' mos';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.m === m && pr.e === e && pr.i === i));
      });
    }

    [inMod, inEmp, inInc].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inMod.value = pr.m;
        inEmp.value = pr.e;
        inInc.value = pr.i;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
