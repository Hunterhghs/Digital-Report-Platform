/* Charts & Interactive Clean Economic Convergence Simulator (2026-97) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('cec-progress-bar');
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
       Figure 1: Historical Fossil Path vs. Clean Convergence Tunneling
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-tunnel');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'line',
        data: {
          labels: ['$2k', '$5k', '$10k', '$15k', '$20k', '$30k', '$45k'],
          datasets: [
            {
              label: 'Historical Fossil-Industrial Path (t CO₂/cap)',
              data: [0.9, 3.2, 6.8, 9.6, 11.4, 12.2, 10.5],
              borderColor: '#94a3b8',
              borderWidth: 2.4,
              borderDash: [6, 4],
              tension: 0.35,
              pointRadius: 3,
            },
            {
              label: 'Clean Economic Convergence Trajectory (t CO₂/cap)',
              data: [0.8, 1.7, 2.5, 2.8, 2.6, 2.1, 1.4],
              borderColor: '#059669',
              backgroundColor: 'rgba(5, 150, 105, 0.14)',
              fill: true,
              borderWidth: 3,
              tension: 0.35,
              pointRadius: 3.5,
              pointBackgroundColor: '#059669',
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
              callbacks: { label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y + ' t'; } },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              title: { display: true, text: 'GDP per Capita (PPP, USD)', color: '#64748b' },
              ticks: { color: '#0c0f17' },
            },
            y: {
              min: 0,
              max: 14,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v + ' t'; } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2060 Clean Economic Convergence Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-cec-sim');
    if (!el2) return;

    var inTech = document.getElementById('in-tech');
    var inCap = document.getElementById('in-cap');
    var inInst = document.getElementById('in-inst');
    var outTech = document.getElementById('out-tech');
    var outCap = document.getElementById('out-cap');
    var outInst = document.getElementById('out-inst');
    var kIncome = document.getElementById('k-income');
    var kCo2 = document.getElementById('k-co2');
    var kImport = document.getElementById('k-import');
    var kStatus = document.getElementById('k-status');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      fossil: { t: 20, c: 35, i: 35 },
      moderate: { t: 60, c: 55, i: 55 },
      clean: { t: 90, c: 85, i: 85 },
    };

    var years = ['2025', '2030', '2035', '2040', '2045', '2050', '2055', '2060'];

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Developing-to-Advanced Income Ratio (%)',
            data: [],
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.16)',
            fill: true,
            borderWidth: 3,
            tension: 0.32,
            pointRadius: 3,
            pointBackgroundColor: '#34d399',
          },
          {
            label: 'Carbon Intensity per Unit GDP (2025 = 100)',
            data: [],
            borderColor: '#38bdf8',
            borderWidth: 2.2,
            borderDash: [5, 4],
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
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: {
            min: 0,
            max: 110,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8' },
          },
        },
      },
    });

    function sync() {
      var t = Number(inTech.value);
      var c = Number(inCap.value);
      var i = Number(inInst.value);

      outTech.textContent = t + ' / 100';
      outCap.textContent = c + ' / 100';
      outInst.textContent = i + ' / 100';

      var nt = t / 100;
      var nc = c / 100;
      var ni = i / 100;

      // Income ratio starts at 23% in 2025 and rises faster with capital, institutions, and clean tech
      var target2060 = Math.min(72, 32 + 16 * nc + 14 * ni + 12 * nt);
      // Carbon intensity starts at 100 in 2025 and declines steeply with clean tech diffusion
      var targetCI = Math.max(18, 92 - 64 * nt - 12 * nc);

      var incomeSeries = years.map(function (_, idx) {
        var f = idx / (years.length - 1);
        return Math.round((23 + (target2060 - 23) * Math.pow(f, 0.92)) * 10) / 10;
      });
      var ciSeries = years.map(function (_, idx) {
        var f = idx / (years.length - 1);
        return Math.round((100 - (100 - targetCI) * Math.pow(f, 0.88)) * 10) / 10;
      });

      var co2Avoided = Math.round(Math.max(5, Math.min(76, 10 + 58 * nt + 10 * ni)));
      var importSaved = (0.6 + 3.4 * nt * (0.5 + 0.5 * nc)).toFixed(1);
      var status = nt >= 0.7 && nc >= 0.65 ? 'Clean Convergence' : nt >= 0.45 ? 'Transitioning' : 'Carbon-Intensive';

      kIncome.textContent = Math.round(incomeSeries[7]) + '%';
      kCo2.textContent = '−' + co2Avoided + '%';
      kImport.textContent = importSaved + '% GDP';
      kStatus.textContent = status;

      simChart.data.datasets[0].data = incomeSeries;
      simChart.data.datasets[1].data = ciSeries;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.t === t && pr.c === c && pr.i === i));
      });
    }

    [inTech, inCap, inInst].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inTech.value = pr.t;
        inCap.value = pr.c;
        inInst.value = pr.i;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
