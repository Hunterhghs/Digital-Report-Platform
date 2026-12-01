/* Charts & Interactive Sustainable Cooling Economics Simulator (2026-94) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('cool-progress-bar');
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
       Figure 1: Household AC Ownership Across Heat-Exposed Economies
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-ownership');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Japan (Reference)',
            'United States (Reference)',
            'China',
            'Brazil',
            'Mexico',
            'Indonesia',
            'India',
            'Sub-Saharan Africa',
          ],
          datasets: [
            {
              label: 'Household Air-Conditioning Ownership (%)',
              data: [91, 90, 68, 22, 19, 12, 8, 4],
              backgroundColor: [
                '#94a3b8',
                '#94a3b8',
                '#0369a1',
                '#0284c7',
                '#0284c7',
                '#38bdf8',
                '#ea580c',
                '#ea580c',
              ],
              borderRadius: 6,
              barPercentage: 0.68,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0c0f17',
              padding: 10,
              cornerRadius: 8,
              callbacks: { label: function (ctx) { return ' ~' + ctx.parsed.x + '% of households'; } },
            },
          },
          scales: {
            x: {
              min: 0,
              max: 100,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v + '%'; } },
            },
            y: { grid: { display: false }, ticks: { color: '#0c0f17', font: { weight: '500' } } },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive Sustainable Cooling Economics Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-cooling-sim');
    if (!el2) return;

    var inPassive = document.getElementById('in-passive');
    var inMeps = document.getElementById('in-meps');
    var inSolar = document.getElementById('in-solar');
    var outPassive = document.getElementById('out-passive');
    var outMeps = document.getElementById('out-meps');
    var outSolar = document.getElementById('out-solar');
    var kPeak = document.getElementById('k-peak');
    var kBill = document.getElementById('k-bill');
    var kCo2 = document.getElementById('k-co2');
    var kRel = document.getElementById('k-rel');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      bau: { p: 15, m: 15, s: 20 },
      balanced: { p: 50, m: 60, s: 60 },
      frontier: { p: 80, m: 90, s: 90 },
    };

    var years = ['2025', '2030', '2035', '2040', '2045', '2050'];
    var bauDemand = [100, 128, 162, 202, 246, 290];

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Uncoordinated BAU Cooling Electricity Demand (Index)',
            data: bauDemand,
            borderColor: '#f97316',
            borderWidth: 2.4,
            borderDash: [6, 4],
            tension: 0.32,
            pointRadius: 2.5,
          },
          {
            label: 'Sustainable Cooling Pathway Demand (Index)',
            data: [],
            borderColor: '#38bdf8',
            backgroundColor: 'rgba(56, 189, 248, 0.16)',
            fill: true,
            borderWidth: 3,
            tension: 0.32,
            pointRadius: 3,
            pointBackgroundColor: '#7dd3fc',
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
            max: 310,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8' },
          },
        },
      },
    });

    function sync() {
      var p = Number(inPassive.value);
      var m = Number(inMeps.value);
      var s = Number(inSolar.value);

      outPassive.textContent = p + '%';
      outMeps.textContent = m + '%';
      outSolar.textContent = s + '%';

      // Passive cuts raw thermal load up to ~30%; MEPS cuts remaining electricity up to ~40%
      var loadCutMax = 1 - (1 - 0.32 * (p / 100)) * (1 - 0.42 * (m / 100));
      var sust = bauDemand.map(function (v, idx) {
        var ramp = idx / (bauDemand.length - 1);
        return Math.round(v * (1 - loadCutMax * ramp));
      });

      var peakCut = Math.round(((bauDemand[5] - sust[5]) / bauDemand[5]) * 100);
      var billSaved = Math.round(peakCut * 0.92 + (s / 100) * 8);
      var co2Cut = Math.round(Math.min(88, 100 * (1 - (1 - peakCut / 100) * (1 - 0.68 * (s / 100)))));

      kPeak.textContent = '−' + peakCut + '%';
      kBill.textContent = '−' + Math.min(62, billSaved) + '%';
      kCo2.textContent = '−' + co2Cut + '%';
      kRel.textContent = peakCut >= 38 ? 'High' : peakCut >= 22 ? 'Moderate' : 'Strained';

      simChart.data.datasets[1].data = sust;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.p === p && pr.m === m && pr.s === s));
      });
    }

    [inPassive, inMeps, inSolar].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inPassive.value = pr.p;
        inMeps.value = pr.m;
        inSolar.value = pr.s;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
