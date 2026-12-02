/* Charts & Interactive Century Cooling Deployment Simulator (2026-106) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('caec-progress-bar');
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
       Figure 1: Annual Cooling Electricity Intensity by Technology Tier
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-cooling-tiers');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Passive Cool Roof + Shading Only',
            'Passive + Brushless DC Fans',
            'Passive + Super-Efficient Inverter AC',
            'Standard Mid-Efficiency AC',
            'Legacy Fixed-Speed AC (No Passive)',
          ],
          datasets: [
            {
              label: 'Annual Cooling Electricity (kWh / household / yr)',
              data: [0, 210, 820, 1750, 2650],
              backgroundColor: ['#0f766e', '#14b8a6', '#0d9488', '#f59e0b', '#ea580c'],
              borderRadius: 6,
              barPercentage: 0.64,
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
              callbacks: { label: function (ctx) { return ' ~' + ctx.parsed.x.toLocaleString() + ' kWh / year'; } },
            },
          },
          scales: {
            x: {
              min: 0,
              max: 3000,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v.toLocaleString() + ' kWh'; } },
            },
            y: { grid: { display: false }, ticks: { color: '#0c0f17', font: { weight: '500' } } },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2100 Century Cooling Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-caec-sim');
    if (!el2) return;

    var inPassive = document.getElementById('in-passive');
    var inCold = document.getElementById('in-cold');
    var inEff = document.getElementById('in-eff');
    var outPassive = document.getElementById('out-passive');
    var outCold = document.getElementById('out-cold');
    var outEff = document.getElementById('out-eff');
    var kAccess = document.getElementById('k-access');
    var kLabor = document.getElementById('k-labor');
    var kFood = document.getElementById('k-food');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      legacy: { p: 20, c: 25, e: 25 },
      meps: { p: 65, c: 60, e: 60 },
      stack: { p: 90, c: 90, e: 85 },
    };

    var years = ['2025', '2040', '2055', '2070', '2085', '2100'];

    function runCurve(passive, cold, eff) {
      var np = passive / 100;
      var nc = cold / 100;
      var ne = eff / 100;
      var composite = 0.36 * np + 0.32 * nc + 0.32 * ne;
      // Under rising century heat exposure, low protection erodes index below 100; high clean stack expands resilience
      var series = years.map(function (_, idx) {
        var frac = idx / 5;
        var heatDrag = 18 * Math.pow(frac, 1.25);
        var protectionLift = 62 * composite * Math.pow(frac, 0.92);
        return Math.round((100 - heatDrag + protectionLift) * 10) / 10;
      });
      return { series: series, composite: composite, np: np, nc: nc, ne: ne };
    }

    var legacyRef = runCurve(20, 25, 25);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Clean Cooling Stack (Protection Index)',
            data: [],
            borderColor: '#14b8a6',
            backgroundColor: 'rgba(20, 184, 166, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.34,
            pointRadius: 3,
            pointBackgroundColor: '#5eead4',
          },
          {
            label: 'Unmitigated Heat & Legacy-AC Baseline',
            data: legacyRef.series,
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
            min: 80,
            max: 155,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8' },
          },
        },
      },
    });

    function sync() {
      var p = Number(inPassive.value);
      var c = Number(inCold.value);
      var e = Number(inEff.value);

      outPassive.textContent = p + ' / 100';
      outCold.textContent = c + ' / 100';
      outEff.textContent = e + ' / 100';

      var res = runCurve(p, c, e);
      var accessPct = Math.round(35 + 61 * res.composite);
      var laborPct = Math.round(22 + 64 * (0.5 * res.np + 0.5 * res.ne));
      var foodCut = Math.round(12 + 43 * res.nc);
      var verdict = (res.np >= 0.7 && res.ne >= 0.7) ? 'Grid-Stable' : res.composite >= 0.5 ? 'Managed Peak' : 'Peak Overload';

      kAccess.textContent = accessPct + '%';
      kLabor.textContent = laborPct + '%';
      kFood.textContent = '-' + foodCut + '%';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.p === p && pr.c === c && pr.e === e));
      });
    }

    [inPassive, inCold, inEff].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inPassive.value = pr.p;
        inCold.value = pr.c;
        inEff.value = pr.e;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
