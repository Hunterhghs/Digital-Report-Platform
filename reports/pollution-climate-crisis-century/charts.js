/* Data visuals & interactive 2026–2100 simulator for
   Report 2026-234: The Pollution–Climate Crisis of the Twenty-First Century */

(function () {
  'use strict';
  if (!window.HH) return;

  HH.onReady(function () {
    if (typeof Chart === 'undefined') return;
    var C = HH.palette;

    /* --- Figure 1A: Global Mortality by Environmental Pathway -------------- */
    HH.chart('chart-mortality', {
      type: 'bar',
      data: {
        labels: [
          'Lead Exposure (Adult CVD, WB 2023)',
          'Ambient PM2.5 (Outdoor Air)',
          'Household Air Pollution (Cooking)',
          'Water & Sanitation Pollution',
          'Occupational Toxins & Particulates',
          'Tropospheric Ozone (O₃)',
        ],
        datasets: [
          {
            label: 'Annual deaths (millions)',
            data: [5.55, 4.9, 2.8, 1.4, 0.87, 0.47],
            backgroundColor: [C.purple, C.red, C.orange, C.blue, C.gray, C.gold],
            borderRadius: 3,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        plugins: { legend: { display: false } },
        scales: {
          x: HH.axis({ title: 'Millions of premature deaths / year' }),
          y: HH.axis({ grid: false }),
        },
      },
      plugins: [
        HH.valueLabels({
          axis: 'x',
          format: function (v) { return v.toFixed(2).replace(/\.00$/, '') + 'M'; },
        }),
      ],
    });

    /* --- Figure 1B: Regional PM2.5 Economic Cost (% GDP) ------------------- */
    HH.chart('chart-gdp-cost', {
      type: 'bar',
      data: {
        labels: [
          'South Asia',
          'East Asia & Pacific',
          'Global Average',
          'Low-Income Avg.',
          'Europe & C. Asia',
          'MENA',
          'Latin America',
          'North America',
        ],
        datasets: [
          {
            label: 'PM2.5 health cost (% of GDP)',
            data: [10.3, 9.3, 6.1, 5.9, 5.1, 4.2, 3.3, 1.7],
            backgroundColor: [
              C.red,
              C.orange,
              C.ink,
              C.gold,
              C.blue,
              C.blueLight,
              C.teal,
              C.gray,
            ],
            borderRadius: 3,
          },
        ],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: HH.axis({ grid: false }),
          y: HH.axis({ title: '% of Regional GDP' }),
        },
      },
      plugins: [
        HH.valueLabels({
          format: function (v) { return v.toFixed(1) + '%'; },
        }),
      ],
    });

    /* --- Figure 2: Multi-Hazard Regional Convergence ----------------------- */
    HH.chart('chart-regions', {
      type: 'bar',
      data: {
        labels: [
          'South Asia',
          'Sub-Saharan Africa',
          'MENA',
          'East Asia',
          'Southeast Asia',
          'Latin America',
          'Europe',
          'North America',
        ],
        datasets: [
          {
            label: 'Air & Chemical Pollution Burden',
            data: [96, 86, 74, 82, 70, 48, 38, 30],
            backgroundColor: C.red,
            borderRadius: 3,
          },
          {
            label: 'Heat, Ozone & Wildfire Stress',
            data: [92, 82, 95, 74, 78, 64, 52, 60],
            backgroundColor: C.orange,
            borderRadius: 3,
          },
          {
            label: '2026–2100 Demographic Exposure',
            data: [88, 98, 78, 56, 72, 58, 34, 42],
            backgroundColor: C.blue,
            borderRadius: 3,
          },
        ],
      },
      options: {
        plugins: { legend: { position: 'top' } },
        scales: {
          x: HH.axis({ grid: false }),
          y: HH.axis({ title: 'Normalized Risk Score (0–100)' }),
        },
      },
    });

    /* --- Figure 3A: Tropospheric Ozone Crop Yield Losses ------------------- */
    HH.chart('chart-crops', {
      type: 'bar',
      data: {
        labels: ['Soybean', 'Wheat', 'Maize'],
        datasets: [
          {
            label: 'High-Emission Trajectory (A2 midpoint)',
            data: [17.0, 15.7, 6.6],
            backgroundColor: C.red,
            borderRadius: 3,
          },
          {
            label: 'Moderate-Policy Trajectory (B1 midpoint)',
            data: [12.3, 10.5, 4.3],
            backgroundColor: C.gold,
            borderRadius: 3,
          },
        ],
      },
      options: {
        plugins: { legend: { position: 'top' } },
        scales: {
          x: HH.axis({ grid: false }),
          y: HH.axis({ title: 'Relative Yield Loss (%)' }),
        },
      },
      plugins: [
        HH.valueLabels({
          format: function (v) { return v.toFixed(1) + '%'; },
        }),
      ],
    });

    /* --- Figure 3B: OECD Global Plastics Waste & Leakage ------------------- */
    HH.chart('chart-plastics', {
      type: 'bar',
      data: {
        labels: ['2000 (Actual)', '2019 (Actual)', '2060 (Baseline)', '2060 (Global Ambition)'],
        datasets: [
          {
            label: 'Total Plastic Waste (Mt/yr)',
            data: [156, 353, 1000, 680],
            backgroundColor: [C.gray, C.blue, C.red, C.teal],
            borderRadius: 3,
          },
        ],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: HH.axis({ grid: false }),
          y: HH.axis({ title: 'Million metric tonnes / year' }),
        },
      },
      plugins: [
        HH.valueLabels({
          format: function (v) { return v + ' Mt'; },
        }),
      ],
    });

    /* --- Figure 4: Integrated Benefit-to-Cost Ratios ----------------------- */
    HH.chart('chart-bcr', {
      type: 'bar',
      data: {
        labels: [
          'Lead & Toxic Remediation',
          'Clean Electric Cooking (EPC)',
          'Methane & Super-Pollutant Cuts',
          'Clean Power & Grid Storage',
          'Urban Cooling & Heat-Health',
          'Circular Plastics & Water',
        ],
        datasets: [
          {
            label: 'Benefit-to-Cost Ratio (×)',
            data: [18.0, 14.0, 9.0, 5.5, 4.5, 3.2],
            backgroundColor: [C.teal, C.teal, C.blue, C.blue, C.gold, C.orange],
            borderRadius: 3,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        plugins: { legend: { display: false } },
        scales: {
          x: HH.axis({ title: 'Domestic + Climate Return per $1 Invested' }),
          y: HH.axis({ grid: false }),
        },
      },
      plugins: [
        HH.valueLabels({
          axis: 'x',
          format: function (v) { return v.toFixed(1).replace(/\.0$/, '') + '×'; },
        }),
      ],
    });

    /* --- Section 5: Interactive 2026–2100 Compounding Risk Simulator ------- */
    var PRESETS = {
      bau: { warm: 2.8, diff: 40, adapt: 35, name: 'Current Policies' },
      delayed: { warm: 2.3, diff: 60, adapt: 50, name: 'Delayed Transition' },
      convergence: { warm: 1.7, diff: 85, adapt: 80, name: 'Clean Economic Convergence' },
      polycrisis: { warm: 3.6, diff: 15, adapt: 20, name: 'High-Warming Polycrisis' },
    };

    var years = ['2026', '2035', '2050', '2065', '2080', '2100'];

    function computeSeries(warm, diff, adapt) {
      var dNorm = diff / 100;
      var aNorm = adapt / 100;
      return years.map(function (yr, idx) {
        var t = idx / (years.length - 1); // 0 in 2026 -> 1 in 2100
        // Non-linear thermal/ozone/wildfire amplifier above 1.5°C
        var thermalPress = 1 + Math.pow(Math.max(0, warm - 1.4), 1.48) * 0.42 * t;
        // Demographic exposure growth in high-burden belts
        var demoFactor = 1 + 0.24 * Math.sin(t * Math.PI * 0.85);
        // Clean tech & air abatement reduces combustion PM2.5/ozone/lead
        var abatement = 1 - dNorm * 0.62 * Math.pow(t, 0.72);
        // Adaptation reduces human vulnerability elasticity
        var resilience = 1 - aNorm * 0.36 * Math.pow(t, 0.8);
        var val = 100 * thermalPress * demoFactor * abatement * resilience;
        return Math.round(val * 10) / 10;
      });
    }

    var bauRef = computeSeries(2.8, 40, 35);
    var convRef = computeSeries(1.7, 85, 80);

    var simChart = HH.chart('chart-sim', {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Your Scenario',
            data: bauRef.slice(),
            borderColor: C.orange,
            backgroundColor: 'rgba(200, 75, 17, 0.12)',
            borderWidth: 3,
            fill: true,
            pointRadius: 4,
          },
          {
            label: 'Current Policies Benchmark',
            data: bauRef,
            borderColor: C.gray,
            borderDash: [5, 4],
            borderWidth: 1.8,
            fill: false,
            pointRadius: 0,
          },
          {
            label: 'Clean Convergence Benchmark',
            data: convRef,
            borderColor: C.teal,
            borderDash: [4, 4],
            borderWidth: 1.8,
            fill: false,
            pointRadius: 0,
          },
        ],
      },
      options: {
        plugins: { legend: { position: 'top' } },
        scales: {
          x: HH.axis({ grid: false }),
          y: HH.axis({ title: 'Compounding Risk Index (2026 = 100)' }),
        },
      },
    });

    var elWarm = document.getElementById('s-warm');
    var elDiff = document.getElementById('s-diff');
    var elAdapt = document.getElementById('s-adapt');
    var outWarm = document.getElementById('s-warm-out');
    var outDiff = document.getElementById('s-diff-out');
    var outAdapt = document.getElementById('s-adapt-out');
    var outDeaths = document.getElementById('sim-deaths');
    var outGdp = document.getElementById('sim-gdp');
    var outSaved = document.getElementById('sim-saved');
    var outIdx = document.getElementById('sim-index');
    var outRead = document.getElementById('sim-readout');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('[data-scen]'));

    function updateSim() {
      if (!elWarm || !elDiff || !elAdapt) return;
      var warm = parseFloat(elWarm.value);
      var diff = parseFloat(elDiff.value);
      var adapt = parseFloat(elAdapt.value);

      if (outWarm) outWarm.textContent = warm.toFixed(1) + ' °C';
      if (outDiff) outDiff.textContent = Math.round(diff) + '%';
      if (outAdapt) outAdapt.textContent = Math.round(adapt) + '%';

      var series = computeSeries(warm, diff, adapt);
      var highRef = computeSeries(3.6, 15, 20);
      var idx2065 = series[3];
      var idx2100 = series[5];

      // Calibrated illustrative outputs (baseline 2026 = 9.0M deaths/yr, ~7.5% integrated GDP drag)
      var deaths2060 = Math.max(1.8, (9.0 * (idx2065 / 100)));
      var gdpDrag2060 = Math.max(1.4, (7.5 * (idx2065 / 100)));
      var avgRatioDiff = 0;
      for (var i = 1; i < series.length; i++) {
        avgRatioDiff += Math.max(0, (highRef[i] - series[i]) / 100);
      }
      avgRatioDiff /= (series.length - 1);
      var livesSavedM = Math.round(avgRatioDiff * 9.0 * 74); // 74 years (2026-2100)

      if (outDeaths) outDeaths.textContent = deaths2060.toFixed(1) + ' m';
      if (outGdp) outGdp.textContent = gdpDrag2060.toFixed(1) + '% GDP';
      if (outSaved) outSaved.textContent = livesSavedM + ' m';
      if (outIdx) outIdx.textContent = Math.round(idx2100);

      if (simChart) {
        simChart.data.datasets[0].data = series;
        simChart.data.datasets[0].borderColor = idx2100 <= 70 ? C.teal : idx2100 <= 115 ? C.orange : C.red;
        simChart.update();
      }

      if (outRead) {
        var regime =
          idx2100 <= 65
            ? 'Clean Economic Convergence regime'
            : idx2100 <= 110
              ? 'Managed Transition / Elevated Burden regime'
              : 'Severe Compounding Polycrisis regime';
        outRead.innerHTML =
          '<strong>Scenario Verdict — ' + regime + ':</strong> At <strong>' + warm.toFixed(1) + ' °C</strong> of warming with <strong>' + Math.round(diff) + '%</strong> clean-tech diffusion and <strong>' + Math.round(adapt) + '%</strong> adaptation capacity, the 2100 Compounding Risk Index reaches <strong>' + Math.round(idx2100) + '</strong> (vs. 100 today). Mid-century environmental mortality tracks near <strong>' + deaths2060.toFixed(1) + ' million/year</strong> with a <strong>' + gdpDrag2060.toFixed(1) + '% global GDP drag</strong> — averting an estimated <strong>' + livesSavedM + ' million premature deaths</strong> over 2026–2100 relative to an unmitigated high-warming trajectory.';
      }
    }

    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-scen');
        var p = PRESETS[key];
        if (!p) return;
        presetBtns.forEach(function (b) { b.classList.toggle('is-on', b === btn); });
        elWarm.value = p.warm;
        elDiff.value = p.diff;
        elAdapt.value = p.adapt;
        updateSim();
      });
    });

    [elWarm, elDiff, elAdapt].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', function () {
        presetBtns.forEach(function (b) { b.classList.remove('is-on'); });
        updateSim();
      });
    });

    updateSim();
  });
})();
