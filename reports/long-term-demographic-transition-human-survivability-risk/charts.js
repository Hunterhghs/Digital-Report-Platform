/* ===========================================================================
   Charts & Interactive Equilibrium Simulator — Report 2026-239
   The Long-Term Global Demographic Transition and the Persistence of
   Human Survivability Risk
   =========================================================================== */

(function () {
  'use strict';

  function init() {
    if (typeof Chart === 'undefined' || !window.HH || !window.HH.palette) return;
    var P = window.HH.palette;

    Chart.defaults.font.family = '"Source Sans 3", -apple-system, BlinkMacSystemFont, sans-serif';
    Chart.defaults.color = '#394741';

    /* -----------------------------------------------------------------------
       Chart 1: Europe vs. Africa Population Inversion (1900–2100)
       ----------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-africa-europe');
    if (el1) {
      new Chart(el1, {
        type: 'line',
        data: {
          labels: ['1900', '1950', '1980', '2000', '2024', '2050', '2070', '2080', '2090', '2100'],
          datasets: [
            {
              label: 'Africa Population (Millions)',
              data: [139, 228, 483, 819, 1515, 2467, 3145, 3425, 3649, 3814],
              borderColor: P.red,
              backgroundColor: 'rgba(124, 29, 46, 0.14)',
              borderWidth: 3.2,
              fill: true,
              tension: 0.3,
              pointRadius: 3.5
            },
            {
              label: 'Europe Population (Millions)',
              data: [407, 549, 694, 726, 745, 703, 649, 626, 609, 592],
              borderColor: P.teal,
              backgroundColor: 'rgba(29, 99, 75, 0.08)',
              borderWidth: 2.8,
              borderDash: [5, 4],
              fill: false,
              tension: 0.3,
              pointRadius: 3.5
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 14, font: { size: 11 } } },
            tooltip: {
              callbacks: {
                label: function (ctx) { return ctx.dataset.label + ': ' + ctx.parsed.y.toLocaleString() + 'M'; }
              }
            }
          },
          scales: {
            y: {
              min: 0,
              max: 4200,
              title: { display: true, text: 'Population (Millions) — UN WPP 2024 Medium', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(159, 168, 163, 0.25)' }
            },
            x: { grid: { display: false } }
          }
        }
      });
    }

    /* -----------------------------------------------------------------------
       Chart 2: Global Fertility Bifurcation vs. 2.1 Replacement Rate
       ----------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-fertility-collapse');
    if (el2) {
      new Chart(el2, {
        type: 'bar',
        data: {
          labels: [
            'Sub-Saharan Africa (Current)',
            'Replacement Threshold (2.10)',
            'Global Average (2050 Proj.)',
            'United States & Australia',
            'Global Average (2100 Proj.)',
            'United Kingdom',
            'Canada',
            'Japan',
            'China',
            'Italy',
            'South Korea'
          ],
          datasets: [{
            label: 'Total Fertility Rate (Births per Woman)',
            data: [4.2, 2.10, 1.83, 1.64, 1.59, 1.49, 1.46, 1.26, 1.23, 1.21, 0.82],
            backgroundColor: [
              P.red, '#133429', P.gold, P.blue, P.gold,
              P.blue, P.blue, P.purple, P.purple, P.purple, P.purple
            ],
            borderRadius: 4,
            barThickness: 18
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
                label: function (ctx) { return 'TFR: ' + ctx.parsed.x.toFixed(2) + ' births / woman'; }
              }
            }
          },
          scales: {
            x: {
              min: 0,
              max: 4.8,
              title: { display: true, text: 'Total Fertility Rate (Births per Woman)', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(159, 168, 163, 0.25)' }
            },
            y: { grid: { display: false } }
          }
        }
      });
    }

    /* -----------------------------------------------------------------------
       Chart 3: Deep-Time Persistence vs. Human System Turnover (Log10 Years)
       ----------------------------------------------------------------------- */
    var el3 = document.getElementById('chart-deep-time-inertia');
    if (el3) {
      new Chart(el3, {
        type: 'bar',
        data: {
          labels: [
            'Energy Grid & Industrial Turnover (~40 yrs)',
            'Demographic Fertility Transition (~80 yrs)',
            'Urban Street Grid & Port Lock-In (~200 yrs)',
            'Deep-Ocean Heat & Permafrost Thaw (~1,000 yrs)',
            'CO₂ Thermal Persistence & Ice Sheets (~10,000+ yrs)',
            'Silicate Weathering Carbon Removal (~100,000 yrs)'
          ],
          datasets: [{
            label: 'Characteristic Timescale (Years, Log Scale)',
            data: [40, 80, 200, 1000, 10000, 100000],
            backgroundColor: [P.teal, P.blue, P.gold, P.orange, P.red, '#4a121d'],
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
                label: function (ctx) { return 'Characteristic Scale: ~' + ctx.parsed.x.toLocaleString() + ' years'; }
              }
            }
          },
          scales: {
            x: {
              type: 'logarithmic',
              min: 10,
              max: 200000,
              title: { display: true, text: 'Characteristic Duration (Years, Logarithmic Scale)', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(159, 168, 163, 0.25)' }
            },
            y: { grid: { display: false } }
          }
        }
      });
    }

    /* -----------------------------------------------------------------------
       Chart 4: Interactive 2026–2200 Survivability Equilibrium Simulator
       ----------------------------------------------------------------------- */
    var simCanvas = document.getElementById('chart-trap-sim');
    var simWarm = document.getElementById('sim-warm');
    var simTech = document.getElementById('sim-tech');
    var simInst = document.getElementById('sim-inst');
    var simChart = null;

    if (simCanvas && simWarm && simTech && simInst) {
      var simYears = ['2026', '2040', '2060', '2080', '2100', '2130', '2160', '2200'];

      function computeSim() {
        var warm = parseFloat(simWarm.value); // 1.5 to 3.6 °C
        var tech = parseFloat(simTech.value); // 15 to 95 %
        var inst = parseFloat(simInst.value); // 15 to 95 %

        document.getElementById('val-warm').textContent = warm.toFixed(1) + ' °C';
        document.getElementById('val-tech').textContent = tech + '%';
        document.getElementById('val-inst').textContent = inst + '%';

        // Hazard pressure (0–100) vs Adaptive capacity (0–100)
        var hazard = Math.min(100, Math.max(20, (warm - 1.1) * 38));
        var capacity = (tech * 0.55) + (inst * 0.45);
        var margin = Math.round(capacity - hazard);

        // Share of humanity in chronic high survivability risk (%) in 2100 and 2200
        var share2100 = Math.max(6, Math.min(72, 26 + (hazard - capacity) * 0.55));
        var share2200;
        if (margin >= 12) {
          // Adaptive Escape Velocity: risk declines continuously post-2100
          share2200 = Math.max(4, share2100 * 0.48);
        } else if (margin >= -8) {
          // Partial plateau / uneven bifurcation
          share2200 = Math.max(12, share2100 * 0.88);
        } else {
          // Survivability Equilibrium Trap: stabilizes at high unsafe level or worsens
          share2200 = Math.min(78, share2100 * 1.08);
        }

        var series = [];
        for (var i = 0; i < simYears.length; i++) {
          var val;
          if (i <= 4) {
            var t1 = i / 4; // 2026 -> 2100
            val = 24 + (share2100 - 24) * Math.pow(t1, 0.85);
          } else {
            var t2 = (i - 4) / 3; // 2100 -> 2200
            val = share2100 + (share2200 - share2100) * t2;
          }
          series.push(Number(val.toFixed(1)));
        }

        var persistIdx = Math.max(10, Math.min(96, Math.round(share2200 * 1.25)));
        var regimeLabel, regimeNote;
        if (margin >= 15) {
          regimeLabel = 'Escape Velocity';
          regimeNote = 'Adaptation outpaces physical risk';
        } else if (margin >= -8) {
          regimeLabel = 'Uneven Drift';
          regimeNote = 'Bifurcated regional resilience';
        } else {
          regimeLabel = 'Equilibrium Trap';
          regimeNote = 'Chronic unsafe baseline lock-in';
        }

        document.getElementById('out-regime').textContent = regimeLabel;
        document.getElementById('out-regime-note').textContent = regimeNote;
        document.getElementById('out-share').textContent = Math.round(share2100) + '%';
        document.getElementById('out-margin').textContent = (margin >= 0 ? '+' : '') + margin + ' pts';
        document.getElementById('out-persist').textContent = persistIdx + ' / 100';

        if (!simChart) {
          simChart = new Chart(simCanvas, {
            type: 'line',
            data: {
              labels: simYears,
              datasets: [
                {
                  label: 'Global Population in Chronic Survivability Risk (%)',
                  data: series,
                  borderColor: '#f3c978',
                  backgroundColor: 'rgba(240, 138, 154, 0.22)',
                  borderWidth: 3.2,
                  fill: true,
                  tension: 0.34,
                  pointRadius: 4,
                  pointBackgroundColor: '#ffffff'
                },
                {
                  label: 'Trap Threshold (~35% Chronic Risk)',
                  data: simYears.map(function () { return 35; }),
                  borderColor: 'rgba(240, 138, 154, 0.72)',
                  borderWidth: 1.5,
                  borderDash: [5, 5],
                  pointRadius: 0
                },
                {
                  label: 'Resilient Target (<12% Risk)',
                  data: simYears.map(function () { return 12; }),
                  borderColor: 'rgba(127, 180, 192, 0.75)',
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
                legend: { position: 'bottom', labels: { color: '#dbe3df', usePointStyle: true, boxWidth: 8, font: { size: 11 } } }
              },
              scales: {
                y: {
                  min: 0,
                  max: 80,
                  ticks: { color: '#b4c4bc', callback: function (v) { return v + '%'; } },
                  grid: { color: 'rgba(246, 244, 238, 0.1)' }
                },
                x: {
                  ticks: { color: '#b4c4bc' },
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
        trap: { warm: 3.2, tech: 25, inst: 25 },
        drift: { warm: 2.7, tech: 50, inst: 45 },
        converge: { warm: 2.1, tech: 75, inst: 70 },
        escape: { warm: 1.7, tech: 90, inst: 85 }
      };

      var presetBtns = document.querySelectorAll('#equilibrium-simulator .sim-preset');
      presetBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          presetBtns.forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          var p = presets[btn.getAttribute('data-preset')];
          if (p) {
            simWarm.value = p.warm;
            simTech.value = p.tech;
            simInst.value = p.inst;
            computeSim();
          }
        });
      });

      [simWarm, simTech, simInst].forEach(function (inp) {
        inp.addEventListener('input', function () {
          presetBtns.forEach(function (b) { b.classList.remove('active'); });
          computeSim();
        });
      });

      computeSim();
    }

    /* -----------------------------------------------------------------------
       Chart 5: Five Levers for Achieving Adaptive Escape Velocity
       ----------------------------------------------------------------------- */
    var el5 = document.getElementById('chart-escape-drivers');
    if (el5) {
      new Chart(el5, {
        type: 'bar',
        data: {
          labels: [
            'Clean Electrification & Universal Cooling',
            'Sovereign WACC Compression & Blended Finance',
            'AI-Enabled Health, Education & Resilient Ag',
            'Climate-Adapted Secondary City Grids',
            'Global Emissions Peak & Long-Term Drawdown'
          ],
          datasets: [{
            label: 'Estimated Chronic Risk Reduction Leverage (%)',
            data: [38, 32, 30, 26, 35],
            backgroundColor: [P.teal, P.blue, P.gold, P.purple, P.red],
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
                label: function (ctx) { return 'Est. Long-Term Risk Reduction: -' + ctx.parsed.x + '%'; }
              }
            }
          },
          scales: {
            x: {
              min: 0,
              max: 45,
              title: { display: true, text: 'Estimated Reduction in Chronic Survivability Risk (%)', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(159, 168, 163, 0.25)' }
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
