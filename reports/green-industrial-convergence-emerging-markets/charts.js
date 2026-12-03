/* Charts & Interactive Emerging-Market Green Industrial Convergence Simulator (2026-113) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('gic-progress-bar');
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
       Figure 1: Key Industrial Decarbonization Levers & Benchmarks (%)
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-gic-benchmarks');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'YoY Growth in Low-Emissions Hydrogen Investment (2025)',
            'Target Nitrogen Use Efficiency (NUE) by 2050 (IEA/IFA)',
            'Target Secondary Scrap Share in Steel by 2050 (IEA NZE)',
            'India Share of Global Steelmaking Capacity Pipeline (2026)',
            'LC3 Cement CO2 Intensity Reduction vs. Portland Cement',
            'Required Steel Energy-Intensity Cut by 2050 (IEA NZE)',
            'Low-Carbon Share of Fertilizer Ammonia Projects (2025)',
          ],
          datasets: [
            {
              label: 'Verified Benchmark (%)',
              data: [80, 70, 48, 42, 40, 32, 10],
              backgroundColor: [
                '#1d4ed8',
                '#2563eb',
                '#0284c7',
                '#c2410c',
                '#059669',
                '#475569',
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
              backgroundColor: '#0d1321',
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
              max: 90,
              grid: { color: 'rgba(13,19,33,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v + '%'; } },
            },
            y: {
              grid: { display: false },
              ticks: { color: '#0d1321', font: { weight: '500' } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2050 Green Industrial Convergence Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-gic-sim');
    if (!el2) return;

    var inPower = document.getElementById('in-power');
    var inPolicy = document.getElementById('in-policy');
    var inCirc = document.getElementById('in-circ');
    var outPower = document.getElementById('out-power');
    var outPolicy = document.getElementById('out-policy');
    var outCirc = document.getElementById('out-circ');
    var kShare = document.getElementById('k-share');
    var kPrem = document.getElementById('k-prem');
    var kCo2 = document.getElementById('k-co2');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      locked: { pw: 25, pl: 20, cr: 25 },
      blended: { pw: 65, pl: 60, cr: 65 },
      hub: { pw: 90, pl: 85, cr: 90 },
    };

    var years = ['2025', '2028', '2031', '2034', '2037', '2040', '2043', '2046', '2050'];
    var offsets = [0, 3, 6, 9, 12, 15, 18, 21, 25];

    function runModel(pw, pl, cr) {
      var npw = pw / 100;
      var npl = pl / 100;
      var ncr = cr / 100;
      var composite = 0.40 * npw + 0.32 * npl + 0.28 * ncr;
      var K = 28 + 64 * composite;
      var r = 0.10 + 0.22 * composite;
      var t0 = 20.5 - 10.5 * composite;
      var series = offsets.map(function (t) {
        var val = K / (1 + Math.exp(-r * (t - t0)));
        return Math.round(val * 10) / 10;
      });
      // Indicative green steel premium (% vs BF-BOF): drops from ~28% to ~4% as clean power & policy scale
      var premium = Math.max(3, Math.round(29 - 24 * (0.58 * npw + 0.42 * npl)));
      // Industrial CO2 intensity reduction by 2050 (%)
      var co2Cut = Math.round(14 + 68 * composite);
      return { series: series, composite: composite, premium: premium, co2Cut: co2Cut };
    }

    var lockedRef = runModel(25, 20, 25);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Low-Carbon Industrial Share (%)',
            data: [],
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.36,
            pointRadius: 3,
            pointBackgroundColor: '#93c5fd',
          },
          {
            label: 'Carbon-Locked Baseline (%)',
            data: lockedRef.series,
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
      var pw = Number(inPower.value);
      var pl = Number(inPolicy.value);
      var cr = Number(inCirc.value);

      outPower.textContent = pw + ' / 100';
      outPolicy.textContent = pl + ' / 100';
      outCirc.textContent = cr + ' / 100';

      var res = runModel(pw, pl, cr);
      var endShare = Math.round(res.series[res.series.length - 1]);
      var verdict = res.composite >= 0.72 ? 'Green Hub' : res.composite >= 0.48 ? 'Converging' : 'Carbon-Locked';

      kShare.textContent = endShare + '%';
      kPrem.textContent = '+' + res.premium + '%';
      kCo2.textContent = '-' + res.co2Cut + '%';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.pw === pw && pr.pl === pl && pr.cr === cr));
      });
    }

    [inPower, inPolicy, inCirc].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inPower.value = pr.pw;
        inPolicy.value = pr.pl;
        inCirc.value = pr.cr;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
