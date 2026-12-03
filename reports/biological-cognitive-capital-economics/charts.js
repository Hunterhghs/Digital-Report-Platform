/* Charts & Interactive Biological & Cognitive Capital Simulator (2026-116) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('bcc-progress-bar');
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
       Figure 1: World Bank Nutrition Benefit-Cost Ratios ($ per $1 invested)
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-bcc-benchmarks');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Exclusive Breastfeeding Scale-Up ($231B Benefit)',
            'Child Stunting Prevention ($1.8T Benefit)',
            'Full Undernutrition Package ($2.4T Benefit)',
            'Low Birthweight Reduction ($139B Benefit)',
            'Maternal Anemia Reduction ($152B Benefit)',
            'Child Wasting Treatment & Prevention ($216B Benefit)',
            'Child Anemia Reduction ($90B Benefit)',
          ],
          datasets: [
            {
              label: 'Benefit-Cost Ratio ($ returned per $1 invested)',
              data: [44.4, 40.3, 23.0, 11.8, 9.5, 3.2, 2.6],
              backgroundColor: [
                '#15803d',
                '#16a34a',
                '#0f766e',
                '#0284c7',
                '#7c3aed',
                '#d97706',
                '#be185d',
              ],
              borderRadius: 6,
              barPercentage: 0.66,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0f1712',
              padding: 10,
              cornerRadius: 8,
              callbacks: {
                label: function (ctx) { return ' $' + ctx.parsed.x + ' returned per $1 invested'; },
              },
            },
          },
          scales: {
            x: {
              min: 0,
              max: 50,
              grid: { color: 'rgba(15,23,18,0.06)' },
              ticks: { color: '#5d6e64', callback: function (v) { return '$' + v; } },
            },
            y: {
              grid: { display: false },
              ticks: { color: '#0f1712', font: { weight: '500' } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2050 Biological & Cognitive Capital Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-bcc-sim');
    if (!el2) return;

    var inLead = document.getElementById('in-lead');
    var inNutr = document.getElementById('in-nutr');
    var inAir = document.getElementById('in-air');
    var outLead = document.getElementById('out-lead');
    var outNutr = document.getElementById('out-nutr');
    var outAir = document.getElementById('out-air');
    var kIq = document.getElementById('k-iq');
    var kEarn = document.getElementById('k-earn');
    var kIdx = document.getElementById('k-idx');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      status: { l: 20, n: 25, a: 20 },
      targeted: { l: 75, n: 70, a: 55 },
      shield: { l: 95, n: 90, a: 85 },
    };

    var years = ['2025', '2028', '2031', '2034', '2037', '2040', '2043', '2046', '2050'];
    var offsets = [0, 3, 6, 9, 12, 15, 18, 21, 25];

    function runModel(lead, nutr, air) {
      var nl = lead / 100;
      var nn = nutr / 100;
      var na = air / 100;
      var composite = 0.38 * nl + 0.34 * nn + 0.28 * na;
      // Average IQ points preserved per LMIC child (anchored to 5.9 pts lead + ~2.5 pts nutrition/air synergy)
      var iqSaved = (5.9 * nl + 1.8 * nn + 1.1 * na).toFixed(1);
      // Lifetime cohort earnings lift (%)
      var earnLift = (12.0 * nl + 7.5 * nn + 5.0 * na).toFixed(1);
      var annualRate = 0.006 + 0.022 * composite;
      var series = offsets.map(function (t) {
        var val = 100 * Math.pow(1 + annualRate, t);
        return Math.round(val * 10) / 10;
      });
      return { series: series, composite: composite, iqSaved: iqSaved, earnLift: earnLift };
    }

    var statusRef = runModel(20, 25, 20);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Biological & Cognitive Capital Index (2025 = 100)',
            data: [],
            borderColor: '#22c55e',
            backgroundColor: 'rgba(34, 197, 94, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.34,
            pointRadius: 3,
            pointBackgroundColor: '#86efac',
          },
          {
            label: 'Status-Quo Exposure Baseline (2025 = 100)',
            data: statusRef.series,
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
          legend: {
            position: 'top',
            align: 'start',
            labels: { color: '#cbd5e1', usePointStyle: true, boxWidth: 8, padding: 12 },
          },
          tooltip: {
            backgroundColor: '#1e293b',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y; },
            },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: {
            min: 95,
            max: 210,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8' },
          },
        },
      },
    });

    function sync() {
      var l = Number(inLead.value);
      var n = Number(inNutr.value);
      var a = Number(inAir.value);

      outLead.textContent = l + ' / 100';
      outNutr.textContent = n + ' / 100';
      outAir.textContent = a + ' / 100';

      var res = runModel(l, n, a);
      var endIdx = Math.round(res.series[res.series.length - 1]);
      var verdict = res.composite >= 0.75 ? 'Cognitive Shield' : res.composite >= 0.50 ? 'High-Return Gain' : 'Chronic Erosion';

      kIq.textContent = '+' + res.iqSaved + ' pts';
      kEarn.textContent = '+' + res.earnLift + '%';
      kIdx.textContent = String(endIdx);
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.l === l && pr.n === n && pr.a === a));
      });
    }

    [inLead, inNutr, inAir].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inLead.value = pr.l;
        inNutr.value = pr.n;
        inAir.value = pr.a;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
