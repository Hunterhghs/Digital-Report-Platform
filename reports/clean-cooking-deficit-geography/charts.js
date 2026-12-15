/* ===========================================================================
   Data visuals & Interactive Household Payback Calculator
   Report 2026-232: "The Clean Cooking Deficit"
   =========================================================================== */

(function () {
  'use strict';
  if (!window.HH) return;

  HH.onReady(function () {
    if (typeof Chart === 'undefined') return;
    var C = HH.palette;

    /* --- Figure 1A: 24-hour Kitchen PM2.5 by Fuel -------------------------- */
    HH.chart('chart-pm25', {
      type: 'bar',
      data: {
        labels: [
          'Three-stone wood fire',
          'Traditional charcoal jiko',
          'Kerosene wick stove',
          'Forced-draft pellet stove',
          'Bottled LPG burner',
          'WHO 24-hr guideline',
          'EPC / Induction (electric)',
        ],
        datasets: [
          {
            label: 'Typical 24-hr PM2.5 (µg/m³)',
            data: [750, 240, 145, 95, 22, 15, 8],
            backgroundColor: [C.red, C.orange, C.gold, C.gray, C.blueLight, C.blue, C.teal],
            borderRadius: 3,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        plugins: { legend: { display: false } },
        scales: {
          x: Object.assign(HH.axis({ title: '24-hour indoor PM2.5 (µg/m³)' }), { max: 960 }),
          y: HH.axis({ grid: false }),
        },
      },
      plugins: [HH.valueLabels({ axis: 'x', format: function (v) { return v + ' µg/m³'; } })],
    });

    /* --- Figure 1B: $2.4T Cost of Inaction vs. $8B Global Capex ------------ */
    HH.chart('chart-inaction', {
      type: 'bar',
      data: {
        labels: ['Health mortality & morbidity', 'Women’s time poverty & labor', 'Climate & forest loss', 'Global capex needed / yr'],
        datasets: [{ data: [1400, 800, 200, 8], backgroundColor: [C.red, C.orange, C.gold, C.teal], borderRadius: 3 }],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: HH.axis({ grid: false }),
          y: Object.assign(HH.axis({ title: 'USD billions / year' }), { max: 1600 }),
        },
      },
      plugins: [HH.valueLabels({ format: function (v) { return '$' + v.toLocaleString() + 'B'; } })],
    });

    /* --- Figure 2: Electricity Access vs. Clean Cooking Access ------------- */
    HH.chart('chart-geography', {
      type: 'bar',
      data: {
        labels: ['China', 'Indonesia', 'India', 'Pakistan', 'Bangladesh', 'Ghana', 'Kenya', 'Nigeria', 'Ethiopia', 'Tanzania', 'Uganda', 'DR Congo'],
        datasets: [
          { label: 'Electricity access (%)', data: [100, 99, 99, 95, 99, 86, 76, 60, 55, 46, 47, 22], backgroundColor: C.blueLight, borderRadius: 2 },
          { label: 'Clean cooking access (%)', data: [90, 90, 81, 51, 28, 30, 29, 28, 7, 9, 6, 5], backgroundColor: C.orange, borderRadius: 2 },
        ],
      },
      options: {
        plugins: { legend: { position: 'top', align: 'start' } },
        scales: {
          x: HH.axis({ grid: false }),
          y: Object.assign(HH.axis({ title: '% of population' }), { max: 108 }),
        },
      },
    });

    /* --- Figure 3A: Final Energy Multiplier per Heavy-Boil Meal ------------ */
    HH.chart('chart-efficiency', {
      type: 'bar',
      data: {
        labels: ['Three-stone fire', 'Charcoal jiko', 'Bottled LPG', 'Resistive hotplate', 'Induction stove', 'Electric Pressure Cooker'],
        datasets: [{ data: [22.0, 15.0, 4.0, 3.2, 1.8, 1.0], backgroundColor: [C.red, C.orange, C.gold, C.gray, C.blue, C.teal], borderRadius: 3 }],
      },
      options: {
        indexAxis: 'y',
        plugins: { legend: { display: false } },
        scales: {
          x: Object.assign(HH.axis({ title: 'Final energy multiple (EPC = 1×)' }), { max: 26 }),
          y: HH.axis({ grid: false }),
        },
      },
      plugins: [HH.valueLabels({ axis: 'x', format: function (v) { return v.toFixed(1) + '×'; } })],
    });

    /* --- Figure 3B: Cost per Heavy Staple Dish (Urban Kenya) --------------- */
    HH.chart('chart-dish-cost', {
      type: 'bar',
      data: {
        labels: ['Retail Charcoal', 'Bottled LPG', 'Resistive Hotplate', 'Induction Stove', 'Electric Pressure Cooker'],
        datasets: [{ data: [54, 26, 25, 15, 8], backgroundColor: [C.red, C.gold, C.gray, C.blue, C.teal], borderRadius: 3 }],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: HH.axis({ grid: false }),
          y: Object.assign(HH.axis({ title: 'USD cents per staple dish' }), { max: 64 }),
        },
      },
      plugins: [HH.valueLabels({ format: function (v) { return v + '¢'; } })],
    });

    /* --- Figure 4: Sub-Saharan Africa Clean Cooking Finance Gap ------------ */
    HH.chart('chart-finance', {
      type: 'bar',
      data: {
        labels: ['Recent Africa annual flows', 'IEA Summit pledges (multi-yr)', 'Africa annual need (to 2030)', 'Global annual need (to 2030)'],
        datasets: [{ data: [0.77, 2.2, 4.0, 8.0], backgroundColor: [C.red, C.gold, C.orange, C.blue], borderRadius: 3 }],
      },
      options: {
        indexAxis: 'y',
        plugins: { legend: { display: false } },
        scales: {
          x: Object.assign(HH.axis({ title: 'USD billions' }), { max: 9.5 }),
          y: HH.axis({ grid: false }),
        },
      },
      plugins: [HH.valueLabels({ axis: 'x', format: function (v) { return '$' + v.toFixed(2).replace(/\.00$/, '') + 'B'; } })],
    });

    /* --- Section 4: Interactive Household Fuel & Payback Calculator -------- */
    var PRESETS = {
      nairobi: { elec: 0.19, char: 0.48, lpg: 24, hh: 4 },
      kampala: { elec: 0.21, char: 0.44, lpg: 26, hh: 5 },
      dar: { elec: 0.14, char: 0.42, lpg: 22, hh: 4 },
      lagos: { elec: 0.16, char: 0.40, lpg: 18, hh: 5 },
    };

    var elElec = document.getElementById('c-elec');
    var elChar = document.getElementById('c-char');
    var elLpg = document.getElementById('c-lpg');
    var elHh = document.getElementById('c-hh');
    var outElec = document.getElementById('c-elec-out');
    var outChar = document.getElementById('c-char-out');
    var outLpg = document.getElementById('c-lpg-out');
    var outHh = document.getElementById('c-hh-out');
    var tEpc = document.getElementById('out-epc-mo');
    var tChar = document.getElementById('out-char-mo');
    var tSave = document.getElementById('out-save-yr');
    var tPay = document.getElementById('out-payback');
    var summary = document.getElementById('calc-summary');

    var calcChart = HH.chart('chart-calc', {
      type: 'bar',
      data: {
        labels: ['Retail Charcoal', '100% LPG', 'Resistive Hotplate', 'Clean Stack (70% EPC)'],
        datasets: [{ data: [23.0, 21.2, 19.8, 12.7], backgroundColor: [C.red, C.gold, C.gray, C.teal], borderRadius: 3 }],
      },
      options: {
        animation: false,
        plugins: { legend: { display: false } },
        scales: {
          x: HH.axis({ grid: false }),
          y: Object.assign(HH.axis({ title: 'USD / month' }), { beginAtZero: true }),
        },
      },
      plugins: [HH.valueLabels({ format: function (v) { return '$' + Number(v).toFixed(1); } })],
    });

    function updateCalc() {
      if (!elElec || !elChar || !elLpg || !elHh) return;
      var elec = parseFloat(elElec.value);
      var charPrice = parseFloat(elChar.value);
      var lpg13 = parseFloat(elLpg.value);
      var hh = parseInt(elHh.value, 10);

      outElec.textContent = '$' + elec.toFixed(2) + ' / kWh';
      outChar.textContent = '$' + charPrice.toFixed(2) + ' / kg';
      outLpg.textContent = '$' + lpg13.toFixed(0);
      outHh.textContent = hh + ' people';

      var scale = Math.pow(hh / 4, 0.72);
      var lpgPerKg = lpg13 / 13;
      var charMo = 48 * scale * charPrice;
      var lpgMo = 11.5 * scale * lpgPerKg;
      var hotplateMo = 104 * scale * elec;
      var epcStackMo = 33 * scale * elec + 3.5 * scale * lpgPerKg;

      var monthlySave = charMo - epcStackMo;
      var annualSave = monthlySave * 12;

      if (tEpc) tEpc.textContent = '$' + epcStackMo.toFixed(2);
      if (tChar) tChar.textContent = '$' + charMo.toFixed(2);
      if (tSave) tSave.textContent = annualSave >= 0 ? '$' + Math.round(annualSave) + ' / yr' : '-$' + Math.round(Math.abs(annualSave));
      if (tPay) tPay.textContent = monthlySave > 0.5 ? (65 / monthlySave < 36 ? (65 / monthlySave).toFixed(1) + ' mos' : '>3 yrs') : 'No payback';

      if (summary) {
        var pctBelowChar = charMo > 0 ? Math.round(((charMo - epcStackMo) / charMo) * 100) : 0;
        var pctBelowLpg = lpgMo > 0 ? Math.round(((lpgMo - epcStackMo) / lpgMo) * 100) : 0;
        summary.innerHTML =
          'For a <strong>' + hh + '-person household</strong> at <strong>$' + elec.toFixed(2) + '/kWh</strong>, a 70% EPC + 30% LPG clean stack costs <strong>$' + epcStackMo.toFixed(2) + '/month</strong> — ' +
          (pctBelowChar >= 0 ? '<strong>' + pctBelowChar + '% cheaper than retail charcoal</strong> ($' + charMo.toFixed(2) + ')' : 'above charcoal ($' + charMo.toFixed(2) + ')') +
          ' and ' +
          (pctBelowLpg >= 0 ? '<strong>' + pctBelowLpg + '% cheaper than 100% LPG</strong> ($' + lpgMo.toFixed(2) + ').' : Math.abs(pctBelowLpg) + '% above 100% LPG ($' + lpgMo.toFixed(2) + ').') +
          ' By contrast, an uninsulated resistive hotplate costs <strong>$' + hotplateMo.toFixed(2) + '/month</strong>, illustrating why appliance efficiency is decisive.';
      }

      if (calcChart) {
        calcChart.data.datasets[0].data = [
          Number(charMo.toFixed(1)),
          Number(lpgMo.toFixed(1)),
          Number(hotplateMo.toFixed(1)),
          Number(epcStackMo.toFixed(1)),
        ];
        calcChart.update();
      }
    }

    var presetBtns = document.querySelectorAll('[data-city]');
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = PRESETS[btn.getAttribute('data-city')];
        if (!p) return;
        presetBtns.forEach(function (b) { b.classList.toggle('is-on', b === btn); });
        elElec.value = p.elec;
        elChar.value = p.char;
        elLpg.value = p.lpg;
        elHh.value = p.hh;
        updateCalc();
      });
    });

    [elElec, elChar, elLpg, elHh].forEach(function (input) {
      if (input) input.addEventListener('input', updateCalc);
    });

    updateCalc();
  });
})();
