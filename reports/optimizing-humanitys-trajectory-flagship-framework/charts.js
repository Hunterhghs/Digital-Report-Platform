/* ===========================================================================
   Report 2026-136: Optimizing Humanity's Trajectory (2027-2100+)
   Scroll Progress, Chapter Spy, Verified Benchmarks & Century Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('oht-progress-bar');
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
  Chart.defaults.color = '#5e7874';

  /* --- 2. Figure 1: Verified Monograph Benchmarks (%) --- */
  var benchCtx = document.getElementById('chart-oht-benchmarks');
  if (benchCtx) {
    new Chart(benchCtx, {
      type: 'bar',
      data: {
        labels: [
          'EMDE Share of Future Urban Construction & Energy Growth',
          'Late-Century Multi-Stressor Exposure Cut (2027–2060 Window)',
          'Relative EMDE WACC Compression Achieved (14% → 6%)',
          'Baseline Unbuffered EMDE Clean-Project WACC',
          'Target Blended-Finance EMDE Clean-Project WACC'
        ],
        datasets: [
          {
            label: 'Verified Benchmark (%)',
            data: [85.0, 71.0, 57.1, 14.0, 6.0],
            backgroundColor: [
              '#115e59',
              '#0d9488',
              '#ca8a04',
              '#dc2626',
              '#14b8a6'
            ],
            borderRadius: 6,
            barPercentage: 0.62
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
            max: 100,
            grid: { color: 'rgba(11,28,26,0.06)' },
            ticks: {
              callback: function (v) {
                return v + '%';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#0b1c1a', font: { size: 11.5, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: 2027-2100 Century Lock-In Window Simulator --- */
  var inWacc = document.getElementById('in-wacc');
  var inDiff = document.getElementById('in-diff');
  var inRes = document.getElementById('in-res');
  var outWacc = document.getElementById('out-wacc');
  var outDiff = document.getElementById('out-diff');
  var outRes = document.getElementById('out-res');

  var kExp = document.getElementById('k-exp');
  var kLev = document.getElementById('k-lev');
  var kTraj = document.getElementById('k-traj');
  var kVerdict = document.getElementById('k-verdict');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    drift: { wacc: 13.5, diff: 20, res: 20 },
    partial: { wacc: 9.5, diff: 60, res: 55 },
    opt: { wacc: 6.0, diff: 90, res: 90 }
  };

  var years = ['2027', '2035', '2045', '2055', '2060', '2070', '2080', '2090', '2100'];

  /* Threat-Determinist Drift baseline: slow stagnation then late-century stress drag (38 -> 45) */
  var driftSeries = [38.0, 41.2, 44.5, 46.8, 47.4, 47.0, 46.2, 45.6, 45.0];

  function computeModel(waccPct, diffPct, resPct) {
    /* WACC compression factor: 14% -> 0, 6% -> 1 */
    var wF = Math.max(0, Math.min(1, (14.0 - waccPct) / 8.0));
    var dF = diffPct / 100;
    var rF = resPct / 100;

    var score = 0.36 * wF + 0.34 * dF + 0.30 * rF;

    /* Late-century multi-stressor exposure cut (%): up to 74% (71% monograph benchmark) */
    var expCut = Math.min(76, Math.max(6, Math.round(score * 76)));

    /* Blended-finance mobilization leverage (1.4x up to 8.8x; 8.5x monograph benchmark) */
    var leverage = 1.4 + (0.55 * wF + 0.45 * rF) * 7.4;

    /* Century Human Flourishing & Resilience Index (38 in 2027 -> up to ~93 by 2100) */
    var target2100 = 44 + score * 50;
    var policySeries = years.map(function (_, idx) {
      var u = idx / (years.length - 1);
      /* Faster compounding locked in during 2027-2060 window */
      var curve = 1 - Math.exp(-2.6 * u);
      var norm = curve / (1 - Math.exp(-2.6));
      return Number((38.0 + (target2100 - 38.0) * norm).toFixed(1));
    });

    var traj2100 = policySeries[policySeries.length - 1];
    var verdict =
      score >= 0.74
        ? 'Optimized Trajectory'
        : score >= 0.42
        ? 'Mixed Transition'
        : 'Divergent Lock-In';

    return {
      policySeries: policySeries,
      expCut: expCut,
      leverage: leverage,
      traj2100: traj2100,
      verdict: verdict
    };
  }

  var simCtx = document.getElementById('chart-oht-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(9.5, 60, 55);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Eight-Pillar Optimized Trajectory Index (0–100)',
            data: init.policySeries,
            borderColor: '#2dd4bf',
            backgroundColor: 'rgba(45, 212, 191, 0.15)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.34,
            pointRadius: 3,
            pointHoverRadius: 5.5
          },
          {
            label: 'Threat-Determinist Drift Baseline (0–100)',
            data: driftSeries,
            borderColor: '#facc15',
            borderDash: [6, 5],
            borderWidth: 2.2,
            fill: false,
            tension: 0.34,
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
            min: 30,
            max: 100,
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: { color: '#94a3b8', font: { size: 11 } }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inWacc || !inDiff || !inRes) return;
    var w = parseFloat(inWacc.value);
    var d = parseFloat(inDiff.value);
    var r = parseFloat(inRes.value);

    if (outWacc) outWacc.textContent = w.toFixed(1) + '%';
    if (outDiff) outDiff.textContent = d + '%';
    if (outRes) outRes.textContent = r + '%';

    var res = computeModel(w, d, r);
    if (kExp) kExp.textContent = '-' + res.expCut + '%';
    if (kLev) kLev.textContent = res.leverage.toFixed(1) + 'x';
    if (kTraj) kTraj.textContent = Math.round(res.traj2100) + '/100';
    if (kVerdict) kVerdict.textContent = res.verdict;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inWacc, inDiff, inRes].forEach(function (el) {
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
      inRes.value = cfg.res;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
