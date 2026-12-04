/* ===========================================================================
   Report 2026-127: The Clean Transition — Formalizing a Global Framework
   Scroll Progress, Chapter Spy, Verified Benchmark Chart & Systems Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('ct-progress-bar');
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
  Chart.defaults.color = '#5e7870';

  /* --- 2. Figure 1: Verified Macro-Transition Benchmarks (%) --- */
  var benchCtx = document.getElementById('chart-ct-benchmarks');
  if (benchCtx) {
    new Chart(benchCtx, {
      type: 'bar',
      data: {
        labels: [
          'Solar PV Module Price Drop (1980–2025: $36.60→$0.12/W)',
          'China, US & Europe Share of Recent Renewable Additions',
          'Clean Energy Share of Global Energy Capital ($2.2T / $3.4T)',
          'Renewable Share of Global Electricity Generation (2025)',
          'EMDE Clean-Project Cost-of-Capital Spread (12%–18% mid)'
        ],
        datasets: [
          {
            label: 'Verified Indicator (%)',
            data: [99.7, 84.0, 64.7, 30.3, 15.0],
            backgroundColor: [
              '#047857',
              '#b45309',
              '#059669',
              '#10b981',
              '#d97706'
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
            max: 105,
            grid: { color: 'rgba(10,31,26,0.06)' },
            ticks: {
              callback: function (v) {
                return v + '%';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#0a1f1a', font: { size: 11.5, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: 2025-2040 Clean Transition Convergence Simulator --- */
  var inSector = document.getElementById('in-sector');
  var inWacc = document.getElementById('in-wacc');
  var inInst = document.getElementById('in-inst');
  var outSector = document.getElementById('out-sector');
  var outWacc = document.getElementById('out-wacc');
  var outInst = document.getElementById('out-inst');

  var kIndex = document.getElementById('k-index');
  var kEmde = document.getElementById('k-emde');
  var kProd = document.getElementById('k-prod');
  var kVerdict = document.getElementById('k-verdict');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    silo: { sector: 20, wacc: 50, inst: 25 },
    core: { sector: 60, wacc: 450, inst: 60 },
    global: { sector: 90, wacc: 800, inst: 85 }
  };

  var years = [];
  for (var y = 2025; y <= 2040; y++) years.push(String(y));

  /* Energy-Only Silo baseline: slow readiness growth from 24 to ~47 by 2040 */
  var baseSeries = years.map(function (_, idx) {
    var t = idx / 15;
    return Number((24 + 23 * Math.pow(t, 1.15)).toFixed(1));
  });

  function computeModel(sectorPct, waccBps, instPct) {
    var sF = sectorPct / 100;
    var wF = waccBps / 900;
    var iF = instPct / 100;

    var score = 0.40 * sF + 0.32 * wF + 0.28 * iF;

    /* 2040 Global Clean Transition Readiness Index (24 -> up to ~93) */
    var target2040 = 38 + score * 56;
    var policySeries = years.map(function (_, idx) {
      var t = idx / 15;
      var curve = 1 / (1 + Math.exp(-(4.4 + score * 2.8) * (t - (0.58 - score * 0.22))));
      var c0 = 1 / (1 + Math.exp(-(4.4 + score * 2.8) * (0 - (0.58 - score * 0.22))));
      var c1 = 1 / (1 + Math.exp(-(4.4 + score * 2.8) * (1 - (0.58 - score * 0.22))));
      var norm = (curve - c0) / (c1 - c0);
      return Number((24 + (target2040 - 24) * norm).toFixed(1));
    });

    var idx2040 = policySeries[policySeries.length - 1];
    /* EMDE share of global clean additions: rises from 16% baseline up to ~56% */
    var emdeShare = Math.min(58, Math.round(16 + (0.55 * wF + 0.25 * iF + 0.20 * sF) * 42));
    /* Cumulative multi-sector productivity lift (%) over energy-only baseline */
    var prodLift = Math.max(0.8, (score * 14.5)).toFixed(1);
    var verdict =
      score >= 0.72
        ? 'Global Convergence'
        : score >= 0.42
        ? 'Systemic Transition'
        : 'Fragmented Silos';

    return {
      policySeries: policySeries,
      idx2040: idx2040,
      emdeShare: emdeShare,
      prodLift: prodLift,
      verdict: verdict
    };
  }

  var simCtx = document.getElementById('chart-ct-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(60, 450, 60);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Whole-Economy Clean Transition Index (0–100)',
            data: init.policySeries,
            borderColor: '#34d399',
            backgroundColor: 'rgba(52, 211, 153, 0.14)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.34,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Narrow Energy-Only Baseline (0–100)',
            data: baseSeries,
            borderColor: '#f59e0b',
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
            min: 0,
            max: 100,
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: { color: '#94a3b8', font: { size: 11 } }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inSector || !inWacc || !inInst) return;
    var s = parseFloat(inSector.value);
    var w = parseFloat(inWacc.value);
    var i = parseFloat(inInst.value);

    if (outSector) outSector.textContent = s + '%';
    if (outWacc) outWacc.textContent = w + ' bps';
    if (outInst) outInst.textContent = i + '%';

    var res = computeModel(s, w, i);
    if (kIndex) kIndex.textContent = res.idx2040.toFixed(0) + '/100';
    if (kEmde) kEmde.textContent = res.emdeShare + '%';
    if (kProd) kProd.textContent = '+' + res.prodLift + '%';
    if (kVerdict) kVerdict.textContent = res.verdict;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inSector, inWacc, inInst].forEach(function (el) {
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
      inSector.value = cfg.sector;
      inWacc.value = cfg.wacc;
      inInst.value = cfg.inst;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
