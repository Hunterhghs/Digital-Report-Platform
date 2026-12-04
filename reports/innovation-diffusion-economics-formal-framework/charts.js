/* ===========================================================================
   Report 2026-134: Innovation Diffusion Economics — Formal Glossary & Monograph
   Scroll Progress, Chapter Spy, Verified Benchmarks & Bass-Logistic Simulator
   =========================================================================== */

(function () {
  'use strict';

  /* --- 1. Reading Progress & Chapter Spy --- */
  var progressBar = document.getElementById('ide-progress-bar');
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
  Chart.defaults.color = '#786a5c';

  /* --- 2. Figure 1: Verified Monograph Benchmarks (%) --- */
  var benchCtx = document.getElementById('chart-ide-benchmarks');
  if (benchCtx) {
    new Chart(benchCtx, {
      type: 'bar',
      data: {
        labels: [
          'Social Surplus Captured by Downstream Adopters (>97%)',
          'Complementary Org-Capital Share at $6:$1 J-Curve Midpoint',
          'Critical-Mass Network Tipping — Upper Band (20%)',
          'Critical-Mass Network Tipping — Lower Band (12%)',
          'Max Social Surplus Captured by Originator Innovators (<3%)'
        ],
        datasets: [
          {
            label: 'Verified Share (%)',
            data: [97.0, 85.7, 20.0, 12.0, 3.0],
            backgroundColor: [
              '#b45309',
              '#0f766e',
              '#d97706',
              '#f59e0b',
              '#94a3b8'
            ],
            borderRadius: 6,
            barPercentage: 0.62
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
            grid: { color: 'rgba(28,20,13,0.06)' },
            ticks: {
              callback: function (v) {
                return v + '%';
              }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#1c140d', font: { size: 11.5, weight: '500' } }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: 2026-2040 Bass-Logistic Diffusion & NIDI Simulator --- */
  var inFric = document.getElementById('in-fric');
  var inOrg = document.getElementById('in-org');
  var inStd = document.getElementById('in-std');
  var outFric = document.getElementById('out-fric');
  var outOrg = document.getElementById('out-org');
  var outStd = document.getElementById('out-std');

  var kTip = document.getElementById('k-tip');
  var kPen = document.getElementById('k-pen');
  var kNidi = document.getElementById('k-nidi');
  var kVerdict = document.getElementById('k-verdict');

  var presetBtns = Array.prototype.slice.call(
    document.querySelectorAll('.hh-preset')
  );
  var presets = {
    friction: { fric: 15, org: 1.5, std: 15 },
    hubs: { fric: 55, org: 5.5, std: 60 },
    dual: { fric: 90, org: 8.0, std: 90 }
  };

  var years = [];
  for (var y = 2026; y <= 2040; y++) years.push(String(y));

  /* High-friction baseline: slow S-curve barely reaching ~27% by 2040 */
  var highFricSeries = years.map(function (_, idx) {
    var t = idx / 14;
    return Number((4.5 + 25 / (1 + Math.exp(-4.6 * (t - 0.72)))).toFixed(1));
  });

  function computeModel(fricPct, orgRatio, stdPct) {
    var fF = fricPct / 100;
    var oF = Math.min(1, (orgRatio - 1.0) / 8.0);
    var sF = stdPct / 100;

    var score = 0.38 * fF + 0.30 * oF + 0.32 * sF;

    /* Bass-logistic ceiling & steepness driven by friction reduction & open standards */
    var ceiling = 30 + score * 62; /* up to ~92% */
    var midpoint = 0.74 - score * 0.44;
    var steep = 4.6 + score * 4.2;

    var tipYears = 14.0;
    var foundTip = false;
    var policySeries = years.map(function (_, idx) {
      var t = idx / 14;
      var val = 4.5 + (ceiling - 4.5) / (1 + Math.exp(-steep * (t - midpoint)));
      val = Math.min(95, val);
      if (!foundTip && val >= 16.0) {
        tipYears = Math.max(0.8, idx);
        foundTip = true;
      }
      return Number(val.toFixed(1));
    });

    var pen2040 = policySeries[policySeries.length - 1];
    var nidi = Math.min(96, Math.max(18, Math.round(18 + score * 78)));
    var verdict =
      score >= 0.72
        ? 'Broad Takeoff'
        : score >= 0.42
        ? 'J-Curve Inflection'
        : 'Pre-Tipping Stall';

    return {
      policySeries: policySeries,
      tipYears: foundTip ? tipYears.toFixed(1) + ' yrs' : '>14 yrs',
      pen2040: pen2040,
      nidi: nidi,
      verdict: verdict
    };
  }

  var simCtx = document.getElementById('chart-ide-sim');
  var simChart = null;
  if (simCtx) {
    var init = computeModel(55, 5.5, 60);
    simChart = new Chart(simCtx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Dual-Engine Diffusion Penetration (%)',
            data: init.policySeries,
            borderColor: '#fbbf24',
            backgroundColor: 'rgba(251, 191, 36, 0.16)',
            borderWidth: 2.8,
            fill: true,
            tension: 0.34,
            pointRadius: 2.5,
            pointHoverRadius: 5
          },
          {
            label: 'High-Friction Baseline (%)',
            data: highFricSeries,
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
    if (!inFric || !inOrg || !inStd) return;
    var f = parseFloat(inFric.value);
    var o = parseFloat(inOrg.value);
    var s = parseFloat(inStd.value);

    if (outFric) outFric.textContent = f + '%';
    if (outOrg) outOrg.textContent = '$' + o.toFixed(1);
    if (outStd) outStd.textContent = s + '%';

    var res = computeModel(f, o, s);
    if (kTip) kTip.textContent = res.tipYears;
    if (kPen) kPen.textContent = res.pen2040.toFixed(0) + '%';
    if (kNidi) kNidi.textContent = res.nidi + '/100';
    if (kVerdict) kVerdict.textContent = res.verdict;

    if (simChart) {
      simChart.data.datasets[0].data = res.policySeries;
      simChart.update('none');
    }
  }

  [inFric, inOrg, inStd].forEach(function (el) {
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
      inFric.value = cfg.fric;
      inOrg.value = cfg.org;
      inStd.value = cfg.std;
      presetBtns.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
      });
      updateSim();
    });
  });

  updateSim();
})();
