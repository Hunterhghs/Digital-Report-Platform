/* ===========================================================================
   Report 2026-143: The Economics of Universal Cooling Access (Report No. 66)
   Scroll Progress, Chapter Spy, 25-Year Ledger & 2026–2035 Cooling Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('uca-progress-bar');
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
  Chart.defaults.color = '#60788f';

  /* --- 2. Figure 1: Verified 25-Year Macroeconomic Ledger (US$ Trillions) --- */
  var ledgerCtx = document.getElementById('chart-uca-ledger');
  if (ledgerCtx) {
    new Chart(ledgerCtx, {
      type: 'bar',
      data: {
        labels: [
          'Total 25-Yr Avoided Power & Grid Costs',
          '25-Yr Electricity Bill Savings',
          'Annual 2030 Heat-Stress Output Protected (80M Jobs)',
          '25-Yr Avoided Power Generation Capacity CapEx',
          'Incremental Upfront Investment (Upper Bound)',
          'Incremental Upfront Investment (Lower Bound)'
        ],
        datasets: [
          {
            label: 'Verified Macroeconomic Scale (US$ Trillions)',
            data: [7.4, 5.6, 2.4, 1.8, 0.8, 0.4],
            backgroundColor: [
              '#0369a1',
              '#0284c7',
              '#0ea5e9',
              '#38bdf8',
              '#ea580c',
              '#fb923c'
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
                var v = ctx.parsed.x;
                return v < 1 ? ' $' + Math.round(v * 1000) + 'B' : ' $' + v.toFixed(2) + 'T';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 8.5,
            grid: { color: 'rgba(12,27,42,0.06)' },
            ticks: {
              callback: function (v) {
                return '$' + v + 'T';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#0c1b2a', font: { size: 11.2, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Interactive 2026–2035 Passive-First Cooling Simulator --- */
  var inPassive = document.getElementById('in-passive');
  var inMeps = document.getElementById('in-meps');
  var inCaas = document.getElementById('in-caas');
  var outPassive = document.getElementById('out-passive');
  var outMeps = document.getElementById('out-meps');
  var outCaas = document.getElementById('out-caas');

  var kPeak = document.getElementById('k-peak');
  var kLabor = document.getElementById('k-labor');
  var kSave = document.getElementById('k-save');
  var kRegime = document.getElementById('k-regime');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    legacy: { passive: 15, meps: 20, caas: 15 },
    meps: { passive: 50, meps: 65, caas: 55 },
    passive: { passive: 90, meps: 90, caas: 85 }
  };

  var years = ['2026', '2027', '2028', '2029', '2030', '2031', '2032', '2033', '2034', '2035'];

  /* Legacy AC Surge Baseline: Peak cooling grid load grows from Index 100 (2026) to 185 (2035) */
  var legacySeries = years.map(function (_, idx) {
    var u = idx / 9;
    return Number((100 + 85 * Math.pow(u, 1.15)).toFixed(1));
  });

  function computeModel(passivePct, mepsPct, caasPct) {
    var pNorm = Math.max(0, Math.min(1, (passivePct - 10) / 80));
    var mNorm = Math.max(0, Math.min(1, (mepsPct - 15) / 75));
    var cNorm = Math.max(0, Math.min(1, (caasPct - 10) / 75));

    var composite = 0.38 * pNorm + 0.34 * mNorm + 0.28 * cNorm;

    /* 2035 peak cooling grid load cut: up to -48% vs. Legacy AC Surge */
    var peakCut = Math.min(50, composite * 48);

    /* Heat-induced working-hour loss cut: up to -58% */
    var laborCut = Math.min(60, composite * 58);

    /* 25-year avoided power & generation savings: up to $7.4T */
    var savingsT = Math.min(7.6, composite * 7.4);

    /* Trajectory of peak cooling grid load under active policy */
    var policySeries = years.map(function (_, idx) {
      if (idx === 0) return 100.0;
      var u = idx / 9;
      var bauVal = legacySeries[idx];
      var fracCut = (peakCut / 100) * Math.pow(u, 0.9);
      return Number((bauVal * (1 - fracCut)).toFixed(1));
    });

    var regime =
      composite >= 0.8
        ? 'Passive-First Leapfrog'
        : composite >= 0.45
        ? 'MEPS + CaaS Shift'
        : 'Peak-Grid Strain';

    return {
      policySeries: policySeries,
      peakCut: peakCut,
      laborCut: laborCut,
      savingsT: savingsT,
      regime: regime
    };
  }

  var simCtx = document.getElementById('chart-uca-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(90, 90, 85);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Passive-First + Solar-DC Peak Cooling Load (Index, 2026 = 100)',
            data: init.policySeries,
            borderColor: '#38bdf8',
            backgroundColor: 'rgba(56, 189, 248, 0.16)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.32,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Unmitigated Legacy AC Surge Baseline (Index)',
            data: legacySeries,
            borderColor: '#fb923c',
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
            suggestedMax: 195,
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
    if (!inPassive || !inMeps || !inCaas) return;
    var p = parseFloat(inPassive.value);
    var m = parseFloat(inMeps.value);
    var c = parseFloat(inCaas.value);

    if (outPassive) outPassive.textContent = Math.round(p) + '%';
    if (outMeps) outMeps.textContent = Math.round(m) + '%';
    if (outCaas) outCaas.textContent = Math.round(c) + '%';

    var res = computeModel(p, m, c);
    if (kPeak) kPeak.textContent = '−' + Math.round(res.peakCut) + '%';
    if (kLabor) kLabor.textContent = '−' + Math.round(res.laborCut) + '%';
    if (kSave) kSave.textContent = '$' + res.savingsT.toFixed(1) + 'T';
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inPassive, inMeps, inCaas].forEach(function (el) {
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
      inPassive.value = cfg.passive;
      inMeps.value = cfg.meps;
      inCaas.value = cfg.caas;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
