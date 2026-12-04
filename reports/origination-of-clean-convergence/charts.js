/* ===========================================================================
   Report 2026-140: The Origination of Clean Convergence — Priority Record
   Scroll Progress, Chapter Spy, OpenAlex Audit & Clean-Capital Tunneling Sim
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('occ-progress-bar');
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
  Chart.defaults.color = '#5d7866';

  /* --- 2. Figure 1: 2000–2025 OpenAlex Bibliometric Audit (126,150 Works) --- */
  var auditCtx = document.getElementById('chart-occ-openalex');
  if (auditCtx) {
    new Chart(auditCtx, {
      type: 'bar',
      data: {
        labels: [
          'Green Growth',
          'Environmental Kuznets Curve (EKC)',
          'Economic Convergence',
          'CO2–Growth Decoupling',
          'Green Total Factor Productivity (GTFP)',
          'Energy Leapfrogging'
        ],
        datasets: [
          {
            label: 'Audited OpenAlex Works (2000–2025)',
            data: [58036, 31200, 17594, 10229, 8950, 141],
            backgroundColor: [
              '#166534',
              '#15803d',
              '#16a34a',
              '#22c55e',
              '#b45309',
              '#d97706'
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
                return ' ' + ctx.parsed.x.toLocaleString() + ' works';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 65000,
            grid: { color: 'rgba(13,31,20,0.06)' },
            ticks: {
              callback: function (v) {
                return v >= 1000 ? v / 1000 + 'k' : v;
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#0d1f14', font: { size: 11.4, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Interactive Clean-Capital Tunneling vs. EKC Simulator --- */
  var inClean = document.getElementById('in-clean');
  var inTfp = document.getElementById('in-tfp');
  var inInst = document.getElementById('in-inst');
  var outClean = document.getElementById('out-clean');
  var outTfp = document.getElementById('out-tfp');
  var outInst = document.getElementById('out-inst');

  var kCut = document.getElementById('k-cut');
  var kCci = document.getElementById('k-cci');
  var kDec = document.getElementById('k-dec');
  var kStatus = document.getElementById('k-status');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    ekc: { clean: 20, tfp: 35, inst: 25 },
    partial: { clean: 55, tfp: 60, inst: 55 },
    tunnel: { clean: 85, tfp: 80, inst: 80 }
  };

  var stages = ['10', '20', '30', '40', '50', '60', '70', '80', '90', '100'];

  /* Legacy Environmental Kuznets Curve (inverted-U peaking at 100 around Income Index 60) */
  var ekcSeries = stages.map(function (s) {
    var x = parseFloat(s);
    var val = 24 + 76 * Math.exp(-Math.pow((x - 60) / 31, 2));
    return Number(val.toFixed(1));
  });

  function computeModel(cleanPct, tfpPct, instPct) {
    var cNorm = Math.max(0, Math.min(1, (cleanPct - 15) / 80));
    var tNorm = Math.max(0, Math.min(1, (tfpPct - 20) / 75));
    var iNorm = Math.max(0, Math.min(1, (instPct - 20) / 75));

    /* Tunneling depth factor: higher clean-capital diffusion & readiness lowers and shifts peak left */
    var tunnelScore = 0.50 * cNorm + 0.20 * tNorm + 0.30 * iNorm;
    var cciScore = 18 + (0.40 * cNorm + 0.32 * tNorm + 0.28 * iNorm) * 76;

    /* Peak carbon intensity drops from 98 (Legacy EKC) down to ~40 (Deep Tunneling) */
    var peakScale = 1.0 - tunnelScore * 0.60;
    var peakCenter = 60 - tunnelScore * 20;

    var tunnelSeries = stages.map(function (s) {
      var x = parseFloat(s);
      var base = 18 + (82 * peakScale) * Math.exp(-Math.pow((x - peakCenter) / 29, 2));
      var tailDrop = x > peakCenter ? (x - peakCenter) * (0.28 * tunnelScore) : 0;
      return Number(Math.max(12, base - tailDrop).toFixed(1));
    });

    var maxVal = Math.max.apply(null, tunnelSeries);
    var peakCut = Math.max(0, 100 - maxVal);

    var decRegime =
      tunnelScore >= 0.68
        ? 'Absolute'
        : tunnelScore >= 0.38
        ? 'Relative'
        : 'Fossil EKC';

    var status =
      cciScore >= 72
        ? 'Clean Tunneling'
        : cciScore >= 46
        ? 'Partial Catch-Up'
        : 'Legacy Lock-In';

    return {
      tunnelSeries: tunnelSeries,
      peakCut: peakCut,
      cciScore: cciScore,
      decRegime: decRegime,
      status: status
    };
  }

  var simCtx = document.getElementById('chart-occ-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(85, 80, 80);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: stages.map(function (s) {
          return 'Inc ' + s;
        }),
        datasets: [
          {
            label: 'Clean-Capital Tunneling Carbon Intensity (Index)',
            data: init.tunnelSeries,
            borderColor: '#4ade80',
            backgroundColor: 'rgba(74, 222, 128, 0.16)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.36,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Legacy Environmental Kuznets Curve (Peak = 100)',
            data: ekcSeries,
            borderColor: '#f59e0b',
            borderDash: [6, 5],
            borderWidth: 2.2,
            fill: false,
            tension: 0.36,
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
            beginAtZero: true,
            max: 110,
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
    if (!inClean || !inTfp || !inInst) return;
    var c = parseFloat(inClean.value);
    var t = parseFloat(inTfp.value);
    var i = parseFloat(inInst.value);

    if (outClean) outClean.textContent = Math.round(c) + '%';
    if (outTfp) outTfp.textContent = Math.round(t) + '%';
    if (outInst) outInst.textContent = Math.round(i) + '%';

    var res = computeModel(c, t, i);
    if (kCut) kCut.textContent = '−' + Math.round(res.peakCut) + '%';
    if (kCci) kCci.textContent = Math.round(res.cciScore) + ' / 100';
    if (kDec) kDec.textContent = res.decRegime;
    if (kStatus) kStatus.textContent = res.status;

    if (simChart) {
      simChart.data.datasets[0].data = res.tunnelSeries;
      simChart.update('none');
    }
  }

  [inClean, inTfp, inInst].forEach(function (el) {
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
      inClean.value = cfg.clean;
      inTfp.value = cfg.tfp;
      inInst.value = cfg.inst;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
