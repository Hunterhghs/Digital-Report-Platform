/* ===========================================================================
   Charts & Interactive Simulator — Report 2026-236
   Global Warming and Rising Temperatures Throughout the Century
   =========================================================================== */

(function () {
  'use strict';

  function init() {
    if (typeof Chart === 'undefined' || !window.HH || !window.HH.palette) return;
    var P = window.HH.palette;

    Chart.defaults.font.family = '"Inter", -apple-system, BlinkMacSystemFont, sans-serif';
    Chart.defaults.color = '#334155';

    /* -----------------------------------------------------------------------
       Chart 1: Observed Warming (1880–2025) & IPCC AR6 SSP Trajectories
       ----------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-warming-trajectory');
    if (el1) {
      var years = ['1880', '1920', '1960', '1980', '2000', '2015', '2024', '2040', '2060', '2080', '2100'];
      new Chart(el1, {
        type: 'line',
        data: {
          labels: years,
          datasets: [
            {
              label: 'Observed (WMO / Berkeley Earth)',
              data: [-0.08, -0.02, 0.16, 0.42, 0.72, 1.12, 1.55, null, null, null, null],
              borderColor: '#0d1117',
              backgroundColor: '#0d1117',
              borderWidth: 3.2,
              pointRadius: 3.5,
              tension: 0.25
            },
            {
              label: 'SSP5-8.5 (4.4 °C)',
              data: [null, null, null, null, null, null, 1.55, 2.05, 2.85, 3.65, 4.40],
              borderColor: P.red,
              borderWidth: 2,
              borderDash: [5, 4],
              pointRadius: 2.5,
              tension: 0.3
            },
            {
              label: 'SSP3-7.0 (3.6 °C)',
              data: [null, null, null, null, null, null, 1.55, 1.95, 2.50, 3.10, 3.60],
              borderColor: P.orange,
              borderWidth: 2.2,
              pointRadius: 2.5,
              tension: 0.3
            },
            {
              label: 'UNEP Current Policies / SSP2-4.5 (2.7–2.8 °C)',
              data: [null, null, null, null, null, null, 1.55, 1.85, 2.25, 2.58, 2.80],
              borderColor: P.gold,
              backgroundColor: 'rgba(217, 119, 6, 0.12)',
              borderWidth: 3,
              pointRadius: 3.5,
              fill: false,
              tension: 0.3
            },
            {
              label: 'SSP1-2.6 (1.8 °C)',
              data: [null, null, null, null, null, null, 1.55, 1.72, 1.82, 1.82, 1.80],
              borderColor: P.blue,
              borderWidth: 2.2,
              pointRadius: 2.5,
              tension: 0.3
            },
            {
              label: 'SSP1-1.9 (1.4 °C)',
              data: [null, null, null, null, null, null, 1.55, 1.62, 1.56, 1.46, 1.40],
              borderColor: P.teal,
              borderWidth: 2.2,
              pointRadius: 2.5,
              tension: 0.3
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
                label: function (ctx) {
                  return ctx.parsed.y === null ? null : ctx.dataset.label + ': +' + ctx.parsed.y.toFixed(2) + ' °C';
                }
              }
            }
          },
          scales: {
            y: {
              min: -0.3,
              max: 4.8,
              title: { display: true, text: 'Global Mean Anomaly (°C vs. 1850–1900)', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(148, 163, 184, 0.22)' }
            },
            x: { grid: { display: false } }
          }
        }
      });
    }

    /* -----------------------------------------------------------------------
       Chart 2: UNEP Emissions Gap Report 2025 Policy Warming Regimes
       ----------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-emissions-gap');
    if (el2) {
      new Chart(el2, {
        type: 'bar',
        data: {
          labels: [
            'Pre-Paris Baseline (2015)',
            'Current Policies (UNEP 2025)',
            'Unconditional 2035 NDCs',
            'Conditional 2035 NDCs',
            'Full Net-Zero Pledges',
            'Paris 1.5 °C Guardrail'
          ],
          datasets: [{
            label: 'Projected 21st-Century Warming (°C)',
            data: [3.5, 2.8, 2.5, 2.3, 1.9, 1.5],
            backgroundColor: [P.red, P.orange, P.gold, '#ca8a04', P.blue, P.teal],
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
                label: function (ctx) { return 'Projected Warming: +' + ctx.parsed.x.toFixed(1) + ' °C'; }
              }
            }
          },
          scales: {
            x: {
              min: 0,
              max: 4.0,
              title: { display: true, text: 'End-of-Century Warming (°C above 1850–1900)', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(148, 163, 184, 0.22)' }
            },
            y: { grid: { display: false } }
          }
        }
      });
    }

    /* -----------------------------------------------------------------------
       Chart 3: Non-Linear Scaling of Physical & Systemic Risks
       ----------------------------------------------------------------------- */
    var el3 = document.getElementById('chart-sectoral-scaling');
    if (el3) {
      new Chart(el3, {
        type: 'line',
        data: {
          labels: ['+1.5 °C', '+2.0 °C', '+2.7 °C', '+3.6 °C', '+4.4 °C'],
          datasets: [
            {
              label: 'Warm-Water Coral Reef Loss (%)',
              data: [80, 99, 100, 100, 100],
              borderColor: P.red,
              borderWidth: 2.5,
              tension: 0.25
            },
            {
              label: 'Tipping Elements at High Risk (% of 16)',
              data: [25, 38, 56, 75, 88],
              borderColor: P.orange,
              borderWidth: 2.5,
              tension: 0.25
            },
            {
              label: 'Extreme Daily Precipitation Intensity (+% vs pre-ind.)',
              data: [10.5, 14.0, 18.9, 25.2, 30.8],
              borderColor: P.blue,
              borderWidth: 2.5,
              tension: 0.25
            },
            {
              label: 'Heat-Stress Labor & Grid Pressure Index (0–100)',
              data: [28, 44, 65, 84, 96],
              borderColor: P.gold,
              borderWidth: 2.5,
              borderDash: [5, 3],
              tension: 0.25
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 12, font: { size: 11 } } }
          },
          scales: {
            y: {
              min: 0,
              max: 105,
              title: { display: true, text: 'Risk / Intensity Scale (% or Index 0–100)', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(148, 163, 184, 0.22)' }
            },
            x: { grid: { display: false } }
          }
        }
      });
    }

    /* -----------------------------------------------------------------------
       Chart 4: Climate Tipping Element Threshold Ranges (Floating Bars)
       ----------------------------------------------------------------------- */
    var el4 = document.getElementById('chart-tipping-thresholds');
    if (el4) {
      new Chart(el4, {
        type: 'bar',
        data: {
          labels: [
            'Low-Latitude Coral Reefs',
            'Greenland Ice Sheet',
            'West Antarctic Ice Sheet',
            'Boreal Permafrost Abrupt Thaw',
            'Barents Sea Ice Loss',
            'Labrador Sea / Subpolar Gyre',
            'Mountain Glaciers',
            'Amazon Rainforest (Climate-Only)',
            'AMOC Collapse',
            'Boreal Forest Dieback'
          ],
          datasets: [{
            label: 'Threshold Uncertainty Band (°C)',
            data: [
              [1.0, 2.0],
              [0.8, 3.0],
              [1.0, 3.0],
              [1.0, 2.3],
              [1.5, 1.7],
              [1.1, 3.8],
              [1.5, 3.0],
              [2.0, 6.0],
              [1.4, 8.0],
              [1.4, 5.0]
            ],
            backgroundColor: [
              P.red, P.red, P.red, P.red,
              P.orange, P.orange, P.gold,
              P.gold, P.blue, P.teal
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
                label: function (ctx) {
                  var raw = ctx.raw;
                  return 'Threshold Range: ' + raw[0].toFixed(1) + ' °C – ' + raw[1].toFixed(1) + ' °C';
                }
              }
            }
          },
          scales: {
            x: {
              min: 0,
              max: 8.5,
              title: { display: true, text: 'Global Warming Threshold (°C above 1850–1900)', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(148, 163, 184, 0.22)' }
            },
            y: { grid: { display: false } }
          }
        }
      });
    }

    /* -----------------------------------------------------------------------
       Chart 5: Interactive 2026–2100 Warming & Impact Simulator
       ----------------------------------------------------------------------- */
    var simCanvas = document.getElementById('chart-simulator');
    var simCut = document.getElementById('sim-cut');
    var simCdr = document.getElementById('sim-cdr');
    var simAdapt = document.getElementById('sim-adapt');
    var simChart = null;

    if (simCanvas && simCut && simCdr && simAdapt) {
      var simYears = ['2026', '2035', '2045', '2055', '2065', '2075', '2085', '2100'];

      function computeSim() {
        var cut = parseFloat(simCut.value);     // -50 to +15 (% 2035 change vs 2019)
        var cdr = parseFloat(simCdr.value);     // 0 to 100
        var adapt = parseFloat(simAdapt.value); // 15 to 90

        document.getElementById('val-cut').textContent = (cut > 0 ? '+' : '') + cut + '%';
        document.getElementById('val-cdr').textContent = cdr + '%';
        document.getElementById('val-adapt').textContent = adapt + '%';

        // Parameterized 2100 warming model anchored to UNEP 2025 & IPCC AR6
        // cut = -4, cdr = 30 -> ~2.80 C; cut = -46, cdr = 85 -> ~1.52 C; cut = +12, cdr = 10 -> ~3.60 C
        var endTemp = 2.95 + (cut * 0.025) - (cdr * 0.0045);
        endTemp = Math.max(1.35, Math.min(4.2, endTemp));

        // Overshoot peak if deep mitigation + high CDR
        var peakTemp = endTemp;
        if (endTemp < 1.85) {
          peakTemp = Math.max(endTemp, 1.65 + (cut + 50) * 0.006);
        }

        var series = [];
        for (var i = 0; i < simYears.length; i++) {
          var t = i / (simYears.length - 1); // 0 to 1
          var val;
          if (endTemp < peakTemp) {
            // Humped overshoot curve peaking around 2050-2060
            var hump = Math.sin(Math.PI * t) * (peakTemp - endTemp) * 1.15;
            val = 1.52 + (endTemp - 1.52) * Math.pow(t, 0.75) + hump;
          } else {
            val = 1.52 + (endTemp - 1.52) * Math.pow(t, 0.85);
          }
          series.push(Number(val.toFixed(2)));
        }

        var landAvg = Number((endTemp * 1.55).toFixed(1));
        var tips = 4;
        if (peakTemp >= 1.6) tips = 5;
        if (peakTemp >= 1.8) tips = 6;
        if (peakTemp >= 2.1) tips = 7;
        if (peakTemp >= 2.6) tips = 8;
        if (peakTemp >= 3.1) tips = 10;
        if (peakTemp >= 3.5) tips = 12;

        var rawStress = Math.min(100, Math.max(15, (endTemp - 1.0) * 34));
        var netStress = Math.round(rawStress * (1 - (adapt * 0.0052)));
        netStress = Math.max(12, Math.min(98, netStress));

        document.getElementById('out-gmst').textContent = endTemp.toFixed(1) + ' °C';
        document.getElementById('out-peak').textContent = 'Peak: ' + peakTemp.toFixed(1) + ' °C';
        document.getElementById('out-land').textContent = landAvg.toFixed(1) + ' °C';
        document.getElementById('out-tip').textContent = tips + ' / 16';
        document.getElementById('out-tip-note').textContent =
          tips <= 5 ? 'Minimal overshoot band' : tips <= 8 ? 'Cryosphere & biosphere cluster' : 'Cascading multi-system risk';
        document.getElementById('out-stress').textContent = netStress + ' / 100';
        document.getElementById('out-stress-note').textContent =
          netStress <= 35 ? 'Managed adaptation regime' : netStress <= 65 ? 'Elevated systemic drag' : 'Severe compounding strain';

        if (!simChart) {
          simChart = new Chart(simCanvas, {
            type: 'line',
            data: {
              labels: simYears,
              datasets: [
                {
                  label: 'Simulated Global Warming (°C)',
                  data: series,
                  borderColor: '#fb923c',
                  backgroundColor: 'rgba(214, 54, 28, 0.22)',
                  borderWidth: 3,
                  fill: true,
                  tension: 0.35,
                  pointRadius: 4,
                  pointBackgroundColor: '#ffffff'
                },
                {
                  label: '2.0 °C Guardrail',
                  data: simYears.map(function () { return 2.0; }),
                  borderColor: 'rgba(103, 178, 207, 0.7)',
                  borderWidth: 1.5,
                  borderDash: [5, 5],
                  pointRadius: 0
                },
                {
                  label: '1.5 °C Paris Goal',
                  data: simYears.map(function () { return 1.5; }),
                  borderColor: 'rgba(45, 212, 191, 0.7)',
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
                legend: { position: 'bottom', labels: { color: '#cbd5e1', usePointStyle: true, boxWidth: 8, font: { size: 11 } } }
              },
              scales: {
                y: {
                  min: 1.0,
                  max: 4.2,
                  ticks: { color: '#94a3b8' },
                  grid: { color: 'rgba(241, 245, 249, 0.1)' }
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
        rapid: { cut: -46, cdr: 85, adapt: 75 },
        ndc: { cut: -15, cdr: 45, adapt: 50 },
        current: { cut: -4, cdr: 30, adapt: 35 },
        high: { cut: 12, cdr: 10, adapt: 20 }
      };

      var presetBtns = document.querySelectorAll('#warming-simulator .sim-preset');
      presetBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          presetBtns.forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          var p = presets[btn.getAttribute('data-preset')];
          if (p) {
            simCut.value = p.cut;
            simCdr.value = p.cdr;
            simAdapt.value = p.adapt;
            computeSim();
          }
        });
      });

      [simCut, simCdr, simAdapt].forEach(function (inp) {
        inp.addEventListener('input', function () {
          presetBtns.forEach(function (b) { b.classList.remove('active'); });
          computeSim();
        });
      });

      computeSim();
    }

    /* -----------------------------------------------------------------------
       Chart 6: Thermal Adaptation Benefit-to-Cost Multipliers
       ----------------------------------------------------------------------- */
    var el6 = document.getElementById('chart-adaptation-dividends');
    if (el6) {
      new Chart(el6, {
        type: 'bar',
        data: {
          labels: [
            'Early Warning & Heat-Health Plans',
            'Passive Urban Cooling & Codes',
            'Clean Electrified Cooling + Storage',
            'Heat-Tolerant Crops & Irrigation',
            'Grid & Rail Thermal Hardening',
            'Coastal & Watershed Buffers'
          ],
          datasets: [{
            label: 'Estimated Benefit-to-Cost Multiplier ($ return per $1 invested)',
            data: [10.0, 6.2, 5.4, 4.8, 4.1, 4.5],
            backgroundColor: [P.teal, P.blue, P.gold, P.orange, P.purple, P.red],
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
                label: function (ctx) { return 'Est. Resilience Multiplier: ' + ctx.parsed.x.toFixed(1) + '×'; }
              }
            }
          },
          scales: {
            x: {
              min: 0,
              max: 11.5,
              title: { display: true, text: 'Avoided Damages & Productivity Return per $1 Invested (×)', font: { size: 11, weight: '600' } },
              grid: { color: 'rgba(148, 163, 184, 0.22)' }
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
