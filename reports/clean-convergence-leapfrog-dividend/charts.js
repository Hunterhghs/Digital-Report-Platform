(function () {
  if (typeof Chart === 'undefined') return;

  (function () {
    var el = document.getElementById('chart-convergence_pathways');
    if (!el) return;
    new Chart(el.getContext('2d'), {
      type: 'line',
      data: {
        labels: ["2025", "2028", "2031", "2035", "2040", "2045", "2050"],
        datasets: [{"label": "Baseline fossil trajectory", "data": [100, 108, 117, 128, 142, 157, 173], "borderColor": "#8B1E2D", "backgroundColor": "#8B1E2D22", "borderWidth": 2, "tension": 0.25, "borderDash": [6, 4]}, {"label": "Accelerated clean leapfrog", "data": [100, 112, 129, 152, 185, 224, 271], "borderColor": "#0F4C5C", "backgroundColor": "#0F4C5C22", "borderWidth": 2, "tension": 0.25}, {"label": "Frontier convergence ceiling", "data": [100, 110, 122, 137, 156, 178, 203], "borderColor": "#B57B2B", "backgroundColor": "#B57B2B22", "borderWidth": 2, "tension": 0.25, "borderDash": [6, 4]}, {"label": "Stalled transition", "data": [100, 103, 105, 107, 109, 111, 113], "borderColor": "#64748B", "backgroundColor": "#64748B22", "borderWidth": 2, "tension": 0.25, "borderDash": [6, 4]}]
      },
      options: {"responsive": true, "maintainAspectRatio": false, "plugins": {"legend": {"position": "bottom"}}, "scales": {"x": {"stacked": false}, "y": {"stacked": false, "title": {"display": true, "text": "GDP per capita index"}}}}
    });
  })();

  (function () {
    var el = document.getElementById('chart-capital_stack');
    if (!el) return;
    new Chart(el.getContext('2d'), {
      type: 'bar',
      data: {
        labels: ["Conventional Debt", "MDB Guarantee Only", "Blended First-Loss", "Full Leapfrog Stack"],
        datasets: [{"label": "Base risk-free + country spread", "data": [6.5, 6.2, 5.4, 4.3], "borderColor": "#0F4C5C", "backgroundColor": "#0F4C5C", "borderWidth": 0, "tension": 0}, {"label": "FX & political risk premium", "data": [3.5, 2.7, 1.9, 1.1], "borderColor": "#B57B2B", "backgroundColor": "#B57B2B", "borderWidth": 0, "tension": 0}, {"label": "Commercial equity / liquidity premium", "data": [2.5, 2.0, 1.5, 1.1], "borderColor": "#8B1E2D", "backgroundColor": "#8B1E2D", "borderWidth": 0, "tension": 0}]
      },
      options: {"responsive": true, "maintainAspectRatio": false, "plugins": {"legend": {"position": "bottom"}}, "scales": {"x": {"stacked": true}, "y": {"stacked": true, "title": {"display": true, "text": "Effective real WACC"}}}}
    });
  })();

  (function () {
    var el = document.getElementById('chart-energy_tier_impact');
    if (!el) return;
    new Chart(el.getContext('2d'), {
      type: 'bar',
      data: {
        labels: ["Tier 1: Basic Lighting", "Tier 2: Charging + Fan", "Tier 3: Productive Appliances", "Tier 4-5: Reliable e-Cooking + Cold Chain"],
        datasets: [{"label": "Local value-added multiplier", "data": [1.0, 1.6, 2.4, 3.8], "borderColor": "#0F4C5C", "backgroundColor": "#0F4C5C", "borderWidth": 0, "tension": 0}, {"label": "Household time-dividend index", "data": [1.0, 1.4, 2.1, 3.2], "borderColor": "#B57B2B", "backgroundColor": "#B57B2B", "borderWidth": 0, "tension": 0}]
      },
      options: {"responsive": true, "maintainAspectRatio": false, "plugins": {"legend": {"position": "bottom"}}, "scales": {"x": {"stacked": false}, "y": {"stacked": false, "title": {"display": true, "text": "Index value"}}}}
    });
  })();

  (function () {
    var el = document.getElementById('chart-diffusion_scurve');
    if (!el) return;
    new Chart(el.getContext('2d'), {
      type: 'line',
      data: {
        labels: ["2025", "2028", "2031", "2035", "2040", "2045", "2050"],
        datasets: [{"label": "Distributed solar + storage", "data": [8, 18, 34, 52, 71, 84, 91], "borderColor": "#0F4C5C", "backgroundColor": "#0F4C5C22", "borderWidth": 2, "tension": 0.25}, {"label": "Electric cooking appliances", "data": [3, 9, 21, 38, 59, 76, 88], "borderColor": "#B57B2B", "backgroundColor": "#B57B2B22", "borderWidth": 2, "tension": 0.25}, {"label": "Productive-use equipment", "data": [5, 12, 25, 41, 60, 74, 83], "borderColor": "#8B1E2D", "backgroundColor": "#8B1E2D22", "borderWidth": 2, "tension": 0.25, "borderDash": [6, 4]}, {"label": "Grid extension baseline", "data": [12, 19, 26, 33, 41, 48, 55], "borderColor": "#64748B", "backgroundColor": "#64748B22", "borderWidth": 2, "tension": 0.25, "borderDash": [6, 4]}]
      },
      options: {"responsive": true, "maintainAspectRatio": false, "plugins": {"legend": {"position": "bottom"}}, "scales": {"x": {"stacked": false}, "y": {"stacked": false, "title": {"display": true, "text": "Adoption share"}}}}
    });
  })();
})();
