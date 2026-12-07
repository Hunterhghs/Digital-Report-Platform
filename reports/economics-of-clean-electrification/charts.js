/* ===========================================================================
   Report 2026-170: The Economics of Clean Electrification
   Figure 1: 2025 Global Weighted Average LCOE by Renewable Technology (IRENA)
   Figure 2: 21st-Century Clean Electrification & Development Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    teal: "#0f766e",
    tealLight: "#2dd4bf",
    emerald: "#059669",
    solar: "#d97706",
    solarLight: "#fbbf24",
    slate: "#64748b",
    gridLight: "rgba(13, 31, 34, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("ece-progress-bar");
  const navLinks = Array.from(document.querySelectorAll(".hh-topbar__chapters a"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function onScroll() {
    if (progressBar) {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (h.scrollTop / max) * 100)) : 0;
      progressBar.style.width = pct.toFixed(1) + "%";
    }
    const y = window.scrollY + 130;
    let activeId = sections[0] ? sections[0].id : null;
    for (const sec of sections) {
      if (sec.offsetTop <= y) activeId = sec.id;
    }
    navLinks.forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("href") === "#" + activeId);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (typeof Chart === "undefined") return;
  Chart.defaults.font.family = FONT;

  /* 2. Figure 1 — 2025 Global Weighted Average LCOE by Renewable Technology (USD/MWh) */
  const ctxLcoe = document.getElementById("chart-ece-lcoe");
  if (ctxLcoe) {
    new Chart(ctxLcoe, {
      type: "bar",
      data: {
        labels: [
          "Onshore Wind",
          "Solar PV (Utility-Scale)",
          "Hydropower",
          "Offshore Wind",
          "Bioenergy",
          "Geothermal",
          "Concentrating Solar Power (CSP)"
        ],
        datasets: [
          {
            label: "2025 Global Weighted Average LCOE (USD/MWh)",
            data: [33, 44, 62, 78, 86, 89, 115],
            backgroundColor: [
              "rgba(15, 118, 110, 0.94)",
              "rgba(217, 119, 6, 0.90)",
              "rgba(5, 150, 105, 0.84)",
              "rgba(15, 118, 110, 0.72)",
              "rgba(100, 116, 139, 0.78)",
              "rgba(100, 116, 139, 0.85)",
              "rgba(100, 116, 139, 0.94)"
            ],
            borderColor: [
              C.teal, C.solar, C.emerald, C.teal, C.slate, C.slate, C.slate
            ],
            borderWidth: 1,
            borderRadius: 5,
            barPercentage: 0.66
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
            backgroundColor: "#0d1f22",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` 2025 LCOE: $${ctx.parsed.x}/MWh (IRENA 2026)`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 130,
            grid: { color: C.gridLight },
            ticks: {
              color: "#5d777b",
              font: { family: MONO, size: 11 },
              callback: (v) => "$" + v
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#2f494d", font: { size: 11, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — 21st-Century Clean Electrification Simulator */
  const ctxSim = document.getElementById("chart-ece-sim");
  const inGen = document.getElementById("in-gen");
  const inGrid = document.getElementById("in-grid");
  const inEnd = document.getElementById("in-end");
  const outGen = document.getElementById("out-gen");
  const outGrid = document.getElementById("out-grid");
  const outEnd = document.getElementById("out-end");

  const kShare = document.getElementById("k-share");
  const kSave = document.getElementById("k-save");
  const kProd = document.getElementById("k-prod");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const SYSTEMS = [
    "Industry & SMEs",
    "Digital & AI",
    "Cooling & Health",
    "Clean Mobility",
    "Rural & Agri"
  ];

  const PRESETS = {
    legacy: { gen: 25, grid: 25, end: 20 },
    transition: { gen: 60, grid: 55, end: 55 },
    age: { gen: 90, grid: 85, end: 88 }
  };

  function computeElectrification(genPct, gridPct, endPct) {
    const g = genPct / 100;
    const r = gridPct / 100;
    const e = endPct / 100;

    const coupling = Math.pow(g * r * e, 1 / 3);
    const idx = 0.36 * g + 0.34 * r + 0.30 * e;

    // Clean generation share (%): rises from ~28% to ~86%
    const share = Math.round(18 + 56 * g + 16 * r);

    // Annual fossil fuel cost savings (% of GDP equivalent for net importers)
    const save = (0.4 + 2.6 * Math.pow(idx, 1.08)).toFixed(1);

    // 10-yr productive capacity lift (%)
    const prod = (4.5 + 24.0 * idx + 8.5 * coupling).toFixed(1);

    // Five interconnected system multiplier scores (0–100)
    const scores = [
      Math.round(14 + 38 * g + 30 * r + 16 * e),
      Math.round(12 + 30 * g + 40 * r + 16 * e),
      Math.round(14 + 34 * g + 26 * r + 24 * e),
      Math.round(10 + 28 * g + 22 * r + 38 * e),
      Math.round(16 + 42 * g + 24 * r + 16 * coupling)
    ];

    let regime = "Fossil Lock-In";
    if (coupling >= 0.78) regime = "Age of Clean Electricity";
    else if (coupling >= 0.52) regime = "Active Transition";
    else if (idx >= 0.40) regime = "Grid-Constrained Growth";

    return { share, save, prod, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeElectrification(60, 55, 55);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: SYSTEMS,
        datasets: [
          {
            label: "Clean Electrification Development Index (0–100)",
            data: init.scores,
            backgroundColor: "rgba(45, 212, 191, 0.85)",
            borderColor: C.tealLight,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.56
          },
          {
            label: "Convergence Multiplier Threshold (75)",
            type: "line",
            data: [75, 75, 75, 75, 75],
            borderColor: C.solarLight,
            borderDash: [5, 5],
            borderWidth: 1.8,
            pointRadius: 0,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              boxWidth: 12,
              padding: 14,
              color: "#cbd5e1",
              font: { size: 11 }
            }
          },
          tooltip: {
            backgroundColor: "#061113",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}/100`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#cbd5e1", font: { size: 10.5, weight: "600" } }
          },
          y: {
            beginAtZero: true,
            max: 100,
            grid: { color: C.gridDark },
            ticks: {
              color: "#94a3b8",
              font: { family: MONO, size: 10.5 },
              stepSize: 20
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inGen || !inGrid || !inEnd) return;
    const gVal = Number(inGen.value);
    const rVal = Number(inGrid.value);
    const eVal = Number(inEnd.value);

    if (outGen) outGen.textContent = gVal + "%";
    if (outGrid) outGrid.textContent = rVal + "%";
    if (outEnd) outEnd.textContent = eVal + "%";

    const res = computeElectrification(gVal, rVal, eVal);
    if (kShare) kShare.textContent = res.share + "%";
    if (kSave) kSave.textContent = res.save + "% GDP";
    if (kProd) kProd.textContent = "+" + res.prod + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inGen, inGrid, inEnd].forEach((el) => {
    if (el) {
      el.addEventListener("input", () => {
        presetBtns.forEach((b) => b.classList.remove("is-on"));
        updateSim();
      });
    }
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = PRESETS[btn.dataset.preset];
      if (!p) return;
      if (inGen) inGen.value = p.gen;
      if (inGrid) inGrid.value = p.grid;
      if (inEnd) inEnd.value = p.end;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
