/* ===========================================================================
   Report 2026-128: Clean Economic Convergence — Formal Establishment & Priority
   Scroll Progress, Chapter Spy, OpenAlex Bibliometric Chart & CDE Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('cec-progress-bar');
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.hh-topbar__chapters a')
  );
  var sections = navLinks
    .map(function (a) {
      return document.querySelector(a.getAttribute('href'));
    })
    .filter(Boolean);

  function onScroll() {
    var doc = document.documentElement;
    var scrollTop = window.scrollY || doc.scrollTop || 0;
    var maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    if (progressBar) {
      progressBar.style.width =
        Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)).toFixed(1) + '%';
    }
    var activeId = sections.length ? sections[0].id : '';
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= 130) {
        activeId = sections[i].id;
      }
    }
    navLinks.forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('href') === '#' + activeId);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (typeof Chart === 'undefined') return;

  Chart.defaults.font.family =
    '"Inter", -apple-system, BlinkMacSystemFont, sans-serif';
  Chart.defaults.color = '#60708a';

  /* --- 2. Figure 1: 2000-2025 OpenAlex Bibliometric Audit (126,150 works) --- */
  var biblioCtx = document.getElementById('chart-cec-biblio');
  if (biblioCtx) {
    new Chart(biblioCtx, {
      type: 'bar',
      data: {
        labels: [
          'Green Growth (58,036 works)',
          'Environmental Kuznets Curve (31,200 works)',
          'Economic Convergence (17,594 works)',
          'CO2–Growth Decoupling (10,229 works)',
          'Green Total Factor Productivity (8,950 works)',
          'Energy Leapfrogging (141 works)'
        ],
        datasets: [
          {
            label: 'OpenAlex Works (2000–2025)',
            data: [58036, 31200, 17594, 10229, 8950, 141],
            backgroundColor: [
              '#1d4ed8',
              '#2563eb',
              '#3b82f6',
              '#0d9488',
              '#14b8a6',
              '#f59e0b'
            ],
            borderRadius: 6,
            barPercentage: 0.64
          }
        ]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                return ' ' + ctx.parsed.x.toLocaleString() + ' works';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 65000,
            grid: { color: 'rgba(13,22,41,0.06)' },
            ticks: {
              callback: function (v) {
                return v === 0 ? '0' : (v / 1000).toFixed(0) + 'k';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#0d1629', font: { size: 11.5, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: 2025-2050 Clean-Capital Tunneling & CDE Simulator --- */
  var inWacc = document.getElementById('in-wacc');
  var inDiff = document.getElementById('in-diff');
  var inLeap = document.getElementById('in-leap');
  var outWacc = document.getElementById('out-wacc');
  var outDiff = document.getElementById('out-diff');
  var outLeap = document.getElementById('out-leap');

  var kCde = document.getElementById('k-cde');
  var kGdp = document.getElementById('k-gdp');
  var kCeci = document.getElementById('k-ceci');
  var kVerdict = document.getElementById('k-verdict');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    ekc: { wacc: 15.0, diff: 20, leap: 20 },
    trans: { wacc: 10.5, diff: 60, leap: 55 },
    abs: { wacc: 7.5, diff: 90, leap: 85 }
  };

  var years = [];
  for (var y = 2025; y <= 2050; y += 5) years.push(String(y));
  /* Use annual steps 2025..2050 for smooth curves */
  var annualYears = [];
  for (var yr = 2025; yr <= 2050; yr++) annualYears.push(String(yr));

  function computeModel(waccPct, diffPct, leapPct) {
    /* Normalize WACC compression: 16% -> 0, 6.5% -> 1 */
    var wF = Math.max(0, Math.min(1, (16.0 - waccPct) / 9.5));
    var dF = diffPct / 100;
    var lF = leapPct / 100;

    var score = 0.36 * wF + 0.34 * dF + 0.30 * lF;

    /* Annual real PPP GDP/capita growth rate: 2.1% (high WACC) up to 5.4% (clean convergence) */
    var gdpRate = 0.021 + score * 0.033;

    /* Convergence-Decarbonization Elasticity (CDE): +0.88 (fossil EKC) down to -0.18 (absolute) */
    var cde = 0.88 - score * 1.12;

    var gdpSeries = [];
    var co2Series = [];
    var gdpVal = 100;
    var co2Val = 100;

    for (var i = 0; i < annualYears.length; i++) {
      gdpSeries.push(Number(gdpVal.toFixed(1)));
      co2Series.push(Number(co2Val.toFixed(1)));
      /* Step forward 1 year; emissions respond via CDE * gdpRate */
      var t = i / 25;
      var effectiveCde = cde - 0.12 * score * t;
      gdpVal = gdpVal * (1 + gdpRate);
      co2Val = Math.max(42, co2Val * (1 + effectiveCde * gdpRate));
    }

    var gdp2050 = gdpSeries[gdpSeries.length - 1];
    var ceci = Math.min(96, Math.max(18, Math.round(18 + score * 78)));
    var verdict =
      cde <= 0.0 && gdpRate >= 0.035
        ? 'Absolute Clean'
        : cde <= 0.4
        ? 'Transitional'
        : 'Carbon Lock-In';

    return {
      gdpSeries: gdpSeries,
      co2Series: co2Series,
      cde: cde,
      gdp2050: gdp2050,
      ceci: ceci,
      verdict: verdict
    };
  }

  var simCtx = document.getElementById('chart-cec-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(10.5, 60, 55);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: annualYears,
        datasets: [
          {
            label: 'Real PPP GDP per Capita Index (2025 = 100)',
            data: init.gdpSeries,
            borderColor: '#60a5fa',
            backgroundColor: 'rgba(96, 165, 250, 0.14)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.32,
            pointRadius: 1.8,
            pointHoverRadius: 5
          },
          {
            label: 'Per-Capita CO2 Emissions Index (2025 = 100)',
            data: init.co2Series,
            borderColor: '#2dd4bf',
            borderDash: [6, 5],
            borderWidth: 2.4,
            fill: false,
            tension: 0.32,
            pointRadius: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#cbd5e1',
              usePointStyle: true,
              boxWidth: 10,
              font: { size: 11 }
            }
          },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y.toFixed(1);
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: { color: '#94a3b8', font: { size: 11 }, maxTicksLimit: 8 }
          },
          y: {
            min: 40,
            suggestedMax: 340,
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: { color: '#94a3b8', font: { size: 11 } }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inWacc || !inDiff || !inLeap) return;
    var w = parseFloat(inWacc.value);
    var d = parseFloat(inDiff.value);
    var l = parseFloat(inLeap.value);

    if (outWacc) outWacc.textContent = w.toFixed(1) + '%';
    if (outDiff) outDiff.textContent = d + '%';
    if (outLeap) outLeap.textContent = l + '%';

    var res = computeModel(w, d, l);
    if (kCde) kCde.textContent = (res.cde >= 0 ? '+' : '') + res.cde.toFixed(2);
    if (kGdp) kGdp.textContent = Math.round(res.gdp2050);
    if (kCeci) kCeci.textContent = res.ceci + '/100';
    if (kVerdict) kVerdict.textContent = res.verdict;

    if (simChart) {
      simChart.data.datasets[0].data = res.gdpSeries;
      simChart.data.datasets[1].data = res.co2Series;
      simChart.update('none');
    }
  }

  [inWacc, inDiff, inLeap].forEach(function (el) {
    if (el) {
      el.addEventListener('input', function () {
        presetBtns.forEach(function (b) {
          b.classList.remove('is-on');
        });
        updateSim();
      });
    }
  });

  presetBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-preset');
      var cfg = presets[key];
      if (!cfg) return;
      inWacc.value = cfg.wacc;
      inDiff.value = cfg.diff;
      inLeap.value = cfg.leap;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
