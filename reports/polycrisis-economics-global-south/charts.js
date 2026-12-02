/* Charts & Interactive Global South Polycrisis Simulator (2026-103) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('pegs-progress-bar');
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
       Figure 1: Compound Shock Exposure vs. Buffer Capacity
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-asymmetry');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ['Low-Income', 'Lower-Middle Income', 'Upper-Middle Income', 'High-Income'],
          datasets: [
            {
              label: 'Compound Shock Exposure Index (0–100)',
              data: [86, 74, 54, 32],
              backgroundColor: '#881337',
              borderRadius: 5,
            },
            {
              label: 'Domestic Fiscal & Infra Buffer Capacity (0–100)',
              data: [24, 42, 66, 88],
              backgroundColor: '#059669',
              borderRadius: 5,
            },
          ],
        },
        options: {
          plugins: {
            legend: { position: 'top', align: 'start', labels: { usePointStyle: true, boxWidth: 8, padding: 12 } },
            tooltip: { backgroundColor: '#0c0f17', padding: 10, cornerRadius: 8 },
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: '#0c0f17', font: { weight: '500' } } },
            y: {
              min: 0,
              max: 100,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b' },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 20-Year Global South Polycrisis Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-pegs-sim');
    if (!el2) return;

    var inFiscal = document.getElementById('in-fiscal');
    var inDecent = document.getElementById('in-decent');
    var inPov = document.getElementById('in-pov');
    var outFiscal = document.getElementById('out-fiscal');
    var outDecent = document.getElementById('out-decent');
    var outPov = document.getElementById('out-pov');
    var kDev = document.getElementById('k-dev');
    var kShock = document.getElementById('k-shock');
    var kDebt = document.getElementById('k-debt');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      trapped: { f: 20, d: 25, p: 20 },
      partial: { f: 55, d: 60, p: 55 },
      convergent: { f: 85, d: 90, p: 85 },
    };

    var years = ['Yr 0', 'Yr 2', 'Yr 4', 'Yr 6', 'Yr 8', 'Yr 10', 'Yr 12', 'Yr 14', 'Yr 16', 'Yr 18', 'Yr 20'];
    var shockIdx = { 2: 1, 5: 1.15, 8: 1.25 };

    function simulate(fiscal, decent, pov) {
      var res = (0.34 * fiscal + 0.36 * decent + 0.30 * pov) / 100;
      var baseGrowth = 0.022 + 0.036 * res;
      var level = 100;
      var series = [100];

      for (var i = 1; i < years.length; i++) {
        // 2-year compounding step
        level = level * Math.pow(1 + baseGrowth, 2);
        if (shockIdx[i]) {
          // Compound shock hits harder when buffers are weak
          var shockHit = (0.145 - 0.105 * res) * shockIdx[i];
          level = level * (1 - shockHit);
        }
        series.push(Math.round(level * 10) / 10);
      }
      return { series: series, res: res };
    }

    var trappedRef = simulate(20, 25, 20);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Resilient Development Strategy (Index)',
            data: [],
            borderColor: '#fb7185',
            backgroundColor: 'rgba(251, 113, 133, 0.16)',
            fill: true,
            borderWidth: 3,
            tension: 0.28,
            pointRadius: 3,
            pointBackgroundColor: '#fda4af',
          },
          {
            label: 'Unbuffered Debt–Climate Trap Baseline (Index)',
            data: trappedRef.series,
            borderColor: '#64748b',
            borderWidth: 2.2,
            borderDash: [5, 5],
            tension: 0.28,
            pointRadius: 0,
          },
        ],
      },
      options: {
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', align: 'start', labels: { color: '#cbd5e1', usePointStyle: true, boxWidth: 8, padding: 12 } },
          tooltip: {
            backgroundColor: '#1e293b',
            padding: 10,
            cornerRadius: 8,
            callbacks: { label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y; } },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: {
            min: 80,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8' },
          },
        },
      },
    });

    function sync() {
      var f = Number(inFiscal.value);
      var d = Number(inDecent.value);
      var p = Number(inPov.value);

      outFiscal.textContent = f + ' / 100';
      outDecent.textContent = d + ' / 100';
      outPov.textContent = p + ' / 100';

      var active = simulate(f, d, p);
      var endVal = active.series[active.series.length - 1];
      var shockCut = Math.round(12 + 62 * active.res);
      var debtTier = active.res >= 0.72 ? 'Low' : active.res >= 0.48 ? 'Moderate' : 'Acute';
      var verdict = endVal >= 175 ? 'Converging' : endVal >= 135 ? 'Resilient' : 'Trapped';

      kDev.textContent = Math.round(endVal);
      kShock.textContent = '−' + shockCut + '%';
      kDebt.textContent = debtTier;
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = active.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.f === f && pr.d === d && pr.p === p));
      });
    }

    [inFiscal, inDecent, inPov].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inFiscal.value = pr.f;
        inDecent.value = pr.d;
        inPov.value = pr.p;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
