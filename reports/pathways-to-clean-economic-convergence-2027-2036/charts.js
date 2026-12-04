/* ===========================================================================
   Report 2026-138: Pathways to Clean Economic Convergence (2027–2036)
   Scroll Progress, Chapter Spy, Verified Benchmarks & 2027–2036 Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('pcec-progress-bar');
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
  Chart.defaults.color = '#5d7c78';

  /* --- 2. Figure 1: Verified Monograph Benchmarks (%) --- */
  var benchCtx = document.getElementById('chart-pcec-benchmarks');
  if (benchCtx) {
    new Chart(benchCtx, {
      type: 'bar',
      data: {
        labels: [
          '2036 EMDE Clean Electricity Share (Accelerated)',
          'Relative EMDE WACC Reduction (13.8% → 6.4%)',
          '2036 EMDE Relative PPP GDP/Cap (Accelerated)',
          '2026 EMDE-ex-China Relative PPP GDP/Cap (Stalled)',
          '2026 Baseline EMDE WACC (Unhedged)',
          'Target Compressed EMDE WACC (Blended + FX Hedged)'
        ],
        datasets: [
          {
            label: 'Verified Benchmark (%)',
            data: [72.0, 53.6, 33.6, 22.8, 13.8, 6.4],
            backgroundColor: [
              '#0f766e',
              '#14b8a6',
              '#0d9488',
              '#d97706',
              '#f59e0b',
              '#2dd4bf'
            ],
            borderRadius: 6,
            barPercentage: 0.66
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
                return ' ' + ctx.parsed.x.toFixed(1) + '%';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 80,
            grid: { color: 'rgba(11,34,32,0.06)' },
            ticks: {
              callback: function (v) {
                return v + '%';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#0b2220', font: { size: 11.2, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Interactive 2027–2036 Clean Convergence Outlook Simulator --- */
  var inWacc = document.getElementById('in-wacc');
  var inCap = document.getElementById('in-cap');
  var inBundle = document.getElementById('in-bundle');
  var outWacc = document.getElementById('out-wacc');
  var outCap = document.getElementById('out-cap');
  var outBundle = document.getElementById('out-bundle');

  var kGdp = document.getElementById('k-gdp');
  var kClean = document.getElementById('k-clean');
  var kDiv = document.getElementById('k-div');
  var kRegime = document.getElementById('k-regime');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    baseline: { wacc: 13.8, cap: 0.8, bundle: 15 },
    moderate: { wacc: 10.0, cap: 1.8, bundle: 55 },
    accelerated: { wacc: 6.4, cap: 2.7, bundle: 90 }
  };

  var years = ['2026', '2027', '2028', '2029', '2030', '2031', '2032', '2033', '2034', '2035', '2036'];

  /* Baseline Stagnation trajectory: 22.8% in 2026 -> 23.7% in 2036 (9.9 pp below 33.6% Accelerated) */
  var baselineSeries = years.map(function (_, idx) {
    var u = idx / 10;
    return Number((22.8 + 0.9 * u).toFixed(1));
  });

  function computeModel(wacc, capT, bundlePct) {
    /* Normalize each lever from 0 (Baseline Stagnation) to 1 (Accelerated target) */
    var wScore = Math.max(0, Math.min(1, (13.8 - wacc) / (13.8 - 6.4)));
    var cScore = Math.max(0, Math.min(1, (capT - 0.8) / (2.7 - 0.8)));
    var bScore = Math.max(0, Math.min(1, (bundlePct - 15) / (90 - 15)));

    var composite = 0.36 * wScore + 0.36 * cScore + 0.28 * bScore;

    /* 2036 EMDE relative PPP GDP per capita: 23.7% (Baseline) -> 33.6% (Accelerated, +9.9 pp) */
    var endGdp = 23.7 + composite * 9.9;

    /* 2036 EMDE clean electricity share: 34% (Baseline) -> 72% (Accelerated) */
    var cleanShare = 34.0 + composite * 38.0;

    /* 10-year net economic & environmental dividend: +$0.0T (Baseline) -> +$17.9T (Accelerated) */
    var netDiv = composite * 17.9;

    /* Smooth S-curve acceleration across 2026–2036 */
    var policySeries = years.map(function (_, idx) {
      if (idx === 0) return 22.8;
      var u = idx / 10;
      var ramp = Math.pow(u, 1.18);
      return Number((22.8 + (endGdp - 22.8) * ramp).toFixed(1));
    });

    var regime =
      composite >= 0.8
        ? 'Accelerated'
        : composite >= 0.4
        ? 'Moderate Reform'
        : 'Stagnation';

    return {
      policySeries: policySeries,
      endGdp: endGdp,
      cleanShare: cleanShare,
      netDiv: netDiv,
      regime: regime
    };
  }

  var simCtx = document.getElementById('chart-pcec-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(6.4, 2.7, 90);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Policy EMDE Relative PPP GDP/Cap (% of Frontier)',
            data: init.policySeries,
            borderColor: '#2dd4bf',
            backgroundColor: 'rgba(45, 212, 191, 0.16)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.32,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Baseline Stagnation Trajectory (% of Frontier)',
            data: baselineSeries,
            borderColor: '#f59e0b',
            borderDash: [6, 5],
            borderWidth: 2.2,
            fill: false,
            tension: 0.3,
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
                return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y.toFixed(1) + '%';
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
            min: 20,
            suggestedMax: 36,
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: {
              color: '#94a3b8',
              font: { size: 11 },
              callback: function (v) {
                return v + '%';
              }
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inWacc || !inCap || !inBundle) return;
    var w = parseFloat(inWacc.value);
    var c = parseFloat(inCap.value);
    var b = parseFloat(inBundle.value);

    if (outWacc) outWacc.textContent = w.toFixed(1) + '%';
    if (outCap) outCap.textContent = '$' + c.toFixed(1) + 'T';
    if (outBundle) outBundle.textContent = b + '%';

    var res = computeModel(w, c, b);
    if (kGdp) kGdp.textContent = res.endGdp.toFixed(1) + '%';
    if (kClean) kClean.textContent = Math.round(res.cleanShare) + '%';
    if (kDiv) kDiv.textContent = '+$' + res.netDiv.toFixed(1) + 'T';
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inWacc, inCap, inBundle].forEach(function (el) {
    if (el) {
      el.addEventListener('input', function () {
        presetBtns.forEach(function (btn) {
          btn.classList.remove('is-on');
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
      inCap.value = cfg.cap;
      inBundle.value = cfg.bundle;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
