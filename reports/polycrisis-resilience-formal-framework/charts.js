/* ===========================================================================
   Report 2026-130: Polycrisis Resilience — Formal Establishment & Architecture
   Scroll Progress, Chapter Spy, Exposure Screen Chart & 2026-2100 Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('pr-progress-bar');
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
  Chart.defaults.color = '#6b6482';

  /* --- 2. Figure 1: Verified Empirical Scope & Severe-Tier Exposure (%) --- */
  var benchCtx = document.getElementById('chart-pr-benchmarks');
  if (benchCtx) {
    new Chart(benchCtx, {
      type: 'bar',
      data: {
        labels: [
          '217-Economy Vulnerability Dataset Coverage (Global)',
          '182-Economy Survivability-Risk Screen Coverage',
          'Projected 2100 Humanity in Severe Tier (Static Tiers)',
          'Current Global Population in Severe Tier (1.45B People)'
        ],
        datasets: [
          {
            label: 'Verified Share (%)',
            data: [99.0, 83.9, 39.0, 17.9],
            backgroundColor: [
              '#5b21b6',
              '#7c3aed',
              '#dc2626',
              '#0d9488'
            ],
            borderRadius: 6,
            barPercentage: 0.58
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
            grid: { color: 'rgba(21,16,38,0.06)' },
            ticks: {
              callback: function (v) {
                return v + '%';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#151026', font: { size: 11.5, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: 2026-2100 Survivability-Tier Simulator --- */
  var inDev = document.getElementById('in-dev');
  var inTech = document.getElementById('in-tech');
  var inInfra = document.getElementById('in-infra');
  var outDev = document.getElementById('out-dev');
  var outTech = document.getElementById('out-tech');
  var outInfra = document.getElementById('out-infra');

  var kSev = document.getElementById('k-sev');
  var kPop = document.getElementById('k-pop');
  var kRes = document.getElementById('k-res');
  var kVerdict = document.getElementById('k-verdict');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    drift: { dev: 10, tech: 15, infra: 15 },
    sixcap: { dev: 55, tech: 55, infra: 50 },
    tenpath: { dev: 90, tech: 85, infra: 85 }
  };

  var years = ['2026', '2035', '2045', '2055', '2065', '2075', '2085', '2095', '2100'];

  /* Static-tier drift baseline rising smoothly from 17.9% (2026) to 39.0% (2100) */
  var driftSeries = [17.9, 20.6, 23.8, 27.1, 30.2, 33.1, 35.6, 37.9, 39.0];

  function computeModel(devPct, techPct, infraPct) {
    var dF = devPct / 100;
    var tF = techPct / 100;
    var iF = infraPct / 100;

    var score = 0.40 * dF + 0.30 * tF + 0.30 * iF;

    /* 2100 Severe-tier share: 39.0% (static drift) down to ~5.2% (ten-pathway convergence) */
    var target2100 = Math.max(4.5, 39.0 - score * 35.8);

    var policySeries = years.map(function (_, idx) {
      var u = idx / (years.length - 1);
      var driftVal = driftSeries[idx];
      /* Preventive development bends the curve progressively over time */
      var reduction = (39.0 - target2100) * Math.pow(u, 0.85);
      return Number(Math.max(4.0, driftVal - reduction).toFixed(1));
    });

    var sev2100 = policySeries[policySeries.length - 1];
    /* Illustrative ~10.2B global population in 2100 -> billions shielded vs 39% drift */
    var shieldedB = Math.max(0, ((39.0 - sev2100) / 100) * 10.2);
    var resIdx = Math.min(97, Math.max(15, Math.round(15 + score * 82)));

    var verdict =
      sev2100 <= 12.0
        ? 'Polycrisis Resilience'
        : sev2100 <= 24.0
        ? 'Stabilized Exposure'
        : 'Severe Expansion';

    return {
      policySeries: policySeries,
      sev2100: sev2100,
      shieldedB: shieldedB,
      resIdx: resIdx,
      verdict: verdict
    };
  }

  var simCtx = document.getElementById('chart-pr-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(55, 55, 50);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Preventive Development Severe-Tier Share (%)',
            data: init.policySeries,
            borderColor: '#a78bfa',
            backgroundColor: 'rgba(167, 139, 250, 0.16)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.34,
            pointRadius: 3,
            pointHoverRadius: 5.5
          },
          {
            label: 'Static-Tier Drift Baseline (17.9% → 39.0%)',
            data: driftSeries,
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
                return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y.toFixed(1) + '%';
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
            max: 45,
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: {
              color: '#94a3b8',
              font: { size: 11 },
              callback: function (v) {
                return v + '%';
              }
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inDev || !inTech || !inInfra) return;
    var d = parseFloat(inDev.value);
    var t = parseFloat(inTech.value);
    var i = parseFloat(inInfra.value);

    if (outDev) outDev.textContent = d + '%';
    if (outTech) outTech.textContent = t + '%';
    if (outInfra) outInfra.textContent = i + '%';

    var res = computeModel(d, t, i);
    if (kSev) kSev.textContent = res.sev2100.toFixed(1) + '%';
    if (kPop) kPop.textContent = res.shieldedB.toFixed(2) + 'B';
    if (kRes) kRes.textContent = res.resIdx + '/100';
    if (kVerdict) kVerdict.textContent = res.verdict;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inDev, inTech, inInfra].forEach(function (el) {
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
      inDev.value = cfg.dev;
      inTech.value = cfg.tech;
      inInfra.value = cfg.infra;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
