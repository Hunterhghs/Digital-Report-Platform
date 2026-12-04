/* ===========================================================================
   Report 2026-137: Economic Development Multipliers — Formal Framework
   Scroll Progress, Chapter Spy, Verified Multipliers & 15-Year Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('edm-progress-bar');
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
  Chart.defaults.color = '#786082';

  /* --- 2. Figure 1: Verified Economic Development Multipliers (x) --- */
  var benchCtx = document.getElementById('chart-edm-benchmarks');
  if (benchCtx) {
    new Chart(benchCtx, {
      type: 'bar',
      data: {
        labels: [
          '5-Pillar Universal Basic Infrastructure Bundle (CDM)',
          'Girls’ Secondary Education (Human-Capital Spillover)',
          'Clean Cooking & WASH Infrastructure',
          'Clean Electricity & Decentralized Microgrids',
          'Co-Deployed Clean Energy + Digital Public Infra (DPI)',
          'Standalone Rural Electrification (Isolated Outlay)',
          'Standalone Mobile Connectivity (Isolated Outlay)'
        ],
        datasets: [
          {
            label: 'Cumulative Multiplier (x)',
            data: [3.6, 3.4, 3.1, 2.8, 2.4, 1.4, 1.3],
            backgroundColor: [
              '#86198f',
              '#a21caf',
              '#c026d3',
              '#0d9488',
              '#14b8a6',
              '#94a3b8',
              '#cbd5e1'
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
                return ' ' + ctx.parsed.x.toFixed(2) + 'x';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 4.0,
            grid: { color: 'rgba(29,14,33,0.06)' },
            ticks: {
              callback: function (v) {
                return v.toFixed(1) + 'x';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#1d0e21', font: { size: 11.2, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: 15-Year Economic Development Multiplier Simulator --- */
  var inLocal = document.getElementById('in-local');
  var inComp = document.getElementById('in-comp');
  var inHc = document.getElementById('in-hc');
  var outLocal = document.getElementById('out-local');
  var outComp = document.getElementById('out-comp');
  var outHc = document.getElementById('out-hc');

  var kMult = document.getElementById('k-mult');
  var kGdp = document.getElementById('k-gdp');
  var kVal = document.getElementById('k-val');
  var kVerdict = document.getElementById('k-verdict');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    silo: { local: 25, comp: 15, hc: 15 },
    dual: { local: 55, comp: 60, hc: 55 },
    ubi: { local: 80, comp: 90, hc: 85 }
  };

  var yrs = [];
  for (var y = 1; y <= 15; y++) yrs.push('Yr ' + y);

  /* Isolated single-sector baseline: $100M outlay reaches ~$125M cumulative value by Yr 15 */
  var siloSeries = yrs.map(function (_, idx) {
    var u = (idx + 1) / 15;
    return Number((100 + 25 * Math.pow(u, 0.7)).toFixed(1));
  });

  function computeModel(localPct, compPct, hcPct) {
    var lF = localPct / 100;
    var cF = compPct / 100;
    var hF = hcPct / 100;

    var score = 0.28 * lF + 0.40 * cF + 0.32 * hF;

    /* Effective Economic Development Multiplier: 1.15x (siloed) up to 3.72x (5-pillar UBI) */
    var mult = 1.12 + score * 2.68;
    var finalVal = 100 * mult;

    /* 15-Year Cumulative GDP Lift: 2.4% direct up to ~17.2% cumulative coordination */
    var gdpLift = 2.4 + score * 15.2;

    /* Cumulative propagation curve across Primary, Secondary, Tertiary, and Cumulative stages */
    var policySeries = yrs.map(function (_, idx) {
      var u = (idx + 1) / 15;
      var sCurve = 1 / (1 + Math.exp(-5.0 * (u - 0.38)));
      var s0 = 1 / (1 + Math.exp(-5.0 * (0 - 0.38)));
      var s1 = 1 / (1 + Math.exp(-5.0 * (1 - 0.38)));
      var norm = (sCurve - s0) / (s1 - s0);
      return Number((100 + (finalVal - 100) * norm).toFixed(1));
    });

    var verdict =
      mult >= 2.9
        ? 'Compounding Cascade'
        : mult >= 1.9
        ? 'Intersectoral Lift'
        : 'Siloed Leakages';

    return {
      policySeries: policySeries,
      mult: mult,
      gdpLift: gdpLift,
      finalVal: finalVal,
      verdict: verdict
    };
  }

  var simCtx = document.getElementById('chart-edm-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(55, 60, 55);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: yrs,
        datasets: [
          {
            label: 'Co-Sequenced Cumulative Value per $100M ($M)',
            data: init.policySeries,
            borderColor: '#e879f9',
            backgroundColor: 'rgba(232, 121, 249, 0.15)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.34,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Isolated Single-Sector Baseline ($M)',
            data: siloSeries,
            borderColor: '#2dd4bf',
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
                return ' ' + ctx.dataset.label + ': $' + ctx.parsed.y.toFixed(0) + 'M';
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
            min: 90,
            suggestedMax: 380,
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
    if (!inLocal || !inComp || !inHc) return;
    var l = parseFloat(inLocal.value);
    var c = parseFloat(inComp.value);
    var h = parseFloat(inHc.value);

    if (outLocal) outLocal.textContent = l + '%';
    if (outComp) outComp.textContent = c + '%';
    if (outHc) outHc.textContent = h + '%';

    var res = computeModel(l, c, h);
    if (kMult) kMult.textContent = res.mult.toFixed(2) + 'x';
    if (kGdp) kGdp.textContent = '+' + res.gdpLift.toFixed(1) + '%';
    if (kVal) kVal.textContent = '$' + Math.round(res.finalVal) + 'M';
    if (kVerdict) kVerdict.textContent = res.verdict;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inLocal, inComp, inHc].forEach(function (el) {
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
      inLocal.value = cfg.local;
      inComp.value = cfg.comp;
      inHc.value = cfg.hc;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
