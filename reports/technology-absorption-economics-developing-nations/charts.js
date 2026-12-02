/* Charts & Interactive Developing-Nation Absorption Simulator (2026-108) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('taed-progress-bar');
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
       Figure 1: Extensive Access vs. Intensive Productive Integration
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-fat-margin');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Basic Connectivity & Mobile',
            'Digital Payments & Sales',
            'Business Admin & Accounting',
            'Inventory & Supply Planning',
            'Quality Control & Core Production',
          ],
          datasets: [
            {
              label: 'Extensive Access — Basic Tool Present (%)',
              data: [84, 68, 52, 39, 28],
              backgroundColor: '#c4b5fd',
              borderRadius: 5,
              barPercentage: 0.72,
            },
            {
              label: 'Intensive Integration — Core Workflow Use (%)',
              data: [48, 36, 21, 13, 8],
              backgroundColor: '#6d28d9',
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
              callbacks: { label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.x + '%'; } },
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
       Figure 2: Interactive 2025–2050 Absorption Capacity Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-taed-sim');
    if (!el2) return;

    var inSkills = document.getElementById('in-skills');
    var inInfra = document.getElementById('in-infra');
    var inAdapt = document.getElementById('in-adapt');
    var outSkills = document.getElementById('out-skills');
    var outInfra = document.getElementById('out-infra');
    var outAdapt = document.getElementById('out-adapt');
    var kTfp = document.getElementById('k-tfp');
    var kInt = document.getElementById('k-int');
    var kLift = document.getElementById('k-lift');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      import: { s: 25, i: 25, a: 25 },
      extension: { s: 65, i: 60, a: 55 },
      ecosystem: { s: 90, i: 85, a: 85 },
    };

    var years = ['2025', '2030', '2035', '2040', '2045', '2050'];

    function runCurve(skills, infra, adapt) {
      var ns = skills / 100;
      var ni = infra / 100;
      var na = adapt / 100;
      var synergy = Math.pow(ns * ni * na, 1 / 3);
      var composite = 0.36 * ns + 0.30 * ni + 0.24 * na + 0.10 * synergy;
      var rate = 0.011 + 0.036 * composite;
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
            label: 'Active Absorptive Convergence Path (TFP Index)',
            data: [],
            borderColor: '#a78bfa',
            backgroundColor: 'rgba(167, 139, 250, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.34,
            pointRadius: 3,
            pointBackgroundColor: '#c4b5fd',
          },
          {
            label: 'Hardware-Import-Only Baseline (TFP Index)',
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
      var s = Number(inSkills.value);
      var i = Number(inInfra.value);
      var a = Number(inAdapt.value);

      outSkills.textContent = s + ' / 100';
      outInfra.textContent = i + ' / 100';
      outAdapt.textContent = a + ' / 100';

      var res = runCurve(s, i, a);
      var endIdx = Math.round(res.series[5]);
      var baseEnd = baselineRef.series[5];
      var liftPct = Math.round(((res.series[5] - baseEnd) / baseEnd) * 100);
      var intShare = Math.round(14 + 62 * res.composite);
      var verdict = res.composite >= 0.72 ? 'Deep Absorption' : res.composite >= 0.48 ? 'Upgrading' : 'Absorption Stall';

      kTfp.textContent = String(endIdx);
      kInt.textContent = intShare + '%';
      kLift.textContent = (liftPct >= 0 ? '+' : '') + liftPct + '%';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.s === s && pr.i === i && pr.a === a));
      });
    }

    [inSkills, inInfra, inAdapt].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inSkills.value = pr.s;
        inInfra.value = pr.i;
        inAdapt.value = pr.a;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
