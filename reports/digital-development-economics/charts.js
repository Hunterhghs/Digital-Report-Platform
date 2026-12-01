/* Charts & Interactive Digital Development Multiplier Lab (2026-91) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('dde-progress-bar');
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
       Figure 1: Connected vs. Usage Gap vs. Coverage Gap (Stacked Bar)
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-usage-gap');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ['Sub-Saharan Africa', 'South Asia', 'MENA', 'Latin America', 'East Asia & Pacific'],
          datasets: [
            {
              label: 'Active Mobile Internet Users (%)',
              data: [27, 45, 62, 69, 73],
              backgroundColor: '#0d9488',
              borderRadius: 4,
            },
            {
              label: 'Usage Gap (Covered, Not Using %)',
              data: [59, 51, 34, 26, 25],
              backgroundColor: '#f59e0b',
              borderRadius: 4,
            },
            {
              label: 'Coverage Gap (No Signal %)',
              data: [14, 4, 4, 5, 2],
              backgroundColor: '#e11d48',
              borderRadius: 4,
            },
          ],
        },
        options: {
          plugins: {
            legend: { position: 'top', align: 'start', labels: { usePointStyle: true, boxWidth: 8, padding: 14 } },
            tooltip: {
              backgroundColor: '#0c0f17',
              padding: 10,
              cornerRadius: 8,
              callbacks: { label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y + '%'; } },
            },
          },
          scales: {
            x: { stacked: true, grid: { display: false }, ticks: { color: '#0c0f17' } },
            y: {
              stacked: true,
              max: 100,
              grid: { color: 'rgba(12,15,23,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v + '%'; } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive Digital Development Multiplier Lab
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-multiplier');
    if (el2) {
      var inAfford = document.getElementById('in-afford');
      var inDpi = document.getElementById('in-dpi');
      var inSkills = document.getElementById('in-skills');
      var outAfford = document.getElementById('out-afford');
      var outDpi = document.getElementById('out-dpi');
      var outSkills = document.getElementById('out-skills');
      var kGdp = document.getElementById('k-gdp');
      var kCost = document.getElementById('k-cost');
      var kMult = document.getElementById('k-mult');
      var kTier = document.getElementById('k-tier');
      var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

      var PRESETS = {
        hardware: { a: 30, d: 20, s: 20 },
        balanced: { a: 60, d: 55, s: 50 },
        dpi: { a: 85, d: 90, s: 85 },
      };

      var labChart = new Chart(el2.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ['Direct ICT', 'Human Capital', 'Financial Inclusion', 'Market Access', 'Institutional Cap.'],
          datasets: [
            {
              label: '10-Year GDP/Capita Contribution (pp)',
              data: [0, 0, 0, 0, 0],
              backgroundColor: ['#64748b', '#14b8a6', '#818cf8', '#2dd4bf', '#6366f1'],
              borderRadius: 6,
              barPercentage: 0.65,
            },
          ],
        },
        options: {
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#1e293b',
              padding: 10,
              cornerRadius: 8,
              callbacks: { label: function (ctx) { return ' +' + ctx.parsed.y.toFixed(2) + ' percentage points'; } },
            },
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: '#cbd5e1', font: { size: 11 } } },
            y: {
              min: 0,
              max: 4.5,
              grid: { color: 'rgba(255,255,255,0.08)' },
              ticks: { color: '#94a3b8', callback: function (v) { return '+' + v + '%'; } },
            },
          },
        },
      });

      function syncLab() {
        var a = Number(inAfford.value);
        var d = Number(inDpi.value);
        var s = Number(inSkills.value);
        outAfford.textContent = a + ' / 100';
        outDpi.textContent = d + ' / 100';
        outSkills.textContent = s + ' / 100';

        var na = a / 100;
        var nd = d / 100;
        var ns = s / 100;

        var direct = 0.6 + 1.1 * na;
        var human = 0.25 + 2.1 * ns * (0.45 + 0.55 * na);
        var fin = 0.2 + 2.5 * nd * (0.4 + 0.6 * na);
        var market = 0.3 + 2.3 * (0.5 * na + 0.5 * ns) * (0.5 + 0.5 * nd);
        var inst = 0.15 + 1.9 * nd * (0.4 + 0.6 * ns);

        var total = direct + human + fin + market + inst;
        var mult = total / direct;
        var costDrop = Math.round(12 + 32 * nd + 22 * na + 14 * ns);
        var avg = (a + d + s) / 3;

        kGdp.textContent = '+' + total.toFixed(1) + '%';
        kCost.textContent = '−' + Math.min(82, costDrop) + '%';
        kMult.textContent = mult.toFixed(1) + '×';
        kTier.textContent = avg >= 75 ? 'Broad' : avg >= 45 ? 'Growing' : 'Enclave';

        labChart.data.datasets[0].data = [direct, human, fin, market, inst];
        labChart.update('none');

        presetBtns.forEach(function (btn) {
          var p = PRESETS[btn.getAttribute('data-preset')];
          btn.classList.toggle('is-on', Boolean(p && p.a === a && p.d === d && p.s === s));
        });
      }

      [inAfford, inDpi, inSkills].forEach(function (el) { el.addEventListener('input', syncLab); });
      presetBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var p = PRESETS[btn.getAttribute('data-preset')];
          if (!p) return;
          inAfford.value = p.a;
          inDpi.value = p.d;
          inSkills.value = p.s;
          syncLab();
        });
      });

      syncLab();
    }

    /* -------------------------------------------------------------------
       Figure 3: Transaction Cost Compression
       ------------------------------------------------------------------- */
    var el3 = document.getElementById('chart-compression');
    if (el3) {
      new Chart(el3.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'KYC & Account Onboarding',
            'Domestic Retail Payments',
            'Cross-Border Remittances',
            'Public Transfer Delivery',
            'Rural Market Price Search',
          ],
          datasets: [
            {
              label: 'Legacy Cash / Paper Baseline',
              data: [100, 100, 100, 100, 100],
              backgroundColor: '#cbd5e1',
              borderRadius: 6,
              barPercentage: 0.72,
            },
            {
              label: 'Integrated Digital / DPI Rail',
              data: [14, 22, 42, 28, 31],
              backgroundColor: '#0d9488',
              borderRadius: 6,
              barPercentage: 0.72,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          plugins: {
            legend: { position: 'top', align: 'start', labels: { usePointStyle: true, boxWidth: 8, padding: 14 } },
            tooltip: { backgroundColor: '#0c0f17', padding: 10, cornerRadius: 8 },
          },
          scales: {
            x: { min: 0, max: 110, grid: { color: 'rgba(12,15,23,0.06)' }, ticks: { color: '#64748b' } },
            y: { grid: { display: false }, ticks: { color: '#0c0f17', font: { weight: '500' } } },
          },
        },
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
