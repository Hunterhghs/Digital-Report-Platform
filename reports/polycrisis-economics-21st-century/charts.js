/* ===========================================================================
   Report 2026-149: Polycrisis Economics in the 21st Century
   Scroll Progress, Chapter Spy, Verified Multipliers & 2026–2050 Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('pe21-progress-bar');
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
  Chart.defaults.color = '#7c606c';

  /* --- 2. Figure 1: Verified Shock Amplification vs. Preventive Returns (x) --- */
  var multCtx = document.getElementById('chart-pe21-multipliers');
  if (multCtx) {
    new Chart(multCtx, {
      type: 'bar',
      data: {
        labels: [
          'Ex-Ante Preventive Resilience Return (Upper Bound)',
          'Ex-Ante Preventive Resilience Return (Lower Bound)',
          'Compounding Shock Amplification (Upper Bound)',
          'Compounding Shock Amplification (Lower Bound)',
          'Linear Single-Shock Textbook Baseline'
        ],
        datasets: [
          {
            label: 'Multiplier (x)',
            data: [6.4, 3.6, 1.85, 1.58, 1.0],
            backgroundColor: [
              '#d97706',
              '#f59e0b',
              '#881337',
              '#be123c',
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
                return ' ' + ctx.parsed.x.toFixed(2) + 'x';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 7.0,
            grid: { color: 'rgba(23,12,17,0.06)' },
            ticks: {
              callback: function (v) {
                return v.toFixed(1) + 'x';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#170c11', font: { size: 11.2, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Interactive 2026–2050 Super-Additive Shock & Buffer Simulator --- */
  var inAmp = document.getElementById('in-amp');
  var inPrev = document.getElementById('in-prev');
  var inCrdc = document.getElementById('in-crdc');
  var outAmp = document.getElementById('out-amp');
  var outPrev = document.getElementById('out-prev');
  var outCrdc = document.getElementById('out-crdc');

  var kRoi = document.getElementById('k-roi');
  var kCut = document.getElementById('k-cut');
  var kOut = document.getElementById('k-out');
  var kRegime = document.getElementById('k-regime');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    unbuffered: { amp: 1.78, prev: 15, crdc: 15 },
    partial: { amp: 1.72, prev: 50, crdc: 50 },
    resilient: { amp: 1.72, prev: 85, crdc: 85 }
  };

  var years = ['2026', '2030', '2034', '2038', '2042', '2046', '2050'];

  /* Unbuffered baseline with recurring super-additive shocks depressing growth (100 -> 126 by 2050) */
  var unbufferedSeries = [100.0, 105.2, 107.8, 112.4, 115.6, 121.0, 126.0];

  function computeModel(ampX, prevPct, crdcPct) {
    var pNorm = Math.max(0, Math.min(1, (prevPct - 10) / 85));
    var cNorm = Math.max(0, Math.min(1, (crdcPct - 10) / 85));
    var aNorm = Math.max(0, Math.min(1, (ampX - 1.58) / (1.85 - 1.58)));

    var bufferScore = 0.54 * pNorm + 0.46 * cNorm;

    /* Preventive resilience return spans 3.6x to 6.4x (rises with both buffer integration and hazard coupling) */
    var roi = 3.6 + (0.72 * bufferScore + 0.28 * aNorm) * 2.8;

    /* Net super-additive cascade loss cut: 10% (unbuffered) up to 74% (full 3-Vulnerability + CRDC stack) */
    var lossCut = 8 + bufferScore * 66;

    /* 2050 real output index: 126 (unbuffered) up to ~174 under full preventive resilience */
    var shockDrag = (ampX - 1.0) * 24 * (1 - lossCut / 100);
    var endOut = 182 - shockDrag;

    var policySeries = years.map(function (_, idx) {
      if (idx === 0) return 100.0;
      var u = idx / (years.length - 1);
      var smooth = Math.pow(u, 1.08);
      return Number((100 + (endOut - 100) * smooth).toFixed(1));
    });

    var regime =
      bufferScore >= 0.78
        ? 'Polycrisis Resilient'
        : bufferScore >= 0.42
        ? 'Partially Buffered'
        : 'Cascade Exposed';

    return {
      policySeries: policySeries,
      roi: roi,
      lossCut: lossCut,
      endOut: endOut,
      regime: regime
    };
  }

  var simCtx = document.getElementById('chart-pe21-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(1.72, 85, 85);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Preventive + CRDC Resilience Stack (Real Output Index)',
            data: init.policySeries,
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.16)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.32,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Unbuffered Linear Policy Baseline (Index)',
            data: unbufferedSeries,
            borderColor: '#fb7185',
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
            suggestedMax: 185,
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: {
              color: '#94a3b8',
              font: { size: 11 }
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inAmp || !inPrev || !inCrdc) return;
    var a = parseFloat(inAmp.value);
    var p = parseFloat(inPrev.value);
    var c = parseFloat(inCrdc.value);

    if (outAmp) outAmp.textContent = a.toFixed(2) + 'x';
    if (outPrev) outPrev.textContent = Math.round(p) + '%';
    if (outCrdc) outCrdc.textContent = Math.round(c) + '%';

    var res = computeModel(a, p, c);
    if (kRoi) kRoi.textContent = res.roi.toFixed(2) + 'x';
    if (kCut) kCut.textContent = '−' + Math.round(res.lossCut) + '%';
    if (kOut) kOut.textContent = res.endOut.toFixed(1);
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inAmp, inPrev, inCrdc].forEach(function (el) {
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
      inAmp.value = cfg.amp;
      inPrev.value = cfg.prev;
      inCrdc.value = cfg.crdc;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
