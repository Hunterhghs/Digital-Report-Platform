/* Charts & Interactive Technological Parity Simulator (2026-102) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('tce-progress-bar');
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
       Figure 1: Four-Stage Technological Capability Ladder
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-ladder');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ['1. Factor Importer', '2. Efficiency Adapter', '3. Industrial Upgrader', '4. Frontier Innovator'],
          datasets: [
            { label: 'Digital Infra & Transfer (%)', data: [32, 58, 78, 94], backgroundColor: '#0369a1', borderRadius: 4 },
            { label: 'Technical Skills & Absorption (%)', data: [24, 52, 76, 92], backgroundColor: '#059669', borderRadius: 4 },
            { label: 'Domestic R&D & Innovation (%)', data: [10, 26, 56, 90], backgroundColor: '#6366f1', borderRadius: 4 },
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
       Figure 2: Interactive 25-Year Technological Parity Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-tce-sim');
    if (!el2) return;

    var inTrans = document.getElementById('in-transfer');
    var inSkills = document.getElementById('in-skills');
    var inRd = document.getElementById('in-rd');
    var outTrans = document.getElementById('out-transfer');
    var outSkills = document.getElementById('out-skills');
    var outRd = document.getElementById('out-rd');
    var kParity = document.getElementById('k-parity');
    var kClosed = document.getElementById('k-closed');
    var kStage = document.getElementById('k-stage');
    var kPace = document.getElementById('k-pace');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      stalled: { t: 25, s: 25, r: 20 },
      upgrader: { t: 60, s: 55, r: 50 },
      parity: { t: 90, s: 85, r: 85 },
    };

    var years = ['Yr 0', 'Yr 5', 'Yr 10', 'Yr 15', 'Yr 20', 'Yr 25'];

    function runCurve(trans, skills, rd) {
      var nt = trans / 100;
      var ns = skills / 100;
      var nr = rd / 100;
      // Early catch-up weighted toward transfer & skills; upper parity requires R&D
      var ceiling = Math.min(96, 28 + 22 * nt + 24 * ns + 26 * nr);
      var speed = 0.04 + 0.11 * (0.4 * nt + 0.35 * ns + 0.25 * nr);
      var series = years.map(function (_, idx) {
        var t = idx * 5;
        if (t === 0) return 22;
        var val = 22 + (ceiling - 22) * (1 - Math.exp(-speed * t));
        return Math.round(val * 10) / 10;
      });
      return series;
    }

    var stalledRef = runCurve(25, 25, 20);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Convergence Strategy (% of Frontier)',
            data: [],
            borderColor: '#38bdf8',
            backgroundColor: 'rgba(56, 189, 248, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.34,
            pointRadius: 3,
            pointBackgroundColor: '#7dd3fc',
          },
          {
            label: 'Stalled Technology Importer Baseline (% of Frontier)',
            data: stalledRef,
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
            callbacks: { label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y + '%'; } },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: {
            min: 15,
            max: 100,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8', callback: function (v) { return v + '%'; } },
          },
        },
      },
    });

    function sync() {
      var t = Number(inTrans.value);
      var s = Number(inSkills.value);
      var r = Number(inRd.value);

      outTrans.textContent = t + ' / 100';
      outSkills.textContent = s + ' / 100';
      outRd.textContent = r + ' / 100';

      var active = runCurve(t, s, r);
      var endParity = active[5];
      var gapClosed = Math.round(((endParity - 22) / (100 - 22)) * 100);
      var pace = Math.max(1, (endParity - 22) / Math.max(1, stalledRef[5] - 22));
      var stage = endParity >= 78 ? 'Frontier Peer' : endParity >= 56 ? 'Upgrader' : 'Importer';

      kParity.textContent = Math.round(endParity) + '%';
      kClosed.textContent = Math.max(0, gapClosed) + '%';
      kStage.textContent = stage;
      kPace.textContent = pace.toFixed(1) + '×';

      simChart.data.datasets[0].data = active;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.t === t && pr.s === s && pr.r === r));
      });
    }

    [inTrans, inSkills, inRd].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inTrans.value = pr.t;
        inSkills.value = pr.s;
        inRd.value = pr.r;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
