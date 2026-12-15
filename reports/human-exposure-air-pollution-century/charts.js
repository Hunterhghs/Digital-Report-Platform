/* ===========================================================================
   Charts & Interactive Clean-Air Simulator — Report 2026-238
   Human Exposure to Air Pollution Throughout the Twenty-First Century
   =========================================================================== */

(function () {
  'use strict';

  function init() {
    if (typeof Chart === 'undefined' || !window.HH || !window.HH.palette) return;
    var P = window.HH.palette;

    Chart.defaults.font.family = '"Albert Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    Chart.defaults.color = '#394159';

    /* -----------------------------------------------------------------------
       Chart 1: Structural Composition of Global Air Pollution Mortality
       ----------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-burden-breakdown');
    if (el1) {
      new Chart(el1, {
        type: 'bar',
        data: {
          labels: [
            'Ambient Outdoor PM2.5',
            'Household Air Pollution',
            'Ground-Level Ozone (O₃)',
            'LMIC Share of Premature Deaths',
            'NCD Share of Total Burden'
          ],
          datasets: [{
            label: 'Share of Global Air Pollution Burden (%)',
            data: [58, 38, 6, 90, 90],
            backgroundColor: [P.purple, P.gold, P.orange, P.red, P.blue],
            borderRadius: 6,
            barThickness: 28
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
                label: function (ctx) { return ctx.parsed.x + '% of global burden / deaths'; }
              }
            }
          },
          scales: {
            x: {
              min: 0,
              max: 100,
              title: { display: true, text: 'Share (%) — HEI / UNICEF State of Global Air 2024', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(154, 167, 189, 0.25)' }
            },
            y: { grid: { display: false } }
          }
        }
      });
    }

    /* -----------------------------------------------------------------------
       Chart 2: Regional Population-Weighted PM2.5 vs. WHO 5 µg/m³ Guideline
       ----------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-pm25-regional');
    if (el2) {
      new Chart(el2, {
        type: 'bar',
        data: {
          labels: [
            'South Asia (Indo-Gangetic)',
            'Central & West Africa',
            'Middle East & North Africa',
            'China (Post-2013 -37% Drop)',
            'Global Average (AQLI 2023)',
            'Southeast Asia',
            'Latin America',
            'Europe',
            'North America (Wildfire-Lifted)',
            'WHO Annual Guideline'
          ],
          datasets: [{
            label: 'Population-Weighted Annual PM2.5 (µg/m³)',
            data: [52.0, 38.0, 36.0, 30.0, 24.1, 24.0, 16.0, 11.5, 9.0, 5.0],
            backgroundColor: [
              P.red, P.purple, P.orange, P.gold, '#14192b',
              P.gold, P.blue, P.blue, P.blue, P.teal
            ],
            borderRadius: 5,
            barThickness: 20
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
                label: function (ctx) {
                  var mult = (ctx.parsed.x / 5).toFixed(1);
                  return ctx.parsed.x.toFixed(1) + ' µg/m³ (' + mult + '× WHO guideline)';
                }
              }
            }
          },
          scales: {
            x: {
              min: 0,
              max: 60,
              title: { display: true, text: 'Annual Average PM2.5 Concentration (µg/m³)', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(154, 167, 189, 0.25)' }
            },
            y: { grid: { display: false } }
          }
        }
      });
    }

    /* -----------------------------------------------------------------------
       Chart 3: Empirical Clean-Air Abatement Milestones
       ----------------------------------------------------------------------- */
    var el3 = document.getElementById('chart-historical-gains');
    if (el3) {
      new Chart(el3, {
        type: 'bar',
        data: {
          labels: [
            'Global Under-5 Air Pollution Deaths (2000–2021)',
            'China National Particulate Pollution (2013–2023)',
            'Global Household Air Pollution Deaths (2000–2021)',
            'Krakow Municipal Solid-Fuel Ban PM2.5 (2016–2023)',
            'Additional Drop from Real-Time Public Monitoring'
          ],
          datasets: [{
            label: 'Documented Percentage Reduction (%)',
            data: [53, 37, 36, 27.6, 12],
            backgroundColor: [P.teal, P.blue, P.teal, P.purple, P.gold],
            borderRadius: 5,
            barThickness: 26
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
                label: function (ctx) { return 'Documented Reduction: -' + ctx.parsed.x + '%'; }
              }
            }
          },
          scales: {
            x: {
              min: 0,
              max: 60,
              title: { display: true, text: 'Observed Reduction in Pollution or Mortality (%)', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(154, 167, 189, 0.25)' }
            },
            y: { grid: { display: false } }
          }
        }
      });
    }

    /* -----------------------------------------------------------------------
       Chart 4: Interactive 2026–2100 Clean-Air Convergence Simulator
       ----------------------------------------------------------------------- */
    var simCanvas = document.getElementById('chart-air-sim');
    var simEnergy = document.getElementById('sim-energy');
    var simCook = document.getElementById('sim-cook');
    var simReg = document.getElementById('sim-reg');
    var simChart = null;

    if (simCanvas && simEnergy && simCook && simReg) {
      var simYears = ['2026', '2035', '2045', '2055', '2065', '2075', '2085', '2100'];

      function computeSim() {
        var energy = parseFloat(simEnergy.value); // 20 to 95
        var cook = parseFloat(simCook.value);     // 30 to 100
        var reg = parseFloat(simReg.value);       // 20 to 95

        document.getElementById('val-energy').textContent = energy + '%';
        document.getElementById('val-cook').textContent = cook + '%';
        document.getElementById('val-reg').textContent = reg + '%';

        // Weighted abatement index (0 to 1)
        var score = ((energy * 0.45) + (cook * 0.30) + (reg * 0.25) - 20) / 76;
        score = Math.max(0.05, Math.min(1.0, score));

        // 2100 global avg PM2.5: ranges from 27.5 µg/m³ (fragmented) down to 5.2 µg/m³ (WHO-aligned)
        var endPm = 27.5 - (score * 22.3);
        endPm = Math.max(5.0, Math.min(28.0, endPm));

        var series = [];
        for (var i = 0; i < simYears.length; i++) {
          var t = i / (simYears.length - 1);
          var val = 24.1 + (endPm - 24.1) * Math.pow(t, 0.78);
          series.push(Number(val.toFixed(1)));
        }

        // Life expectancy gain anchored to AQLI 2025: 24.1 -> 5.0 adds 1.9 years (~0.0995 yrs per µg/m³)
        var lifeGain = Math.max(-0.3, (24.1 - endPm) * (1.9 / 19.1));
        // Avoided deaths (out of 8.1M baseline) and avoided health GDP cost (out of $8.1T)
        var fracReduced = Math.max(0, (24.1 - endPm) / 21.5);
        var avoidedDeaths = Math.min(7.2, fracReduced * 7.1);
        var avoidedGdp = Math.min(7.2, fracReduced * 7.1);

        document.getElementById('out-pm25').textContent = endPm.toFixed(1) + ' µg/m³';
        document.getElementById('out-who-mult').textContent = (endPm / 5).toFixed(1) + '× WHO 5 µg/m³ guideline';
        document.getElementById('out-life').textContent = (lifeGain >= 0 ? '+' : '') + lifeGain.toFixed(1) + ' yrs';
        document.getElementById('out-deaths').textContent = avoidedDeaths.toFixed(1) + 'M / yr';
        document.getElementById('out-gdp').textContent = '$' + avoidedGdp.toFixed(1) + ' tn';

        if (!simChart) {
          simChart = new Chart(simCanvas, {
            type: 'line',
            data: {
              labels: simYears,
              datasets: [
                {
                  label: 'Simulated Global Avg. PM2.5 (µg/m³)',
                  data: series,
                  borderColor: '#38bdf8',
                  backgroundColor: 'rgba(56, 189, 248, 0.2)',
                  borderWidth: 3.2,
                  fill: true,
                  tension: 0.35,
                  pointRadius: 4,
                  pointBackgroundColor: '#ffffff'
                },
                {
                  label: 'WHO Annual Guideline (5 µg/m³)',
                  data: simYears.map(function () { return 5.0; }),
                  borderColor: '#34d399',
                  borderWidth: 1.8,
                  borderDash: [5, 5],
                  pointRadius: 0
                },
                {
                  label: '2023 Baseline (24.1 µg/m³)',
                  data: simYears.map(function () { return 24.1; }),
                  borderColor: 'rgba(167, 139, 250, 0.65)',
                  borderWidth: 1.5,
                  borderDash: [3, 4],
                  pointRadius: 0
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
                  max: 30,
                  ticks: { color: '#94a3b8' },
                  grid: { color: 'rgba(241, 245, 251, 0.1)' }
                },
                x: {
                  ticks: { color: '#94a3b8' },
                  grid: { display: false }
                }
              }
            }
          });
        } else {
          simChart.data.datasets[0].data = series;
          simChart.update();
        }
      }

      var presets = {
        fragmented: { energy: 25, cook: 35, reg: 25 },
        current: { energy: 55, cook: 60, reg: 50 },
        clean: { energy: 80, cook: 85, reg: 75 },
        who: { energy: 95, cook: 100, reg: 95 }
      };

      var presetBtns = document.querySelectorAll('#air-simulator .sim-preset');
      presetBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          presetBtns.forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          var p = presets[btn.getAttribute('data-preset')];
          if (p) {
            simEnergy.value = p.energy;
            simCook.value = p.cook;
            simReg.value = p.reg;
            computeSim();
          }
        });
      });

      [simEnergy, simCook, simReg].forEach(function (inp) {
        inp.addEventListener('input', function () {
          presetBtns.forEach(function (b) { b.classList.remove('active'); });
          computeSim();
        });
      });

      computeSim();
    }

    /* -----------------------------------------------------------------------
       Chart 5: PM2.5 Burden Reduction Leverage Across Five Core Pillars
       ----------------------------------------------------------------------- */
    var el5 = document.getElementById('chart-abatement-levers');
    if (el5) {
      new Chart(el5, {
        type: 'bar',
        data: {
          labels: [
            'Clean Power & Electric Mobility',
            'Universal Clean Cooking Transition',
            'Industrial Scrubbers & Kiln Upgrades',
            'Open Real-Time Monitoring & Enforcement',
            'Zero-Burn Agriculture & Urban Waste Control'
          ],
          datasets: [{
            label: 'Estimated Regional PM2.5 Health Burden Reduction (%)',
            data: [38, 34, 26, 15, 18],
            backgroundColor: [P.blue, P.teal, P.purple, P.gold, P.orange],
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
                label: function (ctx) { return 'Est. Burden Reduction Potential: -' + ctx.parsed.x + '%'; }
              }
            }
          },
          scales: {
            x: {
              min: 0,
              max: 45,
              title: { display: true, text: 'Estimated Reduction in Regional PM2.5 Health Burden (%)', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(154, 167, 189, 0.25)' }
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
