/* Charts & Interactive Solar+LFP vs. Diesel Cash-Flow Crossover Simulator (2026-118) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('bess-progress-bar');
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
       Figure 1: Unsubsidized Cost Comparison ($/kWh)
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-bess-benchmarks');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Dispatchable Utility Solar + LFP (50% Shifted, Ember 2025)',
            '100% Battery-Discharged Solar Peak Power (Ember 2025)',
            'C&I Solar + LFP Storage (10-Yr Financed, Emerging Markets)',
            'C&I Backup Diesel Generator (Fuel Only, IFC Avg)',
            'Utility OCGT Diesel Peaking Turbine (Typical EMDE)',
            'C&I Backup Diesel Generator (All-In: Fuel + O&M + Losses)',
          ],
          datasets: [
            {
              label: 'Unsubsidized Cost ($ / kWh)',
              data: [0.076, 0.107, 0.21, 0.30, 0.32, 0.45],
              backgroundColor: ['#0d9488', '#0f766e', '#0284c7', '#d97706', '#c2410c', '#dc2626'],
              borderRadius: 6,
              barPercentage: 0.65,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#11161d',
              padding: 10,
              cornerRadius: 8,
              callbacks: {
                label: function (ctx) { return ' $' + ctx.parsed.x.toFixed(3) + ' / kWh'; },
              },
            },
          },
          scales: {
            x: {
              min: 0,
              max: 0.50,
              grid: { color: 'rgba(17,22,29,0.06)' },
              ticks: { color: '#64748b', callback: function (v) { return '$' + v.toFixed(2); } },
            },
            y: {
              grid: { display: false },
              ticks: { color: '#11161d', font: { weight: '500' } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 7-Year Solar+LFP vs. Diesel Cash-Flow Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-bess-sim');
    if (!el2) return;

    var inDiesel = document.getElementById('in-diesel');
    var inBess = document.getElementById('in-bess');
    var inWacc = document.getElementById('in-wacc');
    var outDiesel = document.getElementById('out-diesel');
    var outBess = document.getElementById('out-bess');
    var outWacc = document.getElementById('out-wacc');
    var kCross = document.getElementById('k-cross');
    var kLcos = document.getElementById('k-lcos');
    var kDcost = document.getElementById('k-dcost');
    var kSave = document.getElementById('k-save');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    // diesel in cents/L (110 = $1.10/L), bess in $/kWh, wacc in %
    var PRESETS = {
      utility: { d: 110, b: 150, w: 10 },
      ci: { d: 135, b: 220, w: 16 },
      remote: { d: 175, b: 260, w: 14 },
    };

    var labels = ['Yr 0', 'Yr 1', 'Yr 2', 'Yr 3', 'Yr 4', 'Yr 5', 'Yr 6', 'Yr 7'];

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Hybrid Solar + LFP Cumulative Spend ($M)',
            data: [],
            borderColor: '#14b8a6',
            backgroundColor: 'rgba(20, 184, 166, 0.16)',
            fill: true,
            borderWidth: 3,
            tension: 0.25,
            pointRadius: 3.5,
            pointBackgroundColor: '#5eead4',
          },
          {
            label: 'Diesel Peaker / Backup Cumulative Spend ($M)',
            data: [],
            borderColor: '#f97316',
            borderWidth: 2.5,
            borderDash: [5, 5],
            tension: 0.25,
            pointRadius: 3,
            pointBackgroundColor: '#fdba74',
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
              label: function (ctx) { return ' ' + ctx.dataset.label + ': $' + ctx.parsed.y.toFixed(2) + 'M'; },
            },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: {
            min: 0,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8', callback: function (v) { return '$' + v.toFixed(1) + 'M'; } },
          },
        },
      },
    });

    function sync() {
      var dCents = Number(inDiesel.value);
      var bessCapex = Number(inBess.value);
      var waccPct = Number(inWacc.value);

      var dieselPrice = dCents / 100;
      var r = waccPct / 100;

      outDiesel.textContent = '$' + dieselPrice.toFixed(2) + ' / L';
      outBess.textContent = '$' + bessCapex + ' / kWh';
      outWacc.textContent = waccPct + '%';

      // 1 MW load delivering 2,000 MWh/yr (2,000,000 kWh/yr)
      // Diesel: 0.34 L/kWh fuel + $0.04/kWh O&M + $0.25M genset upfront
      var annualKwh = 2000000;
      var dieselPerKwh = dieselPrice * 0.34 + 0.04;
      var dieselAnnualM = (annualKwh * dieselPerKwh) / 1e6;
      var dieselInitM = 0.25;

      // Hybrid Solar (1.6 MWp @ $620/kW = $0.992M) + 4 MWh LFP BESS (@ bessCapex $/kWh)
      var solarCapexM = 1.6 * 0.62;
      var bessCapexM = (4000 * bessCapex) / 1e6;
      var totalCapexM = solarCapexM + bessCapexM;

      // Annualized 15-yr levelized cost for KPI
      var crf15 = (r * Math.pow(1 + r, 15)) / (Math.pow(1 + r, 15) - 1);
      var annualOmM = totalCapexM * 0.02;
      var solarLcos = ((totalCapexM * crf15 + annualOmM) * 1e6) / annualKwh;

      // Cumulative cash-flow (25% down, 7-yr amortizing debt for remaining 75% + 2% O&M)
      var downM = totalCapexM * 0.25;
      var debtM = totalCapexM * 0.75;
      var crf7 = (r * Math.pow(1 + r, 7)) / (Math.pow(1 + r, 7) - 1);
      var annualDebtServiceM = debtM * crf7;

      var solarSeries = [];
      var dieselSeries = [];
      for (var y = 0; y <= 7; y++) {
        var sCum = downM + y * (annualDebtServiceM + annualOmM);
        var dCum = dieselInitM + y * dieselAnnualM;
        solarSeries.push(Number(sCum.toFixed(2)));
        dieselSeries.push(Number(dCum.toFixed(2)));
      }

      // Simple cash payback (totalCapex - dieselInit) / (dieselAnnual - annualOm)
      var netAnnualFlow = dieselAnnualM - annualOmM;
      var simplePayback = netAnnualFlow > 0 ? (totalCapexM - dieselInitM) / netAnnualFlow : 99;
      var sevenYrSave = dieselSeries[7] - solarSeries[7];

      kCross.textContent = simplePayback < 10 ? simplePayback.toFixed(1) + ' yrs' : '>10 yrs';
      kLcos.textContent = '$' + solarLcos.toFixed(2) + '/kWh';
      kDcost.textContent = '$' + dieselPerKwh.toFixed(2) + '/kWh';
      kSave.textContent = (sevenYrSave >= 0 ? '+$' : '-$') + Math.abs(sevenYrSave).toFixed(2) + 'M';

      simChart.data.datasets[0].data = solarSeries;
      simChart.data.datasets[1].data = dieselSeries;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.d === dCents && pr.b === bessCapex && pr.w === waccPct));
      });
    }

    [inDiesel, inBess, inWacc].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inDiesel.value = pr.d;
        inBess.value = pr.b;
        inWacc.value = pr.w;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
