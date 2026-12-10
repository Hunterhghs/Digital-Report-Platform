/* ==========================================================================
   H Heuristics Digital Report 2026-201 — AI Productivity Economics
   Interactive Charts (Chart.js 4.x) + 2026–2100 Scenario Explorer + TOC Spy
   Palette: Graphite-Teal (#18343d / #2f6270), Vermilion-Coral (#e05a3a),
            Warm Ochre-Gold (#d4a024), Slate-Steel (#637e87)
   ========================================================================== */
(function () {
  'use strict';

  const C = {
    slate950: '#112229',
    slate900: '#18343d',
    slate700: '#2f6270',
    steel:    '#5c7b85',
    coral:    '#e05a3a',
    coralDk:  '#c94426',
    ochre:    '#d4a024',
    ochreDk:  '#996f0e',
    grid:     'rgba(24, 52, 61, 0.10)',
    ink:      '#162126',
    muted:    '#5c7078'
  };

  function boot() {
    if (typeof window.Chart === 'undefined') {
      setTimeout(boot, 80);
      return;
    }

    Chart.defaults.font.family = '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif';
    Chart.defaults.color = C.ink;

    initFig1();
    initFig2();
    initFig3();
    initFig4Interactive();
    initTocSpy();
    initCopyCitation();
  }

  /* Figure 1: Divergent Macroeconomic Projections of AI-Driven GDP Expansion */
  function initFig1() {
    const el = document.getElementById('chart-fig1');
    if (!el) return;
    new Chart(el.getContext('2d'), {
      type: 'bar',
      data: {
        labels: [
          'Acemoglu (2024) Baseline 10-Yr GDP',
          'Acemoglu (2024) Upper Bound 10-Yr',
          'Penn Wharton (2025) GDP by 2035',
          'Goldman Sachs (2023) 10-Yr Global',
          'J.P. Morgan (2026) 15-Yr US Economy'
        ],
        datasets: [{
          label: 'Projected Cumulative GDP Level Increase (%)',
          data: [1.05, 1.50, 1.50, 7.0, 7.5],
          backgroundColor: [C.steel, C.slate700, C.slate900, C.ochre, C.coral],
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
              label: (ctx) => ` +${ctx.parsed.x.toFixed(2)}% cumulative GDP level lift`
            }
          }
        },
        scales: {
          x: {
            min: 0,
            max: 9,
            grid: { color: C.grid },
            title: { display: true, text: 'Projected Cumulative GDP Level Increase (%)', font: { weight: '600' } },
            ticks: { callback: (v) => `+${v}%` }
          },
          y: {
            grid: { display: false },
            ticks: { font: { size: 12, weight: '500' } }
          }
        }
      }
    });
  }

  /* Figure 2: Empirical Microeconomic Productivity Gains Across Functional Domains */
  function initFig2() {
    const el = document.getElementById('chart-fig2');
    if (!el) return;
    new Chart(el.getContext('2d'), {
      type: 'bar',
      data: {
        labels: [
          ['Customer Support', '(Avg · Brynjolfsson et al.)'],
          ['Software Dev.', '(Stanford HAI, 2026)'],
          ['Task-Level Median', '(PWBM / JPM, 2025–26)'],
          ['Novice Support Gain', '(Skill Compression)'],
          ['Marketing Output', '(Stanford HAI, 2026)']
        ],
        datasets: [{
          label: 'Measured Productivity / Output Gain (%)',
          data: [14.5, 26.0, 28.0, 34.0, 50.0],
          backgroundColor: [C.slate700, C.slate900, C.steel, C.ochre, C.coral],
          borderRadius: 6,
          barPercentage: 0.62
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` +${ctx.parsed.y.toFixed(1)}% measured output / efficiency gain`
            }
          }
        },
        scales: {
          y: {
            min: 0,
            max: 60,
            grid: { color: C.grid },
            title: { display: true, text: 'Measured Output / Productivity Gain (%)', font: { weight: '600' } },
            ticks: { callback: (v) => `+${v}%` }
          },
          x: {
            grid: { display: false },
            ticks: { font: { size: 11.5 } }
          }
        }
      }
    });
  }

  /* Figure 3: Projected Global Data Center Electricity Demand (2024–2035) */
  function initFig3() {
    const el = document.getElementById('chart-fig3');
    if (!el) return;
    new Chart(el.getContext('2d'), {
      type: 'line',
      data: {
        labels: ['2024 (Actual)', '2030 (Projected)', '2035 (Projected)'],
        datasets: [
          {
            label: 'Lift-Off Case (High AI Demand)',
            data: [460, 1250, 1700],
            borderColor: C.coral,
            backgroundColor: 'rgba(224, 90, 58, 0.12)',
            borderDash: [6, 4],
            borderWidth: 2.4,
            pointRadius: 4,
            fill: '+2',
            tension: 0.18
          },
          {
            label: 'IEA Base Case (460 → 1,000 → 1,300 TWh)',
            data: [460, 1000, 1300],
            borderColor: C.slate900,
            backgroundColor: C.slate900,
            borderWidth: 3.2,
            pointRadius: 5.5,
            fill: false,
            tension: 0.18
          },
          {
            label: 'Headwinds / Efficiency Case',
            data: [460, 780, 700],
            borderColor: C.ochreDk,
            borderDash: [3, 4],
            borderWidth: 2.2,
            pointRadius: 4,
            fill: false,
            tension: 0.18
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', labels: { usePointStyle: true, boxWidth: 10, font: { size: 11.5 } } },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label.split(' (')[0]}: ${ctx.parsed.y.toLocaleString()} TWh`
            }
          }
        },
        scales: {
          y: {
            min: 0,
            max: 1900,
            grid: { color: C.grid },
            title: { display: true, text: 'Global Electricity Generation (TWh)', font: { weight: '600' } }
          },
          x: {
            grid: { display: false }
          }
        }
      }
    });
  }

  /* Figure 4: Interactive Long-Term Global Productivity Scenarios (2026–2100) */
  function initFig4Interactive() {
    const el = document.getElementById('chart-fig4');
    if (!el) return;

    const years = [2026, 2035, 2050, 2065, 2080, 2100];
    const scenA = [100, 113, 152, 189, 229, 275];
    const scenB = [100, 119, 168, 226, 294, 387];
    const scenC = [100, 124, 187, 270, 379, 541];

    const slDiff = document.getElementById('sl-diff');
    const slGrid = document.getElementById('sl-grid');
    const slRnd  = document.getElementById('sl-rnd');
    const outDiff = document.getElementById('out-diff');
    const outGrid = document.getElementById('out-grid');
    const outRnd  = document.getElementById('out-rnd');
    const readout = document.getElementById('sim-readout');

    function computeCustom() {
      const diff = Number(slDiff.value) / 100;
      const grid = Number(slGrid.value) / 100;
      const rnd  = Number(slRnd.value);

      // Composite annual TFP rate bounded cleanly between ~0.65% and ~2.55%
      const baseRate = 0.0065 + 0.0075 * diff + 0.0050 * grid + 0.0068 * ((rnd - 1.0) / 0.8);
      const pts = years.map((yr) => {
        const dt = yr - 2026;
        return Math.round(100 * Math.pow(1 + baseRate, dt));
      });
      return { ratePct: baseRate * 100, pts };
    }

    const initial = computeCustom();

    const chart = new Chart(el.getContext('2d'), {
      type: 'line',
      data: {
        labels: years.map(String),
        datasets: [
          {
            label: 'Scenario C: Clean Economic Convergence',
            data: scenC,
            borderColor: C.slate700,
            backgroundColor: C.slate700,
            borderWidth: 2.6,
            pointRadius: 4,
            tension: 0.22
          },
          {
            label: 'Custom Policy Trajectory (Sliders)',
            data: initial.pts,
            borderColor: C.ochre,
            backgroundColor: 'rgba(212, 160, 36, 0.14)',
            borderWidth: 3.4,
            pointRadius: 5,
            fill: false,
            tension: 0.22
          },
          {
            label: 'Scenario B: Managed Augmentation',
            data: scenB,
            borderColor: C.slate900,
            borderWidth: 2.2,
            borderDash: [5, 4],
            pointRadius: 3.5,
            tension: 0.22
          },
          {
            label: 'Scenario A: Concentrated Divergence',
            data: scenA,
            borderColor: C.coral,
            borderWidth: 2.2,
            borderDash: [2, 4],
            pointRadius: 3.5,
            tension: 0.22
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', labels: { usePointStyle: true, boxWidth: 10, font: { size: 11.5 } } },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y} (2026 = 100)`
            }
          }
        },
        scales: {
          y: {
            min: 80,
            max: 620,
            grid: { color: C.grid },
            title: { display: true, text: 'Global Productivity Index (2026 = 100)', font: { weight: '600' } }
          },
          x: {
            grid: { display: false },
            title: { display: true, text: 'Projection Horizon (Year)', font: { weight: '600' } }
          }
        }
      }
    });

    function update() {
      outDiff.textContent = `${slDiff.value}%`;
      outGrid.textContent = `${slGrid.value}%`;
      outRnd.textContent  = `${Number(slRnd.value).toFixed(2)}×`;
      const res = computeCustom();
      chart.data.datasets[1].data = res.pts;
      chart.update();
      if (readout) {
        const idx2050 = res.pts[2];
        const idx2100 = res.pts[5];
        readout.innerHTML =
          `<span>Custom Policy Trajectory → <strong>Implied Long-Run TFP: +${res.ratePct.toFixed(2)}%/yr</strong></span>` +
          `<span>2050 Index: <strong>${idx2050}</strong></span>` +
          `<span>2100 Index: <strong>${idx2100}</strong> (${(idx2100 / 100).toFixed(1)}× 2026 capacity)</span>`;
      }
    }

    [slDiff, slGrid, slRnd].forEach((s) => s && s.addEventListener('input', update));
    update();
  }

  /* Sticky TOC Scroll Spy */
  function initTocSpy() {
    const links = Array.from(document.querySelectorAll('.hh-toc a'));
    const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    if (!sections.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + entry.target.id));
        }
      });
    }, { rootMargin: '-18% 0px -68% 0px', threshold: 0.01 });

    sections.forEach((s) => io.observe(s));
  }

  /* Copy Citation */
  function initCopyCitation() {
    const btn = document.getElementById('btn-copy-cite');
    const txt = document.getElementById('cite-text');
    if (!btn || !txt) return;
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText(txt.textContent.trim()).then(() => {
        const orig = btn.textContent;
        btn.textContent = 'Citation copied';
        setTimeout(() => { btn.textContent = orig; }, 2000);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
