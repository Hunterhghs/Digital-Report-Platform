/* Charts & Interactive Climate Survivability Simulator (2026-100) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('cse-progress-bar');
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
       Figure 1: Safe Productive Capacity Across Wet-Bulb Temperatures
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-wetbulb');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'line',
        data: {
          labels: ['24°C', '26°C', '27°C', '28°C', '29°C', '30°C', '31°C', '32°C'],
          datasets: [
            {
              label: 'Survivability-Invested Economy (Cooling + Clean Power + Design)',
              data: [100, 99, 97, 94, 89, 82, 73, 62],
              borderColor: '#0f766e',
              backgroundColor: 'rgba(15, 118, 110, 0.14)',
              fill: true,
              borderWidth: 3,
              tension: 0.34,
              pointRadius: 3.5,
              pointBackgroundColor: '#0f766e',
            },
            {
              label: 'Unbuffered Outdoor / Uncooled Labor Capacity (%)',
              data: [100, 92, 81, 66, 48, 28, 12, 4],
              borderColor: '#94a3b8',
              borderWidth: 2.4,
              borderDash: [6, 4],
              tension: 0.34,
              pointRadius: 2.5,
            },
          ],
        },
        options: {
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { position: 'top', align: 'start', labels: { usePointStyle: true, boxWidth: 8, padding: 12 } },
            tooltip: {
              backgroundColor: '#0c0f17',
              padding: 10,
              cornerRadius: 8,
              callbacks: { label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y + '%'; } },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              title: { display: true, text: 'Ambient Wet-Bulb Temperature (TW)', color: '#64748b' },
              ticks: { color: '#0c0f17' },
            },
            y: {
              min: 0,
              max: 105,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v + '%'; } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2060 Climate Survivability Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-cse-sim');
    if (!el2) return;

    var inCool = document.getElementById('in-cool');
    var inWater = document.getElementById('in-water');
    var inSettle = document.getElementById('in-settle');
    var outCool = document.getElementById('out-cool');
    var outWater = document.getElementById('out-water');
    var outSettle = document.getElementById('out-settle');
    var kCap = document.getElementById('k-cap');
    var kPop = document.getElementById('k-pop');
    var kLoss = document.getElementById('k-loss');
    var kStatus = document.getElementById('k-status');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      unbuffered: { c: 20, w: 20, s: 20 },
      partial: { c: 55, w: 55, s: 55 },
      survivability: { c: 90, w: 85, s: 85 },
    };

    var years = ['2025', '2030', '2035', '2040', '2045', '2050', '2055', '2060'];
    var unbufferedCap = [96, 93, 89, 84, 79, 73, 67, 61];

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Survivability Portfolio (% Productive Capacity)',
            data: [],
            borderColor: '#14b8a6',
            backgroundColor: 'rgba(20, 184, 166, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.32,
            pointRadius: 3,
            pointBackgroundColor: '#5eead4',
          },
          {
            label: 'Unbuffered Heat-Exposed Baseline (% Productive Capacity)',
            data: unbufferedCap,
            borderColor: '#f59e0b',
            borderWidth: 2.2,
            borderDash: [5, 5],
            tension: 0.32,
            pointRadius: 2,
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
            callbacks: { label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y + '%'; } },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: {
            min: 50,
            max: 100,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8', callback: function (v) { return v + '%'; } },
          },
        },
      },
    });

    function sync() {
      var c = Number(inCool.value);
      var w = Number(inWater.value);
      var s = Number(inSettle.value);

      outCool.textContent = c + ' / 100';
      outWater.textContent = w + ' / 100';
      outSettle.textContent = s + ' / 100';

      var protection = (0.38 * c + 0.32 * w + 0.30 * s) / 100;
      var active = unbufferedCap.map(function (v, idx) {
        var loss = 100 - v;
        var ramp = 0.25 + 0.75 * (idx / (unbufferedCap.length - 1));
        var reducedLoss = loss * (1 - 0.76 * protection * ramp);
        return Math.round((100 - reducedLoss) * 10) / 10;
      });

      var endCap = active[7];
      var popSafe = Math.round(48 + 48 * protection);
      var avoidedGdp = ((endCap - unbufferedCap[7]) * 0.28).toFixed(1);
      var status = endCap >= 86 ? 'Sustained' : endCap >= 75 ? 'Strained' : 'Eroding';

      kCap.textContent = Math.round(endCap) + '%';
      kPop.textContent = popSafe + '%';
      kLoss.textContent = '+' + avoidedGdp + '% GDP';
      kStatus.textContent = status;

      simChart.data.datasets[0].data = active;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.c === c && pr.w === w && pr.s === s));
      });
    }

    [inCool, inWater, inSettle].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inCool.value = pr.c;
        inWater.value = pr.w;
        inSettle.value = pr.s;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
