/* ===========================================================================
   Report 2026-132: Technology Absorption Economics — Formal Monograph Report
   Scroll Progress, Chapter Spy, Verified Benchmark Chart & 2026-2040 Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('tae-progress-bar');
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
  Chart.defaults.color = '#62708a';

  /* --- 2. Figure 1: Verified Monograph Benchmarks (%) --- */
  var benchCtx = document.getElementById('chart-tae-benchmarks');
  if (benchCtx) {
    new Chart(benchCtx, {
      type: 'bar',
      data: {
        labels: [
          'Locally Adapted Tech 5-Yr Utilization (82%–91% mid)',
          'Cross-Country Income Divergence from Utilization Gaps (mid)',
          'Persistent Intensive-Margin Utilization Lag (54 pp)',
          'Raw Unadapted Import 5-Yr Utilization (29%–44% mid)',
          'Top-Quartile Managed Firm 3-Yr TFP Gain (7.5x spread)',
          'Weakly Managed Firm 3-Yr TFP Gain on Identical Tech'
        ],
        datasets: [
          {
            label: 'Verified Benchmark (%)',
            data: [86.5, 67.5, 54.0, 36.5, 34.0, 4.5],
            backgroundColor: [
              '#1e3a8a',
              '#d97706',
              '#f59e0b',
              '#94a3b8',
              '#2563eb',
              '#cbd5e1'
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
            grid: { color: 'rgba(12,20,38,0.06)' },
            ticks: {
              callback: function (v) {
                return v + '%';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#0c1426', font: { size: 11.5, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: 2026-2040 National Technology Absorption Simulator --- */
  var inMgmt = document.getElementById('in-mgmt');
  var inAdapt = document.getElementById('in-adapt');
  var inSme = document.getElementById('in-sme');
  var outMgmt = document.getElementById('out-mgmt');
  var outAdapt = document.getElementById('out-adapt');
  var outSme = document.getElementById('out-sme');

  var kTfp = document.getElementById('k-tfp');
  var kUtil = document.getElementById('k-util');
  var kTaei = document.getElementById('k-taei');
  var kVerdict = document.getElementById('k-verdict');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    raw: { mgmt: 20, adapt: 20, sme: 20 },
    mgmt: { mgmt: 60, adapt: 60, sme: 55 },
    full: { mgmt: 90, adapt: 90, sme: 85 }
  };

  var years = [];
  for (var y = 2026; y <= 2040; y++) years.push(String(y));

  /* Raw border-import enclave baseline: sluggish productivity lift (100 -> 121 by 2040) */
  var enclaveSeries = years.map(function (_, idx) {
    return Number((100 * Math.pow(1.0138, idx)).toFixed(1));
  });

  function computeModel(mgmtPct, adaptPct, smePct) {
    var mF = mgmtPct / 100;
    var aF = adaptPct / 100;
    var sF = smePct / 100;

    var score = 0.38 * mF + 0.34 * aF + 0.28 * sF;

    /* 3-Year Firm TFP Gain: 4.5% (weak) up to 34.0% (top quartile) */
    var tfpGain = 4.5 + (0.65 * mF + 0.20 * aF + 0.15 * sF) * 29.5;

    /* 5-Year Sustained Utilization Rate: 30% (raw import) up to 91% (locally adapted) */
    var utilRate = Math.min(92, Math.max(29, Math.round(29 + (0.65 * aF + 0.20 * mF + 0.15 * sF) * 62)));

    /* Annual national productivity trajectory (2026 = 100 -> up to ~198 by 2040) */
    var annualLift = 0.0138 + score * 0.0365;
    var policySeries = years.map(function (_, idx) {
      return Number((100 * Math.pow(1 + annualLift, idx)).toFixed(1));
    });

    var taei = Math.min(96, Math.max(18, Math.round(18 + score * 78)));
    var verdict =
      score >= 0.74
        ? 'Broad Convergence'
        : score >= 0.44
        ? 'Active Upgrading'
        : 'Enclave Trap';

    return {
      policySeries: policySeries,
      tfpGain: tfpGain,
      utilRate: utilRate,
      taei: taei,
      verdict: verdict
    };
  }

  var simCtx = document.getElementById('chart-tae-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(60, 60, 55);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active 7-Dimension Absorption Index (2026 = 100)',
            data: init.policySeries,
            borderColor: '#60a5fa',
            backgroundColor: 'rgba(96, 165, 250, 0.15)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.32,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Raw Hardware-Import Enclave Baseline (2026 = 100)',
            data: enclaveSeries,
            borderColor: '#fbbf24',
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
            suggestedMax: 200,
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: { color: '#94a3b8', font: { size: 11 } }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inMgmt || !inAdapt || !inSme) return;
    var m = parseFloat(inMgmt.value);
    var a = parseFloat(inAdapt.value);
    var s = parseFloat(inSme.value);

    if (outMgmt) outMgmt.textContent = m + '%';
    if (outAdapt) outAdapt.textContent = a + '%';
    if (outSme) outSme.textContent = s + '%';

    var res = computeModel(m, a, s);
    if (kTfp) kTfp.textContent = '+' + res.tfpGain.toFixed(1) + '%';
    if (kUtil) kUtil.textContent = res.utilRate + '%';
    if (kTaei) kTaei.textContent = res.taei + '/100';
    if (kVerdict) kVerdict.textContent = res.verdict;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inMgmt, inAdapt, inSme].forEach(function (el) {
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
      inMgmt.value = cfg.mgmt;
      inAdapt.value = cfg.adapt;
      inSme.value = cfg.sme;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
