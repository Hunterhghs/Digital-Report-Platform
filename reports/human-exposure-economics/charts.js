/* Charts & Interactive Human Exposure & Protection Simulator (2026-99) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('hee-progress-bar');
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
       Figure 1: Annual Economic Burden of Chronic Exposure by Income Tier
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-exposure');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ['Low-Income', 'Lower-Middle Income', 'Upper-Middle Income', 'High-Income'],
          datasets: [
            { label: 'Air Pollution & Indoor Smoke (% GDP)', data: [7.8, 6.4, 4.9, 1.8], backgroundColor: '#c2410c', borderRadius: 4 },
            { label: 'Heat & Climatic Productivity Loss (% GDP)', data: [4.2, 3.1, 1.8, 0.6], backgroundColor: '#f59e0b', borderRadius: 4 },
            { label: 'Water, Sanitation & Infra Stress (% GDP)', data: [3.4, 2.1, 1.0, 0.3], backgroundColor: '#64748b', borderRadius: 4 },
          ],
        },
        options: {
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
            x: { stacked: true, grid: { display: false }, ticks: { color: '#0c0f17', font: { weight: '500' } } },
            y: {
              stacked: true,
              max: 18,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v + '%'; } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 20-Year Human Exposure & Protection Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-hee-sim');
    if (!el2) return;

    var inInfra = document.getElementById('in-infra');
    var inTech = document.getElementById('in-tech');
    var inInst = document.getElementById('in-inst');
    var outInfra = document.getElementById('out-infra');
    var outTech = document.getElementById('out-tech');
    var outInst = document.getElementById('out-inst');
    var kDrag = document.getElementById('k-drag');
    var kCut = document.getElementById('k-cut');
    var kHc = document.getElementById('k-hc');
    var kHh = document.getElementById('k-hh');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      exposed: { i: 20, t: 20, g: 20 },
      moderate: { i: 55, t: 60, g: 55 },
      protected: { i: 90, t: 90, g: 85 },
    };

    var years = ['Yr 0', 'Yr 4', 'Yr 8', 'Yr 12', 'Yr 16', 'Yr 20'];
    var unbuffered = [9.2, 10.1, 11.2, 12.4, 13.6, 14.8];

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Unbuffered High-Exposure Drag (% GDP/yr)',
            data: unbuffered,
            borderColor: '#64748b',
            borderWidth: 2.2,
            borderDash: [5, 5],
            tension: 0.32,
            pointRadius: 2,
          },
          {
            label: 'Protected Development Profile (% GDP/yr)',
            data: [],
            borderColor: '#fb923c',
            backgroundColor: 'rgba(251, 146, 60, 0.16)',
            fill: true,
            borderWidth: 3,
            tension: 0.32,
            pointRadius: 3,
            pointBackgroundColor: '#fdba74',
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
            min: 0,
            max: 16,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8', callback: function (v) { return v + '%'; } },
          },
        },
      },
    });

    function sync() {
      var i = Number(inInfra.value);
      var t = Number(inTech.value);
      var g = Number(inInst.value);

      outInfra.textContent = i + ' / 100';
      outTech.textContent = t + ' / 100';
      outInst.textContent = g + ' / 100';

      var protection = (0.38 * i + 0.37 * t + 0.25 * g) / 100;
      var maxCut = 0.1 + 0.68 * protection;

      var active = unbuffered.map(function (v, idx) {
        var ramp = idx / (unbuffered.length - 1);
        return Math.round(v * (1 - maxCut * ramp) * 10) / 10;
      });

      var endDrag = active[5];
      var pctCut = Math.round(((unbuffered[5] - endDrag) / unbuffered[5]) * 100);
      var hcIndex = Math.round(35 + 62 * protection);
      var hhRelief = pctCut >= 50 ? 'High' : pctCut >= 30 ? 'Moderate' : 'Low';

      kDrag.textContent = endDrag.toFixed(1) + '%';
      kCut.textContent = '−' + pctCut + '%';
      kHc.textContent = hcIndex + ' / 100';
      kHh.textContent = hhRelief;

      simChart.data.datasets[1].data = active;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.i === i && pr.t === t && pr.g === g));
      });
    }

    [inInfra, inTech, inInst].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inInfra.value = pr.i;
        inTech.value = pr.t;
        inInst.value = pr.g;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
