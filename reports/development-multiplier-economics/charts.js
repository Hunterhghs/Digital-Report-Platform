/* Charts & Interactive Development Multiplier Simulator (2026-96) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('dme-progress-bar');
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
       Figure 1: 1st-Order Output vs. 2nd- and 3rd-Order Compounding Value
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-multipliers');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Digital Infrastructure & DPI',
            'Decentralized Clean Energy',
            'Clean Cooking & Water Access',
            'Foundational Health & Skills',
            'Narrow Single-Sector Subsidy',
          ],
          datasets: [
            { label: '1st-Order Direct Output', data: [1.0, 1.0, 1.0, 1.0, 1.0], backgroundColor: '#64748b', borderRadius: 3 },
            { label: '2nd-Order Sectoral Spillover', data: [1.5, 1.4, 1.3, 1.2, 0.25], backgroundColor: '#d97706', borderRadius: 3 },
            { label: '3rd-Order Institutional & Human-Capital', data: [1.4, 1.1, 1.2, 1.3, 0.1], backgroundColor: '#059669', borderRadius: 3 },
          ],
        },
        options: {
          indexAxis: 'y',
          plugins: {
            legend: { position: 'top', align: 'start', labels: { usePointStyle: true, boxWidth: 8, padding: 12 } },
            tooltip: {
              backgroundColor: '#0c0f17',
              padding: 10,
              cornerRadius: 8,
              callbacks: { label: function (ctx) { return ' ' + ctx.dataset.label + ': +' + ctx.parsed.x.toFixed(2) + '×'; } },
            },
          },
          scales: {
            x: {
              stacked: true,
              max: 4.5,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v + '×'; } },
            },
            y: { stacked: true, grid: { display: false }, ticks: { color: '#0c0f17', font: { weight: '500' } } },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 15-Year Development Multiplier Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-dme-sim');
    if (!el2) return;

    var inInvest = document.getElementById('in-invest');
    var inCoord = document.getElementById('in-coord');
    var inAbsorb = document.getElementById('in-absorb');
    var outInvest = document.getElementById('out-invest');
    var outCoord = document.getElementById('out-coord');
    var outAbsorb = document.getElementById('out-absorb');
    var kMult = document.getElementById('k-mult');
    var kSpill = document.getElementById('k-spill');
    var kIndex = document.getElementById('k-index');
    var kFiscal = document.getElementById('k-fiscal');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      siloed: { inv: 2.0, c: 20, a: 25 },
      partial: { inv: 2.0, c: 60, a: 55 },
      catalytic: { inv: 2.5, c: 90, a: 85 },
    };

    var years = ['Yr 0', 'Yr 3', 'Yr 6', 'Yr 9', 'Yr 12', 'Yr 15'];

    function runModel(inv, coord, absorb) {
      var nc = coord / 100;
      var na = absorb / 100;
      // Synergy multiplier rises nonlinearly when coordination and absorption align
      var totalMult = 1.15 + 2.75 * Math.pow(nc * na, 0.72);
      var series = years.map(function (_, idx) {
        var t = idx * 3;
        if (t === 0) return 100;
        // Spillovers compound over time with realistic lag
        var lag = 1 - Math.exp(-t / 7.5);
        var gain = inv * t * (0.45 + 0.55 * totalMult * lag);
        return Math.round((100 + gain) * 10) / 10;
      });
      return { series: series, mult: totalMult };
    }

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Coordinated Catalytic Portfolio (Welfare Index)',
            data: [],
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.16)',
            fill: true,
            borderWidth: 3,
            tension: 0.34,
            pointRadius: 3,
            pointBackgroundColor: '#fcd34d',
          },
          {
            label: 'Same Capital in Isolated Silos (Welfare Index)',
            data: [],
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
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8' },
          },
        },
      },
    });

    function sync() {
      var inv = Number(inInvest.value);
      var c = Number(inCoord.value);
      var a = Number(inAbsorb.value);

      outInvest.textContent = inv.toFixed(1) + '% GDP/yr';
      outCoord.textContent = c + ' / 100';
      outAbsorb.textContent = a + ' / 100';

      var active = runModel(inv, c, a);
      var siloed = runModel(inv, 20, 25);

      var spillShare = Math.round(((active.mult - 1) / active.mult) * 100);
      var fiscalTier = active.mult >= 2.8 ? 'High' : active.mult >= 1.9 ? 'Moderate' : 'Low';

      kMult.textContent = active.mult.toFixed(1) + '×';
      kSpill.textContent = spillShare + '%';
      kIndex.textContent = active.series[5].toFixed(0);
      kFiscal.textContent = fiscalTier;

      simChart.data.datasets[0].data = active.series;
      simChart.data.datasets[1].data = siloed.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle(
          'is-on',
          Boolean(pr && Math.abs(pr.inv - inv) < 0.01 && pr.c === c && pr.a === a),
        );
      });
    }

    [inInvest, inCoord, inAbsorb].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inInvest.value = pr.inv;
        inCoord.value = pr.c;
        inAbsorb.value = pr.a;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
