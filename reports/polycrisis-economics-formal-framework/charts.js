/* ===========================================================================
   Report 2026-129: Polycrisis Economics — Formal Establishment & Applications
   Scroll Progress, Chapter Spy, Multiplier Benchmark Chart & Shock Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('pe-progress-bar');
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
  Chart.defaults.color = '#786064';

  /* --- 2. Figure 1: Verified Multipliers & Shortfall Ratios (x) --- */
  var benchCtx = document.getElementById('chart-pe-benchmarks');
  if (benchCtx) {
    new Chart(benchCtx, {
      type: 'bar',
      data: {
        labels: [
          'Developing-Country Adaptation Shortfall ($387B / $32.4B)',
          'Global Preventive Portfolio Multiplier ($93.6T / $12.0T NPV)',
          'Institutional Preventive Return — Upper (Report No. 111)',
          'Institutional Preventive Return — Lower (Report No. 111)',
          'Compound-Shock Loss Amplification — Upper (vs. Linear)',
          'Compound-Shock Loss Amplification — Lower (vs. Linear)'
        ],
        datasets: [
          {
            label: 'Verified Multiplier (x)',
            data: [12.0, 7.8, 6.4, 3.6, 1.85, 1.58],
            backgroundColor: [
              '#991b1b',
              '#047857',
              '#059669',
              '#10b981',
              '#d97706',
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
                return ' ' + ctx.parsed.x.toFixed(2) + 'x';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 13.5,
            grid: { color: 'rgba(30,15,17,0.06)' },
            ticks: {
              callback: function (v) {
                return v + 'x';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#1e0f11', font: { size: 11.5, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: 2025-2040 Super-Additive Shock & Buffer Simulator --- */
  var inCoup = document.getElementById('in-coup');
  var inPrev = document.getElementById('in-prev');
  var inBuf = document.getElementById('in-buf');
  var outCoup = document.getElementById('out-coup');
  var outPrev = document.getElementById('out-prev');
  var outBuf = document.getElementById('out-buf');

  var kPai = document.getElementById('k-pai');
  var kHit = document.getElementById('k-hit');
  var kFiscal = document.getElementById('k-fiscal');
  var kVerdict = document.getElementById('k-verdict');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    brittle: { coup: 85, prev: 10, buf: 15 },
    partial: { coup: 65, prev: 45, buf: 50 },
    opt: { coup: 45, prev: 85, buf: 85 }
  };

  var years = [];
  for (var y = 2025; y <= 2040; y++) years.push(String(y));

  /* Unbuffered Hyper-Efficient Brittleness baseline: -14.6% trough in 2029 with deep hysteresis */
  var brittleSeries = [
    100.0, 102.8, 105.6, 97.2, 85.4, 87.1, 89.0, 91.2,
    93.4, 95.5, 97.8, 100.2, 102.6, 105.0, 107.4, 109.8
  ];

  function computeModel(coupPct, prevPct, bufPct) {
    var cF = coupPct / 100;
    var pF = prevPct / 100;
    var bF = bufPct / 100;

    /* Buffer strength (0..1) offsets cross-domain coupling amplification */
    var shield = 0.54 * pF + 0.46 * bF;

    /* Polycrisis Amplification Index (PAI): 1.05x (buffered) up to 1.92x (brittle) */
    var pai = Math.max(1.04, Math.min(1.95, 1.02 + cF * 1.05 * (1 - 0.72 * shield)));

    /* Peak compound output hit (%) relative to pre-shock trend */
    var baseLinearShock = 8.2;
    var peakHit = Math.max(2.6, baseLinearShock * pai * (1 - 0.58 * shield));

    /* Fiscal shock burden cut (%) vs unbuffered cascade (up to ~76%) */
    var fiscalCut = Math.min(78, Math.max(4, Math.round(shield * 78)));

    /* Construct 2025..2040 Real Output Trajectory (2025=100, compound shock in 2028-2029) */
    var policySeries = [];
    var trendGrowth = 0.028 + shield * 0.008; /* Triple Dividend lifts trend slightly */
    var hysteresisDrag = Math.max(0.0, (peakHit - 4.0) * 0.42);

    for (var i = 0; i < years.length; i++) {
      var trend = 100 * Math.pow(1 + trendGrowth, i);
      var shock = 0;
      if (i === 3) {
        shock = peakHit * 0.52;
      } else if (i === 4) {
        shock = peakHit;
      } else if (i > 4) {
        var decay = Math.exp(-0.28 * (1 + shield) * (i - 4));
        shock = peakHit * decay + hysteresisDrag * (1 - decay) * (1 - 0.8 * shield);
      }
      policySeries.push(Number((trend * (1 - shock / 100)).toFixed(1)));
    }

    var verdict =
      shield >= 0.72 && pai <= 1.3
        ? 'Resilient Optimum'
        : shield >= 0.38
        ? 'Managed Friction'
        : 'Brittleness Cascade';

    return {
      policySeries: policySeries,
      pai: pai,
      peakHit: peakHit,
      fiscalCut: fiscalCut,
      verdict: verdict
    };
  }

  var simCtx = document.getElementById('chart-pe-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(65, 45, 50);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Buffered Polycrisis Output Index (2025 = 100)',
            data: init.policySeries,
            borderColor: '#f87171',
            backgroundColor: 'rgba(248, 113, 113, 0.14)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.32,
            pointRadius: 2.4,
            pointHoverRadius: 5
          },
          {
            label: 'Unbuffered Brittleness Cascade Baseline',
            data: brittleSeries,
            borderColor: '#fbbf24',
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
            min: 80,
            suggestedMax: 170,
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: { color: '#94a3b8', font: { size: 11 } }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inCoup || !inPrev || !inBuf) return;
    var c = parseFloat(inCoup.value);
    var p = parseFloat(inPrev.value);
    var b = parseFloat(inBuf.value);

    if (outCoup) outCoup.textContent = c + '%';
    if (outPrev) outPrev.textContent = p + '%';
    if (outBuf) outBuf.textContent = b + '%';

    var res = computeModel(c, p, b);
    if (kPai) kPai.textContent = res.pai.toFixed(2) + 'x';
    if (kHit) kHit.textContent = '-' + res.peakHit.toFixed(1) + '%';
    if (kFiscal) kFiscal.textContent = '-' + res.fiscalCut + '%';
    if (kVerdict) kVerdict.textContent = res.verdict;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inCoup, inPrev, inBuf].forEach(function (el) {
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
      inCoup.value = cfg.coup;
      inPrev.value = cfg.prev;
      inBuf.value = cfg.buf;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
