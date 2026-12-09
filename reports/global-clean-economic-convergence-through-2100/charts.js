/* ==========================================================================
   H Heuristics Digital Report 2026-198
   Global Clean Economic Convergence Through 2100
   Interactive Charts (Chart.js), 2100 Convergence Arithmetic Simulator,
   TOC Scroll Spy & Copy Citation
   Palette: Nordic Cobalt-Indigo (#132b57 / #2756a3), Bright Saffron-Marigold (#d68816),
            Crisp Viridian-Mint (#14856e), Slate (#5b6b84)
   ========================================================================== */

(function () {
  "use strict";

  const PALETTE = {
    cobaltDark: "#132b57",
    cobalt: "#2756a3",
    cobaltSoft: "rgba(39, 86, 163, 0.14)",
    amber: "#d68816",
    amberBright: "#f0a830",
    amberSoft: "rgba(214, 136, 22, 0.18)",
    mint: "#14856e",
    mintSoft: "rgba(20, 133, 110, 0.16)",
    slate: "#5b6b84",
    grid: "rgba(19, 43, 87, 0.08)",
    ink: "#121c2d"
  };

  function initCharts() {
    if (typeof window.Chart === "undefined") return;

    Chart.defaults.font.family =
      '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif';
    Chart.defaults.color = "#36455e";

    /* ----------------------------------------------------------------------
       Figure 1: Global Baseline Access Gaps (Table 2, c. 2022–23)
       ---------------------------------------------------------------------- */
    const ctxGaps = document.getElementById("chart-gaps");
    if (ctxGaps) {
      new Chart(ctxGaps, {
        type: "bar",
        data: {
          labels: [
            "Without safely managed sanitation",
            "Offline population (ITU 2023)",
            "Without safely managed drinking water",
            "Without clean cooking access",
            "Without electricity (~80% in SSA)"
          ],
          datasets: [
            {
              label: "Affected population (billions)",
              data: [3.5, 2.6, 2.2, 2.1, 0.685],
              backgroundColor: [
                PALETTE.cobaltDark,
                PALETTE.cobalt,
                PALETTE.mint,
                PALETTE.amber,
                "#b84a39"
              ],
              borderRadius: 5,
              barThickness: 26
            }
          ]
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) =>
                  ctx.parsed.x < 1
                    ? `~${Math.round(ctx.parsed.x * 1000)} million people`
                    : `~${ctx.parsed.x.toFixed(1)} billion people`
              }
            }
          },
          scales: {
            x: {
              title: { display: true, text: "Billions of people (rounded global benchmarks)" },
              min: 0,
              max: 4.0,
              grid: { color: PALETTE.grid }
            },
            y: {
              grid: { display: false }
            }
          }
        }
      });
    }

    /* ----------------------------------------------------------------------
       Figure 2: Interactive 2025–2100 Convergence Arithmetic Simulator
       ---------------------------------------------------------------------- */
    const ctx2100 = document.getElementById("chart-2100");
    if (ctx2100) {
      const years = [2025, 2035, 2045, 2055, 2060, 2070, 2080, 2090, 2100];

      function computeSeries(startGap, gFrontPct, gLagPct) {
        const gf = gFrontPct / 100;
        const gl = gLagPct / 100;
        return years.map((yr) => {
          const t = yr - 2025;
          return Number((startGap * Math.pow((1 + gf) / (1 + gl), t)).toFixed(2));
        });
      }

      const simChart = new Chart(ctx2100, {
        type: "line",
        data: {
          labels: years.map(String),
          datasets: [
            {
              label: "Selected pathway (interactive)",
              data: computeSeries(22, 1.5, 4.5),
              borderColor: PALETTE.mint,
              backgroundColor: PALETTE.mintSoft,
              fill: true,
              borderWidth: 3.2,
              pointRadius: 4.2,
              pointBackgroundColor: PALETTE.mint,
              tension: 0.28
            },
            {
              label: "Scenario B reference (2.5% lagging / 1.5% frontier)",
              data: computeSeries(22, 1.5, 2.5),
              borderColor: PALETTE.amber,
              borderWidth: 2,
              borderDash: [6, 4],
              pointRadius: 2.5,
              tension: 0.25
            },
            {
              label: "No catch-up reference (1.5% lagging = 22×)",
              data: computeSeries(22, 1.5, 1.5),
              borderColor: PALETTE.slate,
              borderWidth: 1.6,
              borderDash: [3, 4],
              pointRadius: 0
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 14, padding: 12, font: { size: 11.5 } } },
            tooltip: {
              callbacks: {
                label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y.toFixed(1)}×`
              }
            }
          },
          scales: {
            x: { grid: { display: false } },
            y: {
              title: { display: true, text: "Income ratio (frontier / lagging economy)" },
              min: 0,
              suggestedMax: 26,
              grid: { color: PALETTE.grid },
              ticks: {
                callback: (v) => `${v}×`
              }
            }
          }
        }
      });

      const slLag = document.getElementById("sl-lag-g");
      const slFront = document.getElementById("sl-front-g");
      const slStart = document.getElementById("sl-start-gap");
      const outLag = document.getElementById("out-lag-g");
      const outFront = document.getElementById("out-front-g");
      const outStart = document.getElementById("out-start-gap");

      const kpi2100 = document.getElementById("kpi-2100-ratio");
      const kpi2060 = document.getElementById("kpi-2060-ratio");
      const kpiClosed = document.getElementById("kpi-gap-closed");
      const kpiTag = document.getElementById("kpi-scenario-tag");

      const PRESETS = {
        stagnation: { lag: 1.5, front: 1.5, start: 22 },
        divergent: { lag: 2.0, front: 1.5, start: 22 },
        gradual: { lag: 2.5, front: 1.5, start: 22 },
        strong: { lag: 3.5, front: 1.5, start: 22 },
        accelerated: { lag: 4.5, front: 1.5, start: 22 }
      };

      function updateSimulator() {
        const gLag = Number(slLag.value);
        const gFront = Number(slFront.value);
        const startGap = Number(slStart.value);

        if (outLag) outLag.textContent = `${gLag.toFixed(1)}%/yr`;
        if (outFront) outFront.textContent = `${gFront.toFixed(1)}%/yr`;
        if (outStart) outStart.textContent = `${startGap}×`;

        const series = computeSeries(startGap, gFront, gLag);
        const ratio2060 = series[4];
        const ratio2100 = series[series.length - 1];
        const closedPct = Math.max(0, Math.min(100, ((startGap - ratio2100) / (startGap - 1)) * 100));

        let tag = "Scenario A";
        if (ratio2100 <= 5.5) tag = "Scenario C";
        else if (ratio2100 <= 11.5) tag = "Scenario B";

        if (kpi2100) kpi2100.textContent = `${ratio2100.toFixed(1)}×`;
        if (kpi2060) kpi2060.textContent = `${ratio2060.toFixed(1)}×`;
        if (kpiClosed) kpiClosed.textContent = `${closedPct.toFixed(1)}%`;
        if (kpiTag) kpiTag.textContent = tag;

        simChart.data.datasets[0].data = series;
        simChart.data.datasets[1].data = computeSeries(startGap, gFront, 2.5);
        simChart.data.datasets[2].data = computeSeries(startGap, gFront, gFront);
        simChart.update();
      }

      [slLag, slFront, slStart].forEach((el) => {
        if (el) {
          el.addEventListener("input", () => {
            document.querySelectorAll(".hh-preset-btn").forEach((b) => b.classList.remove("is-active"));
            updateSimulator();
          });
        }
      });

      document.querySelectorAll(".hh-preset-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = PRESETS[btn.getAttribute("data-preset")];
          if (!p) return;
          document.querySelectorAll(".hh-preset-btn").forEach((b) => b.classList.remove("is-active"));
          btn.classList.add("is-active");
          slLag.value = p.lag;
          slFront.value = p.front;
          slStart.value = p.start;
          updateSimulator();
        });
      });

      updateSimulator();
    }
  }

  /* ------------------------------------------------------------------------
     TOC Scroll Spy
     ------------------------------------------------------------------------ */
  function initTocSpy() {
    const tocLinks = Array.from(document.querySelectorAll(".hh-toc a"));
    if (!tocLinks.length) return;

    const targets = tocLinks
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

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

  /* ------------------------------------------------------------------------
     Copy Citation Button (Dynamically appends live page URL)
     ------------------------------------------------------------------------ */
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
