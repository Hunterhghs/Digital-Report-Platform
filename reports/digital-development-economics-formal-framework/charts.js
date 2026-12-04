/* ===========================================================================
   Report 2026-133: Digital Development Economics — Foundational Monograph
   Scroll Progress, Chapter Spy, Verified Benchmark Chart & DDRI Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('dde-progress-bar');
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
  Chart.defaults.color = '#656a8a';

  /* --- 2. Figure 1: Verified Monograph Benchmarks (%) --- */
  var benchCtx = document.getElementById('chart-dde-benchmarks');
  if (benchCtx) {
    new Chart(benchCtx, {
      type: 'bar',
      data: {
        labels: [
          'e-KYC Onboarding Cost Reduction via Open Digital ID',
          'Rural Backhaul CapEx Drop via Solar 4G + LEO Satellite',
          'SME Output-per-Worker Lift via Digital + Frugal Edge AI',
          'Global Internet Access Divide (61 pp Frontier Gap)',
          'Nonlinear DDRI Convergence Takeoff Threshold (55/100)',
          'SME Inventory Turnover & Stockout Gain via Digital POS'
        ],
        datasets: [
          {
            label: 'Verified Benchmark (%)',
            data: [94, 84, 78, 61, 55, 29],
            backgroundColor: [
              '#4338ca',
              '#0891b2',
              '#4f46e5',
              '#d97706',
              '#06b6d4',
              '#818cf8'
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
                return ' ' + ctx.parsed.x + '%';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 100,
            grid: { color: 'rgba(15,17,38,0.06)' },
            ticks: {
              callback: function (v) {
                return v + '%';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#0f1126', font: { size: 11.5, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: 2026-2040 DDRI Threshold & Multiplier Simulator --- */
  var inDpi = document.getElementById('in-dpi');
  var inNet = document.getElementById('in-net');
  var inAi = document.getElementById('in-ai');
  var outDpi = document.getElementById('out-dpi');
  var outNet = document.getElementById('out-net');
  var outAi = document.getElementById('out-ai');

  var kDdri = document.getElementById('k-ddri');
  var kGdp = document.getElementById('k-gdp');
  var kSme = document.getElementById('k-sme');
  var kVerdict = document.getElementById('k-verdict');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    silo: { dpi: 25, net: 35, ai: 20 },
    dpi: { dpi: 60, net: 60, ai: 55 },
    full: { dpi: 90, net: 85, ai: 85 }
  };

  var years = [];
  for (var y = 2026; y <= 2040; y++) years.push(String(y));

  /* Siloed telecom baseline stuck below DDRI 55: modest drift (100 -> 122 by 2040) */
  var baseSeries = years.map(function (_, idx) {
    return Number((100 * Math.pow(1.0143, idx)).toFixed(1));
  });

  function computeModel(dpiPct, netPct, aiPct) {
    var dF = dpiPct / 100;
    var nF = netPct / 100;
    var aF = aiPct / 100;

    /* Five-pillar composite DDRI score (0..100) */
    var ddri = Math.min(96, Math.max(18, Math.round(12 + (0.38 * dF + 0.32 * nF + 0.30 * aF) * 86)));

    /* Nonlinear kickoff above DDRI 55 */
    var takeoffBonus = ddri >= 55 ? 1 + 0.42 * ((ddri - 55) / 41) : 0.72;

    /* 5-Year Real GDP Lift (+pp): up to +4.1 pp under full coupled stack */
    var gdpLift = Math.min(4.4, Math.max(0.4, (0.38 * dF + 0.32 * nF + 0.30 * aF) * 3.4 * takeoffBonus));

    /* SME Output-per-Worker Lift (%): up to +78% */
    var smeLift = Math.min(82, Math.max(8, Math.round((0.30 * dF + 0.20 * nF + 0.50 * aF) * 66 * takeoffBonus)));

    /* National Digital Output & Productivity Index (2026 = 100) */
    var annualRate = 0.0143 + (gdpLift / 5) * 0.042;
    var policySeries = years.map(function (_, idx) {
      return Number((100 * Math.pow(1 + annualRate, idx)).toFixed(1));
    });

    var verdict =
      ddri >= 75
        ? 'Digital Convergence'
        : ddri >= 55
        ? 'Takeoff Zone (55+)'
        : 'Below Takeoff';

    return {
      policySeries: policySeries,
      ddri: ddri,
      gdpLift: gdpLift,
      smeLift: smeLift,
      verdict: verdict
    };
  }

  var simCtx = document.getElementById('chart-dde-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(60, 60, 55);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Coupled Broadband + DPI + Edge AI Index (2026 = 100)',
            data: init.policySeries,
            borderColor: '#818cf8',
            backgroundColor: 'rgba(129, 140, 248, 0.16)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.32,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Siloed Telecom Baseline (DDRI < 55)',
            data: baseSeries,
            borderColor: '#22d3ee',
            borderDash: [6, 5],
            borderWidth: 2.2,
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
            ticks: { color: '#94a3b8', font: { size: 11 } }
          },
          y: {
            min: 95,
            suggestedMax: 210,
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: { color: '#94a3b8', font: { size: 11 } }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inDpi || !inNet || !inAi) return;
    var d = parseFloat(inDpi.value);
    var n = parseFloat(inNet.value);
    var a = parseFloat(inAi.value);

    if (outDpi) outDpi.textContent = d + '%';
    if (outNet) outNet.textContent = n + '%';
    if (outAi) outAi.textContent = a + '%';

    var res = computeModel(d, n, a);
    if (kDdri) kDdri.textContent = res.ddri + '/100';
    if (kGdp) kGdp.textContent = '+' + res.gdpLift.toFixed(1) + ' pp';
    if (kSme) kSme.textContent = '+' + res.smeLift + '%';
    if (kVerdict) kVerdict.textContent = res.verdict;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inDpi, inNet, inAi].forEach(function (el) {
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
      inDpi.value = cfg.dpi;
      inNet.value = cfg.net;
      inAi.value = cfg.ai;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
