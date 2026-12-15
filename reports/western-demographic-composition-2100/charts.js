/* ===========================================================================
   Data visuals & Interactive 2025–2100 Cohort & Blending Simulator
   Report 2026-233: "The Changing Ethnic and Demographic Composition of the
   Western World Through 2100"
   =========================================================================== */

(function () {
  'use strict';
  if (!window.HH) return;

  HH.onReady(function () {
    if (typeof Chart === 'undefined') return;
    var C = HH.palette;

    /* --- Figure 1A: U.S. 2060 Migration Sensitivity ------------------------ */
    HH.chart('chart-us-scenarios', {
      type: 'bar',
      data: {
        labels: [
          '2020 Census baseline',
          '2060 Zero immigration',
          '2060 Low immigration',
          '2060 Main series',
          '2060 High immigration',
        ],
        datasets: [
          {
            label: 'Non-Hispanic White alone (%)',
            data: [57.8, 50.7, 46.6, 44.9, 42.7],
            backgroundColor: [C.blue, C.teal, C.blueLight, C.gold, C.red],
            borderRadius: 3,
          },
        ],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: HH.axis({ grid: false }),
          y: Object.assign(HH.axis({ title: '% of U.S. population' }), { max: 66 }),
        },
      },
      plugins: [HH.valueLabels({ format: function (v) { return v.toFixed(1) + '%'; } })],
    });

    /* --- Figure 1B: National Trajectories 2000–2060 ------------------------ */
    HH.chart('chart-national-lines', {
      type: 'line',
      data: {
        labels: ['2000/01', '2010/11', '2020/23', '2041/45', '2060'],
        datasets: [
          {
            label: 'U.S. (Non-Hisp. White alone)',
            data: [69.1, 63.7, 57.8, 49.7, 44.9],
            borderColor: C.blue,
            backgroundColor: C.blue,
            tension: 0.25,
          },
          {
            label: 'England & Wales (White British)',
            data: [87.5, 80.5, 74.4, null, null],
            borderColor: C.gold,
            backgroundColor: C.gold,
            tension: 0.25,
          },
          {
            label: 'Canada (Non-Racialized / Non-Indig.)',
            data: [83.2, 76.7, 68.5, 54.5, null],
            borderColor: C.teal,
            backgroundColor: C.teal,
            tension: 0.25,
          },
          {
            label: 'New Zealand (European total-resp.)',
            data: [80.1, 74.0, 67.8, null, null],
            borderColor: C.purple,
            backgroundColor: C.purple,
            tension: 0.25,
          },
        ],
      },
      options: {
        plugins: { legend: { position: 'top', align: 'start' } },
        scales: {
          x: HH.axis({ grid: false }),
          y: Object.assign(HH.axis({ title: '% of population' }), { min: 35, max: 95 }),
        },
      },
    });

    /* --- Figure 2: Majority-Minority Urban Epicenters ---------------------- */
    HH.chart('chart-cities', {
      type: 'bar',
      data: {
        labels: [
          'Miami (US · Non-Hisp. White)',
          'Houston (US · Non-Hisp. White)',
          'Brussels (BE · No foreign bg)',
          'Los Angeles (US · Non-Hisp. White)',
          'New York City (US · Non-Hisp. White)',
          'London (UK · White British)',
          'Amsterdam (NL · No migration bg)',
          'Toronto (CA · Non-racialized)',
          'Birmingham (UK · All White)',
          'Auckland (NZ · European)',
        ],
        datasets: [
          {
            label: 'Majority / native-origin share (%)',
            data: [12.3, 23.7, 25.5, 28.9, 30.9, 36.8, 40.5, 44.3, 48.6, 49.8],
            backgroundColor: [
              C.red, C.red, C.purple, C.blue, C.blue,
              C.gold, C.purple, C.teal, C.gold, C.blueLight,
            ],
            borderRadius: 3,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        plugins: { legend: { display: false } },
        scales: {
          x: Object.assign(HH.axis({ title: '% of city / metro population' }), { max: 62 }),
          y: HH.axis({ grid: false }),
        },
      },
      plugins: [HH.valueLabels({ axis: 'x', format: function (v) { return v.toFixed(1) + '%'; } })],
    });

    /* --- Figure 3: U.S. Newlywed Intermarriage Trend ----------------------- */
    HH.chart('chart-intermarriage', {
      type: 'bar',
      data: {
        labels: ['1967', '1980', '1990', '2000', '2010', '2015', 'Recent est.'],
        datasets: [
          {
            label: 'Newlyweds marrying across race/ethnicity (%)',
            data: [3, 7, 11, 13, 15, 17, 18.5],
            backgroundColor: [C.gray, C.blueLight, C.blueLight, C.blue, C.blue, C.teal, C.gold],
            borderRadius: 3,
          },
        ],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: HH.axis({ grid: false }),
          y: Object.assign(HH.axis({ title: '% of U.S. newlyweds' }), { max: 23 }),
        },
      },
      plugins: [HH.valueLabels({ format: function (v) { return v + '%'; } })],
    });

    /* --- Section 4: Interactive 2025–2100 Demographic Simulator ------------ */
    var COUNTRIES = {
      us: { name: 'United States', base2025: 56.8, mig: 4.0, blend: 18, age: 0.18 },
      ca: { name: 'Canada', base2025: 65.5, mig: 6.5, blend: 14, age: 0.16 },
      uk: { name: 'England & Wales (White British)', base2025: 72.5, mig: 5.0, blend: 15, age: 0.17 },
      nz: { name: 'New Zealand', base2025: 66.8, mig: 5.5, blend: 22, age: 0.14 },
    };

    var currentCountry = 'us';
    var elMig = document.getElementById('s-mig');
    var elBlend = document.getElementById('s-blend');
    var elAge = document.getElementById('s-age');
    var outMig = document.getElementById('s-mig-out');
    var outBlend = document.getElementById('s-blend-out');
    var outAge = document.getElementById('s-age-out');

    var t2050 = document.getElementById('sim-2050-single');
    var t2100s = document.getElementById('sim-2100-single');
    var t2100a = document.getElementById('sim-2100-any');
    var tCross = document.getElementById('sim-cross');
    var summary = document.getElementById('sim-summary');

    var years = [];
    for (var y = 2025; y <= 2100; y += 5) years.push(String(y));

    var simChart = HH.chart('chart-sim', {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Single-category European-ancestry share (%)',
            data: [],
            borderColor: C.gold,
            backgroundColor: C.gold,
            borderWidth: 2.8,
            tension: 0.25,
          },
          {
            label: 'Any European ancestry share (incl. mixed, %)',
            data: [],
            borderColor: C.blue,
            backgroundColor: C.blue,
            borderWidth: 2.8,
            borderDash: [6, 3],
            tension: 0.25,
          },
        ],
      },
      options: {
        animation: false,
        plugins: { legend: { position: 'top', align: 'start' } },
        scales: {
          x: HH.axis({ grid: false }),
          y: Object.assign(HH.axis({ title: '% of total population' }), { min: 15, max: 85 }),
        },
      },
    });

    function runSim() {
      if (!elMig || !elBlend || !elAge) return;
      var c = COUNTRIES[currentCountry];
      var mig = parseFloat(elMig.value);     // per 1,000 / yr
      var blend = parseFloat(elBlend.value); // % of unions
      var ageDrag = parseFloat(elAge.value); // pp / yr initial cohort aging drag

      outMig.textContent = mig.toFixed(1) + ' / 1,000';
      outBlend.textContent = blend + '%';
      outAge.textContent = ageDrag.toFixed(2) + ' pp/yr';

      var sSingle = c.base2025;
      var sAny = Math.min(95, c.base2025 + 4.5); // existing mixed-heritage baseline
      var singleSeries = [Number(sSingle.toFixed(1))];
      var anySeries = [Number(sAny.toFixed(1))];
      var crossoverYear = sSingle < 50 ? 2025 : null;

      for (var yr = 2026; yr <= 2100; yr++) {
        var t = yr - 2025;
        // Cohort aging drag decays gradually over 55 years as age structures equalize
        var ageFactor = ageDrag * Math.exp(-t / 55);
        // Net migration dilution (proportional to current share)
        var migRate = mig / 1000;
        var migDilutionSingle = sSingle * migRate * 0.85;
        var migDilutionAny = sAny * migRate * 0.68;
        // Generational blending shifts a fraction of single-category births into mixed ancestry
        var blendShift = (sSingle * (1 - sSingle / 100) * (blend / 100)) / 29;
        // Mixed-heritage spread adds to "any ancestry" when mixed & non-Euro partner
        var anySpread = ((sAny / 100) * (1 - sAny / 100) * (blend / 100) * 100) / 34;

        sSingle = Math.max(12, sSingle - migDilutionSingle - ageFactor - blendShift);
        sAny = Math.max(sSingle + 2, Math.min(96, sAny - migDilutionAny - ageFactor * 0.45 + anySpread * 0.55));

        if (!crossoverYear && sSingle < 50) crossoverYear = yr;

        if ((yr - 2025) % 5 === 0) {
          singleSeries.push(Number(sSingle.toFixed(1)));
          anySeries.push(Number(sAny.toFixed(1)));
        }
      }

      var v2050 = singleSeries[5]; // 2050 is index 5
      var v2100s = singleSeries[singleSeries.length - 1];
      var v2100a = anySeries[anySeries.length - 1];

      if (t2050) t2050.textContent = v2050.toFixed(1) + '%';
      if (t2100s) t2100s.textContent = v2100s.toFixed(1) + '%';
      if (t2100a) t2100a.textContent = v2100a.toFixed(1) + '%';
      if (tCross) tCross.textContent = crossoverYear ? String(crossoverYear) : 'After 2100';

      if (summary) {
        var gap = (v2100a - v2100s).toFixed(1);
        summary.innerHTML =
          'Under these illustrative parameters for <strong>' + c.name + '</strong> (net migration ' + mig.toFixed(1) + '/1,000, ' + blend + '% blending), ' +
          'the single-category European-ancestry share moves from <strong>' + c.base2025.toFixed(1) + '%</strong> in 2025 to <strong>' + v2050.toFixed(1) + '%</strong> in 2050 and <strong>' + v2100s.toFixed(1) + '%</strong> by 2100. ' +
          'Because intermarriage carries European heritage into multiracial households, the share with <strong>any European ancestry</strong> remains <strong>' + v2100a.toFixed(1) + '%</strong> in 2100 — a <strong>' + gap + ' percentage-point</strong> divergence between single-box classification and shared ancestral prevalence.';
      }

      if (simChart) {
        simChart.data.datasets[0].data = singleSeries;
        simChart.data.datasets[1].data = anySeries;
        simChart.update();
      }
    }

    var cBtns = document.querySelectorAll('[data-country]');
    cBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-country');
        if (!COUNTRIES[key]) return;
        currentCountry = key;
        cBtns.forEach(function (b) { b.classList.toggle('is-on', b === btn); });
        elMig.value = COUNTRIES[key].mig;
        elBlend.value = COUNTRIES[key].blend;
        elAge.value = COUNTRIES[key].age;
        runSim();
      });
    });

    [elMig, elBlend, elAge].forEach(function (el) {
      if (el) el.addEventListener('input', runSim);
    });

    runSim();
  });
})();
