/* ===========================================================================
   Charts & Interactive Decoupling Simulator — Report 2026-237
   Human Exposure to Rising Temperatures Throughout the 21st Century
   =========================================================================== */

(function () {
  'use strict';

  function init() {
    if (typeof Chart === 'undefined' || !window.HH || !window.HH.palette) return;
    var P = window.HH.palette;

    Chart.defaults.font.family = '"Inter", -apple-system, BlinkMacSystemFont, sans-serif';
    Chart.defaults.color = '#3b4658';

    /* -----------------------------------------------------------------------
       Chart 1: Population Outside the Historical Human Climate Niche (2080–2100)
       ----------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-niche-exposure');
    if (el1) {
      new Chart(el1, {
        type: 'bar',
        data: {
          labels: ['Historical (~0.8 °C)', '1.5 °C Paris Goal', '2.0 °C Guardrail', '2.7 °C Current Policy', '3.6 °C High Emissions'],
          datasets: [
            {
              label: 'Central Estimate (Billions Exposed at MAT > 29 °C)',
              data: [0.06, 0.55, 1.35, 2.70, 4.10],
              backgroundColor: [P.teal, P.blue, P.gold, P.orange, P.red],
              borderRadius: 6,
              barThickness: 38
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: function (ctx) { return 'Projected Exposed Population: ' + ctx.parsed.y.toFixed(2) + ' billion'; }
              }
            }
          },
          scales: {
            y: {
              min: 0,
              max: 4.6,
              title: { display: true, text: 'People Outside Human Climate Niche (Billions)', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(184, 171, 150, 0.25)' }
            },
            x: { grid: { display: false } }
          }
        }
      });
    }

    /* -----------------------------------------------------------------------
       Chart 2: Cooling Access Paradox (AC Ownership % vs. Relative Cooling Burden)
       ----------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-cooling-divide');
    if (el2) {
      new Chart(el2, {
        type: 'bar',
        data: {
          labels: ['United States', 'Japan', 'China (Urban/Natl.)', 'Brazil', 'Indonesia', 'India', 'Sub-Saharan Africa'],
          datasets: [
            {
              label: 'Household AC Ownership (%)',
              data: [90, 91, 60, 20, 12, 8, 5],
              backgroundColor: P.teal,
              borderRadius: 4
            },
            {
              label: 'Relative Thermal Cooling Burden Index (0–100)',
              data: [38, 30, 48, 72, 92, 95, 96],
              backgroundColor: P.orange,
              borderRadius: 4
            }
          ]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 14, font: { size: 11 } } }
          },
          scales: {
            x: {
              min: 0,
              max: 105,
              title: { display: true, text: 'Ownership (%) / Relative Annual Cooling Burden Index', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(184, 171, 150, 0.25)' }
            },
            y: { grid: { display: false } }
          }
        }
      });
    }

    /* -----------------------------------------------------------------------
       Chart 3: Realized Global Heat Losses (Lancet Countdown 2025)
       ----------------------------------------------------------------------- */
    var el3 = document.getElementById('chart-human-toll');
    if (el3) {
      new Chart(el3, {
        type: 'bar',
        data: {
          labels: [
            'Global Heat Labor Income Loss (2024)',
            'China Heat Labor Productivity Loss (2024)',
            'Global Over-65 Heat Mortality Cost (2024)'
          ],
          datasets: [{
            label: 'Monetized Annual Impact (US$ Billions)',
            data: [1090, 282.6, 261],
            backgroundColor: [P.orange, P.gold, P.red],
            borderRadius: 6,
            barThickness: 34
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: function (ctx) { return 'US$ ' + ctx.parsed.x.toLocaleString() + ' billion'; }
              }
            }
          },
          scales: {
            x: {
              min: 0,
              max: 1200,
              title: { display: true, text: 'Annual Economic Impact (US$ Billions, 2024)', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(184, 171, 150, 0.25)' }
            },
            y: { grid: { display: false } }
          }
        }
      });
    }

    /* -----------------------------------------------------------------------
       Chart 4: Interactive Exposure vs. Vulnerability Decoupling Simulator
       ----------------------------------------------------------------------- */
    var simCanvas = document.getElementById('chart-decoupling-sim');
    var simTemp = document.getElementById('sim-temp');
    var simCool = document.getElementById('sim-cool');
    var simHealth = document.getElementById('sim-health');
    var simChart = null;

    if (simCanvas && simTemp && simCool && simHealth) {
      var simYears = ['2026', '2035', '2045', '2055', '2065', '2075', '2085', '2100'];

      function computeSim() {
        var temp = parseFloat(simTemp.value);     // 1.5 to 3.6 °C
        var cool = parseFloat(simCool.value);     // 20 to 95 %
        var health = parseFloat(simHealth.value); // 20 to 90 %

        document.getElementById('val-temp').textContent = temp.toFixed(1) + ' °C';
        document.getElementById('val-cool').textContent = cool + '%';
        document.getElementById('val-health').textContent = health + '%';

        // Climate niche exposure: ~140M per +0.1 °C above 1.2 °C + demographic growth factor
        var endExposed = 0.12 + Math.max(0, (temp - 1.2)) * 1.72;
        endExposed = Math.max(0.45, Math.min(4.3, endExposed));

        // Adaptive capacity decoupling factor (0.18 to 0.80 reduction in unprotected vulnerability)
        var decouple = ((cool * 0.58) + (health * 0.42)) / 100 * 0.82;
        decouple = Math.max(0.15, Math.min(0.82, decouple));

        var endUnprot = endExposed * (1 - decouple);

        // Build 2026–2100 trajectories
        var rawSeries = [];
        var vulSeries = [];
        for (var i = 0; i < simYears.length; i++) {
          var t = i / (simYears.length - 1);
          var rawVal = 0.35 + (endExposed - 0.35) * Math.pow(t, 0.85);
          // Adaptation ramps up over the century from current ~28% baseline protection
          var curDecouple = 0.28 + (decouple - 0.28) * Math.pow(t, 0.9);
          var vulVal = rawVal * (1 - curDecouple);
          rawSeries.push(Number(rawVal.toFixed(2)));
          vulSeries.push(Number(vulVal.toFixed(2)));
        }

        // Labor-hour drag (%) scaled to warming & protection
        var rawLabor = 1.6 + (temp - 1.5) * 2.4;
        var netLabor = Math.max(0.8, rawLabor * (1 - decouple * 0.68));

        document.getElementById('out-niche').textContent = endExposed.toFixed(2) + ' bn';
        document.getElementById('out-unprot').textContent = endUnprot.toFixed(2) + ' bn';
        document.getElementById('out-unprot-note').textContent =
          endUnprot < 0.65 ? 'Contained thermal vulnerability' : endUnprot < 1.5 ? 'Moderate adaptation shortfall' : 'Severe compounding vulnerability';
        document.getElementById('out-decouple').textContent = Math.round(decouple * 100) + '%';
        document.getElementById('out-labor').textContent = netLabor.toFixed(1) + '%';

        if (!simChart) {
          simChart = new Chart(simCanvas, {
            type: 'line',
            data: {
              labels: simYears,
              datasets: [
                {
                  label: 'Raw Physical Population Exposure (Billions)',
                  data: rawSeries,
                  borderColor: '#e8834a',
                  backgroundColor: 'rgba(232, 131, 74, 0.16)',
                  borderWidth: 2.8,
                  borderDash: [5, 4],
                  fill: false,
                  tension: 0.32,
                  pointRadius: 3.5
                },
                {
                  label: 'Unprotected High-Vulnerability Population (Billions)',
                  data: vulSeries,
                  borderColor: '#2dd4bf',
                  backgroundColor: 'rgba(45, 212, 191, 0.22)',
                  borderWidth: 3.2,
                  fill: true,
                  tension: 0.32,
                  pointRadius: 4,
                  pointBackgroundColor: '#ffffff'
                }
              ]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { position: 'bottom', labels: { color: '#e2e8f0', usePointStyle: true, boxWidth: 8, font: { size: 11 } } }
              },
              scales: {
                y: {
                  min: 0,
                  max: 4.5,
                  ticks: { color: '#94a3b8' },
                  grid: { color: 'rgba(249, 245, 238, 0.1)' }
                },
                x: {
                  ticks: { color: '#94a3b8' },
                  grid: { display: false }
                }
              }
            }
          });
        } else {
          simChart.data.datasets[0].data = rawSeries;
          simChart.data.datasets[1].data = vulSeries;
          simChart.update();
        }
      }

      var presets = {
        divergent: { temp: 2.8, cool: 25, health: 25 },
        baseline: { temp: 2.7, cool: 50, health: 45 },
        converge: { temp: 2.0, cool: 80, health: 75 },
        breakthrough: { temp: 1.5, cool: 90, health: 85 }
      };

      var presetBtns = document.querySelectorAll('#exposure-simulator .sim-preset');
      presetBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          presetBtns.forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          var p = presets[btn.getAttribute('data-preset')];
          if (p) {
            simTemp.value = p.temp;
            simCool.value = p.cool;
            simHealth.value = p.health;
            computeSim();
          }
        });
      });

      [simTemp, simCool, simHealth].forEach(function (inp) {
        inp.addEventListener('input', function () {
          presetBtns.forEach(function (b) { b.classList.remove('active'); });
          computeSim();
        });
      });

      computeSim();
    }

    /* -----------------------------------------------------------------------
       Chart 5: Vulnerability Reduction Potential Across Five Convergence Pillars
       ----------------------------------------------------------------------- */
    var el5 = document.getElementById('chart-convergence-levers');
    if (el5) {
      new Chart(el5, {
        type: 'bar',
        data: {
          labels: [
            'Clean Electrified Cooling & MEPS',
            'Passive Cool Roofs & Urban Shade',
            'Heat-Health Early Warnings & Clinics',
            'Agricultural & Medical Cold Chains',
            'Income & Formal Housing Convergence'
          ],
          datasets: [{
            label: 'Estimated Severe Heat Vulnerability Reduction (%)',
            data: [42, 24, 30, 22, 36],
            backgroundColor: [P.teal, P.blue, P.gold, P.orange, P.purple],
            borderRadius: 5,
            barThickness: 24
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: function (ctx) { return 'Est. Vulnerability Reduction: -' + ctx.parsed.x + '%'; }
              }
            }
          },
          scales: {
            x: {
              min: 0,
              max: 50,
              title: { display: true, text: 'Reduction in Severe Mortality & Productivity Vulnerability (%)', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(184, 171, 150, 0.25)' }
            },
            y: { grid: { display: false } }
          }
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
