/* Charts & Interactive Development Allocation Optimizer (2026-101) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('doe-progress-bar');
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
       Figure 1: Six-Dimension Development Frontier Radar
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-frontier');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'radar',
        data: {
          labels: [
            'Economic',
            'Human',
            'Technological',
            'Institutional',
            'Environmental',
            'Resilience',
          ],
          datasets: [
            {
              label: 'Multi-Dimensional Optimized Portfolio',
              data: [86, 88, 84, 82, 85, 84],
              borderColor: '#1d4ed8',
              backgroundColor: 'rgba(29, 78, 216, 0.16)',
              borderWidth: 2.5,
              pointBackgroundColor: '#1d4ed8',
              pointRadius: 3.5,
            },
            {
              label: 'Narrow Physical-Output Spending',
              data: [74, 48, 52, 42, 34, 38],
              borderColor: '#94a3b8',
              backgroundColor: 'rgba(148, 163, 184, 0.14)',
              borderWidth: 2,
              borderDash: [5, 4],
              pointBackgroundColor: '#64748b',
              pointRadius: 2.5,
            },
          ],
        },
        options: {
          plugins: {
            legend: { position: 'top', align: 'start', labels: { usePointStyle: true, boxWidth: 8, padding: 12 } },
            tooltip: { backgroundColor: '#0c0f17', padding: 10, cornerRadius: 8 },
          },
          scales: {
            r: {
              min: 0,
              max: 100,
              ticks: { stepSize: 25, backdropColor: 'transparent', color: '#94a3b8', font: { size: 10 } },
              grid: { color: 'rgba(12,15,23,0.08)' },
              angleLines: { color: 'rgba(12,15,23,0.08)' },
              pointLabels: { color: '#0c0f17', font: { size: 11, weight: '600' } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 20-Year Development Allocation Optimizer
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-doe-sim');
    if (!el2) return;

    var inBal = document.getElementById('in-balance');
    var inSeq = document.getElementById('in-seq');
    var inEff = document.getElementById('in-eff');
    var outBal = document.getElementById('out-balance');
    var outSeq = document.getElementById('out-seq');
    var outEff = document.getElementById('out-eff');
    var kFront = document.getElementById('k-front');
    var kGain = document.getElementById('k-gain');
    var kRoi = document.getElementById('k-roi');
    var kTier = document.getElementById('k-tier');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      unbalanced: { b: 25, s: 25, e: 30 },
      standard: { b: 60, s: 55, e: 60 },
      optimal: { b: 90, s: 85, e: 90 },
    };

    var years = ['Yr 0', 'Yr 4', 'Yr 8', 'Yr 12', 'Yr 16', 'Yr 20'];

    function runCurve(bal, seq, eff) {
      var nb = bal / 100;
      var ns = seq / 100;
      var ne = eff / 100;
      var score = Math.pow(nb * ns * ne, 1 / 3);
      var annualRate = 0.011 + 0.036 * score;
      var series = years.map(function (_, idx) {
        var t = idx * 4;
        return Math.round(100 * Math.pow(1 + annualRate, t) * 10) / 10;
      });
      return { series: series, score: score };
    }

    var baselineRef = runCurve(25, 25, 30);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Allocation Portfolio (6-Dim Development Index)',
            data: [],
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.34,
            pointRadius: 3,
            pointBackgroundColor: '#93c5fd',
          },
          {
            label: 'Unbalanced / Low-Efficiency Baseline (Index)',
            data: baselineRef.series,
            borderColor: '#64748b',
            borderWidth: 2.2,
            borderDash: [5, 5],
            tension: 0.34,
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
            min: 95,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8' },
          },
        },
      },
    });

    function sync() {
      var b = Number(inBal.value);
      var s = Number(inSeq.value);
      var e = Number(inEff.value);

      outBal.textContent = b + ' / 100';
      outSeq.textContent = s + ' / 100';
      outEff.textContent = e + ' / 100';

      var res = runCurve(b, s, e);
      var gain = Math.round(res.series[5] - 100);
      var baseGain = baselineRef.series[5] - 100;
      var roi = Math.max(1, gain / baseGain);
      var frontier = Math.round(20 + 78 * res.score);
      var tier = frontier >= 78 ? 'Optimized' : frontier >= 55 ? 'Balanced' : 'Suboptimal';

      kFront.textContent = frontier + '%';
      kGain.textContent = '+' + gain + '%';
      kRoi.textContent = roi.toFixed(1) + '×';
      kTier.textContent = tier;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.b === b && pr.s === s && pr.e === e));
      });
    }

    [inBal, inSeq, inEff].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inBal.value = pr.b;
        inSeq.value = pr.s;
        inEff.value = pr.e;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
