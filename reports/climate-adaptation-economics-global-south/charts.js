/* Charts & Interactive Global South Adaptation ROI Simulator (2026-109) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('cags-progress-bar');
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
       Figure 1: Indicative Benefit-Cost Ratios of Adaptation Investments
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-bcr');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Early Warning & Climate Services',
            'Mangrove & Coastal Protection',
            'Climate-Smart Dryland Agriculture',
            'Resilient Water & Sanitation',
            'Resilient Power & Transport Lifelines',
          ],
          datasets: [
            {
              label: 'Indicative Lifecycle Benefit–Cost Ratio (:1)',
              data: [9.0, 6.0, 5.2, 4.5, 4.0],
              backgroundColor: ['#c2410c', '#0f766e', '#ea580c', '#0d9488', '#d97706'],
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
              callbacks: { label: function (ctx) { return ' ~' + ctx.parsed.x.toFixed(1) + ':1 lifecycle return per $1 invested'; } },
            },
          },
          scales: {
            x: {
              min: 0,
              max: 10.5,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v + ':1'; } },
            },
            y: { grid: { display: false }, ticks: { color: '#0c0f17', font: { weight: '500' } } },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2050 Global South Adaptation Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-cags-sim');
    if (!el2) return;

    var inInv = document.getElementById('in-inv');
    var inLife = document.getElementById('in-life');
    var inPara = document.getElementById('in-para');
    var outInv = document.getElementById('out-inv');
    var outLife = document.getElementById('out-life');
    var outPara = document.getElementById('out-para');
    var kAvoid = document.getElementById('k-avoid');
    var kFiscal = document.getElementById('k-fiscal');
    var kGdp = document.getElementById('k-gdp');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      reactive: { v: 0.3, l: 25, p: 20 },
      lifeline: { v: 1.2, l: 65, p: 60 },
      proactive: { v: 2.1, l: 90, p: 85 },
    };

    var years = ['2025', '2030', '2035', '2040', '2045', '2050'];

    function runCurve(inv, life, para) {
      var nv = Math.min(1, inv / 2.2);
      var nl = life / 100;
      var np = para / 100;
      var composite = 0.36 * nv + 0.38 * nl + 0.26 * np;
      var rate = 0.014 + 0.032 * composite;
      var series = years.map(function (_, idx) {
        var t = idx * 5;
        return Math.round(100 * Math.pow(1 + rate, t) * 10) / 10;
      });
      return { series: series, composite: composite };
    }

    var reactiveRef = runCurve(0.3, 25, 20);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Proactive Adaptation Path (Protected Output Index)',
            data: [],
            borderColor: '#fb923c',
            backgroundColor: 'rgba(251, 146, 60, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.34,
            pointRadius: 3,
            pointBackgroundColor: '#fdba74',
          },
          {
            label: 'Reactive Disaster-Recovery Baseline (Index)',
            data: reactiveRef.series,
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
      var v = Number(inInv.value);
      var l = Number(inLife.value);
      var p = Number(inPara.value);

      outInv.textContent = v.toFixed(1) + '% GDP';
      outLife.textContent = l + ' / 100';
      outPara.textContent = p + ' / 100';

      var res = runCurve(v, l, p);
      var avoidPct = Math.round(18 + 64 * res.composite);
      var fiscalSave = (0.5 + 3.4 * res.composite).toFixed(1);
      var endGdp = Math.round(res.series[5]);
      var verdict = res.composite >= 0.72 ? 'High-Resilience' : res.composite >= 0.48 ? 'Protected' : 'Shock-Exposed';

      kAvoid.textContent = avoidPct + '%';
      kFiscal.textContent = fiscalSave + '% GDP';
      kGdp.textContent = String(endGdp);
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && Math.abs(pr.v - v) < 0.01 && pr.l === l && pr.p === p));
      });
    }

    [inInv, inLife, inPara].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inInv.value = pr.v;
        inLife.value = pr.l;
        inPara.value = pr.p;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
