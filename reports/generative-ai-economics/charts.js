/* ==========================================================================
   H Heuristics Digital Report 2026-202 — Generative AI Economics
   Interactive Charts (Chart.js 4.x) + 2025–2100 Regime Explorer + TOC Spy
   Palette: Imperial Sapphire (#1b2640 / #364e80), Cerise-Rose (#c9386b / #e8598a),
            Verdigris-Mint (#189e8c), Warm Slate (#7c8596)
   ========================================================================== */
(function () {
  'use strict';

  const C = {
    navy950: '#12192b',
    navy900: '#1b2640',
    navy700: '#364e80',
    slate:   '#7c8596',
    rose:    '#c9386b',
    roseLt:  '#e8598a',
    mint:    '#189e8c',
    mintLt:  '#26b8a4',
    grid:    'rgba(27, 38, 64, 0.10)',
    ink:     '#181c24',
    muted:   '#656c7a'
  };

  function boot() {
    if (typeof window.Chart === 'undefined') {
      setTimeout(boot, 80);
      return;
    }

    Chart.defaults.font.family = '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif';
    Chart.defaults.color = C.ink;

    initFig1();
    initFig4JCurve();
    initFig2();
    initFig3Labor();
    initFig5Energy();
    initFig6Interactive();
    initTocSpy();
    initCopyCitation();
  }

  /* Figure 1A & 1B: Annualized Global GDP & 10-Yr Cumulative GDP Level Lift */
  function initFig1() {
    const elA = document.getElementById('chart-fig1a');
    if (elA) {
      new Chart(elA.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ['Accenture\n(22 Economies)', 'Goldman Sachs\n(Annualized)', 'McKinsey\n(Low Est.)', 'McKinsey\n(High Est.)'],
          datasets: [{
            label: 'USD Trillions (Annual)',
            data: [0.75, 0.75, 2.6, 4.4],
            backgroundColor: [C.slate, C.navy700, C.mint, C.navy900],
            borderRadius: 6,
            barPercentage: 0.6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => ctx.dataIndex < 2 ? ' < $1.0T / year (median early)' : ` $${ctx.parsed.y.toFixed(1)}T / year`
              }
            }
          },
          scales: {
            y: { min: 0, max: 5, grid: { color: C.grid }, ticks: { callback: (v) => `$${v}T` } },
            x: { grid: { display: false }, ticks: { font: { size: 10.5 } } }
          }
        }
      });
    }

    const elB = document.getElementById('chart-fig1b');
    if (elB) {
      new Chart(elB.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ['Goldman Sachs (Global 10-Yr)', 'IMF (Rapid Diffusion)', 'PWBM (US by 2035)', 'IMF (Slow Diffusion)', 'Acemoglu (Baseline, US)'],
          datasets: [{
            label: 'Cumulative GDP Lift (%)',
            data: [7.0, 4.0, 1.5, 1.3, 1.1],
            backgroundColor: [C.navy900, C.navy700, C.mint, C.roseLt, C.rose],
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
            tooltip: { callbacks: { label: (ctx) => ` +${ctx.parsed.x.toFixed(1)}% cumulative GDP lift` } }
          },
          scales: {
            x: { min: 0, max: 8, grid: { color: C.grid }, ticks: { callback: (v) => `+${v}%` } },
            y: { grid: { display: false }, ticks: { font: { size: 10.5 } } }
          }
        }
      });
    }
  }

  /* Figure 4: Stylized Generative AI Productivity J-Curve */
  function initFig4JCurve() {
    const el = document.getElementById('chart-fig4');
    if (!el) return;
    const yrs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const trueTfp = [0, 0.25, 0.65, 1.2, 1.9, 2.7, 3.55, 4.4, 5.25, 6.1, 6.9, 7.65, 8.35];
    const measTfp = [-0.2, -1.1, -1.55, -0.5, 0.55, 1.45, 2.35, 3.25, 4.15, 5.0, 5.85, 6.65, 7.45];

    new Chart(el.getContext('2d'), {
      type: 'line',
      data: {
        labels: yrs.map((y) => `Yr ${y}`),
        datasets: [
          {
            label: 'True Productivity (Including Intangible Capital Creation)',
            data: trueTfp,
            borderColor: C.mint,
            borderDash: [6, 4],
            borderWidth: 2.6,
            pointRadius: 3,
            tension: 0.35
          },
          {
            label: 'Measured TFP (Conventional National Accounts)',
            data: measTfp,
            borderColor: C.navy900,
            backgroundColor: 'rgba(201, 56, 107, 0.10)',
            borderWidth: 3.2,
            pointRadius: 3.5,
            fill: 'origin',
            tension: 0.35
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', labels: { usePointStyle: true, boxWidth: 10, font: { size: 11.5 } } }
        },
        scales: {
          y: {
            min: -2.5,
            max: 9,
            grid: { color: C.grid },
            title: { display: true, text: 'Cumulative TFP Impact (Stylized Index)', font: { weight: '600' } }
          },
          x: {
            grid: { display: false },
            title: { display: true, text: 'Years Since Commercial General-Purpose Technology Introduction', font: { weight: '600' } }
          }
        }
      }
    });
  }

  /* Figure 2A & 2B: Microeconomic RCT Gains & Realized Weekly Work Hours Saved */
  function initFig2() {
    const elA = document.getElementById('chart-fig2a');
    if (elA) {
      new Chart(elA.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ['Support\n(All Agents)', 'Software Dev.\n(Cui et al.)', 'Assisted Hour\n(Bick et al.)', 'Support\n(Novice Agents)'],
          datasets: [{
            label: 'Productivity Increase (%)',
            data: [14.5, 26, 33, 34],
            backgroundColor: [C.navy700, C.mint, C.rose, C.navy900],
            borderRadius: 6,
            barPercentage: 0.58
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: (ctx) => ` +${ctx.parsed.y}% productivity increase` } }
          },
          scales: {
            y: { min: 0, max: 40, grid: { color: C.grid }, ticks: { callback: (v) => `+${v}%` } },
            x: { grid: { display: false }, ticks: { font: { size: 10.5 } } }
          }
        }
      });
    }

    const elB = document.getElementById('chart-fig2b');
    if (elB) {
      new Chart(elB.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ['Active GenAI Users (Avg.)', 'Information Services (All)', 'All U.S. Workers (Agg.)', 'Leisure & Accomm. (All)'],
          datasets: [{
            label: 'Share of Total Work Hours Saved (%)',
            data: [5.4, 2.6, 1.4, 0.6],
            backgroundColor: [C.navy900, C.mint, C.navy700, C.slate],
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
            tooltip: { callbacks: { label: (ctx) => ` ${ctx.parsed.x}% of weekly work hours saved` } }
          },
          scales: {
            x: { min: 0, max: 6.5, grid: { color: C.grid }, ticks: { callback: (v) => `${v}%` } },
            y: { grid: { display: false }, ticks: { font: { size: 10.5 } } }
          }
        }
      });
    }
  }

  /* Figure 3: Global Employment Exposure & Complementarity by Development Tier */
  function initFig3Labor() {
    const el = document.getElementById('chart-fig3');
    if (!el) return;
    new Chart(el.getContext('2d'), {
      type: 'bar',
      data: {
        labels: ['Advanced Economies (AEs · 60% Exposed)', 'Emerging Markets (EMs · 40% Exposed)', 'Low-Income Countries (LICs · 26% Exposed)'],
        datasets: [
          {
            label: 'High Exposure, High Complementarity (Augmentation)',
            data: [27, 16, 8],
            backgroundColor: C.mint,
            borderRadius: 4
          },
          {
            label: 'High Exposure, Low Complementarity (Substitution Risk)',
            data: [33, 24, 18],
            backgroundColor: C.rose,
            borderRadius: 4
          },
          {
            label: 'Low Exposure (Minimal Direct AI Impact)',
            data: [40, 60, 74],
            backgroundColor: '#d5dce6',
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { usePointStyle: true, boxWidth: 10, font: { size: 11 } } },
          tooltip: { callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}%` } }
        },
        scales: {
          x: { stacked: true, grid: { display: false } },
          y: {
            stacked: true,
            min: 0,
            max: 100,
            grid: { color: C.grid },
            title: { display: true, text: 'Share of Total Employment (%)', font: { weight: '600' } },
            ticks: { callback: (v) => `${v}%` }
          }
        }
      }
    });
  }

  /* Figure 5: Projected Incremental Data Center Electricity Demand by 2030 (IEA) */
  function initFig5Energy() {
    const el = document.getElementById('chart-fig5');
    if (!el) return;
    new Chart(el.getContext('2d'), {
      type: 'bar',
      data: {
        labels: ['United States (+130%)', 'China (+170%)', 'Europe (+70%)', 'Japan (+80%)'],
        datasets: [{
          label: 'Incremental Electricity Demand by 2030 (TWh)',
          data: [240, 175, 45, 15],
          backgroundColor: [C.navy900, C.navy700, C.mint, C.rose],
          borderRadius: 6,
          barPercentage: 0.54
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => ` +${ctx.parsed.y} TWh incremental demand vs. 2024` } }
        },
        scales: {
          y: {
            min: 0,
            max: 270,
            grid: { color: C.grid },
            title: { display: true, text: 'Incremental Electricity Demand (TWh)', font: { weight: '600' } }
          },
          x: { grid: { display: false } }
        }
      }
    });
  }

  /* Figure 6: Interactive Long-Term Cumulative GDP Level Lift Scenarios (2025–2100) */
  function initFig6Interactive() {
    const el = document.getElementById('chart-fig6');
    if (!el) return;

    const years = [2025, 2035, 2045, 2055, 2065, 2075, 2085, 2100];
    const r1 = [0, 1.5, 2.5, 3.0, 3.4, 3.7, 3.95, 4.2];
    const r2 = [0, 3.8, 7.6, 11.4, 14.8, 17.6, 20.0, 22.5];
    const r3 = [0, 6.4, 14.0, 22.8, 31.6, 40.2, 48.5, 58.0];

    const slAdopt = document.getElementById('sl-adopt');
    const slImi   = document.getElementById('sl-imi');
    const slEmde  = document.getElementById('sl-emde');
    const outAdopt = document.getElementById('out-adopt');
    const outImi   = document.getElementById('out-imi');
    const outEmde  = document.getElementById('out-emde');
    const readout  = document.getElementById('sim-readout');

    function computeCustom() {
      const a = Number(slAdopt.value) / 100;
      const i = Number(slImi.value) / 100;
      const e = Number(slEmde.value) / 100;
      // Blend smoothly across the 3 structural regimes
      const wHigh = Math.max(0, Math.min(1, 0.30 * a + 0.45 * i + 0.25 * e));
      return years.map((_, idx) => {
        const val = r1[idx] + (r3[idx] - r1[idx]) * Math.pow(wHigh, 1.15);
        return Number(val.toFixed(1));
      });
    }

    const chart = new Chart(el.getContext('2d'), {
      type: 'line',
      data: {
        labels: years.map(String),
        datasets: [
          {
            label: 'Regime 3: Endogenous R&D & Global Convergence (+58.0%)',
            data: r3,
            borderColor: C.mint,
            borderWidth: 2.6,
            pointRadius: 4,
            tension: 0.22
          },
          {
            label: 'Custom Policy Regime (Sliders)',
            data: computeCustom(),
            borderColor: C.rose,
            backgroundColor: 'rgba(201, 56, 107, 0.10)',
            borderWidth: 3.4,
            pointRadius: 5,
            tension: 0.22
          },
          {
            label: 'Regime 2: Broad GPT Diffusion (+22.5%)',
            data: r2,
            borderColor: C.navy900,
            borderDash: [5, 4],
            borderWidth: 2.2,
            pointRadius: 3.5,
            tension: 0.22
          },
          {
            label: 'Regime 1: Task-Bounded Automation (PWBM, +4.2%)',
            data: r1,
            borderColor: C.slate,
            borderDash: [2, 4],
            borderWidth: 2.2,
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
          legend: { position: 'top', labels: { usePointStyle: true, boxWidth: 10, font: { size: 11 } } },
          tooltip: { callbacks: { label: (ctx) => ` ${ctx.dataset.label.split(' (')[0]}: +${ctx.parsed.y}%` } }
        },
        scales: {
          y: {
            min: 0,
            max: 65,
            grid: { color: C.grid },
            title: { display: true, text: 'Cumulative GDP Level Lift Above Baseline (%)', font: { weight: '600' } },
            ticks: { callback: (v) => `+${v}%` }
          },
          x: {
            grid: { display: false },
            title: { display: true, text: 'Projection Horizon (Year)', font: { weight: '600' } }
          }
        }
      }
    });

    function update() {
      outAdopt.textContent = `${slAdopt.value}%`;
      outImi.textContent   = `${slImi.value}%`;
      outEmde.textContent  = `${slEmde.value}%`;
      const pts = computeCustom();
      chart.data.datasets[1].data = pts;
      chart.update();
      if (readout) {
        readout.innerHTML =
          `<span>Custom Regime → <strong>2035 Lift: +${pts[1].toFixed(1)}%</strong></span>` +
          `<span>2065 Lift: <strong>+${pts[4].toFixed(1)}%</strong></span>` +
          `<span>2100 Lift: <strong>+${pts[7].toFixed(1)}%</strong> above no-AI baseline</span>`;
      }
    }

    [slAdopt, slImi, slEmde].forEach((s) => s && s.addEventListener('input', update));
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
