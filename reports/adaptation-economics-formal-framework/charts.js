/* ===========================================================================
   Report 2026-139: Adaptation Economics — Formal Establishment & ACI Framework
   Scroll Progress, Chapter Spy, Five-Pillar ACI & 10-Year NPVA Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('ae-progress-bar');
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
  Chart.defaults.color = '#64748b';

  /* --- 2. Figure 1: Five-Pillar Adaptive Capacity Index (ACI) Weights (%) --- */
  var aciCtx = document.getElementById('chart-ae-aci');
  if (aciCtx) {
    new Chart(aciCtx, {
      type: 'bar',
      data: {
        labels: [
          'Infrastructure Resilience (Infra)',
          'Fiscal Space & Layered Risk Finance (Fiscal)',
          'Technological & Digital Absorption (Tech)',
          'Institutional & Governance Capability (Inst)',
          'Human Capital & Social Protection (Human)'
        ],
        datasets: [
          {
            label: 'ACI Structural Weight (%)',
            data: [25, 20, 20, 20, 15],
            backgroundColor: [
              '#1d4ed8',
              '#2563eb',
              '#3b82f6',
              '#0284c7',
              '#c2410c'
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
                return ' ' + ctx.parsed.x + '% of ACI';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 30,
            grid: { color: 'rgba(15,23,42,0.06)' },
            ticks: {
              callback: function (v) {
                return v + '%';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#0f172a', font: { size: 11.4, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Interactive 10-Year NPVA & Adaptive Capacity Simulator --- */
  var inCapex = document.getElementById('in-capex');
  var inAci = document.getElementById('in-aci');
  var inSoft = document.getElementById('in-soft');
  var outCapex = document.getElementById('out-capex');
  var outAci = document.getElementById('out-aci');
  var outSoft = document.getElementById('out-soft');

  var kBcr = document.getElementById('k-bcr');
  var kBe = document.getElementById('k-be');
  var kDiv = document.getElementById('k-div');
  var kRegime = document.getElementById('k-regime');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    fragile: { capex: 3.5, aci: 30, soft: 25 },
    emerging: { capex: 6.5, aci: 60, soft: 65 },
    frontier: { capex: 9.0, aci: 85, soft: 90 }
  };

  var yrs = ['Yr 1', 'Yr 2', 'Yr 3', 'Yr 4', 'Yr 5', 'Yr 6', 'Yr 7', 'Yr 8', 'Yr 9', 'Yr 10'];

  /* Reactive Ex-Post Baseline: slow recovery, ~$120M gross value per $100M spent by Yr 10 */
  var reactiveSeries = yrs.map(function (_, idx) {
    var u = (idx + 1) / 10;
    return Number((120 * Math.pow(u, 1.1)).toFixed(1));
  });

  function computeModel(capexPct, aciScore, softPct) {
    var cNorm = Math.max(0, Math.min(1, (capexPct - 3.0) / 7.0));
    var aNorm = Math.max(0, Math.min(1, (aciScore - 25) / 65));
    var sNorm = Math.max(0, Math.min(1, (softPct - 20) / 75));

    var composite = 0.28 * cNorm + 0.40 * aNorm + 0.32 * sNorm;

    /* 10-year effective BCR spans 2.1x (fragile) up to 10.5x (high-ACI frontier) */
    var bcr = 2.0 + composite * 8.5;

    /* Gross 10-year Triple Resilience Dividend per $100M resilience CapEx */
    var grossDiv = 100 * bcr;

    /* Macro-fiscal break-even years: ~10.8 yrs (fragile) down to ~6.4 yrs (frontier; target 7-10 yrs) */
    var breakEven = 10.8 - composite * 4.4;

    /* Cumulative Triple-Dividend trajectory across Years 1-10 */
    var policySeries = yrs.map(function (_, idx) {
      var u = (idx + 1) / 10;
      var curve = Math.pow(u, 1.25);
      return Number((grossDiv * curve).toFixed(1));
    });

    var regime =
      bcr >= 7.5
        ? 'High-ACI Frontier'
        : bcr >= 4.2
        ? 'Resilient Adapter'
        : 'Fragile Reactive';

    return {
      policySeries: policySeries,
      bcr: bcr,
      grossDiv: grossDiv,
      breakEven: breakEven,
      regime: regime
    };
  }

  var simCtx = document.getElementById('chart-ae-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(6.5, 60, 65);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: yrs,
        datasets: [
          {
            label: 'Preemptive Triple Resilience Dividend per $100M CapEx ($M)',
            data: init.policySeries,
            borderColor: '#60a5fa',
            backgroundColor: 'rgba(96, 165, 250, 0.16)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.32,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Reactive Ex-Post Adjustment Baseline ($M)',
            data: reactiveSeries,
            borderColor: '#fb923c',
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
                return ' ' + ctx.dataset.label + ': $' + Math.round(ctx.parsed.y) + 'M';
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
            suggestedMax: 1050,
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: {
              color: '#94a3b8',
              font: { size: 11 },
              callback: function (v) {
                return '$' + v + 'M';
              }
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inCapex || !inAci || !inSoft) return;
    var c = parseFloat(inCapex.value);
    var a = parseFloat(inAci.value);
    var s = parseFloat(inSoft.value);

    if (outCapex) outCapex.textContent = c.toFixed(1) + '%';
    if (outAci) outAci.textContent = Math.round(a);
    if (outSoft) outSoft.textContent = Math.round(s) + '%';

    var res = computeModel(c, a, s);
    if (kBcr) kBcr.textContent = res.bcr.toFixed(1) + 'x';
    if (kBe) kBe.textContent = res.breakEven.toFixed(1) + ' yrs';
    if (kDiv) kDiv.textContent = '$' + Math.round(res.grossDiv) + 'M';
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inCapex, inAci, inSoft].forEach(function (el) {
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
      inCapex.value = cfg.capex;
      inAci.value = cfg.aci;
      inSoft.value = cfg.soft;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
