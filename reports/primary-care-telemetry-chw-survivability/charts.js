/* Charts & Interactive Primary-Care Telemetry & CHW Survivability Simulator (2026-122) */

(function () {
  'use strict';

  function boot() {
    initScroll();
    if (typeof Chart === 'undefined') return;
    initCharts();
  }

  function initScroll() {
    var bar = document.getElementById('chw-progress-bar');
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
       Figure 1: Verified WHO Hypertension & Nairobi AI-Copilot Benchmarks (%)
       ------------------------------------------------------------------- */
    var el1 = document.getElementById('chart-chw-benchmarks');
    if (el1) {
      new Chart(el1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: [
            'Clinician Adoption of AI Consult Copilot (Nairobi 40k Trial)',
            'LMIC Share of Global Adults With Hypertension (WHO 2025)',
            'Adults With Hypertension Unaware of Condition (WHO 2025)',
            'Reduction in History-Taking Omissions via AI Copilot (Nairobi)',
            'Global Adults With Hypertension Under Control (WHO 2025)',
            'Reduction in Diagnostic Errors via AI Copilot (Nairobi Trial)',
            'Reduction in Treatment Errors via AI Copilot (Nairobi Trial)',
          ],
          datasets: [
            {
              label: 'Verified Share / Reduction (%)',
              data: [75, 67, 44, 32, 23, 16, 13],
              backgroundColor: [
                '#0284c7',
                '#be185d',
                '#e11d48',
                '#0d9488',
                '#64748b',
                '#15803d',
                '#16a34a',
              ],
              borderRadius: 6,
              barPercentage: 0.66,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#170f14',
              padding: 10,
              cornerRadius: 8,
              callbacks: {
                label: function (ctx) { return ' ' + ctx.parsed.x + '%'; },
              },
            },
          },
          scales: {
            x: {
              min: 0,
              max: 85,
              grid: { color: 'rgba(23,15,20,0.06)' },
              ticks: { color: '#6f5e68', callback: function (v) { return v + '%'; } },
            },
            y: {
              grid: { display: false },
              ticks: { color: '#170f14', font: { weight: '500' } },
            },
          },
        },
      });
    }

    /* -------------------------------------------------------------------
       Figure 2: Interactive 2025–2050 Survivability & Healthspan Simulator
       ------------------------------------------------------------------- */
    var el2 = document.getElementById('chart-chw-sim');
    if (!el2) return;

    var inChw = document.getElementById('in-chw');
    var inTel = document.getElementById('in-tel');
    var inAi = document.getElementById('in-ai');
    var outChw = document.getElementById('out-chw');
    var outTel = document.getElementById('out-tel');
    var outAi = document.getElementById('out-ai');
    var kCut = document.getElementById('k-cut');
    var kHtn = document.getElementById('k-htn');
    var kRoi = document.getElementById('k-roi');
    var kVerdict = document.getElementById('k-verdict');
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.hh-preset'));

    var PRESETS = {
      frag: { c: 20, t: 15, a: 10 },
      core: { c: 65, t: 60, a: 55 },
      mesh: { c: 90, t: 90, a: 85 },
    };

    var years = ['2025', '2028', '2031', '2034', '2037', '2040', '2043', '2046', '2050'];
    var offsets = [0, 3, 6, 9, 12, 15, 18, 21, 25];

    function runModel(chwPct, telPct, aiPct) {
      var nc = chwPct / 100;
      var nt = telPct / 100;
      var na = aiPct / 100;
      var synergy = Math.pow(nc * nt * Math.max(0.1, na), 1 / 3);
      var composite = 0.40 * nc + 0.34 * nt + 0.26 * na;
      var lossCut = Math.min(72, Math.round(6 + 46 * composite + 18 * synergy));
      var htnCtrl = Math.min(78, Math.round(23 + 38 * (0.55 * nc + 0.45 * nt) + 12 * na));
      var roi = (6.5 + 5.8 * composite + 2.4 * synergy).toFixed(1);
      var annualGain = 0.005 + 0.021 * composite + 0.007 * synergy;
      var series = offsets.map(function (t) {
        var val = 100 * Math.pow(1 + annualGain, t);
        return Math.round(val * 10) / 10;
      });
      return { series: series, composite: composite, lossCut: lossCut, htnCtrl: htnCtrl, roi: roi };
    }

    var fragRef = runModel(20, 15, 10);

    var simChart = new Chart(el2.getContext('2d'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Active AI-CHW Telemetry Healthspan Index (2025 = 100)',
            data: [],
            borderColor: '#ec4899',
            backgroundColor: 'rgba(236, 72, 153, 0.18)',
            fill: true,
            borderWidth: 3,
            tension: 0.34,
            pointRadius: 3.5,
            pointBackgroundColor: '#f9a8d4',
          },
          {
            label: 'Fragmented Clinic Baseline (2025 = 100)',
            data: fragRef.series,
            borderColor: '#64748b',
            borderWidth: 2.2,
            borderDash: [5, 5],
            tension: 0.34,
            pointRadius: 0,
          },
        ],
      },
      options: {
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            align: 'start',
            labels: { color: '#cbd5e1', usePointStyle: true, boxWidth: 8, padding: 12 },
          },
          tooltip: {
            backgroundColor: '#1e293b',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y; },
            },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: {
            min: 95,
            max: 230,
            grid: { color: 'rgba(255,255,255,0.08)' },
            ticks: { color: '#94a3b8' },
          },
        },
      },
    });

    function sync() {
      var c = Number(inChw.value);
      var t = Number(inTel.value);
      var a = Number(inAi.value);

      outChw.textContent = c + '%';
      outTel.textContent = t + '%';
      outAi.textContent = a + '%';

      var res = runModel(c, t, a);
      var verdict = res.composite >= 0.74 ? 'Survivability Mesh' : res.composite >= 0.45 ? 'Equipped Frontline' : 'Late-Detection Trap';

      kCut.textContent = '-' + res.lossCut + '%';
      kHtn.textContent = res.htnCtrl + '%';
      kRoi.textContent = res.roi + ':1';
      kVerdict.textContent = verdict;

      simChart.data.datasets[0].data = res.series;
      simChart.update('none');

      presetBtns.forEach(function (btn) {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        btn.classList.toggle('is-on', Boolean(pr && pr.c === c && pr.t === t && pr.a === a));
      });
    }

    [inChw, inTel, inAi].forEach(function (el) { el.addEventListener('input', sync); });
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.getAttribute('data-preset')];
        if (!pr) return;
        inChw.value = pr.c;
        inTel.value = pr.t;
        inAi.value = pr.a;
        sync();
      });
    });

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
