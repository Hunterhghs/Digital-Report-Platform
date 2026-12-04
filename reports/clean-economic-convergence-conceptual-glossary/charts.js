/* ===========================================================================
   Report 2026-144: Clean Economic Convergence Glossary (43-Term Taxonomy)
   Scroll Progress, Chapter Spy, 6-Domain Lexicon & CDE/CECI Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('cecg-progress-bar');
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
  Chart.defaults.color = '#687558';

  /* --- 2. Figure 1: Exact 43-Term Breakdown Across Six Glossary Domains --- */
  var domCtx = document.getElementById('chart-cecg-domains');
  if (domCtx) {
    new Chart(domCtx, {
      type: 'bar',
      data: {
        labels: [
          'Domain II · Convergence Mechanisms (Terms 2.1–2.8)',
          'Domain I · Foundational Concepts (Terms 1.1–1.7)',
          'Domain III · Clean Industrialization (Terms 3.1–3.7)',
          'Domain IV · Technology Diffusion (Terms 4.1–4.7)',
          'Domain V · Development Multipliers (Terms 5.1–5.7)',
          'Domain VI · Measurement & Outcomes (Terms 6.1–6.7)'
        ],
        datasets: [
          {
            label: 'Working Concepts Defined',
            data: [8, 7, 7, 7, 7, 7],
            backgroundColor: [
              '#3f6212',
              '#4d7c0f',
              '#65a30d',
              '#84cc16',
              '#a16207',
              '#ca8a04'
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
                return ' ' + ctx.parsed.x + ' working concepts';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 10,
            grid: { color: 'rgba(20,29,10,0.06)' },
            ticks: {
              stepSize: 2,
              callback: function (v) {
                return v + ' terms';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#141d0a', font: { size: 11.2, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Interactive CDE & CECI Diagnostic Simulator --- */
  var inGdp = document.getElementById('in-gdp');
  var inCo2 = document.getElementById('in-co2');
  var inCouple = document.getElementById('in-couple');
  var outGdp = document.getElementById('out-gdp');
  var outCo2 = document.getElementById('out-co2');
  var outCouple = document.getElementById('out-couple');

  var kCde = document.getElementById('k-cde');
  var kCeci = document.getElementById('k-ceci');
  var kInc = document.getElementById('k-inc');
  var kClass = document.getElementById('k-class');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    carbon: { gdp: 4.2, co2: 3.4, couple: 30 },
    transitional: { gdp: 4.4, co2: 1.2, couple: 65 },
    absolute: { gdp: 4.8, co2: -1.2, couple: 85 }
  };

  var yrs = ['Yr 0', 'Yr 1', 'Yr 2', 'Yr 3', 'Yr 4', 'Yr 5', 'Yr 6', 'Yr 7', 'Yr 8', 'Yr 9', 'Yr 10'];

  function computeModel(gdpPct, co2Pct, couplePct) {
    var cde = co2Pct / Math.max(0.5, gdpPct);

    var gdpSeries = yrs.map(function (_, idx) {
      return Number((100 * Math.pow(1 + gdpPct / 100, idx)).toFixed(1));
    });
    var co2Series = yrs.map(function (_, idx) {
      return Number((100 * Math.pow(1 + co2Pct / 100, idx)).toFixed(1));
    });

    /* Composite CECI (0–100) combining growth, decoupling, and 6-domain institutional/clean-tech coupling */
    var gNorm = Math.max(0, Math.min(1, (gdpPct - 1.0) / 6.0));
    var dNorm = Math.max(0, Math.min(1, (1.2 - cde) / 1.8));
    var cNorm = Math.max(0, Math.min(1, (couplePct - 20) / 75));
    var ceci = 15 + (0.30 * gNorm + 0.40 * dNorm + 0.30 * cNorm) * 82;

    var cls =
      cde <= 0.0 && gdpPct >= 3.5
        ? 'Absolute Clean'
        : cde <= 0.4 && gdpPct >= 2.5
        ? 'Transitional Clean'
        : gdpPct < 2.5
        ? 'Slow Catch-Up'
        : 'Carbon-Intensive';

    return {
      gdpSeries: gdpSeries,
      co2Series: co2Series,
      cde: cde,
      ceci: ceci,
      endInc: gdpSeries[gdpSeries.length - 1],
      cls: cls
    };
  }

  var simCtx = document.getElementById('chart-cecg-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(4.8, -1.2, 85);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: yrs,
        datasets: [
          {
            label: 'Real PPP GDP / Capita (Index, Yr 0 = 100)',
            data: init.gdpSeries,
            borderColor: '#a3e635',
            backgroundColor: 'rgba(163, 230, 53, 0.14)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.3,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Per-Capita CO2 Emissions (Index, Yr 0 = 100)',
            data: init.co2Series,
            borderColor: '#f59e0b',
            borderDash: [6, 5],
            borderWidth: 2.4,
            fill: false,
            tension: 0.3,
            pointRadius: 2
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
            min: 60,
            suggestedMax: 180,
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
    if (!inGdp || !inCo2 || !inCouple) return;
    var g = parseFloat(inGdp.value);
    var c = parseFloat(inCo2.value);
    var cp = parseFloat(inCouple.value);

    if (outGdp) outGdp.textContent = g.toFixed(1) + '%';
    if (outCo2) outCo2.textContent = (c > 0 ? '+' : '') + c.toFixed(1) + '%';
    if (outCouple) outCouple.textContent = Math.round(cp) + '%';

    var res = computeModel(g, c, cp);
    if (kCde) kCde.textContent = res.cde.toFixed(2);
    if (kCeci) kCeci.textContent = Math.round(res.ceci) + ' / 100';
    if (kInc) kInc.textContent = res.endInc.toFixed(0);
    if (kClass) kClass.textContent = res.cls;

    if (simChart) {
      simChart.data.datasets[0].data = res.gdpSeries;
      simChart.data.datasets[1].data = res.co2Series;
      simChart.update('none');
    }
  }

  [inGdp, inCo2, inCouple].forEach(function (el) {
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
      inGdp.value = cfg.gdp;
      inCo2.value = cfg.co2;
      inCouple.value = cfg.couple;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
