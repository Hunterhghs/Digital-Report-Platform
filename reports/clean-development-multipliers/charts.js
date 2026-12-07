/* ===========================================================================
   Report 2026-167: Clean Development Multipliers: The Secondary Economic
   Benefits of Sustainable Development
   Figure 1: Verified Institutional Multipliers & Return Ratios Across Sectors
   Figure 2: Clean Development Multiplier & Cross-Sector Spillover Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    emerald: "#047857",
    emeraldLight: "#34d399",
    teal: "#0d9488",
    ochre: "#d97706",
    ochreLight: "#fbbf24",
    slate: "#64748b",
    gridLight: "rgba(12, 31, 26, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("cdm-progress-bar");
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

  /* 2. Figure 1 — Verified Institutional Multipliers & Return Ratios */
  const ctxReturns = document.getElementById("chart-cdm-returns");
  if (ctxReturns) {
    new Chart(ctxReturns, {
      type: "bar",
      data: {
        labels: [
          "Fossil-Fuel Energy Spending (IMF)",
          "Clean Energy Spending (IMF)",
          "Resilient Irrigation Yield (World Bank)",
          "Resilient Infrastructure BCR (World Bank)",
          "WASH Healthcare Return (WHO)",
          "EV Charging vs. Subsidies (World Bank)"
        ],
        datasets: [
          {
            label: "Return / Effectiveness Multiple (x)",
            data: [0.55, 1.30, 2.00, 4.00, 4.30, 6.00],
            backgroundColor: [
              "rgba(100, 116, 139, 0.80)",
              "rgba(4, 120, 87, 0.85)",
              "rgba(13, 148, 136, 0.85)",
              "rgba(4, 120, 87, 0.92)",
              "rgba(217, 119, 6, 0.85)",
              "rgba(4, 120, 87, 0.96)"
            ],
            borderColor: [
              C.slate, C.emerald, C.teal, C.emerald, C.ochre, C.emerald
            ],
            borderWidth: 1,
            borderRadius: 5,
            barPercentage: 0.65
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
            backgroundColor: "#0c1f1a",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` Verified Multiple: ${ctx.parsed.x.toFixed(2)}x`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 6.8,
            grid: { color: C.gridLight },
            ticks: {
              color: "#5c756d",
              font: { family: MONO, size: 11 },
              callback: (v) => v.toFixed(1) + "x"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#2f4b43", font: { size: 11, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — Clean Development Multiplier & Cross-Sector Spillover Simulator */
  const ctxSim = document.getElementById("chart-cdm-sim");
  const inPower = document.getElementById("in-power");
  const inWater = document.getElementById("in-water");
  const inTrans = document.getElementById("in-trans");
  const outPower = document.getElementById("out-power");
  const outWater = document.getElementById("out-water");
  const outTrans = document.getElementById("out-trans");

  const kMult = document.getElementById("k-mult");
  const kBcr = document.getElementById("k-bcr");
  const kSyn = document.getElementById("k-syn");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const PILLARS = [
    "Clean Electricity",
    "Water & WASH",
    "Clean Transport",
    "Smart Agriculture",
    "Green Industry"
  ];

  const PRESETS = {
    siloed: { power: 25, water: 25, trans: 25 },
    partial: { power: 60, water: 55, trans: 55 },
    catalyst: { power: 90, water: 85, trans: 85 }
  };

  function computeMultipliers(powerPct, waterPct, transPct) {
    const p = powerPct / 100;
    const w = waterPct / 100;
    const t = transPct / 100;

    // Cross-sector coupling synergy term (geometric mean rewards balanced integration)
    const coupling = Math.pow(p * w * t, 1 / 3);
    const avg = (p + w + t) / 3;

    // Composite GDP output multiplier: rises from ~0.95x (siloed) to ~1.55x (systemic catalyst, IMF range)
    const mult = (0.85 + 0.45 * avg + 0.28 * coupling).toFixed(2);

    // Lifetime resilient infrastructure BCR: rises from ~1.8:1 to ~4.6:1 (World Bank 4:1 median benchmark)
    const bcr = (1.4 + 2.1 * avg + 1.3 * coupling).toFixed(1);

    // Cross-sector synergy lift (%)
    const syn = Math.round(8 + 46 * Math.pow(coupling, 1.15));

    // Five-sector spillover index (0–100) showing cross-pillar coupling
    const scores = [
      Math.round(18 + 64 * p + 16 * coupling),
      Math.round(16 + 66 * w + 16 * coupling),
      Math.round(14 + 54 * t + 16 * p + 14 * coupling),
      Math.round(14 + 52 * w + 18 * p + 14 * coupling),
      Math.round(12 + 44 * t + 26 * p + 16 * coupling)
    ];

    let regime = "Siloed Outlays";
    if (coupling >= 0.78) regime = "Systemic Catalyst";
    else if (coupling >= 0.52) regime = "Compounding Spillovers";
    else if (avg >= 0.45) regime = "Fragmented Gains";

    return { mult, bcr, syn, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeMultipliers(60, 55, 55);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: PILLARS,
        datasets: [
          {
            label: "Sector Spillover & Productivity Index (0–100)",
            data: init.scores,
            backgroundColor: "rgba(52, 211, 153, 0.84)",
            borderColor: C.emeraldLight,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.56
          },
          {
            label: "Systemic Catalyst Threshold (75)",
            type: "line",
            data: [75, 75, 75, 75, 75],
            borderColor: C.ochreLight,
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
            backgroundColor: "#06130f",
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
    if (!inPower || !inWater || !inTrans) return;
    const pVal = Number(inPower.value);
    const wVal = Number(inWater.value);
    const tVal = Number(inTrans.value);

    if (outPower) outPower.textContent = pVal + "%";
    if (outWater) outWater.textContent = wVal + "%";
    if (outTrans) outTrans.textContent = tVal + "%";

    const res = computeMultipliers(pVal, wVal, tVal);
    if (kMult) kMult.textContent = res.mult + "x";
    if (kBcr) kBcr.textContent = res.bcr + ":1";
    if (kSyn) kSyn.textContent = "+" + res.syn + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inPower, inWater, inTrans].forEach((el) => {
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
      if (inPower) inPower.value = p.power;
      if (inWater) inWater.value = p.water;
      if (inTrans) inTrans.value = p.trans;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
