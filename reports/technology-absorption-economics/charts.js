/* Charts & Interactive Technology Absorption Simulator (2026-98) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('tae-progress-bar');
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
       Figure 1: Realized Productivity Gain Under Identical Tech Access
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-absorption');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ['Industrial Machinery', 'Digital Enterprise Tools', 'Clean Energy Systems', 'Precision Agriculture'],
          datasets: [
            {
              label: 'High-Absorption Economy (%)',
              data: [88, 92, 86, 82],
              backgroundColor: '#4338ca',
              borderRadius: 5,
            },
            {
              label: 'Low-Absorption / Hardware-Only (%)',
              data: [34, 28, 41, 30],
              backgroundColor: '#94a3b8',
              borderRadius: 5,
            },
          ],
        },
        options: {
          plugins: {
            legend: { position: 'top', align: 'start', labels: { usePointStyle: true, boxWidth: 8, padding: 12 } },
            tooltip: {
              backgroundColor: '#0c0f17',
              padding: 10,
              cornerRadius: 8,
              callbacks: { label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y + '% of potential'; } },
            },
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: '#0c0f17', font: { weight: '500' } } },
            y: {
              min: 0,
              max: 100,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v + '%'; } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 15-Year Technology Absorption Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-tae-sim');
    if (!el2) return;

    var inHuman = document.getElementById('in-human');
    var inOrg = document.getElementById('in-org');
    var inSys = document.getElementById('in-sys');
    var outHuman = document.getElementById('out-human');
    var outOrg = document.getElementById('out-org');
    var outSys = document.getElementById('out-sys');
    var kConv = document.getElementById('k-conv');
    var kTfp = document.getElementById('k-tfp');
    var kSpeed = document.getElementById('k-speed');
    var kTier = document.getElementById('k-tier');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      import: { h: 25, o: 25, s: 30 },
      developing: { h: 55, o: 55, s: 60 },
      frontier: { h: 90, o: 85, s: 85 },
    };

    var years = ['Yr 0', 'Yr 3', 'Yr 6', 'Yr 9', 'Yr 12', 'Yr 15'];

    function runCurve(human, org, sys) {
      var nh = human / 100;
      var no = org / 100;
      var ns = sys / 100;
      // Geometric mean captures O-ring complementarity across human, org, and systemic enablers
      var cap = Math.pow(nh * no * ns, 1 / 3);
      var convShare = Math.round(18 + 76 * cap);
      var maxLift = 12 + 78 * cap;
      var series = years.map(function (_, idx) {
        var t = idx * 3;
        if (t === 0) return 100;
        var ramp = 1 - Math.exp(-t / (11 - 6.5 * cap));
        return Math.round((100 + maxLift * ramp) * 10) / 10;
      });
      var speedYrs = Math.max(2, Math.round(12 - 8.5 * cap));
      return { series: series, convShare: convShare, endLift: Math.round(series[5] - 100), speedYrs: speedYrs, cap: cap };
    }

    var importRef = runCurve(25, 25, 30);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Absorption Profile (Productivity Index)',
            data: [],
            borderColor: '#818cf8',
            backgroundColor: 'rgba(129, 140, 248, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.34,
            pointRadius: 3,
            pointBackgroundColor: '#a5b4fc',
          },
          {
            label: 'Hardware-Only Import Baseline (Productivity Index)',
            data: importRef.series,
            borderColor: '#64748b',
            borderWidth: 2,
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
            max: 190,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8' },
          },
        },
      },
    });

    function sync() {
      var h = Number(inHuman.value);
      var o = Number(inOrg.value);
      var s = Number(inSys.value);

      outHuman.textContent = h + ' / 100';
      outOrg.textContent = o + ' / 100';
      outSys.textContent = s + ' / 100';

      var res = runCurve(h, o, s);
      var tier = res.cap >= 0.72 ? 'Frontier' : res.cap >= 0.48 ? 'Adaptive' : 'Stalled';

      kConv.textContent = res.convShare + '%';
      kTfp.textContent = '+' + res.endLift + '%';
      kSpeed.textContent = res.speedYrs + ' yrs';
      kTier.textContent = tier;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.h === h && pr.o === o && pr.s === s));
      });
    }

    [inHuman, inOrg, inSys].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inHuman.value = pr.h;
        inOrg.value = pr.o;
        inSys.value = pr.s;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
