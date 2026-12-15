/* Data visuals & interactive 2026–2100 exposure simulator for
   Report 2026-235: Demographic Shifts Into Vulnerable Regions Throughout the Century */

(function () {
  'use strict';
  if (!window.HH) return;

  HH.onReady(function () {
    if (typeof Chart === 'undefined') return;
    var C = HH.palette;

    /* --- Figure 1A: Regional Shares of Global Population (1950/2025/2100) -- */
    HH.chart('chart-shares', {
      type: 'bar',
      data: {
        labels: [
          'Sub-Saharan Africa',
          'South & Central Asia',
          'East & SE Asia',
          'Europe',
          'Latin America',
          'North America',
        ],
        datasets: [
          {
            label: '1950 (%)',
            data: [7.2, 20.4, 31.6, 21.8, 6.7, 6.8],
            backgroundColor: C.gray,
            borderRadius: 3,
          },
          {
            label: '2025 (%)',
            data: [15.4, 26.2, 28.5, 9.1, 8.1, 4.7],
            backgroundColor: C.blue,
            borderRadius: 3,
          },
          {
            label: '2100 UN Medium (%)',
            data: [37.2, 25.0, 14.3, 5.8, 6.0, 4.4],
            backgroundColor: C.red,
            borderRadius: 3,
          },
        ],
      },
      options: {
        plugins: { legend: { position: 'top' } },
        scales: {
          x: HH.axis({ grid: false }),
          y: HH.axis({ title: '% of Global Population' }),
        },
      },
    });

    /* --- Figure 1B: Sub-Saharan Africa 2100 Model Comparison --------------- */
    HH.chart('chart-ssa-models', {
      type: 'bar',
      data: {
        labels: [
          '2025 Baseline',
          '2100 IIASA (Education)',
          '2100 IHME (Reference)',
          '2100 UN WPP 2024',
        ],
        datasets: [
          {
            label: 'Population (billions)',
            data: [1.25, 2.6, 3.1, 3.8],
            backgroundColor: [C.blue, C.teal, C.orange, C.red],
            borderRadius: 3,
          },
        ],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: HH.axis({ grid: false }),
          y: HH.axis({ title: 'Billions of people' }),
        },
      },
      plugins: [
        HH.valueLabels({
          format: function (v) { return v.toFixed(2).replace(/0$/, '') + 'B'; },
        }),
      ],
    });

    /* --- Figure 2A: Population Outside Human Climate Niche (>29°C) --------- */
    HH.chart('chart-niche', {
      type: 'bar',
      data: {
        labels: [
          'Today (~1.2–1.5 °C)',
          '1.5 °C Paris-Aligned',
          '2.0 °C Pledges',
          '2.7 °C Current Policies',
          '3.6 °C High Warming',
        ],
        datasets: [
          {
            label: 'Population outside 29 °C niche (billions)',
            data: [0.06, 0.5, 1.3, 2.7, 3.7],
            backgroundColor: [C.teal, C.blue, C.gold, C.orange, C.red],
            borderRadius: 3,
          },
        ],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: HH.axis({ grid: false }),
          y: HH.axis({ title: 'Billions of people' }),
        },
      },
      plugins: [
        HH.valueLabels({
          format: function (v) { return v < 0.2 ? '60M' : v.toFixed(1) + 'B'; },
        }),
      ],
    });

    /* --- Figure 2B: Informal Settlements by Region (UN-Habitat 2026) ------- */
    HH.chart('chart-slums', {
      type: 'bar',
      data: {
        labels: [
          'Eastern & SE Asia',
          'Central & Southern Asia',
          'Sub-Saharan Africa',
          'Latin America & Caribbean',
          'N. Africa & Western Asia',
          'Rest of World',
        ],
        datasets: [
          {
            label: 'Informal settlement residents (millions)',
            data: [370, 340, 254, 104, 72, 20],
            backgroundColor: [C.blue, C.orange, C.red, C.gold, C.purple, C.gray],
            borderRadius: 3,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        plugins: { legend: { display: false } },
        scales: {
          x: HH.axis({ title: 'Millions of people (2024)' }),
          y: HH.axis({ grid: false }),
        },
      },
      plugins: [
        HH.valueLabels({
          axis: 'x',
          format: function (v) { return v + 'M'; },
        }),
      ],
    });

    /* --- Figure 3: Proactive Settlement Resilience vs Reactive Rebuild ----- */
    HH.chart('chart-adapt-roi', {
      type: 'bar',
      data: {
        labels: [
          'Early Warning & Heat-Health Systems',
          'Resilient Secondary-City Planning',
          'Mangrove & Watershed Flood Buffers',
          'Climate-Resilient Power & Cooling Grids',
          'Reactive Post-Disaster Reconstruction',
        ],
        datasets: [
          {
            label: 'Economic Return per $1 Invested',
            data: [9.0, 6.5, 5.5, 4.2, 0.8],
            backgroundColor: [C.teal, C.teal, C.blue, C.gold, C.red],
            borderRadius: 3,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        plugins: { legend: { display: false } },
        scales: {
          x: HH.axis({ title: 'Return per $1 Invested (×)' }),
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

    /* --- Section 5: Interactive 2026–2100 Exposure Simulator --------------- */
    var EXP_PRESETS = {
      current: { warm: 2.7, infra: 35, urban: 30 },
      resilient: { warm: 2.0, infra: 80, urban: 75 },
      fragmented: { warm: 3.5, infra: 20, urban: 15 },
      paris: { warm: 1.6, infra: 85, urban: 85 },
    };

    var years = ['2026', '2040', '2055', '2070', '2085', '2100'];

    function computeExposureSeries(warm, infra, urban) {
      var iNorm = infra / 100;
      var uNorm = urban / 100;
      return years.map(function (yr, idx) {
        var t = idx / (years.length - 1);
        // Demographic concentration in tropical/subtropical belts rises through 2085-2100
        var demoShift = 1 + 0.48 * Math.pow(t, 0.82);
        // Climate niche & hazard multiplier scales nonlinearly with warming
        var hazardMult = 1 + Math.pow(Math.max(0, warm - 1.3), 1.35) * 0.44 * t;
        // Resilient infrastructure + secondary-city planning cut effective vulnerability
        var buffer = (1 - iNorm * 0.45 * Math.pow(t, 0.78)) * (1 - uNorm * 0.34 * Math.pow(t, 0.85));
        return Math.round(100 * demoShift * hazardMult * buffer * 10) / 10;
      });
    }

    var refCurrent = computeExposureSeries(2.7, 35, 30);
    var refResilient = computeExposureSeries(2.0, 80, 75);

    var expChart = HH.chart('chart-exp-sim', {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Your Scenario',
            data: refCurrent.slice(),
            borderColor: C.red,
            backgroundColor: 'rgba(168, 28, 54, 0.10)',
            borderWidth: 3,
            fill: true,
            pointRadius: 4,
          },
          {
            label: 'Current Policies Benchmark',
            data: refCurrent,
            borderColor: C.gray,
            borderDash: [5, 4],
            borderWidth: 1.8,
            fill: false,
            pointRadius: 0,
          },
          {
            label: 'Resilient Convergence Benchmark',
            data: refResilient,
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
          y: HH.axis({ title: 'Effective Vulnerability Index (2026 = 100)' }),
        },
      },
    });

    var elWarm = document.getElementById('e-warm');
    var elInfra = document.getElementById('e-infra');
    var elUrban = document.getElementById('e-urban');
    var outWarm = document.getElementById('e-warm-out');
    var outInfra = document.getElementById('e-infra-out');
    var outUrban = document.getElementById('e-urban-out');
    var outNiche = document.getElementById('e-niche-out');
    var outPoly = document.getElementById('e-poly-out');
    var outSlum = document.getElementById('e-slum-out');
    var outIdx = document.getElementById('e-idx-out');
    var outRead = document.getElementById('e-readout');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('[data-exp-scen]'));

    function updateExpSim() {
      if (!elWarm || !elInfra || !elUrban) return;
      var warm = parseFloat(elWarm.value);
      var infra = parseFloat(elInfra.value);
      var urban = parseFloat(elUrban.value);

      if (outWarm) outWarm.textContent = warm.toFixed(1) + ' °C';
      if (outInfra) outInfra.textContent = Math.round(infra) + '%';
      if (outUrban) outUrban.textContent = Math.round(urban) + '%';

      var series = computeExposureSeries(warm, infra, urban);
      var idx2100 = series[series.length - 1];

      // Lenton et al. elasticity: ~0.06B baseline + ~0.14B per +0.1°C above 1.2°C (capped realistically)
      var nicheB = Math.min(4.2, Math.max(0.35, 0.06 + (warm - 1.2) * 1.45));
      // Multi-hazard chronic polycrisis population moderated by resilient infrastructure & planning
      var polyB = Math.max(0.4, nicheB * (1 - (infra / 100) * 0.46) * (1 - (urban / 100) * 0.28) + 0.55 * (1 - infra / 130));
      // Unbuffered informal urban dwellers in 2075 (1.16B baseline growing toward 2.4B without planning)
      var slumB = Math.max(0.35, 2.35 * (1 - (urban / 100) * 0.62) * (1 - (infra / 100) * 0.22));

      if (outNiche) outNiche.textContent = nicheB.toFixed(2) + ' bn';
      if (outPoly) outPoly.textContent = polyB.toFixed(2) + ' bn';
      if (outSlum) outSlum.textContent = slumB.toFixed(2) + ' bn';
      if (outIdx) outIdx.textContent = Math.round(idx2100);

      if (expChart) {
        expChart.data.datasets[0].data = series;
        expChart.data.datasets[0].borderColor = idx2100 <= 85 ? C.teal : idx2100 <= 135 ? C.orange : C.red;
        expChart.update();
      }

      if (outRead) {
        var verdict =
          idx2100 <= 85
            ? 'Adaptive Settlement Convergence'
            : idx2100 <= 135
              ? 'Elevated Regional Exposure'
              : 'Expanding Multi-Century Polycrisis Exposure';
        outRead.innerHTML =
          '<strong>Trajectory Assessment — ' + verdict + ':</strong> At <strong>' + warm.toFixed(1) + ' °C</strong> of warming, approximately <strong>' + nicheB.toFixed(2) + ' billion people</strong> reside outside the historical 29 °C climate niche by late century. With <strong>' + Math.round(infra) + '%</strong> resilient infrastructure coverage and <strong>' + Math.round(urban) + '%</strong> proactive secondary-city planning, chronic unbuffered polycrisis exposure tracks near <strong>' + polyB.toFixed(2) + ' billion people</strong> (Effective Vulnerability Index: <strong>' + Math.round(idx2100) + '</strong> vs. 100 today).';
      }
    }

    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = EXP_PRESETS[btn.getAttribute('data-exp-scen')];
        if (!p) return;
        presetBtns.forEach(function (b) { b.classList.toggle('is-on', b === btn); });
        elWarm.value = p.warm;
        elInfra.value = p.infra;
        elUrban.value = p.urban;
        updateExpSim();
      });
    });

    [elWarm, elInfra, elUrban].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', function () {
        presetBtns.forEach(function (b) { b.classList.remove('is-on'); });
        updateExpSim();
      });
    });

    updateExpSim();
  });
})();
