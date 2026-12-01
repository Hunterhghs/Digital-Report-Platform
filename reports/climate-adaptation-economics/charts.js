/* Charts & Interactive Adaptation Return Model — Climate Adaptation Economics (2026-93) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('cae-progress-bar');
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
       Figure 1: Empirical Benefit-Cost Ratios Across Five Domains
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-bcr');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Early Warning & Climate Info',
            'Water & Watershed Management',
            'Agricultural Adaptation & Storage',
            'Resilient Power & Transport Infra',
            'Passive Cooling & Urban Resilience',
          ],
          datasets: [
            {
              label: 'Midpoint Benefit-Cost Ratio ($ returned per $1 invested)',
              data: [9.0, 5.2, 4.6, 4.0, 3.8],
              backgroundColor: ['#047857', '#059669', '#10b981', '#0d9488', '#d97706'],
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
              backgroundColor: '#0c0f17',
              padding: 10,
              cornerRadius: 8,
              callbacks: { label: function (ctx) { return ' ~' + ctx.parsed.x.toFixed(1) + ':1 return ($' + ctx.parsed.x.toFixed(1) + ' per $1)'; } },
            },
          },
          scales: {
            x: {
              min: 0,
              max: 10,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v + ':1'; } },
            },
            y: { grid: { display: false }, ticks: { color: '#0c0f17', font: { weight: '500' } } },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 20-Year Adaptation Return Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-return');
    if (!el2) return;

    var inInvest = document.getElementById('in-invest');
    var inRate = document.getElementById('in-rate');
    var inHazard = document.getElementById('in-hazard');
    var outInvest = document.getElementById('out-invest');
    var outRate = document.getElementById('out-rate');
    var outHazard = document.getElementById('out-hazard');
    var kBcr = document.getElementById('k-bcr');
    var kAvoid = document.getElementById('k-avoid');
    var kPayback = document.getElementById('k-payback');
    var kProd = document.getElementById('k-prod');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      delayed: { inv: 0.6, rate: 10.0, haz: 70 },
      moderate: { inv: 1.2, rate: 5.5, haz: 65 },
      concessional: { inv: 1.8, rate: 2.5, haz: 70 },
    };

    var years = [];
    for (var y = 0; y <= 20; y += 2) years.push('Yr ' + y);

    var returnChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Unadapted Cumulative Climate Damages (% GDP)',
            data: [],
            borderColor: '#f59e0b',
            borderWidth: 2.4,
            borderDash: [6, 4],
            tension: 0.3,
            pointRadius: 2.5,
          },
          {
            label: 'Adapted Total Economic Burden: Investment + Residual (% GDP)',
            data: [],
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.16)',
            fill: true,
            borderWidth: 3,
            tension: 0.3,
            pointRadius: 3,
            pointBackgroundColor: '#34d399',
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
            callbacks: { label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y.toFixed(1) + '% GDP'; } },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: {
            min: 0,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8', callback: function (v) { return v + '%'; } },
          },
        },
      },
    });

    function sync() {
      var inv = Number(inInvest.value);
      var rate = Number(inRate.value);
      var haz = Number(inHazard.value);

      outInvest.textContent = inv.toFixed(1) + '% GDP/yr';
      outRate.textContent = rate.toFixed(1) + '%';
      outHazard.textContent = haz + ' / 100';

      // Annual hazard damage rises nonlinearly with warming over 20 years
      var baseAnnual = 0.65 + (haz / 100) * 2.15;
      // Protection effectiveness exhibits diminishing returns with investment
      var protectFrac = Math.min(0.76, 1 - Math.exp(-0.78 * inv));
      // Financing multiplier from cost of capital
      var finMult = 1 + (rate / 100) * 3.8;

      var unadapted = [];
      var adapted = [];
      var cumUn = 0;
      var cumAd = 0;
      var cumInvCost = 0;
      var payback = null;

      for (var t = 0; t <= 20; t++) {
        if (t > 0) {
          var annualDmg = baseAnnual * (1 + 0.045 * t);
          // Front-loaded capital investment tapers slightly after Year 10
          var annualInv = (t <= 10 ? inv : inv * 0.55) * finMult;
          // Ramp-in of protection effectiveness over first 4 years
          var ramp = Math.min(1, t / 4);
          var residual = annualDmg * (1 - protectFrac * ramp);

          cumUn += annualDmg;
          cumInvCost += annualInv;
          cumAd += annualInv + residual;

          if (payback === null && t >= 2 && cumAd < cumUn) {
            payback = t;
          }
        }
        if (t % 2 === 0) {
          unadapted.push(Math.round(cumUn * 10) / 10);
          adapted.push(Math.round(cumAd * 10) / 10);
        }
      }

      var avoided = Math.max(0, cumUn - (cumAd - cumInvCost));
      var bcr = cumInvCost > 0 ? avoided / cumInvCost : 0;
      var prodProtected = Math.round(protectFrac * 100);

      kBcr.textContent = bcr.toFixed(1) + ':1';
      kAvoid.textContent = avoided.toFixed(1) + '%';
      kPayback.textContent = payback !== null ? 'Year ' + payback : '>20 yrs';
      kProd.textContent = prodProtected + '%';

      returnChart.data.datasets[0].data = unadapted;
      returnChart.data.datasets[1].data = adapted;
      returnChart.update('none');

      presetBtns.forEach(function (btn) {
        var p = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle(
          'is-on',
          Boolean(p && Math.abs(p.inv - inv) < 0.01 && Math.abs(p.rate - rate) < 0.01 && p.haz === haz),
        );
      });
    }

    [inInvest, inRate, inHazard].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = PRESETS[btn.getAttribute('data-preset')];
        if (!p) return;
        inInvest.value = p.inv;
        inRate.value = p.rate;
        inHazard.value = p.haz;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
