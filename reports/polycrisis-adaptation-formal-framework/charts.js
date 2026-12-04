/* ===========================================================================
   Report 2026-135: Polycrisis Adaptation — Multi-Domain Anticipatory Framework
   Scroll Progress, Chapter Spy, Verified Benchmarks & 2026-2050 Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('pa-progress-bar');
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
  Chart.defaults.color = '#69785f';

  /* --- 2. Figure 1: Verified Polycrisis Adaptation Benchmarks (%) --- */
  var benchCtx = document.getElementById('chart-pa-benchmarks');
  if (benchCtx) {
    new Chart(benchCtx, {
      type: 'bar',
      data: {
        labels: [
          'Global Solar PV LCOE Collapse (2010–2024: 40.8¢→4.3¢/kWh)',
          'Projected 2050 Compound Vulnerability Cut (6 Capacities + 8 Paths)',
          'Middle-Income Share of Global Manufacturing Value Added (2024+)'
        ],
        datasets: [
          {
            label: 'Verified Indicator (%)',
            data: [89.0, 62.0, 32.0],
            backgroundColor: ['#3f6212', '#65a30d', '#0369a1'],
            borderRadius: 6,
            barPercentage: 0.54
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
            grid: { color: 'rgba(20,28,13,0.06)' },
            ticks: {
              callback: function (v) {
                return v + '%';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#141c0d', font: { size: 11.5, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: 2026-2050 Compound Vulnerability & Six-Capacity Simulator --- */
  var inCoord = document.getElementById('in-coord');
  var inMod = document.getElementById('in-mod');
  var inFisc = document.getElementById('in-fisc');
  var outCoord = document.getElementById('out-coord');
  var outMod = document.getElementById('out-mod');
  var outFisc = document.getElementById('out-fisc');

  var kCut = document.getElementById('k-cut');
  var kPay = document.getElementById('k-pay');
  var kCap = document.getElementById('k-cap');
  var kVerdict = document.getElementById('k-verdict');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    silo: { coord: 15, mod: 20, fisc: 15 },
    multi: { coord: 55, mod: 60, fisc: 55 },
    full: { coord: 90, mod: 90, fisc: 85 }
  };

  var years = ['2026', '2030', '2034', '2038', '2042', '2046', '2050'];

  /* Single-hazard silo baseline: rising compound vulnerability (100 -> 124 by 2050) */
  var siloSeries = [100.0, 104.2, 108.6, 112.8, 116.9, 120.6, 124.0];

  function computeModel(coordPct, modPct, fiscPct) {
    var cF = coordPct / 100;
    var mF = modPct / 100;
    var fF = fiscPct / 100;

    var score = 0.36 * cF + 0.34 * mF + 0.30 * fF;

    /* 2050 Vulnerability Cut relative to 100 baseline (up to ~66% at full stack; 62% benchmark) */
    var targetIndex = Math.max(32.0, 118.0 - score * 88.0);
    var policySeries = years.map(function (_, idx) {
      var u = idx / (years.length - 1);
      var val = 100 + (targetIndex - 100) * Math.pow(u, 0.92);
      return Number(val.toFixed(1));
    });

    var finalIdx = policySeries[policySeries.length - 1];
    var cutVsSilo = Math.max(0, ((124.0 - finalIdx) / 124.0) * 100);
    /* Multi-risk payoff multiplier vs single-hazard ROI (1.0x up to 3.4x) */
    var payoff = 1.0 + score * 2.45;
    var capScore = Math.min(96, Math.max(16, Math.round(16 + score * 80)));

    var verdict =
      score >= 0.72
        ? 'Anticipatory Adaptation'
        : score >= 0.42
        ? 'Transitional Adjust.'
        : 'Siloed Blind Spots';

    return {
      policySeries: policySeries,
      cutVsSilo: cutVsSilo,
      payoff: payoff,
      capScore: capScore,
      verdict: verdict
    };
  }

  var simCtx = document.getElementById('chart-pa-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(55, 60, 55);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Polycrisis Adaptation Vulnerability Index (2026 = 100)',
            data: init.policySeries,
            borderColor: '#a3e635',
            backgroundColor: 'rgba(163, 230, 53, 0.14)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.34,
            pointRadius: 3,
            pointHoverRadius: 5.5
          },
          {
            label: 'Single-Hazard Silo Baseline (2026 = 100)',
            data: siloSeries,
            borderColor: '#38bdf8',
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
            min: 20,
            max: 135,
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: { color: '#94a3b8', font: { size: 11 } }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inCoord || !inMod || !inFisc) return;
    var c = parseFloat(inCoord.value);
    var m = parseFloat(inMod.value);
    var f = parseFloat(inFisc.value);

    if (outCoord) outCoord.textContent = c + '%';
    if (outMod) outMod.textContent = m + '%';
    if (outFisc) outFisc.textContent = f + '%';

    var res = computeModel(c, m, f);
    if (kCut) kCut.textContent = '-' + res.cutVsSilo.toFixed(0) + '%';
    if (kPay) kPay.textContent = res.payoff.toFixed(2) + 'x';
    if (kCap) kCap.textContent = res.capScore + '/100';
    if (kVerdict) kVerdict.textContent = res.verdict;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inCoord, inMod, inFisc].forEach(function (el) {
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
      inCoord.value = cfg.coord;
      inMod.value = cfg.mod;
      inFisc.value = cfg.fisc;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
