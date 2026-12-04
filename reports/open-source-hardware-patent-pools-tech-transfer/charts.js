/* ===========================================================================
   Report 2026-126: Open-Source Hardware, Patent Pools, and Technology Transfer
   Scroll Progress, Chapter Spy, Verified Benchmark Chart & Diffusion Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('osh-progress-bar');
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
  Chart.defaults.color = '#607584';

  /* --- 2. Figure 1: Verified IP Concentration & Access Benchmarks (%) --- */
  var benchCtx = document.getElementById('chart-osh-benchmarks');
  if (benchCtx) {
    new Chart(benchCtx, {
      type: 'bar',
      data: {
        labels: [
          'Top 5 Origins Share of Global Green Patents (WIPO)',
          'Gavi-Country PCV Coverage via AMC (Gavi)',
          'Global Average PCV Coverage (Gavi)',
          'Denmark Green-Tech Patent Intensity (WIPO)',
          'Poland Green-Tech Patent Intensity (WIPO)',
          'Germany Green-Tech Patent Intensity (WIPO)'
        ],
        datasets: [
          {
            label: 'Verified Share / Intensity (%)',
            data: [90.0, 49.0, 48.0, 33.9, 28.2, 23.7],
            backgroundColor: [
              '#b45309',
              '#0e7490',
              '#64748b',
              '#0891b2',
              '#06b6d4',
              '#22d3ee'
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
                return ' ' + ctx.parsed.x.toFixed(1) + '%';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 100,
            grid: { color: 'rgba(12,27,36,0.06)' },
            ticks: {
              callback: function (v) {
                return v + '%';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#0c1b24', font: { size: 11.5, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: 2025-2040 Essential-Tech Diffusion Simulator --- */
  var inPool = document.getElementById('in-pool');
  var inAmc = document.getElementById('in-amc');
  var inOhl = document.getElementById('in-ohl');
  var outPool = document.getElementById('out-pool');
  var outAmc = document.getElementById('out-amc');
  var outOhl = document.getElementById('out-ohl');

  var kLag = document.getElementById('k-lag');
  var kCost = document.getElementById('k-cost');
  var kAdopt = document.getElementById('k-adopt');
  var kVerdict = document.getElementById('k-verdict');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    silo: { pool: 10, amc: 0.5, ohl: 15 },
    pooled: { pool: 55, amc: 3.0, ohl: 50 },
    commons: { pool: 85, amc: 6.5, ohl: 85 }
  };

  var years = [];
  for (var y = 2025; y <= 2040; y++) years.push(String(y));

  /* Baseline fragmented IP curve: slow S-curve reaching ~29% by 2040 */
  var baseSeries = years.map(function (_, idx) {
    var t = idx / 15;
    return Number((7 + 22 / (1 + Math.exp(-5.2 * (t - 0.68)))).toFixed(1));
  });

  function computeModel(poolPct, amcB, ohlPct) {
    var poolF = poolPct / 100;
    var amcF = amcB / 8;
    var ohlF = ohlPct / 100;

    /* Composite diffusion acceleration score (0 to 1) */
    var score = 0.40 * poolF + 0.32 * amcF + 0.28 * ohlF;

    /* Years shaved off historical 12-year LMIC diffusion lag */
    var lagCut = Math.min(11.2, Math.max(0.4, score * 12.2));

    /* Unit landed hardware cost reduction (%) vs proprietary import baseline */
    var costDrop = Math.min(68, Math.max(4, Math.round(score * 69)));

    /* Logistic diffusion curve for LMIC essential-infra adoption (%) */
    var ceiling = 28 + score * 62; /* up to ~90% */
    var midpoint = 0.72 - score * 0.44;
    var steepness = 5.0 + score * 3.8;

    var policySeries = years.map(function (_, idx) {
      var t = idx / 15;
      var val = 7 + (ceiling - 7) / (1 + Math.exp(-steepness * (t - midpoint)));
      return Number(Math.min(94, val).toFixed(1));
    });

    var adopt2040 = policySeries[policySeries.length - 1];
    var verdict =
      score >= 0.72
        ? 'Open Commons'
        : score >= 0.42
        ? 'Rapid Transfer'
        : 'IP Bottleneck';

    return {
      policySeries: policySeries,
      lagCut: lagCut,
      costDrop: costDrop,
      adopt2040: adopt2040,
      verdict: verdict
    };
  }

  var simCtx = document.getElementById('chart-osh-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(55, 3.0, 50);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active IP-Sharing & Pull-Finance Adoption (%)',
            data: init.policySeries,
            borderColor: '#22d3ee',
            backgroundColor: 'rgba(34, 211, 238, 0.14)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.34,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Fragmented Bilateral IP Baseline (%)',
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
            max: 100,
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
    if (!inPool || !inAmc || !inOhl) return;
    var p = parseFloat(inPool.value);
    var a = parseFloat(inAmc.value);
    var o = parseFloat(inOhl.value);

    if (outPool) outPool.textContent = p + '%';
    if (outAmc) outAmc.textContent = '$' + a.toFixed(1) + 'B';
    if (outOhl) outOhl.textContent = o + '%';

    var res = computeModel(p, a, o);
    if (kLag) kLag.textContent = '-' + res.lagCut.toFixed(1) + ' yrs';
    if (kCost) kCost.textContent = '-' + res.costDrop + '%';
    if (kAdopt) kAdopt.textContent = res.adopt2040.toFixed(0) + '%';
    if (kVerdict) kVerdict.textContent = res.verdict;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inPool, inAmc, inOhl].forEach(function (el) {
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
      inPool.value = cfg.pool;
      inAmc.value = cfg.amc;
      inOhl.value = cfg.ohl;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
