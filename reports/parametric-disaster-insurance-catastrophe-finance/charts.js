/* Charts & Interactive Post-Shock Recovery & Parametric Finance Simulator (2026-125) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('pdi-progress-bar');
    var links = Array.prototype.slice.call(document.querySelectorAll('.hh-topbar__chapters a[href^="#"]'));
    var sections = links
      .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
      .filter(Boolean);

    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.max(0, Math.min(100, (window.scrollY / max) * 100)) : 0;
      if (bar) bar.style.width = pct + '%';

      var active = -1;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].getBoundingClientRect().top <= 120) active = i;
      }
      links.forEach(function (a, idx) {
        a.classList.toggle('is-active', idx === active);
      });
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  function initCharts() {
    Chart.defaults.font.family = 'Inter, -apple-system, BlinkMacSystemFont, sans-serif';
    Chart.defaults.font.size = 11.5;
    Chart.defaults.maintainAspectRatio = false;
    Chart.defaults.responsive = true;

    /* -------------------------------------------------------------------
       Figure 1: Verified Parametric Speed & Pre-Arranged Finance Benchmarks
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-pdi-benchmarks');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'CCRIF SPC Payouts Delivered Within 14 Days (82 of 82)',
            'Donor Crisis Financing Still Slow / Ex-Post (CDP 2025)',
            'YoY Growth in CCRIF Parametric Coverage to $1.8B (2026)',
            'Max Share of Int’l Pre-Arranged Finance Reaching LICs/FCAS',
            'Share of Donor Crisis Financing Pre-Arranged (CDP 2025)',
          ],
          datasets: [
            {
              label: 'Verified Share / Growth (%)',
              data: [100, 98.8, 25, 7, 1.2],
              backgroundColor: ['#3730a3', '#dc2626', '#0d9488', '#d97706', '#64748b'],
              borderRadius: 6,
              barPercentage: 0.62,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0f1021',
              padding: 10,
              cornerRadius: 8,
              callbacks: {
                label: function (ctx) { return ' ' + ctx.parsed.x + '%'; },
              },
            },
          },
          scales: {
            x: {
              min: 0,
              max: 108,
              grid: { color: 'rgba(15,16,33,0.06)' },
              ticks: { color: '#646680', callback: function (v) { return v + '%'; } },
            },
            y: {
              grid: { display: false },
              ticks: { color: '#0f1021', font: { weight: '500' } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 24-Month Post-Shock Recovery Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-pdi-sim');
    if (!el2) return;

    var inDays = document.getElementById('in-days');
    var inCov = document.getElementById('in-cov');
    var inDpi = document.getElementById('in-dpi');
    var outDays = document.getElementById('out-days');
    var outCov = document.getElementById('out-cov');
    var outDpi = document.getElementById('out-dpi');
    var kRec = document.getElementById('k-rec');
    var kAsset = document.getElementById('k-asset');
    var kLoss = document.getElementById('k-loss');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      late: { d: 154, c: 15, p: 20 },
      layered: { d: 28, c: 60, p: 65 },
      param: { d: 14, c: 85, p: 90 },
    };

    var months = ['M0', 'M2', 'M4', 'M6', 'M9', 'M12', 'M15', 'M18', 'M21', 'M24'];
    var mVals = [0, 2, 4, 6, 9, 12, 15, 18, 21, 24];

    function runRecovery(days, covPct, dpiPct) {
      // Speed score: 1.0 at 7 days, ~0.0 at 180 days
      var speed = Math.max(0, Math.min(1, (180 - days) / 173));
      var nc = covPct / 100;
      var np = dpiPct / 100;
      var readiness = 0.44 * speed + 0.32 * nc + 0.24 * np;

      // Permanent scarring from distress asset sales (up to 4.8% permanent loss when slow/uninsured, ~0.3% when fast)
      var scar = 4.8 * Math.pow(1 - readiness, 1.35);
      // Secondary dip if liquidity is delayed beyond 30 days
      var secDip = Math.max(0, (days - 21) / 160) * 3.8 * (1 - 0.5 * nc);
      // Recovery rate constant
      var kRate = 0.08 + 0.26 * readiness;

      var series = mVals.map(function (m) {
        if (m === 0) return 88.0; // -12% initial shock
        var dipEffect = secDip * Math.exp(-Math.pow((m - Math.min(6, days / 30)) / 2.5, 2));
        var target = 100 - scar;
        var val = target - (target - 88.0) * Math.exp(-kRate * m) - dipEffect;
        return Number(Math.max(82, Math.min(100, val)).toFixed(1));
      });

      // Months to reach 97.5% of pre-shock baseline
      var recMonths = null;
      for (var t = 1; t <= 36; t++) {
        var targetT = 100 - scar;
        var vT = targetT - (targetT - 88.0) * Math.exp(-kRate * t);
        if (vT >= 97.5) { recMonths = t; break; }
      }

      // Cumulative 24-month shortfall below 100
      var cumShortfall = 0;
      for (var j = 0; j < series.length; j++) cumShortfall += (100 - series[j]);

      var assetAvoided = Math.min(92, Math.round(10 + 78 * readiness));
      return { series: series, readiness: readiness, recMonths: recMonths, cumShortfall: cumShortfall, assetAvoided: assetAvoided };
    }

    var lateRef = runRecovery(154, 15, 20);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: months,
        datasets: [
          {
            label: 'Active Pre-Positioned Recovery Trajectory (Pre-Shock = 100)',
            data: [],
            borderColor: '#818cf8',
            backgroundColor: 'rgba(129, 140, 248, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.34,
            pointRadius: 3.5,
            pointBackgroundColor: '#a5b4fc',
          },
          {
            label: 'Late 150-Day Appeal Baseline (Pre-Shock = 100)',
            data: lateRef.series,
            borderColor: '#f59e0b',
            borderWidth: 2.3,
            borderDash: [5, 5],
            tension: 0.34,
            pointRadius: 0,
          },
        ],
      },
      options: {
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            align: 'start',
            labels: { color: '#cbd5e1', usePointStyle: true, boxWidth: 8, padding: 12 },
          },
          tooltip: {
            backgroundColor: '#1e293b',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y; },
            },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: {
            min: 82,
            max: 101,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8' },
          },
        },
      },
    });

    function sync() {
      var d = Number(inDays.value);
      var c = Number(inCov.value);
      var p = Number(inDpi.value);

      outDays.textContent = d + ' days';
      outCov.textContent = c + '%';
      outDpi.textContent = p + '%';

      var res = runRecovery(d, c, p);
      var lossCut = Math.max(0, Math.round(((lateRef.cumShortfall - res.cumShortfall) / lateRef.cumShortfall) * 100));
      var verdict = res.readiness >= 0.74 ? '14-Day Shield' : res.readiness >= 0.46 ? 'Layered Liquidity' : 'Scarring Trap';

      kRec.textContent = res.recMonths ? (res.recMonths + ' mos') : '>36 mos';
      kAsset.textContent = '-' + res.assetAvoided + '%';
      kLoss.textContent = '-' + lossCut + '%';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.d === d && pr.c === c && pr.p === p));
      });
    }

    [inDays, inCov, inDpi].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inDays.value = pr.d;
        inCov.value = pr.c;
        inDpi.value = pr.p;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
