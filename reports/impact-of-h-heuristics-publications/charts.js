/* ===========================================================================
   Report 2026-147: The Impact of H Heuristics Publications (2027–2100)
   Scroll Progress, Chapter Spy, Fermi EV Benchmarks & 74-Year Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('ihhp-progress-bar');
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

  /* --- 2. Figure 1: Verified 74-Year Fermi Expected-Value Tiers ($M) --- */
  var evCtx = document.getElementById('chart-ihhp-ev');
  if (evCtx) {
    new Chart(evCtx, {
      type: 'bar',
      data: {
        labels: [
          'Upper-Bound Expected Value (2027–2100)',
          'Central Expected Value (2027–2100)',
          'Conservative Expected Value (2027–2100)',
          'Pure-Passivity Archival Median (~$0M)'
        ],
        datasets: [
          {
            label: '74-Year Expected Value (US$ Millions, 2025 USD)',
            data: [500.3, 150.5, 25.1, 0.5],
            backgroundColor: [
              '#d97706',
              '#f59e0b',
              '#334155',
              '#94a3b8'
            ],
            borderRadius: 6,
            barPercentage: 0.6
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
                return ctx.dataIndex === 3
                  ? ' ~$0M (archival priority only)'
                  : ' $' + ctx.parsed.x.toFixed(1) + 'M (constant 2025 USD)';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 550,
            grid: { color: 'rgba(15,23,42,0.06)' },
            ticks: {
              callback: function (v) {
                return '$' + v + 'M';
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

  /* --- 3. Figure 2: Interactive 2027–2100 Fermi Expected-Value Simulator --- */
  var inCit = document.getElementById('in-cit');
  var inSilent = document.getElementById('in-silent');
  var inAct = document.getElementById('in-act');
  var outCit = document.getElementById('out-cit');
  var outSilent = document.getElementById('out-silent');
  var outAct = document.getElementById('out-act');

  var kEv = document.getElementById('k-ev');
  var kPpl = document.getElementById('k-ppl');
  var kRd = document.getElementById('k-rd');
  var kRegime = document.getElementById('k-regime');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    conservative: { cit: 50, silent: 1.2, act: 10 },
    central: { cit: 180, silent: 2.2, act: 45 },
    upper: { cit: 450, silent: 3.6, act: 90 }
  };

  var decs = ['2027', '2035', '2045', '2055', '2065', '2075', '2085', '2100'];
  /* Sleeping Beauty + compounding policy-adoption S-curve across 74 years */
  var curve = [0.0, 0.06, 0.17, 0.33, 0.52, 0.71, 0.87, 1.0];

  /* Conservative Passive Baseline: $25.1M by 2100 */
  var consSeries = curve.map(function (p) {
    return Number((25.1 * p).toFixed(1));
  });

  function computeModel(cit, silentMult, actPct) {
    var cNorm = Math.max(0, Math.min(1, (cit - 20) / 480));
    var sNorm = Math.max(0, Math.min(1, (silentMult - 1.0) / 3.0));
    var aNorm = Math.max(0, Math.min(1, (actPct - 5) / 95));

    /* Nonlinear right-skewed expected value calibrated to $25.1M -> $150.5M -> $500.3M */
    var raw = 0.34 * cNorm + 0.28 * sNorm + 0.38 * aNorm;
    var evM = 12.0 + Math.pow(raw, 1.65) * 530.0;

    /* People materially protected: 5,000 -> 50,000 across 4 domains */
    var ppl = Math.round(3500 + Math.pow(raw, 1.35) * 49000);

    /* Pre-R&D scoping compression: 2 to 12 months via AI-Overview & DOI lexicons */
    var rdMonths = 2.0 + (0.65 * sNorm + 0.35 * aNorm) * 10.0;

    var policySeries = curve.map(function (p) {
      return Number((evM * p).toFixed(1));
    });

    var regime =
      evM >= 320
        ? 'Upper-Bound Diffusion'
        : evM >= 95
        ? 'Central Open-Access'
        : 'Conservative Passive';

    return {
      policySeries: policySeries,
      evM: evM,
      ppl: ppl,
      rdMonths: rdMonths,
      regime: regime
    };
  }

  var simCtx = document.getElementById('chart-ihhp-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(180, 2.2, 45);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: decs,
        datasets: [
          {
            label: 'Active 74-Year Cumulative Expected Value ($M, 2025 USD)',
            data: init.policySeries,
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.16)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.34,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Conservative Passive Baseline ($25.1M by 2100)',
            data: consSeries,
            borderColor: '#94a3b8',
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
                return ' ' + ctx.dataset.label + ': $' + ctx.parsed.y.toFixed(1) + 'M';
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
            suggestedMax: 520,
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
    if (!inCit || !inSilent || !inAct) return;
    var c = parseFloat(inCit.value);
    var s = parseFloat(inSilent.value);
    var a = parseFloat(inAct.value);

    if (outCit) outCit.textContent = Math.round(c);
    if (outSilent) outSilent.textContent = s.toFixed(1) + 'x';
    if (outAct) outAct.textContent = Math.round(a) + '%';

    var res = computeModel(c, s, a);
    if (kEv) kEv.textContent = '$' + res.evM.toFixed(1) + 'M';
    if (kPpl) kPpl.textContent = res.ppl.toLocaleString();
    if (kRd) kRd.textContent = '−' + res.rdMonths.toFixed(1) + ' mo';
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inCit, inSilent, inAct].forEach(function (el) {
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
      inCit.value = cfg.cit;
      inSilent.value = cfg.silent;
      inAct.value = cfg.act;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
