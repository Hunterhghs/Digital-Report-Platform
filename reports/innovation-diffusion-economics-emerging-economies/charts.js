/* Charts & Interactive Emerging-Market S-Curve Diffusion Simulator (2026-110) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('idee-progress-bar');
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
       Figure 1: Years From 10% to 70% Adoption Across Technology Generations
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-diffusion-speed');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Fixed Landline Telephony (Historical)',
            'Centralized Thermal Grid Extension',
            'Personal Computers (Urban Households)',
            'Mobile Telephony (Cellular)',
            'Electric 2-/3-Wheelers (Leading Hubs)',
            'Interoperable Instant Payments (UPI / Pix)',
          ],
          datasets: [
            {
              label: 'Typical Years From 10% to 70% Adoption',
              data: [38, 32, 22, 11, 8, 6],
              backgroundColor: ['#94a3b8', '#94a3b8', '#64748b', '#4f46e5', '#be123c', '#9f1239'],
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
              callbacks: { label: function (ctx) { return ' ~' + ctx.parsed.x + ' years (10% to 70% adoption)'; } },
            },
          },
          scales: {
            x: {
              min: 0,
              max: 42,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v + ' yrs'; } },
            },
            y: { grid: { display: false }, ticks: { color: '#0c0f17', font: { weight: '500' } } },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2050 Logistic S-Curve Diffusion Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-idee-sim');
    if (!el2) return;

    var inPaygo = document.getElementById('in-paygo');
    var inStd = document.getElementById('in-std');
    var inLocal = document.getElementById('in-local');
    var outPaygo = document.getElementById('out-paygo');
    var outStd = document.getElementById('out-std');
    var outLocal = document.getElementById('out-local');
    var kHalf = document.getElementById('k-half');
    var kSat = document.getElementById('k-sat');
    var kGdp = document.getElementById('k-gdp');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      stalled: { p: 25, s: 25, l: 25 },
      reform: { p: 65, s: 60, l: 60 },
      hyper: { p: 90, s: 85, l: 85 },
    };

    var years = ['2025', '2028', '2031', '2034', '2037', '2040', '2043', '2046', '2050'];
    var offsets = [0, 3, 6, 9, 12, 15, 18, 21, 25];

    function runSCurve(paygo, std, local) {
      var np = paygo / 100;
      var ns = std / 100;
      var nl = local / 100;
      var composite = 0.38 * np + 0.32 * ns + 0.30 * nl;
      // Saturation ceiling K (42% to 96%), logistic growth rate r, and inflection midpoint t0
      var K = 42 + 54 * composite;
      var r = 0.12 + 0.24 * composite;
      var t0 = 18.5 - 11.5 * composite;
      var series = offsets.map(function (t) {
        var val = K / (1 + Math.exp(-r * (t - t0)));
        return Math.round(val * 10) / 10;
      });
      // Compute years until 50% total population adoption (if reachable)
      var yearsTo50 = null;
      if (K > 51) {
        yearsTo50 = Math.max(3, Math.round(t0 - Math.log(K / 50 - 1) / r));
      }
      return { series: series, composite: composite, K: K, yearsTo50: yearsTo50 };
    }

    var stalledRef = runSCurve(25, 25, 25);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Emerging-Market S-Curve (% Adoption)',
            data: [],
            borderColor: '#fb7185',
            backgroundColor: 'rgba(251, 113, 133, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.36,
            pointRadius: 3,
            pointBackgroundColor: '#fda4af',
          },
          {
            label: 'Stalled-Chasm Baseline (% Adoption)',
            data: stalledRef.series,
            borderColor: '#64748b',
            borderWidth: 2.2,
            borderDash: [5, 5],
            tension: 0.36,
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
            min: 0,
            max: 100,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8', callback: function (v) { return v + '%'; } },
          },
        },
      },
    });

    function sync() {
      var p = Number(inPaygo.value);
      var s = Number(inStd.value);
      var l = Number(inLocal.value);

      outPaygo.textContent = p + ' / 100';
      outStd.textContent = s + ' / 100';
      outLocal.textContent = l + ' / 100';

      var res = runSCurve(p, s, l);
      var endAdopt = Math.round(res.series[res.series.length - 1]);
      var gdpLift = (Math.max(0, (res.composite - stalledRef.composite) * 28)).toFixed(1);
      var verdict = res.composite >= 0.72 ? 'Hyper-Diffusion' : res.composite >= 0.48 ? 'Scaling S-Curve' : 'Stalled Chasm';

      kHalf.textContent = res.yearsTo50 ? (res.yearsTo50 + ' yrs') : '>25 yrs';
      kSat.textContent = endAdopt + '%';
      kGdp.textContent = '+' + gdpLift + '%';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.p === p && pr.s === s && pr.l === l));
      });
    }

    [inPaygo, inStd, inLocal].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inPaygo.value = pr.p;
        inStd.value = pr.s;
        inLocal.value = pr.l;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
