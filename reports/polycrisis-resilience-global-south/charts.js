/* Charts & Interactive Global South Polycrisis Resilience Simulator (2026-111) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('prgs-progress-bar');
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
       Figure 1: Single Hazard vs. Compound-Shock Cascade Disruption
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-cascades');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Food & Cold-Chain Disruption',
            'Energy & Fuel-Import Shock',
            'Sovereign Fiscal & Debt Squeeze',
            'Urban Heat & Labor Productivity',
          ],
          datasets: [
            {
              label: 'Isolated Single-Hazard Impact (% GDP eq.)',
              data: [1.4, 1.3, 1.1, 1.2],
              backgroundColor: '#94a3b8',
              borderRadius: 5,
              barPercentage: 0.72,
            },
            {
              label: 'Coupled Compound-Shock Cascade (% GDP eq.)',
              data: [3.6, 3.3, 3.1, 2.9],
              backgroundColor: '#0e4f6e',
              borderRadius: 5,
              barPercentage: 0.72,
            },
          ],
        },
        options: {
          indexAxis: 'y',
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
              callbacks: { label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.x.toFixed(1) + '% GDP'; } },
            },
          },
          scales: {
            x: {
              min: 0,
              max: 4.2,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v.toFixed(1) + '%'; } },
            },
            y: { grid: { display: false }, ticks: { color: '#0c0f17', font: { weight: '500' } } },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2050 Global South Resilience Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-prgs-sim');
    if (!el2) return;

    var inMesh = document.getElementById('in-mesh');
    var inDpi = document.getElementById('in-dpi');
    var inFiscal = document.getElementById('in-fiscal');
    var outMesh = document.getElementById('out-mesh');
    var outDpi = document.getElementById('out-dpi');
    var outFiscal = document.getElementById('out-fiscal');
    var kCut = document.getElementById('k-cut');
    var kRec = document.getElementById('k-rec');
    var kIdx = document.getElementById('k-idx');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      fragile: { m: 25, d: 25, f: 20 },
      buffers: { m: 65, d: 60, f: 55 },
      stack: { m: 90, d: 85, f: 85 },
    };

    var years = ['2025', '2030', '2035', '2040', '2045', '2050'];

    function runCurve(mesh, dpi, fiscal) {
      var nm = mesh / 100;
      var nd = dpi / 100;
      var nf = fiscal / 100;
      var composite = 0.38 * nm + 0.32 * nd + 0.30 * nf;
      // Recurring compound-shock drag shrinks sharply as modular resilience rises
      var netRate = 0.008 + 0.036 * composite;
      var series = years.map(function (_, idx) {
        var t = idx * 5;
        return Math.round(100 * Math.pow(1 + netRate, t) * 10) / 10;
      });
      return { series: series, composite: composite };
    }

    var fragileRef = runCurve(25, 25, 20);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Polycrisis-Resilient Stack (Welfare Index)',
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
            label: 'Fragile-Silo Cascade Baseline (Welfare Index)',
            data: fragileRef.series,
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
      var m = Number(inMesh.value);
      var d = Number(inDpi.value);
      var f = Number(inFiscal.value);

      outMesh.textContent = m + ' / 100';
      outDpi.textContent = d + ' / 100';
      outFiscal.textContent = f + ' / 100';

      var res = runCurve(m, d, f);
      var lossCut = Math.round(14 + 66 * res.composite);
      var recMonths = Math.max(3, Math.round(28 - 22 * res.composite));
      var endIdx = Math.round(res.series[5]);
      var verdict = res.composite >= 0.72 ? 'Cascade-Resilient' : res.composite >= 0.48 ? 'Buffered' : 'Cascade-Exposed';

      kCut.textContent = '-' + lossCut + '%';
      kRec.textContent = recMonths + ' mos';
      kIdx.textContent = String(endIdx);
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.m === m && pr.d === d && pr.f === f));
      });
    }

    [inMesh, inDpi, inFiscal].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inMesh.value = pr.m;
        inDpi.value = pr.d;
        inFiscal.value = pr.f;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
