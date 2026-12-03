/* Charts & Interactive Urban Upgrading & Municipal Tax-Base Simulator (2026-123) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('mhsu-progress-bar');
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
       Figure 1: Verified Urbanization, Modular & Upgrading Benchmarks (%)
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-mhsu-benchmarks');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Share of Global Population Living in Cities (World Bank 2025)',
            'Max Schedule Acceleration via Modular Construction (McKinsey)',
            'Steel Material Cut via Modular Design-to-Value (McKinsey)',
            'Max Expected Schooling Years Lift From Slum Upgrading (IIED)',
            'Max National GDP/Capita Lift From Slum Upgrading (Habitat/IIED)',
            'Max Life-Expectancy Lift (+2.4 Yrs) From Upgrading (IIED)',
            'South Asia GDP Drain From Inadequate Sanitation (World Bank)',
          ],
          datasets: [
            {
              label: 'Verified Benchmark (%)',
              data: [58, 50, 30, 28, 10.5, 4.0, 4.0],
              backgroundColor: [
                '#0369a1',
                '#9a3412',
                '#c2410c',
                '#0d9488',
                '#15803d',
                '#6d28d9',
                '#dc2626',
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
              backgroundColor: '#161210',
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
              max: 65,
              grid: { color: 'rgba(22,18,16,0.06)' },
              ticks: { color: '#6e635c', callback: function (v) { return v + '%'; } },
            },
            y: {
              grid: { display: false },
              ticks: { color: '#161210', font: { weight: '500' } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2050 Urban Growth & Tax-Base Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-mhsu-sim');
    if (!el2) return;

    var inTitle = document.getElementById('in-title');
    var inMod = document.getElementById('in-mod');
    var inWash = document.getElementById('in-wash');
    var outTitle = document.getElementById('out-title');
    var outMod = document.getElementById('out-mod');
    var outWash = document.getElementById('out-wash');
    var kGdp = document.getElementById('k-gdp');
    var kTax = document.getElementById('k-tax');
    var kEdu = document.getElementById('k-edu');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      drift: { t: 20, m: 20, w: 25 },
      core: { t: 70, m: 55, w: 70 },
      engine: { t: 90, m: 85, w: 90 },
    };

    var years = ['2025', '2028', '2031', '2034', '2037', '2040', '2043', '2046', '2050'];
    var offsets = [0, 3, 6, 9, 12, 15, 18, 21, 25];

    function runModel(title, mod, wash) {
      var nt = title / 100;
      var nm = mod / 100;
      var nw = wash / 100;
      var synergy = Math.pow(nt * nm * nw, 1 / 3);
      var composite = 0.36 * nt + 0.30 * nm + 0.34 * nw;
      // Anchored to Habitat/IIED up to +10.5% GDP lift and +28% schooling lift
      var gdpLift = (10.5 * (0.65 * composite + 0.35 * synergy)).toFixed(1);
      var eduLift = Math.round(28 * (0.55 * nw + 0.45 * nt));
      var taxGrowth = Math.round(15 + 145 * (0.55 * nt + 0.25 * nm + 0.20 * nw));
      var annualRate = 0.008 + 0.025 * composite + 0.008 * synergy;
      var series = offsets.map(function (t) {
        var val = 100 * Math.pow(1 + annualRate, t);
        return Math.round(val * 10) / 10;
      });
      return { series: series, composite: composite, gdpLift: gdpLift, eduLift: eduLift, taxGrowth: taxGrowth };
    }

    var driftRef = runModel(20, 20, 25);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Urban Upgrading & Fiscal Index (2025 = 100)',
            data: [],
            borderColor: '#ea580c',
            backgroundColor: 'rgba(234, 88, 12, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.34,
            pointRadius: 3.5,
            pointBackgroundColor: '#fdba74',
          },
          {
            label: 'Informal-Drift Baseline (2025 = 100)',
            data: driftRef.series,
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
            max: 270,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8' },
          },
        },
      },
    });

    function sync() {
      var t = Number(inTitle.value);
      var m = Number(inMod.value);
      var w = Number(inWash.value);

      outTitle.textContent = t + ' / 100';
      outMod.textContent = m + ' / 100';
      outWash.textContent = w + ' / 100';

      var res = runModel(t, m, w);
      var verdict = res.composite >= 0.74 ? 'Urban Growth Engine' : res.composite >= 0.48 ? 'Formalizing Core' : 'Informal Drift';

      kGdp.textContent = '+' + res.gdpLift + '%';
      kTax.textContent = '+' + res.taxGrowth + '%';
      kEdu.textContent = '+' + res.eduLift + '%';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.t === t && pr.m === m && pr.w === w));
      });
    }

    [inTitle, inMod, inWash].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inTitle.value = pr.t;
        inMod.value = pr.m;
        inWash.value = pr.w;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
