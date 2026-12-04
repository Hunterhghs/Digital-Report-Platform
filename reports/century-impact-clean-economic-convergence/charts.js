/* ===========================================================================
   Report 2026-141: Century-Scale Impact of Clean Economic Convergence
   Scroll Progress, Chapter Spy, Verified Layer B Tiers & 2026–2100 Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('cic-progress-bar');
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
  Chart.defaults.color = '#64688a';

  /* --- 2. Figure 1: Verified Layer B Attributable Losses Avoided ($T) --- */
  var tierCtx = document.getElementById('chart-cic-tiers');
  if (tierCtx) {
    new Chart(tierCtx, {
      type: 'bar',
      data: {
        labels: [
          'Tier 3 · Canonical Standard (2100, s = 2.20%)',
          'Tier 2 · Mainstream Policy (2100, s = 0.75%)',
          'Tier 3 · Canonical Standard (2050, s = 2.20%)',
          'Tier 2 · Mainstream Policy (2050, s = 0.75%)',
          'Tier 1 · Specialist Diffusion (2100, s = 0.15%)',
          'Tier 1 · Specialist Diffusion (2050, s = 0.15%)'
        ],
        datasets: [
          {
            label: 'Attributable Losses Avoided (US$ Trillions)',
            data: [7.48, 2.55, 1.67, 0.57, 0.51, 0.114],
            backgroundColor: [
              '#4338ca',
              '#4f46e5',
              '#6366f1',
              '#818cf8',
              '#d97706',
              '#f59e0b'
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
                var v = ctx.parsed.x;
                return v < 1 ? ' $' + Math.round(v * 1000) + 'B' : ' $' + v.toFixed(2) + 'T';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 8.5,
            grid: { color: 'rgba(17,19,42,0.06)' },
            ticks: {
              callback: function (v) {
                return '$' + v + 'T';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#11132a', font: { size: 11.2, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Interactive 2026–2100 Two-Layer Attribution Simulator --- */
  var inShare = document.getElementById('in-share');
  var inStakes = document.getElementById('in-stakes');
  var inTip = document.getElementById('in-tip');
  var outShare = document.getElementById('out-share');
  var outStakes = document.getElementById('out-stakes');
  var outTip = document.getElementById('out-tip');

  var k2100 = document.getElementById('k-2100');
  var k2050 = document.getElementById('k-2050');
  var kLives = document.getElementById('k-lives');
  var kTier = document.getElementById('k-tier');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    tier1: { share: 0.15, stakes: 340, tip: 20 },
    tier2: { share: 0.75, stakes: 340, tip: 50 },
    tier3: { share: 2.20, stakes: 340, tip: 85 }
  };

  var decs = ['2026', '2035', '2045', '2050', '2060', '2070', '2080', '2090', '2100'];
  /* Cumulative share of century losses avoided along time axis (0.2235 at 2050 = 76 / 340) */
  var baseProfile = [0.0, 0.04, 0.14, 0.2235, 0.36, 0.52, 0.69, 0.85, 1.0];

  /* Tier 1 Specialist Baseline ($0.51T by 2100 at s = 0.15%, $340T stakes) */
  var tier1Series = baseProfile.map(function (p) {
    return Number((0.51 * p).toFixed(3));
  });

  function formatUsdT(valT) {
    if (valT < 1.0) {
      return '$' + Math.round(valT * 1000) + 'B';
    }
    return '$' + valT.toFixed(2) + 'T';
  }

  function formatLives(millions) {
    if (millions < 1.0) {
      return Math.round(millions * 1000) + 'k';
    }
    return millions.toFixed(2) + 'M';
  }

  function computeModel(sharePct, stakesT, tipPct) {
    var sFrac = sharePct / 100;
    var loss2100 = stakesT * sFrac;
    /* Tipping-point speed shifts more of the cumulative benefit earlier toward 2050 (base ratio 76/340 = 0.2235) */
    var tipShift = ((tipPct - 50) / 50) * 0.035;
    var ratio2050 = Math.max(0.16, Math.min(0.28, 0.2235 + tipShift));
    var loss2050 = loss2100 * ratio2050;

    /* Premature deaths averted scaled to monograph benchmarks: 0.15% -> ~0.42M (range 128k+), 0.75% -> ~2.10M, 2.20% -> ~6.16M at $340T */
    var livesM = (sharePct / 2.20) * 6.16 * (stakesT / 340);

    var policySeries = baseProfile.map(function (p, idx) {
      if (idx === 0) return 0;
      if (idx === baseProfile.length - 1) return Number(loss2100.toFixed(3));
      var adj = Math.max(0, Math.min(1, p + tipShift * Math.sin(p * Math.PI)));
      return Number((loss2100 * adj).toFixed(3));
    });

    var tierLabel =
      sharePct >= 1.5
        ? 'Tier 3 · Canonical'
        : sharePct >= 0.45
        ? 'Tier 2 · Mainstream'
        : 'Tier 1 · Specialist';

    return {
      policySeries: policySeries,
      loss2100: loss2100,
      loss2050: loss2050,
      livesM: livesM,
      tierLabel: tierLabel
    };
  }

  var simCtx = document.getElementById('chart-cic-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(0.75, 340, 50);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: decs,
        datasets: [
          {
            label: 'Active Layer B Cumulative Losses Avoided ($T)',
            data: init.policySeries,
            borderColor: '#818cf8',
            backgroundColor: 'rgba(129, 140, 248, 0.16)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.32,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'Tier 1 Specialist Baseline (s = 0.15%, $T)',
            data: tier1Series,
            borderColor: '#f59e0b',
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
                return ' ' + ctx.dataset.label + ': ' + formatUsdT(ctx.parsed.y);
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
            suggestedMax: 8.0,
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
    if (!inShare || !inStakes || !inTip) return;
    var s = parseFloat(inShare.value);
    var st = parseFloat(inStakes.value);
    var t = parseFloat(inTip.value);

    if (outShare) outShare.textContent = s.toFixed(2) + '%';
    if (outStakes) outStakes.textContent = '$' + Math.round(st) + 'T';
    if (outTip) outTip.textContent = Math.round(t) + '%';

    var res = computeModel(s, st, t);
    if (k2100) k2100.textContent = formatUsdT(res.loss2100);
    if (k2050) k2050.textContent = formatUsdT(res.loss2050);
    if (kLives) kLives.textContent = formatLives(res.livesM);
    if (kTier) kTier.textContent = res.tierLabel;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inShare, inStakes, inTip].forEach(function (el) {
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
      inShare.value = cfg.share;
      inStakes.value = cfg.stakes;
      inTip.value = cfg.tip;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
