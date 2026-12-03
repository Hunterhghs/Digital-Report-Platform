/* Charts & Interactive Biosurveillance & Pathogen-Prevention Simulator (2026-120) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('bio-progress-bar');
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
       Figure 1: Verified Biosecurity, PPR & Local Manufacturing Benchmarks (%)
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-bio-benchmarks');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Low-Income Learning Poverty Post-COVID (WHO/World Bank)',
            'LIC & LMIC Share of Global $10.5B PPR Financing Gap',
            'Africa Union 2040 Local Vaccine Manufacturing Target (PAVM)',
            'Low-Income Learning Poverty Pre-COVID Baseline',
            'Unchecked AMR Max Annual Global GDP Drag by 2050 (World Bank)',
            'Africa Current Local Vaccine Manufacturing Share (Africa CDC)',
          ],
          datasets: [
            {
              label: 'Verified Share / Impact (%)',
              data: [70, 67, 60, 57, 3.8, 1.0],
              backgroundColor: ['#be123c', '#d97706', '#0f766e', '#64748b', '#e11d48', '#94a3b8'],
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
              backgroundColor: '#0c1718',
              padding: 10,
              cornerRadius: 8,
              callbacks: {
                label: function (ctx) { return ' ' + ctx.parsed.x + '%'; },
              },
            },
          },
          scales: {
            x: {
              min: 0,
              max: 78,
              grid: { color: 'rgba(12,23,24,0.06)' },
              ticks: { color: '#5d7173', callback: function (v) { return v + '%'; } },
            },
            y: {
              grid: { display: false },
              ticks: { color: '#0c1718', font: { weight: '500' } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2050 Biosecurity Dividend Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-bio-sim');
    if (!el2) return;

    var inWw = document.getElementById('in-ww');
    var inVax = document.getElementById('in-vax');
    var inAmr = document.getElementById('in-amr');
    var outWw = document.getElementById('out-ww');
    var outVax = document.getElementById('out-vax');
    var outAmr = document.getElementById('out-amr');
    var kCut = document.getElementById('k-cut');
    var kGdp = document.getElementById('k-gdp');
    var kBcr = document.getElementById('k-bcr');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      reactive: { w: 0, v: 1, a: 15 },
      core: { w: 8, v: 35, a: 65 },
      shield: { w: 12, v: 61, a: 90 },
    };

    var years = ['2025', '2028', '2031', '2034', '2037', '2040', '2043', '2046', '2050'];
    var offsets = [0, 3, 6, 9, 12, 15, 18, 21, 25];

    function runModel(wwDays, vaxPct, amrPct) {
      var nw = wwDays / 14;
      var nv = (vaxPct - 1) / 64;
      var na = amrPct / 100;
      // Reactive baseline: AMR ramps from 0.6% GDP drag in 2025 to 3.8% in 2050 + ~0.8% annualized pandemic tail risk
      var series = offsets.map(function (t) {
        var frac = t / 25;
        var amrBase = 0.6 + 3.2 * Math.pow(frac, 1.15);
        var pandBase = 0.8 + 0.35 * frac;
        var amrMitigated = amrBase * (1 - 0.72 * na * Math.min(1, 0.35 + 0.65 * frac));
        var pandMitigated = pandBase * (1 - (0.48 * nw + 0.36 * nv) * Math.min(1, 0.4 + 0.6 * frac));
        return Number((amrMitigated + pandMitigated).toFixed(2));
      });
      var composite = 0.36 * nw + 0.28 * nv + 0.36 * na;
      return { series: series, composite: composite };
    }

    var reactiveRef = runModel(0, 1, 15);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Biosecurity Shield Drag (% GDP / yr)',
            data: [],
            borderColor: '#14b8a6',
            backgroundColor: 'rgba(20, 184, 166, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.32,
            pointRadius: 3.5,
            pointBackgroundColor: '#5eead4',
          },
          {
            label: 'Reactive Status-Quo Expected Drag (% GDP / yr)',
            data: reactiveRef.series,
            borderColor: '#f43f5e',
            borderWidth: 2.3,
            borderDash: [5, 5],
            tension: 0.32,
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
              label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y.toFixed(2) + '% GDP'; },
            },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: {
            min: 0,
            max: 5.5,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8', callback: function (v) { return v.toFixed(1) + '%'; } },
          },
        },
      },
    });

    function sync() {
      var w = Number(inWw.value);
      var v = Number(inVax.value);
      var a = Number(inAmr.value);

      outWw.textContent = w + ' days';
      outVax.textContent = v + '%';
      outAmr.textContent = a + '%';

      var res = runModel(w, v, a);
      var endActive = res.series[res.series.length - 1];
      var endBase = reactiveRef.series[reactiveRef.series.length - 1];
      var savedPct = Math.max(0, endBase - endActive);
      var lossCut = Math.round((savedPct / endBase) * 100);
      // Illustrative asymmetric BCR scaling with early detection & AMR containment
      var bcr = Math.max(1, Math.round(6 + 26 * res.composite));
      var verdict = res.composite >= 0.72 ? 'Resilient Shield' : res.composite >= 0.42 ? 'Early-Warning Core' : 'Reactive Exposure';

      kCut.textContent = '-' + lossCut + '%';
      kGdp.textContent = '+' + savedPct.toFixed(2) + '%';
      kBcr.textContent = bcr + ':1';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.w === w && pr.v === v && pr.a === a));
      });
    }

    [inWw, inVax, inAmr].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inWw.value = pr.w;
        inVax.value = pr.v;
        inAmr.value = pr.a;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
