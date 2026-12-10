/* ==========================================================================
   H Heuristics Digital Report 2026-199
   AI Finance Economics — Interactive Figures 1–5, Policy Studio, TOC Spy & Cite
   Palette: Smoked Espresso (#31241c), Chartreuse-Sage (#678f1f / #8ab833),
            Burnished Rose-Terracotta (#c25943), Warm Slate (#7c7168)
   ========================================================================== */

(function () {
  "use strict";

  const PALETTE = {
    umberDark: "#31241c",
    umber: "#5b4435",
    limeDark: "#4f7014",
    lime: "#678f1f",
    limeBright: "#8ab833",
    limeSoft: "rgba(138, 184, 51, 0.16)",
    terra: "#c25943",
    terraSoft: "rgba(194, 89, 67, 0.16)",
    ochre: "#c48a2c",
    slate: "#7c7168",
    grid: "rgba(49, 36, 28, 0.08)"
  };

  function initCharts() {
    if (typeof window.Chart === "undefined") return;

    Chart.defaults.font.family =
      '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif';
    Chart.defaults.color = "#473d36";

    /* ----------------------------------------------------------------------
       Figure 1A: The AI Adoption-to-Return Gap in Finance
       ---------------------------------------------------------------------- */
    const ctx1a = document.getElementById("chart-fig1a");
    if (ctx1a) {
      new Chart(ctx1a, {
        type: "bar",
        data: {
          labels: [
            "Individual Productivity Gains (McKinsey)",
            "UK Financial Firms Using AI (BoE)",
            "Global FI Active AI Usage (NVIDIA)",
            "Using / Assessing Agentic AI (NVIDIA)",
            "Use Cases Showing KPI Impact (Evident)",
            "Significant EBIT Impact (McKinsey)",
            "Disclosed Concrete ROI (Evident)"
          ],
          datasets: [
            {
              label: "Share (%)",
              data: [80, 75, 65, 42, 12, 6, 1],
              backgroundColor: [
                PALETTE.umberDark,
                PALETTE.umberDark,
                PALETTE.umber,
                PALETTE.umber,
                PALETTE.ochre,
                PALETTE.terra,
                PALETTE.terra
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
            tooltip: { callbacks: { label: (ctx) => `${ctx.parsed.x}%` } }
          },
          scales: {
            x: { min: 0, max: 90, grid: { color: PALETTE.grid }, ticks: { callback: (v) => `${v}%` } },
            y: { grid: { display: false }, ticks: { font: { size: 10.5 } } }
          }
        }
      });
    }

    /* ----------------------------------------------------------------------
       Figure 1B: Digital-Native Institutions: Scale & Profitability
       ---------------------------------------------------------------------- */
    const ctx1b = document.getElementById("chart-fig1b");
    if (ctx1b) {
      new Chart(ctx1b, {
        type: "bar",
        data: {
          labels: ["Robinhood\n(21-24)", "Nubank\n(21-25)", "Revolut\n(21-25)", "Wio\n(23-25)", "WeBank\n(16-20)", "Wise\n(21-25)"],
          datasets: [
            {
              label: "Change in ROE (pp)",
              data: [70, 37, 33, 24, 20, 17],
              backgroundColor: PALETTE.umberDark,
              borderRadius: 4
            },
            {
              label: "Total Assets CAGR (%)",
              data: [10, 39, 50, 113, 61, 31],
              backgroundColor: PALETTE.lime,
              borderRadius: 4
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
            x: { grid: { display: false }, ticks: { font: { size: 10.5 } } },
            y: { min: 0, max: 125, grid: { color: PALETTE.grid } }
          }
        }
      });
    }

    /* ----------------------------------------------------------------------
       Figure 2A: Global Banking ROE Drivers (2015–2025)
       ---------------------------------------------------------------------- */
    const ctx2a = document.getElementById("chart-fig2a");
    if (ctx2a) {
      new Chart(ctx2a, {
        type: "bar",
        data: {
          labels: ["2015 ROE", "Higher Cap Ratio", "Lower Risk Density", "Lower Provisions", "Business Improv.", "2025 ROE"],
          datasets: [
            {
              label: "ROE / Bridge Component (%)",
              data: [
                [0, 10.0],
                [8.8, 10.0],
                [8.8, 10.6],
                [10.6, 10.9],
                [10.9, 13.0],
                [0, 13.0]
              ],
              backgroundColor: [
                PALETTE.umberDark,
                PALETTE.terra,
                PALETTE.lime,
                PALETTE.limeBright,
                PALETTE.limeDark,
                PALETTE.umberDark
              ],
              borderRadius: 4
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
                label: (ctx) => {
                  const labels = ["10.0%", "-1.2 pp", "+1.8 pp", "+0.3 pp", "+2.0 pp", "13.0%"];
                  return labels[ctx.dataIndex];
                }
              }
            }
          },
          scales: {
            x: { grid: { display: false }, ticks: { font: { size: 10 } } },
            y: { min: 0, max: 15, grid: { color: PALETTE.grid }, ticks: { callback: (v) => `${v}%` } }
          }
        }
      });
    }

    /* ----------------------------------------------------------------------
       Figure 2B: IMF AI Investment Unwinding Stress Scenario (2028)
       ---------------------------------------------------------------------- */
    const ctx2b = document.getElementById("chart-fig2b");
    if (ctx2b) {
      new Chart(ctx2b, {
        type: "bar",
        data: {
          labels: ["Global GDP", "Global Consumption\n(Wealth Effect)", "Global Investment"],
          datasets: [
            {
              label: "Deviation from Baseline by 2028 (%)",
              data: [-0.4, -0.6, -1.3],
              backgroundColor: [PALETTE.ochre, PALETTE.terra, "#9c3f2b"],
              borderRadius: 5,
              barThickness: 44
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: (ctx) => `${ctx.parsed.y}% vs. baseline` } }
          },
          scales: {
            x: { grid: { display: false } },
            y: { min: -1.5, max: 0, grid: { color: PALETTE.grid }, ticks: { callback: (v) => `${v}%` } }
          }
        }
      });
    }

    /* ----------------------------------------------------------------------
       Figure 3A: Financial Inclusion & Digital Connectivity (Findex 2025)
       ---------------------------------------------------------------------- */
    const ctx3a = document.getElementById("chart-fig3a");
    if (ctx3a) {
      new Chart(ctx3a, {
        type: "bar",
        data: {
          labels: [
            "LMIC Mobile Phone Ownership",
            "Global Financial Account Ownership",
            "LMIC Financial Account Ownership",
            "LMIC Smartphone Ownership",
            "Unbanked Adults Owning a Phone",
            "Unbanked Adults Owning a Smartphone",
            "LMIC Formal Savings Rate (2024)"
          ],
          datasets: [
            {
              label: "Share (%)",
              data: [84, 79, 75, 64, 69, 41, 40],
              backgroundColor: [
                PALETTE.umber,
                PALETTE.umberDark,
                PALETTE.umberDark,
                PALETTE.umber,
                PALETTE.ochre,
                PALETTE.terra,
                PALETTE.lime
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
            tooltip: { callbacks: { label: (ctx) => `${ctx.parsed.x}%` } }
          },
          scales: {
            x: { min: 0, max: 95, grid: { color: PALETTE.grid }, ticks: { callback: (v) => `${v}%` } },
            y: { grid: { display: false }, ticks: { font: { size: 10.5 } } }
          }
        }
      });
    }

    /* ----------------------------------------------------------------------
       Figure 3B: Developing-Economy MSME Finance Gap ($4.0T Total)
       ---------------------------------------------------------------------- */
    const ctx3b = document.getElementById("chart-fig3b");
    if (ctx3b) {
      new Chart(ctx3b, {
        type: "doughnut",
        data: {
          labels: [
            "Upper-Middle-Income ($2.8T · 70%)",
            "Low & Lower-Middle-Income ($1.1T · 27%)",
            "Other / Unallocated Developing ($0.1T · 3%)"
          ],
          datasets: [
            {
              data: [2.8, 1.1, 0.1],
              backgroundColor: [PALETTE.umberDark, PALETTE.lime, PALETTE.ochre],
              borderWidth: 2,
              borderColor: "#ffffff"
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "58%",
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 12, padding: 10, font: { size: 11 } } },
            tooltip: { callbacks: { label: (ctx) => `${ctx.label}` } }
          }
        }
      });
    }

    /* ----------------------------------------------------------------------
       Figure 4: Analytical Assessment of AI-Induced Financial Risk Vectors
       ---------------------------------------------------------------------- */
    const ctx4 = document.getElementById("chart-fig4");
    if (ctx4) {
      new Chart(ctx4, {
        type: "scatter",
        data: {
          datasets: [
            {
              label: "Critical Operational & Systemic Stability Risk",
              data: [
                { x: 4.75, y: 4.3, name: "AI-Enabled Fraud & Cyberattacks" },
                { x: 4.3, y: 4.6, name: "Third-Party Cloud & Model Concentration" },
                { x: 3.6, y: 4.55, name: "Algorithmic Herding & Procyclicality" }
              ],
              backgroundColor: PALETTE.terra,
              pointRadius: 9,
              pointHoverRadius: 11
            },
            {
              label: "Elevated Market & Governance Risk",
              data: [
                { x: 4.42, y: 3.6, name: "Model Opacity & Auditability Gaps" },
                { x: 3.78, y: 3.95, name: "AI Investment / Valuation Correction Spillovers" },
                { x: 3.98, y: 3.25, name: "Credit Model Bias & Exclusion" }
              ],
              backgroundColor: PALETTE.ochre,
              pointRadius: 8,
              pointHoverRadius: 10
            },
            {
              label: "Structural Convergence & Environmental Risk",
              data: [
                { x: 4.28, y: 2.5, name: "Data Infrastructure & Compute Divergence" },
                { x: 3.85, y: 2.8, name: "Cross-Border Regulatory Fragmentation" },
                { x: 3.2, y: 2.2, name: "Energy & Water Footprint Externalities" }
              ],
              backgroundColor: PALETTE.lime,
              pointRadius: 8,
              pointHoverRadius: 10
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 12, padding: 12, font: { size: 11.5 } } },
            tooltip: {
              callbacks: {
                label: (ctx) => `${ctx.raw.name} — Likelihood: ${ctx.raw.x}/5, Impact: ${ctx.raw.y}/5`
              }
            }
          },
          scales: {
            x: {
              title: { display: true, text: "Near-to-Medium Term Likelihood (1 = Low, 5 = High)" },
              min: 2.7,
              max: 5.2,
              grid: { color: PALETTE.grid }
            },
            y: {
              title: { display: true, text: "Potential Systemic / Macrofinancial Impact (1 = Low, 5 = Severe)" },
              min: 1.8,
              max: 5.1,
              grid: { color: PALETTE.grid }
            }
          }
        }
      });
    }

    /* ----------------------------------------------------------------------
       Figure 5: Interactive 2025–2075 Financial Convergence Policy Studio
       ---------------------------------------------------------------------- */
    const ctx5 = document.getElementById("chart-fig5");
    if (ctx5) {
      const years = ["2025", "2030", "2035", "2040", "2050", "2060", "2075"];
      const scenA = [42, 50, 60, 70, 82, 89, 95];
      const scenB = [42, 46, 51, 56, 64, 70, 76];
      const scenC = [42, 43, 44, 43, 45, 47, 50];

      const convChart = new Chart(ctx5, {
        type: "line",
        data: {
          labels: years,
          datasets: [
            {
              label: "Custom Simulated Pathway (Interactive)",
              data: [...scenA],
              borderColor: PALETTE.limeDark,
              backgroundColor: PALETTE.limeSoft,
              fill: true,
              borderWidth: 3.2,
              pointRadius: 4.5,
              tension: 0.3
            },
            {
              label: "Scenario B: Baseline Gradual Diffusion",
              data: scenB,
              borderColor: PALETTE.umber,
              borderWidth: 2,
              borderDash: [6, 4],
              pointRadius: 3,
              tension: 0.25
            },
            {
              label: "Scenario C: Fragmented Divergence",
              data: scenC,
              borderColor: PALETTE.terra,
              borderWidth: 2,
              borderDash: [2, 4],
              pointRadius: 3,
              tension: 0.2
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
              title: { display: true, text: "Developing-Economy Financial Index (Frontier = 100)" },
              min: 30,
              max: 105,
              grid: { color: PALETTE.grid }
            }
          }
        }
      });

      const slDpi = document.getElementById("sl-dpi");
      const slMsme = document.getElementById("sl-msme");
      const slGov = document.getElementById("sl-gov");
      const outDpi = document.getElementById("out-dpi");
      const outMsme = document.getElementById("out-msme");
      const outGov = document.getElementById("out-gov");

      const kpi2050 = document.getElementById("kpi-2050-idx");
      const kpi2075 = document.getElementById("kpi-2075-idx");
      const kpiGap = document.getElementById("kpi-frontier-gap");
      const kpiRegime = document.getElementById("kpi-regime");

      const PRESETS = {
        scenA: { dpi: 90, msme: 85, gov: 90 },
        scenB: { dpi: 55, msme: 50, gov: 55 },
        scenC: { dpi: 20, msme: 15, gov: 20 }
      };

      function updateConv() {
        const dpi = Number(slDpi.value);
        const msme = Number(slMsme.value);
        const gov = Number(slGov.value);

        if (outDpi) outDpi.textContent = `${dpi}%`;
        if (outMsme) outMsme.textContent = `${msme}%`;
        if (outGov) outGov.textContent = `${gov}%`;

        // Normalized blend factor w in [0, 1] mapping C (0.18) -> B (0.53) -> A (0.88)
        const composite = 0.4 * dpi + 0.3 * msme + 0.3 * gov;
        const w = Math.max(0, Math.min(1, (composite - 18) / 70));

        const series = years.map((_, i) => {
          const val = scenC[i] + w * (scenA[i] - scenC[i]);
          return Number(val.toFixed(1));
        });

        const v2050 = series[4];
        const v2075 = series[6];
        const gap = Math.max(0, 100 - v2075);

        let regime = "Scenario C";
        if (v2075 >= 86) regime = "Scenario A";
        else if (v2075 >= 65) regime = "Scenario B";

        if (kpi2050) kpi2050.textContent = v2050.toFixed(1);
        if (kpi2075) kpi2075.textContent = v2075.toFixed(1);
        if (kpiGap) kpiGap.textContent = `${gap.toFixed(1)}%`;
        if (kpiRegime) kpiRegime.textContent = regime;

        convChart.data.datasets[0].data = series;
        convChart.update();
      }

      [slDpi, slMsme, slGov].forEach((el) => {
        if (el) {
          el.addEventListener("input", () => {
            document.querySelectorAll(".hh-preset-btn").forEach((b) => b.classList.remove("is-active"));
            updateConv();
          });
        }
      });

      document.querySelectorAll(".hh-preset-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = PRESETS[btn.getAttribute("data-preset")];
          if (!p) return;
          document.querySelectorAll(".hh-preset-btn").forEach((b) => b.classList.remove("is-active"));
          btn.classList.add("is-active");
          slDpi.value = p.dpi;
          slMsme.value = p.msme;
          slGov.value = p.gov;
          updateConv();
        });
      });

      updateConv();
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
