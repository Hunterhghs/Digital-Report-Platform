/* ===========================================================================
   Report 2026-131: Cooling Access Economics — Formal Establishment & Toolkit
   Scroll Progress, Chapter Spy, Macro Scale Chart & 10-Year TCO/LCOC Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('cae-progress-bar');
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
  Chart.defaults.color = '#60778c';

  /* --- 2. Figure 1: Verified Macro-Cooling Scale (USD Trillions) --- */
  var benchCtx = document.getElementById('chart-cae-benchmarks');
  if (benchCtx) {
    new Chart(benchCtx, {
      type: 'bar',
      data: {
        labels: [
          'Sustainable Cooling Cumulative Savings 2025–2050 (UNEP)',
          'Developing-Economy Cooling Market Opportunity (IFC 2024)',
          'Avoided Power-Plant CapEx via High Efficiency (IEA)',
          'Projected Annual Heat-Stress GDP Loss by 2030 (ILO)',
          'Current Global Annual Heat Labor-Capacity Loss (WDI)'
        ],
        datasets: [
          {
            label: 'USD Trillions',
            data: [17.0, 8.0, 2.9, 2.4, 1.09],
            backgroundColor: [
              '#0284c7',
              '#0ea5e9',
              '#38bdf8',
              '#ea580c',
              '#f97316'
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
                return ' $' + ctx.parsed.x.toFixed(2) + 'T';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 18.5,
            grid: { color: 'rgba(12,25,38,0.06)' },
            ticks: {
              callback: function (v) {
                return '$' + v + 'T';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#0c1926', font: { size: 11.5, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: 10-Year First-Cost Trap vs. Passive-First + CaaS Simulator --- */
  var inPass = document.getElementById('in-pass');
  var inSeer = document.getElementById('in-seer');
  var inCaas = document.getElementById('in-caas');
  var outPass = document.getElementById('out-pass');
  var outSeer = document.getElementById('out-seer');
  var outCaas = document.getElementById('out-caas');

  var kTco = document.getElementById('k-tco');
  var kLcoc = document.getElementById('k-lcoc');
  var kTar = document.getElementById('k-tar');
  var kVerdict = document.getElementById('k-verdict');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    trap: { pass: 0, seer: 0, caas: 0 },
    inverter: { pass: 25, seer: 40, caas: 35 },
    stack: { pass: 45, seer: 55, caas: 65 }
  };

  var yrs = ['Yr 1', 'Yr 2', 'Yr 3', 'Yr 4', 'Yr 5', 'Yr 6', 'Yr 7', 'Yr 8', 'Yr 9', 'Yr 10'];

  /* Low-SEER First-Cost Trap baseline: $340 upfront + $415/yr electricity & maintenance = $4,490 over 10 yrs */
  var trapUpfront = 340;
  var trapAnnual = 415;
  var trapSeries = yrs.map(function (_, idx) {
    return trapUpfront + trapAnnual * (idx + 1);
  });
  var trapTotal = trapSeries[trapSeries.length - 1]; /* $4,490 */

  function computeModel(passPct, seerPct, caasPct) {
    var pF = passPct / 100;
    var sF = seerPct / 100;
    var cF = caasPct / 100;

    /* Higher SEER raises sticker price upfront, unless CaaS converts CapEx to OpEx */
    var rawCapex = 340 + sF * 320 + pF * 180;
    var upfront = rawCapex * (1 - 0.85 * cF);
    var annualizedCapex = (rawCapex - upfront) / 10 * (1 + 0.04 * (1 - cF));

    /* Annual energy + maintenance drops steeply with passive load cut & SEER efficiency */
    var annualOpex = trapAnnual * (1 - 0.85 * pF) * (1 - 0.72 * sF) + annualizedCapex;

    var policySeries = yrs.map(function (_, idx) {
      return Math.round(upfront + annualOpex * (idx + 1));
    });

    var policyTotal = policySeries[policySeries.length - 1];
    var tcoSavings = Math.max(0, ((trapTotal - policyTotal) / trapTotal) * 100);

    /* Levelized Cost of Cooling (LCOC, $/kWh-th): baseline ~$0.142 down to ~$0.055 */
    var lcoc = Math.max(0.048, 0.142 * (policyTotal / trapTotal));

    /* Thermal Affordability Ratio (% of ~$4,800/yr EMDE household income) */
    var tar = ((policyTotal / 10) / 4800) * 100;

    var verdict =
      tcoSavings >= 45 && tar <= 5.2
        ? 'Thermal Equity'
        : tcoSavings >= 22
        ? 'Efficient Shift'
        : 'First-Cost Trap';

    return {
      policySeries: policySeries,
      tcoSavings: tcoSavings,
      lcoc: lcoc,
      tar: tar,
      verdict: verdict
    };
  }

  var simCtx = document.getElementById('chart-cae-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(25, 40, 35);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: yrs,
        datasets: [
          {
            label: 'Active Passive-First + Efficient / CaaS TCO ($)',
            data: init.policySeries,
            borderColor: '#38bdf8',
            backgroundColor: 'rgba(56, 189, 248, 0.15)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.28,
            pointRadius: 3,
            pointHoverRadius: 5.5
          },
          {
            label: 'Low-SEER First-Cost Trap Baseline ($)',
            data: trapSeries,
            borderColor: '#fb923c',
            borderDash: [6, 5],
            borderWidth: 2.2,
            fill: false,
            tension: 0.28,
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
                return ' ' + ctx.dataset.label + ': $' + ctx.parsed.y.toLocaleString();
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
            max: 4800,
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: {
              color: '#94a3b8',
              font: { size: 11 },
              callback: function (v) {
                return '$' + v.toLocaleString();
              }
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inPass || !inSeer || !inCaas) return;
    var p = parseFloat(inPass.value);
    var s = parseFloat(inSeer.value);
    var c = parseFloat(inCaas.value);

    if (outPass) outPass.textContent = p + '%';
    if (outSeer) outSeer.textContent = s + '%';
    if (outCaas) outCaas.textContent = c + '%';

    var res = computeModel(p, s, c);
    if (kTco) kTco.textContent = '-' + res.tcoSavings.toFixed(0) + '%';
    if (kLcoc) kLcoc.textContent = '$' + res.lcoc.toFixed(3);
    if (kTar) kTar.textContent = res.tar.toFixed(1) + '%';
    if (kVerdict) kVerdict.textContent = res.verdict;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inPass, inSeer, inCaas].forEach(function (el) {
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
      inPass.value = cfg.pass;
      inSeer.value = cfg.seer;
      inCaas.value = cfg.caas;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
