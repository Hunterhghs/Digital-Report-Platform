/* ===========================================================================
   Report 2026-150: Polycrisis Economics Monograph (Report No. 107)
   Scroll Progress, Chapter Spy, Verified PIY Benchmarks & 2026–2040 Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('pem-progress-bar');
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
  Chart.defaults.color = '#70628a';

  /* --- 2. Figure 1: Verified PIY & Applied BCR vs. Reactive Relief ($/$1) --- */
  var piyCtx = document.getElementById('chart-pem-piy');
  if (piyCtx) {
    new Chart(piyCtx, {
      type: 'bar',
      data: {
        labels: [
          'Preventive Investment Yield — Upper Bound (Report 107)',
          'Applied Institutional BCR — Upper Bound (Report 111)',
          'Preventive Investment Yield — Lower Bound (Report 107)',
          'Applied Institutional BCR — Lower Bound (Report 111)',
          'Reactive Post-Disaster Emergency Relief (Report 111)'
        ],
        datasets: [
          {
            label: 'Avoided Losses per $1 Spent ($)',
            data: [6.8, 6.4, 4.8, 3.6, 0.85],
            backgroundColor: [
              '#4c1d95',
              '#6d28d9',
              '#7c3aed',
              '#d97706',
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
                return ' $' + ctx.parsed.x.toFixed(2) + ' avoided per $1 spent';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 7.5,
            grid: { color: 'rgba(22,14,38,0.06)' },
            ticks: {
              callback: function (v) {
                return '$' + v.toFixed(1);
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#160e26', font: { size: 11.2, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Interactive 2026–2040 PSVI & PIY Simulator --- */
  var inPsvi = document.getElementById('in-psvi');
  var inWacc = document.getElementById('in-wacc');
  var inQuint = document.getElementById('in-quint');
  var outPsvi = document.getElementById('out-psvi');
  var outWacc = document.getElementById('out-wacc');
  var outQuint = document.getElementById('out-quint');

  var kPiy = document.getElementById('k-piy');
  var kAvoid = document.getElementById('k-avoid');
  var kQcut = document.getElementById('k-qcut');
  var kRegime = document.getElementById('k-regime');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    reactive: { psvi: 10, wacc: 10, quint: 10 },
    moderate: { psvi: 55, wacc: 55, quint: 55 },
    preventive: { psvi: 85, wacc: 85, quint: 85 }
  };

  var years = ['2026', '2028', '2030', '2032', '2034', '2036', '2038', '2040'];
  var ramp = [0.0, 0.08, 0.20, 0.36, 0.54, 0.72, 0.87, 1.0];

  /* Reactive relief baseline: $0.85B recovered per $1B spent by 2040 */
  var reactiveSeries = ramp.map(function (p) {
    return Number((0.85 * p).toFixed(2));
  });

  function computeModel(psviPct, waccPct, quintPct) {
    var pNorm = Math.max(0, Math.min(1, (psviPct - 10) / 80));
    var wNorm = Math.max(0, Math.min(1, (waccPct - 10) / 85));
    var qNorm = Math.max(0, Math.min(1, (quintPct - 10) / 85));

    var score = 0.38 * pNorm + 0.34 * wNorm + 0.28 * qNorm;

    /* Preventive Investment Yield calibrated to $0.85 (reactive) -> $4.80 (lower PIY) -> $6.80 (upper PIY) */
    var piy = 0.85 + Math.pow(score, 0.85) * 6.05;
    var avoidB = piy;

    /* Lower-quintile shock insulation: 10% -> 72% */
    var qCut = 10 + (0.60 * qNorm + 0.40 * pNorm) * 62;

    var policySeries = ramp.map(function (p) {
      return Number((avoidB * p).toFixed(2));
    });

    var regime =
      piy >= 5.2
        ? 'High-PIY Resilient'
        : piy >= 3.2
        ? 'Transitioning PSVI'
        : 'Reactive Trap';

    return {
      policySeries: policySeries,
      piy: piy,
      avoidB: avoidB,
      qCut: qCut,
      regime: regime
    };
  }

  var simCtx = document.getElementById('chart-pem-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(85, 85, 85);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Ex-Ante Preventive Stack Avoided Losses per $1B Outlay ($B)',
            data: init.policySeries,
            borderColor: '#a78bfa',
            backgroundColor: 'rgba(167, 139, 250, 0.16)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.32,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Reactive Post-Disaster Relief Baseline ($0.85B per $1B)',
            data: reactiveSeries,
            borderColor: '#f59e0b',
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
                return ' ' + ctx.dataset.label + ': $' + ctx.parsed.y.toFixed(2) + 'B';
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
            suggestedMax: 7.5,
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: {
              color: '#94a3b8',
              font: { size: 11 },
              callback: function (v) {
                return '$' + v + 'B';
              }
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inPsvi || !inWacc || !inQuint) return;
    var p = parseFloat(inPsvi.value);
    var w = parseFloat(inWacc.value);
    var q = parseFloat(inQuint.value);

    if (outPsvi) outPsvi.textContent = Math.round(p) + '%';
    if (outWacc) outWacc.textContent = Math.round(w) + '%';
    if (outQuint) outQuint.textContent = Math.round(q) + '%';

    var res = computeModel(p, w, q);
    if (kPiy) kPiy.textContent = '$' + res.piy.toFixed(2) + ' / $1';
    if (kAvoid) kAvoid.textContent = '$' + res.avoidB.toFixed(2) + 'B';
    if (kQcut) kQcut.textContent = '−' + Math.round(res.qCut) + '%';
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inPsvi, inWacc, inQuint].forEach(function (el) {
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
      inPsvi.value = cfg.psvi;
      inWacc.value = cfg.wacc;
      inQuint.value = cfg.quint;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
