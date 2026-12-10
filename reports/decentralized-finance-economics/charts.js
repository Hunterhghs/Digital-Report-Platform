/* ==========================================================================
   H Heuristics Digital Report 2026-200
   Decentralized Finance Economics — Interactive Figures 2–5, Kinked Lending
   Curve Simulator, TOC Scroll Spy & Copy Citation
   Palette: Midnight Violet (#271c47 / #503c8c), Glacier Cyan (#0c8599 / #15aabf),
            Warm Apricot-Amber (#d97724 / #e88b3a), Muted Slate (#67607d)
   ========================================================================== */

(function () {
  "use strict";

  const PALETTE = {
    violetDark: "#271c47",
    violet: "#503c8c",
    violetSoft: "rgba(80, 60, 140, 0.14)",
    cyanDark: "#0b6e80",
    cyan: "#0c8599",
    cyanBright: "#15aabf",
    cyanSoft: "rgba(21, 170, 191, 0.16)",
    amber: "#d97724",
    amberBright: "#e88b3a",
    amberSoft: "rgba(217, 119, 36, 0.16)",
    slate: "#67607d",
    grid: "rgba(39, 28, 71, 0.08)"
  };

  function initCharts() {
    if (typeof window.Chart === "undefined") return;

    Chart.defaults.font.family =
      '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif';
    Chart.defaults.color = "#433c59";

    /* ----------------------------------------------------------------------
       Figure 2A: Stock of Tokenized & On-Chain Capital (Late 2026)
       ---------------------------------------------------------------------- */
    const ctx2a = document.getElementById("chart-fig2a");
    if (ctx2a) {
      new Chart(ctx2a, {
        type: "bar",
        data: {
          labels: [
            "Represented Institutional Ledgers*",
            "Stablecoins Market Cap",
            "DeFi TVL (Global)",
            "Distributed Spot RWAs",
            "RWA Active On-Chain AUM"
          ],
          datasets: [
            {
              label: "USD Billions",
              data: [300.0, 278.7, 59.7, 40.0, 35.4],
              backgroundColor: [
                PALETTE.violet,
                PALETTE.violetDark,
                PALETTE.cyan,
                PALETTE.amber,
                PALETTE.slate
              ],
              borderRadius: 4
            }
          ]
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: (ctx) => `$${ctx.parsed.x.toFixed(1)}B` } }
          },
          scales: {
            x: { min: 0, max: 340, grid: { color: PALETTE.grid }, ticks: { callback: (v) => `$${v}B` } },
            y: { grid: { display: false }, ticks: { font: { size: 10.5 } } }
          }
        }
      });
    }

    /* ----------------------------------------------------------------------
       Figure 2B: Weekly On-Chain Settlement & Trading Flows (7-Day Volume)
       ---------------------------------------------------------------------- */
    const ctx2b = document.getElementById("chart-fig2b");
    if (ctx2b) {
      new Chart(ctx2b, {
        type: "bar",
        data: {
          labels: ["Stablecoin\n7d Transfers", "Decentralized\nPerps (7d)", "Spot DEX\nVolume (7d)"],
          datasets: [
            {
              label: "7-Day Volume (USD Billions)",
              data: [322.1, 238.6, 63.0],
              backgroundColor: [PALETTE.violetDark, PALETTE.cyan, PALETTE.amber],
              borderRadius: 5,
              barThickness: 46
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: (ctx) => `$${ctx.parsed.y.toFixed(1)}B (7-day)` } }
          },
          scales: {
            x: { grid: { display: false } },
            y: { min: 0, max: 360, grid: { color: PALETTE.grid }, ticks: { callback: (v) => `$${v}B` } }
          }
        }
      });
    }

    /* ----------------------------------------------------------------------
       Figure 3A: Constant Product AMM Divergence Loss vs. Relative Price
       ---------------------------------------------------------------------- */
    const ctx3a = document.getElementById("chart-fig3a");
    if (ctx3a) {
      const ratios = [0.2, 0.35, 0.5, 0.75, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0];
      const ilData = ratios.map((r) => Number((((2 * Math.sqrt(r)) / (1 + r) - 1) * 100).toFixed(2)));

      new Chart(ctx3a, {
        type: "line",
        data: {
          labels: ratios.map((r) => `${r}×`),
          datasets: [
            {
              label: "Constant Product AMM (x·y = k) Divergence Loss (%)",
              data: ilData,
              borderColor: PALETTE.amber,
              backgroundColor: PALETTE.amberSoft,
              fill: true,
              borderWidth: 2.8,
              pointRadius: (ctx) => ([0.5, 1.0, 2.0, 4.0].includes(ratios[ctx.dataIndex]) ? 5 : 2),
              pointBackgroundColor: PALETTE.violetDark,
              tension: 0.32
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } },
            tooltip: { callbacks: { label: (ctx) => `IL at ${ctx.label}: ${ctx.parsed.y.toFixed(1)}%` } }
          },
          scales: {
            x: { title: { display: true, text: "Relative Asset Price Ratio (P₁ / P₀)" }, grid: { display: false } },
            y: { title: { display: true, text: "Divergence Loss vs. Hold (%)" }, min: -28, max: 2, grid: { color: PALETTE.grid } }
          }
        }
      });
    }

    /* ----------------------------------------------------------------------
       Figure 3B: Interactive Kinked Algorithmic Lending Interest Rate Curve
       ---------------------------------------------------------------------- */
    const ctx3b = document.getElementById("chart-fig3b");
    if (ctx3b) {
      const utils = [0, 10, 20, 30, 40, 50, 60, 70, 75, 80, 85, 90, 95, 100];

      function calcRates(uOpt, s1, s2) {
        const rBase = 2.0;
        const reserveFactor = 0.1;
        const borrow = [];
        const supply = [];
        utils.forEach((u) => {
          let rb;
          if (u <= uOpt) {
            rb = rBase + (u / uOpt) * s1;
          } else {
            rb = rBase + s1 + ((u - uOpt) / (100 - uOpt)) * s2;
          }
          const rs = rb * (u / 100) * (1 - reserveFactor);
          borrow.push(Number(rb.toFixed(2)));
          supply.push(Number(rs.toFixed(2)));
        });
        return { borrow, supply };
      }

      const init = calcRates(80, 4.0, 60);
      const kinkChart = new Chart(ctx3b, {
        type: "line",
        data: {
          labels: utils.map((u) => `${u}%`),
          datasets: [
            {
              label: "Borrow Rate R_b(U)",
              data: init.borrow,
              borderColor: PALETTE.violetDark,
              backgroundColor: PALETTE.violetSoft,
              borderWidth: 2.8,
              pointRadius: 2.5,
              tension: 0.1
            },
            {
              label: "Supply Rate R_s(U)",
              data: init.supply,
              borderColor: PALETTE.cyan,
              borderWidth: 2.4,
              borderDash: [5, 4],
              pointRadius: 2,
              tension: 0.15
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } },
            tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y.toFixed(1)}%` } }
          },
          scales: {
            x: { title: { display: true, text: "Pool Utilization Rate U (%)" }, grid: { display: false } },
            y: { title: { display: true, text: "Annualized Interest Rate (%)" }, min: 0, suggestedMax: 75, grid: { color: PALETTE.grid } }
          }
        }
      });

      const slUopt = document.getElementById("sl-uopt");
      const slS1 = document.getElementById("sl-s1");
      const slS2 = document.getElementById("sl-s2");
      const outUopt = document.getElementById("out-uopt");
      const outS1 = document.getElementById("out-s1");
      const outS2 = document.getElementById("out-s2");

      function updateKink() {
        const uOpt = Number(slUopt.value);
        const s1 = Number(slS1.value);
        const s2 = Number(slS2.value);
        if (outUopt) outUopt.textContent = `${uOpt}%`;
        if (outS1) outS1.textContent = `${s1.toFixed(1)}%`;
        if (outS2) outS2.textContent = `${s2}%`;
        const res = calcRates(uOpt, s1, s2);
        kinkChart.data.datasets[0].data = res.borrow;
        kinkChart.data.datasets[1].data = res.supply;
        kinkChart.update();
      }

      [slUopt, slS1, slS2].forEach((el) => {
        if (el) el.addEventListener("input", updateKink);
      });
    }

    /* ----------------------------------------------------------------------
       Figure 4A: Global Financial Inclusion Progress (Findex 2025)
       ---------------------------------------------------------------------- */
    const ctx4a = document.getElementById("chart-fig4a");
    if (ctx4a) {
      new Chart(ctx4a, {
        type: "bar",
        data: {
          labels: ["Global\nAdults", "Men\n(Global)", "Women\n(Global)", "LMIC\nAdults", "Global\n(2011 Base)"],
          datasets: [
            {
              label: "Account Ownership (%)",
              data: [79, 81, 77, 75, 51],
              backgroundColor: [
                PALETTE.violetDark,
                PALETTE.violet,
                PALETTE.cyan,
                PALETTE.amber,
                PALETTE.slate
              ],
              borderRadius: 5
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: (ctx) => `${ctx.parsed.y}% of adults` } }
          },
          scales: {
            x: { grid: { display: false } },
            y: { min: 0, max: 100, grid: { color: PALETTE.grid }, ticks: { callback: (v) => `${v}%` } }
          }
        }
      });
    }

    /* ----------------------------------------------------------------------
       Figure 4B: Stylized DeFi–Bank Stability Threshold Hypothesis
       ---------------------------------------------------------------------- */
    const ctx4b = document.getElementById("chart-fig4b");
    if (ctx4b) {
      const inc = [15, 25, 35, 45, 55, 58, 65, 75, 85, 95];
      const zEffect = [-0.62, -0.58, -0.49, -0.34, -0.09, 0.0, 0.16, 0.34, 0.43, 0.48];

      new Chart(ctx4b, {
        type: "line",
        data: {
          labels: inc.map((v) => `${v}%`),
          datasets: [
            {
              label: "Marginal Effect of DeFi on Bank Z-Score",
              data: zEffect,
              borderColor: PALETTE.violetDark,
              backgroundColor: PALETTE.cyanSoft,
              fill: false,
              borderWidth: 2.8,
              pointRadius: (ctx) => (inc[ctx.dataIndex] === 58 ? 6 : 3),
              pointBackgroundColor: (ctx) => (inc[ctx.dataIndex] === 58 ? PALETTE.amber : PALETTE.cyan),
              tension: 0.35
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } }
          },
          scales: {
            x: { title: { display: true, text: "Baseline Financial Inclusion & Readiness (%)" }, grid: { display: false } },
            y: { title: { display: true, text: "Marginal Effect on Bank Z-Score" }, min: -0.8, max: 0.6, grid: { color: PALETTE.grid } }
          }
        }
      });
    }

    /* ----------------------------------------------------------------------
       Figure 5: Long-Term Structural Scenarios (2026–2100)
       ---------------------------------------------------------------------- */
    const ctx5 = document.getElementById("chart-fig5");
    if (ctx5) {
      new Chart(ctx5, {
        type: "line",
        data: {
          labels: ["2026", "2030", "2035", "2040", "2050", "2075", "2100"],
          datasets: [
            {
              label: "Scenario 3: Composable Open-Finance Commons (Global Public Rails)",
              data: [12, 22, 36, 52, 74, 89, 95],
              borderColor: PALETTE.cyan,
              backgroundColor: PALETTE.cyanSoft,
              borderWidth: 2.8,
              borderDash: [8, 4],
              pointRadius: 4,
              tension: 0.3
            },
            {
              label: "Scenario 1: Hybrid Institutional Convergence (HyFi & Unified Ledgers)",
              data: [12, 26, 42, 56, 70, 82, 88],
              borderColor: PALETTE.violetDark,
              backgroundColor: PALETTE.violetSoft,
              fill: true,
              borderWidth: 3.2,
              pointRadius: 4.5,
              tension: 0.3
            },
            {
              label: "Scenario 2: Fragmented Regulatory Arbitrage & Persistent Silos",
              data: [12, 18, 22, 25, 29, 34, 38],
              borderColor: PALETTE.amber,
              borderWidth: 2.4,
              borderDash: [3, 4],
              pointRadius: 3.5,
              tension: 0.25
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 13, padding: 12, font: { size: 11.5 } } }
          },
          scales: {
            x: { grid: { display: false } },
            y: {
              title: { display: true, text: "Stylized Open-Rail Financial Integration Index (0–100)" },
              min: 0,
              max: 105,
              grid: { color: PALETTE.grid }
            }
          }
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     TOC Scroll Spy & Copy Citation
     ------------------------------------------------------------------------ */
  function initTocSpy() {
    const tocLinks = Array.from(document.querySelectorAll(".hh-toc a"));
    if (!tocLinks.length) return;
    const targets = tocLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = "#" + entry.target.id;
            tocLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === id));
          }
        });
      },
      { rootMargin: "-18% 0px -70% 0px", threshold: 0 }
    );
    targets.forEach((el) => observer.observe(el));
  }

  function initCopyCite() {
    const btn = document.getElementById("btn-copy-cite");
    const box = document.getElementById("cite-text");
    if (!btn || !box) return;
    btn.addEventListener("click", () => {
      const citation = `${box.textContent.trim()} ${window.location.href}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(citation).then(() => {
          btn.textContent = "Copied citation ✓";
          setTimeout(() => {
            btn.textContent = "Copy citation";
          }, 2200);
        });
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initCharts();
    initTocSpy();
    initCopyCite();
  });
})();
