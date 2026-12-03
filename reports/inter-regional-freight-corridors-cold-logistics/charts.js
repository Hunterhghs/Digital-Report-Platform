/* Charts & Interactive Freight Corridor & Cold-Logistics Simulator (2026-124) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('fccl-progress-bar');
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
       Figure 1: Verified Trade, Rail Transit & Cold-Chain Benchmarks (%)
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-fccl-benchmarks');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Sub-Saharan Africa Food Loss Occurring Post-Harvest (FAO)',
            'Projected Intra-African Trade Growth Under AfCFTA (World Bank)',
            'Intra-Regional Share of Total Trade: Europe (Benchmark)',
            'Share of AfCFTA $450B Gain From Customs & Trade Facilitation',
            'Transit-Time Cut via India DFC Trucks-on-Trains (30h → 12h)',
            'Intra-Regional Share of Total Trade: Asia (Benchmark)',
            'Intra-Regional Share of Total Trade: Africa (Current Baseline)',
          ],
          datasets: [
            {
              label: 'Verified Benchmark (%)',
              data: [96, 81, 70, 65, 60, 58, 15],
              backgroundColor: [
                '#dc2626',
                '#15803d',
                '#64748b',
                '#1e3a5f',
                '#0284c7',
                '#0d9488',
                '#c2410c',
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
              backgroundColor: '#0c1522',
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
              max: 105,
              grid: { color: 'rgba(12,21,34,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return v + '%'; } },
            },
            y: {
              grid: { display: false },
              ticks: { color: '#0c1522', font: { weight: '500' } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2040 Corridor Cost & Cold-Logistics Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-fccl-sim');
    if (!el2) return;

    var inRail = document.getElementById('in-rail');
    var inCust = document.getElementById('in-cust');
    var inCold = document.getElementById('in-cold');
    var outRail = document.getElementById('out-rail');
    var outCust = document.getElementById('out-cust');
    var outCold = document.getElementById('out-cold');
    var kCost = document.getElementById('k-cost');
    var kLoss = document.getElementById('k-loss');
    var kTrade = document.getElementById('k-trade');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      frag: { r: 15, c: 20, l: 15 },
      soft: { r: 45, c: 70, l: 65 },
      corridor: { r: 75, c: 90, l: 90 },
    };

    var years = ['2025', '2027', '2029', '2031', '2033', '2035', '2037', '2040'];
    var offsets = [0, 2, 4, 6, 8, 10, 12, 15];

    function runModel(railPct, custScore, coldPct) {
      var nr = (railPct - 10) / 70;
      var nc = custScore / 100;
      var nl = coldPct / 100;
      var composite = 0.34 * nr + 0.38 * nc + 0.28 * nl;
      // Total corridor cost drop up to ~55% by 2040
      var maxCostCut = 8 + 47 * composite;
      var series = offsets.map(function (t) {
        var frac = t / 15;
        var val = 100 * (1 - (maxCostCut / 100) * Math.pow(frac, 0.85));
        return Math.round(val * 10) / 10;
      });
      var foodLossCut = Math.min(75, Math.round(8 + 48 * nl + 16 * nc));
      var tradeLift = Math.round(12 + 72 * (0.45 * nc + 0.35 * nr + 0.20 * nl));
      return { series: series, composite: composite, costCut: Math.round(maxCostCut), foodLossCut: foodLossCut, tradeLift: tradeLift };
    }

    var fragRef = runModel(15, 20, 15);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active Integrated Corridor Cost Index (2025 = 100, lower is better)',
            data: [],
            borderColor: '#38bdf8',
            backgroundColor: 'rgba(56, 189, 248, 0.16)',
            fill: true,
            borderWidth: 3,
            tension: 0.32,
            pointRadius: 3.5,
            pointBackgroundColor: '#7dd3fc',
          },
          {
            label: 'Fragmented Road & Border Baseline (2025 = 100)',
            data: fragRef.series,
            borderColor: '#f97316',
            borderWidth: 2.2,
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
              label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y; },
            },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: {
            min: 40,
            max: 105,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8' },
          },
        },
      },
    });

    function sync() {
      var r = Number(inRail.value);
      var c = Number(inCust.value);
      var l = Number(inCold.value);

      outRail.textContent = r + '%';
      outCust.textContent = c + ' / 100';
      outCold.textContent = l + '%';

      var res = runModel(r, c, l);
      var verdict = res.composite >= 0.72 ? 'Integrated Corridor' : res.composite >= 0.45 ? 'Soft-Infra Core' : 'Fragmented Friction';

      kCost.textContent = '-' + res.costCut + '%';
      kLoss.textContent = '-' + res.foodLossCut + '%';
      kTrade.textContent = '+' + res.tradeLift + '%';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.r === r && pr.c === c && pr.l === l));
      });
    }

    [inRail, inCust, inCold].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inRail.value = pr.r;
        inCust.value = pr.c;
        inCold.value = pr.l;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
