/* Charts & Interactive Global South Digital Convergence Simulator (2026-105) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('ddgs-progress-bar');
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
       Figure 1: Mobile Internet Adoption vs. Usage Gap Across Regions
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-usage-gap');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Sub-Saharan Africa',
            'South Asia',
            'MENA (Developing)',
            'Latin America & Caribbean',
            'East Asia & Pacific',
            'Europe & N. America (Ref.)',
          ],
          datasets: [
            {
              label: 'Active Mobile Internet Users (%)',
              data: [27, 46, 58, 66, 69, 86],
              backgroundColor: '#1d4ed8',
              borderRadius: 4,
              barPercentage: 0.68,
            },
            {
              label: 'Usage Gap — Covered, Offline (%)',
              data: [59, 49, 36, 27, 27, 13],
              backgroundColor: '#0891b2',
              borderRadius: 4,
              barPercentage: 0.68,
            },
            {
              label: 'Coverage Gap — Uncovered (%)',
              data: [14, 5, 6, 7, 4, 1],
              backgroundColor: '#cbd5e1',
              borderRadius: 4,
              barPercentage: 0.68,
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
              callbacks: { label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.x + '%'; } },
            },
          },
          scales: {
            x: {
              stacked: true,
              min: 0,
              max: 100,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v + '%'; } },
            },
            y: {
              stacked: true,
              grid: { display: false },
              ticks: { color: '#0c0f17', font: { weight: '500' } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2050 Global South Digital Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-ddgs-sim');
    if (!el2) return;

    var inDpi = document.getElementById('in-dpi');
    var inUsage = document.getElementById('in-usage');
    var inAbsorb = document.getElementById('in-absorb');
    var outDpi = document.getElementById('out-dpi');
    var outUsage = document.getElementById('out-usage');
    var outAbsorb = document.getElementById('out-absorb');
    var kProd = document.getElementById('k-prod');
    var kSme = document.getElementById('k-sme');
    var kInc = document.getElementById('k-inc');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      coverage: { d: 25, u: 25, a: 25 },
      dpi: { d: 65, u: 60, a: 55 },
      leapfrog: { d: 90, u: 85, a: 85 },
    };

    var years = ['2025', '2030', '2035', '2040', '2045', '2050'];

    function runCurve(dpi, usage, absorb) {
      var nd = dpi / 100;
      var nu = usage / 100;
      var na = absorb / 100;
      // Complementarity bonus when infrastructure, usage, and firm absorption advance together
      var synergy = Math.pow(nd * nu * na, 1 / 3);
      var composite = 0.34 * nd + 0.30 * nu + 0.26 * na + 0.10 * synergy;
      var rate = 0.014 + 0.037 * composite;
      var series = years.map(function (_, idx) {
        var t = idx * 5;
        return Math.round(100 * Math.pow(1 + rate, t) * 10) / 10;
      });
      return { series: series, composite: composite };
    }

    var baselineRef = runCurve(25, 25, 25);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Global South Digital Convergence Path (Index)',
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
            label: 'Connectivity-Only Baseline (Index)',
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
      var d = Number(inDpi.value);
      var u = Number(inUsage.value);
      var a = Number(inAbsorb.value);

      outDpi.textContent = d + ' / 100';
      outUsage.textContent = u + ' / 100';
      outAbsorb.textContent = a + ' / 100';

      var res = runCurve(d, u, a);
      var endIdx = Math.round(res.series[5]);
      var smeLift = Math.round(6 + 34 * res.composite);
      var inclusion = Math.round(32 + 60 * res.composite);
      var verdict = res.composite >= 0.72 ? 'Digital Leapfrog' : res.composite >= 0.48 ? 'Converging' : 'Usage-Gap Stall';

      kProd.textContent = String(endIdx);
      kSme.textContent = '+' + smeLift + ' pp';
      kInc.textContent = inclusion + '%';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.d === d && pr.u === u && pr.a === a));
      });
    }

    [inDpi, inUsage, inAbsorb].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inDpi.value = pr.d;
        inUsage.value = pr.u;
        inAbsorb.value = pr.a;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
