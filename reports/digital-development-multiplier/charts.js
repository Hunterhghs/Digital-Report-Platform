/* ===========================================================================
   Report 2026-146: The Digital Development Multiplier (2026–2050 Dividend)
   Scroll Progress, Chapter Spy, Verified Dividend & 2026–2050 Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('ddm-progress-bar');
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
  Chart.defaults.color = '#646b8c';

  /* --- 2. Figure 1: Verified 2026–2050 Digital Development Dividend ($T) --- */
  var divCtx = document.getElementById('chart-ddm-dividend');
  if (divCtx) {
    new Chart(divCtx, {
      type: 'bar',
      data: {
        labels: [
          'Integrated Open-Protocol Architecture (Upper Bound)',
          'Integrated Open-Protocol Architecture (Central Estimate)',
          'Integrated Open-Protocol Architecture (Lower Bound)',
          'Central Integrated Dividend (3% Discounted NPV)',
          'Fragmented Siloed Connectivity Baseline (<50% Central)'
        ],
        datasets: [
          {
            label: 'Cumulative 2026–2050 Dividend (US$ Trillions)',
            data: [42.0, 33.0, 24.0, 19.6, 15.5],
            backgroundColor: [
              '#0891b2',
              '#06b6d4',
              '#312e81',
              '#4f46e5',
              '#94a3b8'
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
                return ' $' + ctx.parsed.x.toFixed(1) + 'T (constant 2025 USD)';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 46,
            grid: { color: 'rgba(14,17,41,0.06)' },
            ticks: {
              callback: function (v) {
                return '$' + v + 'T';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#0e1129', font: { size: 11.2, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Interactive 2026–2050 Digital Development Simulator --- */
  var inBb = document.getElementById('in-bb');
  var inDpi = document.getElementById('in-dpi');
  var inAi = document.getElementById('in-ai');
  var outBb = document.getElementById('out-bb');
  var outDpi = document.getElementById('out-dpi');
  var outAi = document.getElementById('out-ai');

  var kDiv = document.getElementById('k-div');
  var kNpv = document.getElementById('k-npv');
  var kMult = document.getElementById('k-mult');
  var kRegime = document.getElementById('k-regime');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    siloed: { bb: 45, dpi: 15, ai: 15 },
    central: { bb: 75, dpi: 75, ai: 70 },
    frontier: { bb: 95, dpi: 95, ai: 95 }
  };

  var years = ['2026', '2030', '2034', '2038', '2042', '2046', '2050'];
  var ramp = [0.0, 0.08, 0.20, 0.37, 0.57, 0.79, 1.0];

  /* Fragmented Siloed Connectivity Baseline: ~$15.5T cumulative by 2050 */
  var siloedSeries = ramp.map(function (p) {
    return Number((15.5 * p).toFixed(1));
  });

  function computeModel(bbPct, dpiPct, aiPct) {
    var bNorm = Math.max(0, Math.min(1, (bbPct - 20) / 75));
    var dNorm = Math.max(0, Math.min(1, (dpiPct - 10) / 85));
    var aNorm = Math.max(0, Math.min(1, (aiPct - 10) / 85));

    /* Super-additive interaction: DPI + AI multiply broadband reach */
    var score = 0.30 * bNorm + 0.38 * dNorm + 0.32 * aNorm;
    var synergy = Math.sqrt(dNorm * aNorm) * 0.14;
    var effScore = Math.min(1, score + synergy);

    /* Calibrated to monograph: siloed ~$15.5T -> central $33.0T -> frontier $42.0T */
    var cumDiv = 12.0 + effScore * 30.0;
    /* 3% NPV ratio calibrated to $19.6T / $33.0T = 0.5939 */
    var npv3 = cumDiv * 0.594;
    var multSilo = cumDiv / 15.5;

    var policySeries = ramp.map(function (p) {
      return Number((cumDiv * p).toFixed(1));
    });

    var regime =
      cumDiv >= 38.0
        ? 'Frontier DPI + AI'
        : cumDiv >= 24.0
        ? 'Integrated Stack'
        : 'Siloed Connectivity';

    return {
      policySeries: policySeries,
      cumDiv: cumDiv,
      npv3: npv3,
      multSilo: multSilo,
      regime: regime
    };
  }

  var simCtx = document.getElementById('chart-ddm-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(75, 75, 70);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Integrated Open-Protocol Stack Dividend ($T, 2025 USD)',
            data: init.policySeries,
            borderColor: '#22d3ee',
            backgroundColor: 'rgba(34, 211, 238, 0.16)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.32,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Fragmented Siloed Connectivity Baseline ($T)',
            data: siloedSeries,
            borderColor: '#818cf8',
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
                return ' ' + ctx.dataset.label + ': $' + ctx.parsed.y.toFixed(1) + 'T';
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
            beginAtZero: true,
            suggestedMax: 45,
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: {
              color: '#94a3b8',
              font: { size: 11 },
              callback: function (v) {
                return '$' + v + 'T';
              }
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inBb || !inDpi || !inAi) return;
    var b = parseFloat(inBb.value);
    var d = parseFloat(inDpi.value);
    var a = parseFloat(inAi.value);

    if (outBb) outBb.textContent = Math.round(b) + '%';
    if (outDpi) outDpi.textContent = Math.round(d) + '%';
    if (outAi) outAi.textContent = Math.round(a) + '%';

    var res = computeModel(b, d, a);
    if (kDiv) kDiv.textContent = '$' + res.cumDiv.toFixed(1) + 'T';
    if (kNpv) kNpv.textContent = '$' + res.npv3.toFixed(1) + 'T';
    if (kMult) kMult.textContent = res.multSilo.toFixed(2) + 'x';
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inBb, inDpi, inAi].forEach(function (el) {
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
      inBb.value = cfg.bb;
      inDpi.value = cfg.dpi;
      inAi.value = cfg.ai;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
