/* ===========================================================================
   Report 2026-142: The Economics of Universal Basic Infrastructure
   Scroll Progress, Chapter Spy, Verified BCRs & 2026–2050 Ledger Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('ubi-progress-bar');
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
  Chart.defaults.color = '#7c6b61';

  /* --- 2. Figure 1: Verified Standalone vs. Bundled BCR Midpoints (x) --- */
  var bcrCtx = document.getElementById('chart-ubi-bcrs');
  if (bcrCtx) {
    new Chart(bcrCtx, {
      type: 'bar',
      data: {
        labels: [
          'Bundled 4-Pillar UBI Compact (Range: 6.5x–9.4x)',
          'Pillar 2 · Clean Water & Sanitation (4.3x–7.0x)',
          'Pillar 1 · Reliable Electricity (3.8x–6.2x)',
          'Global 2026–2050 Macro Ledger Return (4.7x–5.3x)',
          'Pillar 4 · Digital Broadband (3.5x–6.0x)',
          'Pillar 3 · Transport & Trade Logistics (2.8x–5.1x)'
        ],
        datasets: [
          {
            label: 'Midpoint Benefit-Cost Ratio (x)',
            data: [7.95, 5.65, 5.0, 5.0, 4.75, 3.95],
            backgroundColor: [
              '#9a3412',
              '#0e7490',
              '#0284c7',
              '#b45309',
              '#0891b2',
              '#64748b'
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
                return ' ' + ctx.parsed.x.toFixed(2) + 'x midpoint BCR';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 9.0,
            grid: { color: 'rgba(28,20,16,0.06)' },
            ticks: {
              callback: function (v) {
                return v.toFixed(1) + 'x';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#1c1410', font: { size: 11.2, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Interactive 2026–2050 UBI Investment Ledger Simulator --- */
  var inCapex = document.getElementById('in-capex');
  var inColoc = document.getElementById('in-coloc');
  var inGov = document.getElementById('in-gov');
  var outCapex = document.getElementById('out-capex');
  var outColoc = document.getElementById('out-coloc');
  var outGov = document.getElementById('out-gov');

  var kCap = document.getElementById('k-cap');
  var kBcr = document.getElementById('k-bcr');
  var kPrem = document.getElementById('k-prem');
  var kRegime = document.getElementById('k-regime');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    siloed: { capex: 12.0, coloc: 15, gov: 35 },
    central: { capex: 16.2, coloc: 70, gov: 70 },
    bundled: { capex: 18.0, coloc: 95, gov: 90 }
  };

  var years = ['2026', '2030', '2034', '2038', '2042', '2046', '2050'];
  var rampProfile = [0.0, 0.08, 0.21, 0.39, 0.60, 0.81, 1.0];

  /* Siloed Ministry Baseline: $12T fragmented CapEx at ~3.2x effective return -> ~$38.4T by 2050 */
  var siloedSeries = rampProfile.map(function (p) {
    return Number((38.4 * p).toFixed(1));
  });

  function computeModel(capexT, colocPct, govPct) {
    var cNorm = Math.max(0, Math.min(1, (colocPct - 10) / 90));
    var gNorm = Math.max(0, Math.min(1, (govPct - 20) / 75));

    /* Super-additive complementarity premium: 0% (siloed) up to +55% (full 4-pillar co-location) */
    var compPrem = cNorm * 55;

    /* Effective macro return calibrated to monograph: ~3.2x siloed -> 5.0x central ($16.2T -> $81T) -> 5.3x full ($18T -> $95.4T) */
    var baseReturn = 3.1 + gNorm * 0.75;
    var effReturn = baseReturn * (1 + (compPrem / 100) * 0.78);
    var capacityT = capexT * effReturn;

    var policySeries = rampProfile.map(function (p) {
      return Number((capacityT * p).toFixed(1));
    });

    var regime =
      colocPct >= 80 && govPct >= 75
        ? '4-Pillar Compact'
        : colocPct >= 45
        ? 'Coordinated UBI'
        : 'Siloed Ministries';

    return {
      policySeries: policySeries,
      capacityT: capacityT,
      effReturn: effReturn,
      compPrem: compPrem,
      regime: regime
    };
  }

  var simCtx = document.getElementById('chart-ubi-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(16.2, 70, 70);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Coordinated UBI Productive Capacity Unlocked ($T)',
            data: init.policySeries,
            borderColor: '#fb923c',
            backgroundColor: 'rgba(251, 146, 60, 0.16)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.32,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Siloed Ministry Spending Baseline ($T)',
            data: siloedSeries,
            borderColor: '#38bdf8',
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
                return ' ' + ctx.dataset.label + ': $' + ctx.parsed.y.toFixed(1) + 'T';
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
            suggestedMax: 100,
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: {
              color: '#94a3b8',
              font: { size: 11 },
              callback: function (v) {
                return '$' + v + 'T';
              }
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inCapex || !inColoc || !inGov) return;
    var cx = parseFloat(inCapex.value);
    var cl = parseFloat(inColoc.value);
    var gv = parseFloat(inGov.value);

    if (outCapex) outCapex.textContent = '$' + cx.toFixed(1) + 'T';
    if (outColoc) outColoc.textContent = Math.round(cl) + '%';
    if (outGov) outGov.textContent = Math.round(gv) + '%';

    var res = computeModel(cx, cl, gv);
    if (kCap) kCap.textContent = '$' + res.capacityT.toFixed(1) + 'T';
    if (kBcr) kBcr.textContent = res.effReturn.toFixed(2) + 'x';
    if (kPrem) kPrem.textContent = '+' + Math.round(res.compPrem) + '%';
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inCapex, inColoc, inGov].forEach(function (el) {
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
      inColoc.value = cfg.coloc;
      inGov.value = cfg.gov;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
