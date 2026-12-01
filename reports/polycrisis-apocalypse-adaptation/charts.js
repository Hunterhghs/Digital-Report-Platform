/* Charts & Interactive Systemic Continuity Stress-Test Lab (2026-92) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('paa-progress-bar');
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
       Figure 1: 7-Vector Compound Stress Radar
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-vectors');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'radar',
        data: {
          labels: [
            'Climate',
            'Ecology',
            'Resources',
            'Geopolitics',
            'Economy',
            'Demographics',
            'Infrastructure',
          ],
          datasets: [
            {
              label: 'Compound Polycrisis Cascade',
              data: [90, 82, 86, 84, 88, 72, 92],
              borderColor: '#e11d48',
              backgroundColor: 'rgba(225, 29, 72, 0.16)',
              borderWidth: 2.5,
              pointBackgroundColor: '#e11d48',
              pointRadius: 3.5,
            },
            {
              label: 'Conventional Single-Hazard Planning',
              data: [55, 35, 40, 38, 52, 42, 48],
              borderColor: '#64748b',
              backgroundColor: 'rgba(100, 116, 139, 0.12)',
              borderWidth: 2,
              borderDash: [5, 4],
              pointBackgroundColor: '#64748b',
              pointRadius: 2.5,
            },
          ],
        },
        options: {
          plugins: {
            legend: { position: 'top', align: 'start', labels: { usePointStyle: true, boxWidth: 8, padding: 14 } },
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
       Figure 2: Interactive Systemic Continuity Stress-Test Lab
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-continuity');
    if (el2) {
      var inFood = document.getElementById('in-food');
      var inRed = document.getElementById('in-redundancy');
      var inVuln = document.getElementById('in-vuln');
      var outFood = document.getElementById('out-food');
      var outRed = document.getElementById('out-redundancy');
      var outVuln = document.getElementById('out-vuln');
      var kFloor = document.getElementById('k-floor');
      var kFloorSub = document.getElementById('k-floor-sub');
      var kRecov = document.getElementById('k-recov');
      var kRisk = document.getElementById('k-risk');
      var kStatus = document.getElementById('k-status');
      var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

      var PRESETS = {
        centralized: { f: 20, r: 20, v: 20 },
        partial: { f: 55, r: 50, v: 50 },
        adapted: { f: 85, r: 85, v: 85 },
      };

      var months = ['M0', 'M3', 'M6', 'M9', 'M12', 'M18', 'M24', 'M30', 'M36'];

      function simulate(food, red, vuln) {
        var score = (0.40 * food + 0.35 * red + 0.25 * vuln) / 100;
        // Drop depth at peak shock (M12) shrinks dramatically with high anticipatory adaptation
        var maxDrop = 66 - 46 * score;
        var recoveryRate = 0.25 + 0.68 * score;

        var raw = [
          96,
          95,
          94,
          94 - maxDrop * 0.72,
          94 - maxDrop,
          94 - maxDrop * (1 - 0.32 * recoveryRate),
          94 - maxDrop * (1 - 0.62 * recoveryRate),
          94 - maxDrop * (1 - 0.82 * recoveryRate),
          Math.min(96, 94 - maxDrop * (1 - 0.94 * recoveryRate)),
        ];
        var series = raw.map(function (v) { return Math.round(Math.max(18, v) * 10) / 10; });
        var minVal = Math.min.apply(null, series);
        var endVal = series[series.length - 1];
        var riskCut = Math.round(Math.max(0, Math.min(82, (score - 0.15) * 95)));

        return { series: series, minVal: minVal, endVal: endVal, riskCut: riskCut };
      }

      var baseline = simulate(20, 20, 20);
      var floorLine = months.map(function () { return 55; });

      var contChart = new Chart(el2.getContext('2d'), {
        type: 'line',
        data: {
          labels: months,
          datasets: [
            {
              label: 'Active Adaptation Profile (%)',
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
              label: 'Unprepared Centralized Baseline (%)',
              data: baseline.series,
              borderColor: '#f43f5e',
              borderWidth: 2,
              borderDash: [5, 5],
              tension: 0.32,
              pointRadius: 0,
            },
            {
              label: 'Critical Continuity Floor (55%)',
              data: floorLine,
              borderColor: '#fbbf24',
              borderWidth: 1.5,
              borderDash: [3, 4],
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
              min: 10,
              max: 100,
              grid: { color: 'rgba(255,255,255,0.08)' },
              ticks: { color: '#94a3b8', callback: function (v) { return v + '%'; } },
            },
          },
        },
      });

      function sync() {
        var f = Number(inFood.value);
        var r = Number(inRed.value);
        var v = Number(inVuln.value);
        outFood.textContent = f + ' / 100';
        outRed.textContent = r + ' / 100';
        outVuln.textContent = v + ' / 100';

        var res = simulate(f, r, v);
        var holds = res.minVal >= 55;

        kFloor.textContent = Math.round(res.minVal) + '%';
        kFloorSub.textContent = holds ? 'Holds above 55% floor' : 'Breaches 55% floor';
        kRecov.textContent = Math.round(res.endVal) + '%';
        kRisk.textContent = '−' + res.riskCut + '%';
        kStatus.textContent = res.minVal >= 68 ? 'Resilient' : holds ? 'Continuity' : 'Breakdown';

        contChart.data.datasets[0].data = res.series;
        contChart.data.datasets[0].borderColor = holds ? '#10b981' : '#f59e0b';
        contChart.data.datasets[0].backgroundColor = holds ? 'rgba(16, 185, 129, 0.16)' : 'rgba(245, 158, 11, 0.16)';
        contChart.update('none');

        presetBtns.forEach(function (btn) {
          var p = PRESETS[btn.getAttribute('data-preset')];
          btn.classList.toggle('is-on', Boolean(p && p.f === f && p.r === r && p.v === v));
        });
      }

      [inFood, inRed, inVuln].forEach(function (el) { el.addEventListener('input', sync); });
      presetBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var p = PRESETS[btn.getAttribute('data-preset')];
          if (!p) return;
          inFood.value = p.f;
          inRed.value = p.r;
          inVuln.value = p.v;
          sync();
        });
      });

      sync();
    }

    /* -------------------------------------------------------------------
       Figure 3: Anticipatory vs. Reactive Effectiveness
       ------------------------------------------------------------------- */
    var el3 = document.getElementById('chart-leverage');
    if (el3) {
      new Chart(el3.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Decentralized Food & Energy Continuity',
            'Baseline Human Vulnerability Reduction',
            'Technological & Grid Redundancy',
            'Pre-Agreed Institutional Continuity',
            'Post-Shock Emergency Relief Alone',
          ],
          datasets: [
            {
              label: 'Severity Reduction Effectiveness (0–100)',
              data: [92, 88, 84, 79, 34],
              backgroundColor: ['#059669', '#10b981', '#e11d48', '#f59e0b', '#94a3b8'],
              borderRadius: 6,
              barPercentage: 0.68,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          plugins: {
            legend: { display: false },
            tooltip: { backgroundColor: '#0c0f17', padding: 10, cornerRadius: 8 },
          },
          scales: {
            x: { min: 0, max: 100, grid: { color: 'rgba(12,15,23,0.06)' }, ticks: { color: '#64748b' } },
            y: { grid: { display: false }, ticks: { color: '#0c0f17', font: { weight: '500' } } },
          },
        },
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
