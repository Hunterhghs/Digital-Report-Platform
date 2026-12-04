/* ===========================================================================
   Report 2026-145: Clean Economic Convergence — Institutional Spillovers
   Scroll Progress, Chapter Spy, Fuel-Import Penalty & 2025–2040 Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('ceci-progress-bar');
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
  Chart.defaults.color = '#82626d';

  /* --- 2. Figure 1: Verified Fuel-Import Exposure Benchmarks (% of Imports) --- */
  var fuelCtx = document.getElementById('chart-ceci-fuel');
  if (fuelCtx) {
    new Chart(fuelCtx, {
      type: 'bar',
      data: {
        labels: [
          'Developing Fuel Importers (Upper Band: Nigeria–Kenya)',
          'Developing-Cohort Baseline Fuel-Import Share (2025)',
          'Developing Fuel Importers (Lower Band: 21%–33%)',
          '2040 Clean Economic Convergence Target (Cut by 2/3)',
          'Advanced-Economy Benchmark (Poland, Germany, U.S.)'
        ],
        datasets: [
          {
            label: 'Fuel Share of Merchandise Imports (%)',
            data: [33.0, 22.0, 21.0, 7.0, 6.5],
            backgroundColor: [
              '#9f1239',
              '#be123c',
              '#e11d48',
              '#047857',
              '#10b981'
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
                return ' ' + ctx.parsed.x.toFixed(1) + '% of merchandise imports';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 38,
            grid: { color: 'rgba(31,13,19,0.06)' },
            ticks: {
              callback: function (v) {
                return v + '%';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#1f0d13', font: { size: 11.2, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Interactive 2025–2040 Resilient Catch-Up Simulator --- */
  var inInst = document.getElementById('in-inst');
  var inSect = document.getElementById('in-sect');
  var inPower = document.getElementById('in-power');
  var outInst = document.getElementById('out-inst');
  var outSect = document.getElementById('out-sect');
  var outPower = document.getElementById('out-power');

  var kProd = document.getElementById('k-prod');
  var kLift = document.getElementById('k-lift');
  var kFuel = document.getElementById('k-fuel');
  var kRegime = document.getElementById('k-regime');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    bau: { inst: 20, sect: 15, power: 15 },
    partial: { inst: 55, sect: 55, power: 55 },
    converge: { inst: 90, sect: 90, power: 90 }
  };

  var years = ['2025', '2027', '2029', '2031', '2033', '2035', '2037', '2040'];

  /* Fossil BAU trajectory: Base 100 in 2025 -> Index 134 by 2040 */
  var bauSeries = years.map(function (_, idx) {
    var u = idx / (years.length - 1);
    return Number((100 + 34 * Math.pow(u, 1.05)).toFixed(1));
  });

  function computeModel(instPct, sectPct, powerPct) {
    var iNorm = Math.max(0, Math.min(1, (instPct - 20) / 70));
    var sNorm = Math.max(0, Math.min(1, (sectPct - 15) / 75));
    var pNorm = Math.max(0, Math.min(1, (powerPct - 15) / 75));

    var composite = 0.34 * iNorm + 0.36 * sNorm + 0.30 * pNorm;

    /* 2040 labor productivity index: 134 (Fossil BAU) -> 162 (Integrated CEC, +28 pts) */
    var endProd = 134.0 + composite * 28.0;
    var liftPts = endProd - 134.0;

    /* 2040 fuel-import exposure: 22.0% (BAU) -> 7.0% (Integrated CEC) */
    var fuelShare = 22.0 - (0.65 * pNorm + 0.35 * iNorm) * 15.0;

    var policySeries = years.map(function (_, idx) {
      if (idx === 0) return 100.0;
      var u = idx / (years.length - 1);
      return Number((100 + (endProd - 100) * Math.pow(u, 1.12)).toFixed(1));
    });

    var regime =
      composite >= 0.8
        ? 'Resilient Catch-Up'
        : composite >= 0.4
        ? 'Partial Spillovers'
        : 'Fossil BAU Drift';

    return {
      policySeries: policySeries,
      endProd: endProd,
      liftPts: liftPts,
      fuelShare: fuelShare,
      regime: regime
    };
  }

  var simCtx = document.getElementById('chart-ceci-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(90, 90, 90);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Integrated Clean Economic Convergence (Labor Productivity Index)',
            data: init.policySeries,
            borderColor: '#fb7185',
            backgroundColor: 'rgba(251, 113, 133, 0.16)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.32,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Fossil BAU Trajectory (Index 134 by 2040)',
            data: bauSeries,
            borderColor: '#34d399',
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
            suggestedMax: 170,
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
    if (!inInst || !inSect || !inPower) return;
    var i = parseFloat(inInst.value);
    var s = parseFloat(inSect.value);
    var p = parseFloat(inPower.value);

    if (outInst) outInst.textContent = Math.round(i) + '%';
    if (outSect) outSect.textContent = Math.round(s) + '%';
    if (outPower) outPower.textContent = Math.round(p) + '%';

    var res = computeModel(i, s, p);
    if (kProd) kProd.textContent = res.endProd.toFixed(1);
    if (kLift) kLift.textContent = '+' + res.liftPts.toFixed(1) + ' pts';
    if (kFuel) kFuel.textContent = res.fuelShare.toFixed(1) + '%';
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inInst, inSect, inPower].forEach(function (el) {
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
      inInst.value = cfg.inst;
      inSect.value = cfg.sect;
      inPower.value = cfg.power;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
