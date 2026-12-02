/* Charts & Interactive Multi-Pathway Clean Convergence Simulator (2026-107) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('pcec-progress-bar');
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
       Figure 1: Indexed Clean Convergence Technology Cost Learning Curves
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-learning-curves');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'line',
        data: {
          labels: ['2015', '2018', '2021', '2025', '2030 (Proj.)', '2035 (Proj.)'],
          datasets: [
            {
              label: 'Utility-Scale Solar PV',
              data: [100, 62, 41, 27, 20, 16],
              borderColor: '#3f6212',
              backgroundColor: 'rgba(63, 98, 18, 0.1)',
              borderWidth: 2.8,
              tension: 0.34,
              pointRadius: 3,
            },
            {
              label: 'Lithium-Ion Battery Storage',
              data: [100, 56, 38, 24, 17, 13],
              borderColor: '#ca8a04',
              backgroundColor: 'rgba(202, 138, 4, 0.1)',
              borderWidth: 2.8,
              tension: 0.34,
              pointRadius: 3,
            },
            {
              label: 'Electric 2-/3-Wheeler TCO',
              data: [100, 86, 72, 58, 46, 38],
              borderColor: '#0f766e',
              borderWidth: 2.4,
              tension: 0.34,
              pointRadius: 3,
            },
            {
              label: 'Fossil Thermal Baseline (Ref.)',
              data: [100, 104, 112, 108, 110, 114],
              borderColor: '#94a3b8',
              borderWidth: 2,
              borderDash: [5, 5],
              tension: 0.25,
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
              labels: { color: '#334155', usePointStyle: true, boxWidth: 8, padding: 12 },
            },
            tooltip: {
              backgroundColor: '#0c0f17',
              padding: 10,
              cornerRadius: 8,
              callbacks: { label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y + ' (2015=100)'; } },
            },
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: '#64748b' } },
            y: {
              min: 0,
              max: 125,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b' },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2050 Multi-Pathway Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-pcec-sim');
    if (!el2) return;

    var inPower = document.getElementById('in-power');
    var inInd = document.getElementById('in-ind');
    var inFin = document.getElementById('in-fin');
    var outPower = document.getElementById('out-power');
    var outInd = document.getElementById('out-ind');
    var outFin = document.getElementById('out-fin');
    var kIdx = document.getElementById('k-idx');
    var kShare = document.getElementById('k-share');
    var kDiv = document.getElementById('k-div');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      agrarian: { p: 65, i: 35, f: 65 },
      industrial: { p: 70, i: 65, f: 60 },
      balanced: { p: 90, i: 85, f: 85 },
    };

    var years = ['2025', '2030', '2035', '2040', '2045', '2050'];

    function runCurve(power, ind, fin) {
      var np = power / 100;
      var ni = ind / 100;
      var nf = fin / 100;
      var synergy = Math.pow(np * ni * nf, 1 / 3);
      var composite = 0.34 * np + 0.30 * ni + 0.26 * nf + 0.10 * synergy;
      var rate = 0.015 + 0.037 * composite;
      var series = years.map(function (_, idx) {
        var t = idx * 5;
        return Math.round(100 * Math.pow(1 + rate, t) * 10) / 10;
      });
      return { series: series, composite: composite };
    }

    var baselineRef = runCurve(22, 22, 22);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Multi-Pathway Clean Convergence (Index)',
            data: [],
            borderColor: '#84cc16',
            backgroundColor: 'rgba(132, 204, 22, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.34,
            pointRadius: 3,
            pointBackgroundColor: '#bef264',
          },
          {
            label: 'Legacy Fossil-Dependent Baseline (Index)',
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
      var p = Number(inPower.value);
      var i = Number(inInd.value);
      var f = Number(inFin.value);

      outPower.textContent = p + ' / 100';
      outInd.textContent = i + ' / 100';
      outFin.textContent = f + ' / 100';

      var res = runCurve(p, i, f);
      var endIdx = Math.round(res.series[5]);
      var cleanShare = Math.round(25 + 68 * res.composite);
      var dividend = (0.8 + 3.9 * res.composite).toFixed(1);
      var verdict = res.composite >= 0.72 ? 'Accelerated' : res.composite >= 0.48 ? 'Converging' : 'Carbon-Locked';

      kIdx.textContent = String(endIdx);
      kShare.textContent = cleanShare + '%';
      kDiv.textContent = dividend + '% GDP';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.p === p && pr.i === i && pr.f === f));
      });
    }

    [inPower, inInd, inFin].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inPower.value = pr.p;
        inInd.value = pr.i;
        inFin.value = pr.f;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
