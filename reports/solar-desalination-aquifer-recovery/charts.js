/* Charts & Interactive Solar Desalination & Conveyance LCOW Simulator (2026-117) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('sdar-progress-bar');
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
       Figure 1: Specific Energy Consumption Across Desalination Generations
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-sdar-energy');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Pre-2000 Seawater RO (No Energy Recovery)',
            'Early-Modern SWRO (Centrifugal ERD)',
            '2026 Utility SWRO (Isobaric Pressure Exchanger ERD)',
            'Inland Brackish Water RO (Low Salinity)',
          ],
          datasets: [
            {
              label: 'Representative Energy Use (kWh / m³)',
              data: [9.5, 5.0, 3.1, 1.0],
              backgroundColor: ['#94a3b8', '#64748b', '#0369a1', '#0d9488'],
              borderRadius: 6,
              barPercentage: 0.62,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0b1620',
              padding: 10,
              cornerRadius: 8,
              callbacks: {
                label: function (ctx) { return ' ~' + ctx.parsed.x + ' kWh / m³'; },
              },
            },
          },
          scales: {
            x: {
              min: 0,
              max: 11,
              grid: { color: 'rgba(11,22,32,0.06)' },
              ticks: { color: '#5d7282', callback: function (v) { return v + ' kWh/m³'; } },
            },
            y: {
              grid: { display: false },
              ticks: { color: '#0b1620', font: { weight: '500' } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive Solar SWRO & Inland Conveyance LCOW Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-sdar-sim');
    if (!el2) return;

    var inSolar = document.getElementById('in-solar');
    var inDist = document.getElementById('in-dist');
    var inLift = document.getElementById('in-lift');
    var outSolar = document.getElementById('out-solar');
    var outDist = document.getElementById('out-dist');
    var outLift = document.getElementById('out-lift');
    var kTotal = document.getElementById('k-total');
    var kPlant = document.getElementById('k-plant');
    var kConv = document.getElementById('k-conv');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    // Slider values: solar in thousandths of a dollar ($0.015 to $0.090 -> 15 to 90), dist in km, lift in m
    var PRESETS = {
      coastal: { s: 25, d: 20, l: 50 },
      agro: { s: 20, d: 60, l: 100 },
      highland: { s: 30, d: 300, l: 700 },
    };

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'bar',
      data: {
        labels: [
          'Delivered Solar SWRO Cost',
          'Municipal Threshold ($1.00)',
          'High-Value Drip Agro ($0.55)',
          'Staple Cereal Crops ($0.15)',
        ],
        datasets: [
          {
            label: 'Plant CapEx & O&M ($/m³)',
            data: [0.36, 0, 0, 0],
            backgroundColor: '#0284c7',
            stack: 'cost',
            borderRadius: 4,
          },
          {
            label: 'Solar Electricity ($/m³)',
            data: [0.08, 0, 0, 0],
            backgroundColor: '#facc15',
            stack: 'cost',
            borderRadius: 4,
          },
          {
            label: 'Inland Conveyance & Lift ($/m³)',
            data: [0.04, 0, 0, 0],
            backgroundColor: '#f97316',
            stack: 'cost',
            borderRadius: 4,
          },
          {
            label: 'End-Use Willingness-to-Pay Threshold ($/m³)',
            data: [0, 1.00, 0.55, 0.15],
            backgroundColor: ['transparent', '#10b981', '#6366f1', '#64748b'],
            stack: 'cost',
            borderRadius: 6,
          },
        ],
      },
      options: {
        plugins: {
          legend: {
            position: 'top',
            align: 'start',
            labels: { color: '#cbd5e1', usePointStyle: true, boxWidth: 8, padding: 10 },
          },
          tooltip: {
            backgroundColor: '#1e293b',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: function (ctx) {
                if (!ctx.parsed.y) return null;
                return ' ' + ctx.dataset.label + ': $' + ctx.parsed.y.toFixed(2) + '/m³';
              },
            },
          },
        },
        scales: {
          x: { stacked: true, grid: { display: false }, ticks: { color: '#cbd5e1' } },
          y: {
            stacked: true,
            min: 0,
            max: 1.4,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8', callback: function (v) { return '$' + v.toFixed(2); } },
          },
        },
      },
    });

    function sync() {
      var sVal = Number(inSolar.value); // e.g., 25 = $0.025/kWh
      var dVal = Number(inDist.value);  // km
      var lVal = Number(inLift.value);  // m

      var solarLcoe = sVal / 1000;
      outSolar.textContent = '$' + solarLcoe.toFixed(3);
      outDist.textContent = dVal + ' km';
      outLift.textContent = lVal + ' m';

      var nonEnergy = 0.36;
      var energyCost = 3.1 * solarLcoe;
      var plantGate = nonEnergy + energyCost;
      // Zhou & Tol rule of thumb: ~$0.055/m3 per 100 km horizontal + ~$0.055/m3 per 100 m vertical lift
      var convCost = (dVal / 100) * 0.055 + (lVal / 100) * 0.055;
      var totalCost = plantGate + convCost;

      var verdict = totalCost <= 0.55 ? 'Agro + Municipal' : totalCost <= 1.00 ? 'Municipal / MAR' : 'High-Cost Only';

      kTotal.textContent = '$' + totalCost.toFixed(2) + '/m³';
      kPlant.textContent = '$' + plantGate.toFixed(2) + '/m³';
      kConv.textContent = '$' + convCost.toFixed(2) + '/m³';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data[0] = Number(nonEnergy.toFixed(3));
      simChart.data.datasets[1].data[0] = Number(energyCost.toFixed(3));
      simChart.data.datasets[2].data[0] = Number(convCost.toFixed(3));
      simChart.options.scales.y.max = Math.max(1.25, Math.ceil((totalCost + 0.15) * 4) / 4);
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.s === sVal && pr.d === dVal && pr.l === lVal));
      });
    }

    [inSolar, inDist, inLift].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inSolar.value = pr.s;
        inDist.value = pr.d;
        inLift.value = pr.l;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
