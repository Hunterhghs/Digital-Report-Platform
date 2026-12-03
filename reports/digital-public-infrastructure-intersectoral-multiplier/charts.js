/* Charts & Interactive DPI Intersectoral Development Multiplier Simulator (2026-115) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('dpi-progress-bar');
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
       Figure 1: Population-Scale DPI Adoption & Economic Impact Benchmarks (%)
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-dpi-benchmarks');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'UPI Share of India Digital Payments (FY2025–26)',
            'Global Adult Financial Account Ownership (vs. 51% in 2011)',
            'Brazil Population Using Pix Instant Payments (2026)',
            'UPI Share of Global Real-Time Payment Volume (2025)',
            'Max LMIC Economic Growth Acceleration via Financial DPI (UNDP)',
            'Brazil Formal Workforce Protected as Zero-Fee Pix MEIs',
            'Individual Litigation Cost Reduction via Justice DPI (UNDP)',
          ],
          datasets: [
            {
              label: 'Verified Benchmark (%)',
              data: [85, 76, 70, 49, 33, 20, 19],
              backgroundColor: [
                '#b45309',
                '#d97706',
                '#0f766e',
                '#0d9488',
                '#1d4ed8',
                '#475569',
                '#6d28d9',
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
              backgroundColor: '#171310',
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
              grid: { color: 'rgba(23,19,16,0.06)' },
              ticks: { color: '#6e645b', callback: function (v) { return v + '%'; } },
            },
            y: {
              grid: { display: false },
              ticks: { color: '#171310', font: { weight: '500' } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2050 DPI Intersectoral Multiplier Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-dpi-sim');
    if (!el2) return;

    var inId = document.getElementById('in-id');
    var inPay = document.getElementById('in-pay');
    var inData = document.getElementById('in-data');
    var outId = document.getElementById('out-id');
    var outPay = document.getElementById('out-pay');
    var outData = document.getElementById('out-data');
    var kMult = document.getElementById('k-mult');
    var kGdp = document.getElementById('k-gdp');
    var kMsme = document.getElementById('k-msme');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      silo: { i: 25, p: 25, d: 20 },
      core: { i: 70, p: 70, d: 55 },
      full: { i: 90, p: 90, d: 90 },
    };

    var years = ['2025', '2028', '2031', '2034', '2037', '2040', '2043', '2046', '2050'];
    var offsets = [0, 3, 6, 9, 12, 15, 18, 21, 25];

    function runModel(idVal, payVal, dataVal) {
      var ni = idVal / 100;
      var np = payVal / 100;
      var nd = dataVal / 100;
      // Non-linear synergy bonus when all three rails are strong together
      var synergy = Math.pow(ni * np * nd, 1 / 3);
      var composite = 0.34 * ni + 0.34 * np + 0.32 * nd;
      var mult = 1.0 + 1.45 * composite + 1.15 * synergy;
      var annualRate = 0.011 + 0.018 * composite + 0.013 * synergy;
      var series = offsets.map(function (t) {
        var val = 100 * Math.pow(1 + annualRate, t);
        return Math.round(val * 10) / 10;
      });
      return { series: series, mult: mult, composite: composite, synergy: synergy };
    }

    var siloRef = runModel(25, 25, 20);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active DPI Stack Productivity Index (2025 = 100)',
            data: [],
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.34,
            pointRadius: 3,
            pointBackgroundColor: '#fcd34d',
          },
          {
            label: 'Siloed-Portal Baseline (2025 = 100)',
            data: siloRef.series,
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
            max: 270,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8' },
          },
        },
      },
    });

    function sync() {
      var i = Number(inId.value);
      var p = Number(inPay.value);
      var d = Number(inData.value);

      outId.textContent = i + ' / 100';
      outPay.textContent = p + ' / 100';
      outData.textContent = d + ' / 100';

      var res = runModel(i, p, d);
      var endActive = res.series[res.series.length - 1];
      var endBase = siloRef.series[siloRef.series.length - 1];
      var gdpLift = Math.max(0, ((endActive - endBase) / endBase) * 100).toFixed(1);
      var msmeReach = Math.round(18 + 68 * (0.5 * res.composite + 0.5 * res.synergy));
      var verdict = res.synergy >= 0.72 ? 'Full Multiplier' : res.composite >= 0.50 ? 'Core Rails' : 'Siloed';

      kMult.textContent = res.mult.toFixed(2) + '×';
      kGdp.textContent = '+' + gdpLift + '%';
      kMsme.textContent = msmeReach + '%';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.i === i && pr.p === p && pr.d === d));
      });
    }

    [inId, inPay, inData].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inId.value = pr.i;
        inPay.value = pr.p;
        inData.value = pr.d;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
