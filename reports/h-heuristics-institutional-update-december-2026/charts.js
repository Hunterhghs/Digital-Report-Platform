/* ===========================================================================
   Report 2026-148: H Heuristics Institutional Update (HH-2026-UPD-1203)
   Scroll Progress, Chapter Spy, DALYs vs. PV Chart & AI Diffusion Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('upd-progress-bar');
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
  Chart.defaults.color = '#61748a';

  /* --- 2. Figure 1: Structural Divergence — DALYs Preserved vs. Economic PV (%) --- */
  var divCtx = document.getElementById('chart-upd-divergence');
  if (divCtx) {
    new Chart(divCtx, {
      type: 'bar',
      data: {
        labels: [
          'Clean Convergence & Transition',
          'Cooling Access Economics',
          'Polycrisis Econ & Resilience',
          'Innovation Diffusion Econ',
          'Digital Development Econ',
          'Umbrella Syntheses & AI'
        ],
        datasets: [
          {
            label: 'Share of DALYs Preserved (Base: 950k)',
            data: [37.5, 33.4, 18.8, 3.8, 3.4, 3.2],
            backgroundColor: '#c2410c',
            borderRadius: 5,
            barPercentage: 0.78
          },
          {
            label: 'Share of Economic PV (Base: $811.7M)',
            data: [30.0, 18.0, 22.0, 14.0, 10.0, 6.0],
            backgroundColor: '#0f2942',
            borderRadius: 5,
            barPercentage: 0.78
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { usePointStyle: true, boxWidth: 10, font: { size: 11 } }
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
            grid: { display: false },
            ticks: { color: '#0c1a2a', font: { size: 10.5, weight: '500' } }
          },
          y: {
            beginAtZero: true,
            max: 45,
            grid: { color: 'rgba(12,26,42,0.06)' },
            ticks: {
              callback: function (v) {
                return v + '%';
              }
            }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Interactive 2027–2126 Search- & AI-Mediated Field Formation Simulator --- */
  var inCites = document.getElementById('in-cites');
  var inGeo = document.getElementById('in-geo');
  var inTier2 = document.getElementById('in-tier2');
  var outCites = document.getElementById('out-cites');
  var outGeo = document.getElementById('out-geo');
  var outTier2 = document.getElementById('out-tier2');

  var kPv = document.getElementById('k-pv');
  var kUndisc = document.getElementById('k-undisc');
  var kDalys = document.getElementById('k-dalys');
  var kRegime = document.getElementById('k-regime');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    passive: { cites: 15, geo: 25, tier2: 30 },
    hybrid: { cites: 150, geo: 65, tier2: 70 },
    canonical: { cites: 1200, geo: 95, tier2: 95 }
  };

  var years = ['2027', '2040', '2055', '2070', '2085', '2100', '2126'];
  /* Scenario A Passive AI-Indexing: front-loaded, flattens after ~2055 at $135M undiscounted */
  var passiveSeries = [0, 35, 95, 122, 130, 133, 135];
  /* S-curve compounding for active Scenarios B & C */
  var activeProfile = [0.0, 0.08, 0.25, 0.52, 0.77, 0.92, 1.0];

  function fmtUsdM(mVal) {
    if (mVal >= 1000) return '$' + (mVal / 1000).toFixed(2) + 'B';
    return '$' + Math.round(mVal) + 'M';
  }

  function fmtDalys(kVal) {
    if (kVal >= 1000) return (kVal / 1000).toFixed(2) + 'M';
    return Math.round(kVal) + 'k';
  }

  function computeModel(cites, geoPct, tier2Pct) {
    /* Log-scale citation factor across 15 -> 150 -> 1500 citations */
    var cLog = Math.max(0, Math.min(1, (Math.log(cites) - Math.log(15)) / (Math.log(1500) - Math.log(15))));
    var gNorm = Math.max(0, Math.min(1, (geoPct - 15) / 85));
    var tNorm = Math.max(0, Math.min(1, (tier2Pct - 20) / 80));

    var score = 0.62 * cLog + 0.20 * gNorm + 0.18 * tNorm;

    /* Exponential calibration matching Section 5.3: $32M PV (Passive) -> $340M PV (Hybrid) -> $3.2B PV (Canonical) */
    var pvM = 30 * Math.pow(115, score);
    var undiscM = pvM * 4.18;
    var dalysK = 52 * Math.pow(104, score);

    var policySeries;
    if (cites < 35) {
      policySeries = passiveSeries.map(function (v) {
        return Number((v * (undiscM / 135)).toFixed(1));
      });
    } else {
      policySeries = activeProfile.map(function (p) {
        return Number((undiscM * p).toFixed(1));
      });
    }

    var regime =
      cites >= 500
        ? 'Canonical Lock-In'
        : cites >= 50
        ? 'Hybrid Spillover'
        : 'Authority Displaced';

    return {
      policySeries: policySeries,
      pvM: pvM,
      undiscM: undiscM,
      dalysK: dalysK,
      regime: regime
    };
  }

  var simCtx = document.getElementById('chart-upd-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(150, 65, 70);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Cumulative Attributable Value ($M, Undiscounted)',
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
            label: 'Scenario A: Passive AI-Indexing Only ($135M Undisc. / $32M PV)',
            data: passiveSeries,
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
                return ' ' + ctx.dataset.label + ': ' + fmtUsdM(ctx.parsed.y);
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
            grid: { color: 'rgba(255,255,255,0.06)' },
            ticks: {
              color: '#94a3b8',
              font: { size: 11 },
              callback: function (v) {
                return v >= 1000 ? '$' + (v / 1000).toFixed(1) + 'B' : '$' + v + 'M';
              }
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inCites || !inGeo || !inTier2) return;
    var c = parseFloat(inCites.value);
    var g = parseFloat(inGeo.value);
    var t = parseFloat(inTier2.value);

    if (outCites) outCites.textContent = Math.round(c);
    if (outGeo) outGeo.textContent = Math.round(g) + '%';
    if (outTier2) outTier2.textContent = Math.round(t) + '%';

    var res = computeModel(c, g, t);
    if (kPv) kPv.textContent = fmtUsdM(res.pvM);
    if (kUndisc) kUndisc.textContent = fmtUsdM(res.undiscM);
    if (kDalys) kDalys.textContent = fmtDalys(res.dalysK);
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inCites, inGeo, inTier2].forEach(function (el) {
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
      inCites.value = cfg.cites;
      inGeo.value = cfg.geo;
      inTier2.value = cfg.tier2;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
