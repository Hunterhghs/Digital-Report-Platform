/* ===========================================================================
   Report 2026-168: The Economics of Long-Term Human Exposure Reduction
   Figure 1: Global Populations Facing Acute Preventable Exposure Deficits (B)
   Figure 2: 21st-Century Human Exposure Reduction & Development Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    cerulean: "#0369a1",
    sky: "#38bdf8",
    teal: "#0d9488",
    terra: "#c2410c",
    terraLight: "#fb923c",
    slate: "#64748b",
    gridLight: "rgba(15, 23, 42, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("her-progress-bar");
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

  /* 2. Figure 1 — Global Populations Facing Acute Preventable Exposure Deficits (Billions) */
  const ctxBase = document.getElementById("chart-her-baseline");
  if (ctxBase) {
    new Chart(ctxBase, {
      type: "bar",
      data: {
        labels: [
          "Lack Safely Managed Sanitation (JMP 2025)",
          "Medium-Risk Cooling Deficit (SEforALL 2025)",
          "Household Air Pollution Exposure (WHO 2026)",
          "Lack Safely Managed Drinking Water (JMP 2025)",
          "Lack Basic Home Hygiene (JMP 2025)",
          "High-Risk Heat / No Cooling (SEforALL 2025)"
        ],
        datasets: [
          {
            label: "Exposed Population (Billions)",
            data: [3.40, 2.83, 2.10, 2.10, 1.70, 1.00],
            backgroundColor: [
              "rgba(3, 105, 161, 0.90)",
              "rgba(194, 65, 12, 0.80)",
              "rgba(194, 65, 12, 0.90)",
              "rgba(3, 105, 161, 0.80)",
              "rgba(13, 148, 136, 0.82)",
              "rgba(194, 65, 12, 0.96)"
            ],
            borderColor: [
              C.cerulean, C.terra, C.terra, C.cerulean, C.teal, C.terra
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
            backgroundColor: "#0f172a",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` Exposed Population: ${ctx.parsed.x.toFixed(2)} billion people`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 3.8,
            grid: { color: C.gridLight },
            ticks: {
              color: "#64748b",
              font: { family: MONO, size: 11 },
              callback: (v) => v.toFixed(1) + "B"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#334155", font: { size: 11, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — 21st-Century Human Exposure Reduction Simulator */
  const ctxSim = document.getElementById("chart-her-sim");
  const inAirWater = document.getElementById("in-airwater");
  const inCoolGrid = document.getElementById("in-coolgrid");
  const inHealth = document.getElementById("in-health");
  const outAirWater = document.getElementById("out-airwater");
  const outCoolGrid = document.getElementById("out-coolgrid");
  const outHealth = document.getElementById("out-health");

  const kRed = document.getElementById("k-red");
  const kGdp = document.getElementById("k-gdp");
  const kRoi = document.getElementById("k-roi");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const PILLARS = [
    "Air Pollution",
    "Unsafe Water",
    "Extreme Heat",
    "Infectious Disease",
    "Hazard Disruption"
  ];

  const PRESETS = {
    fragile: { aw: 25, cg: 20, hl: 30 },
    baseline: { aw: 55, cg: 50, hl: 60 },
    shielded: { aw: 88, cg: 85, hl: 90 }
  };

  function computeExposure(awPct, cgPct, hlPct) {
    const aw = awPct / 100;
    const cg = cgPct / 100;
    const hl = hlPct / 100;

    // Cross-pillar resilience factor
    const synergy = Math.pow(aw * cg * hl, 1 / 3);
    const avg = (aw + cg + hl) / 3;

    // Residual exposure index per pillar (lower = better protected; 100 = severe unmanaged exposure)
    const residual = [
      Math.max(8, Math.round(92 - 64 * aw - 14 * cg - 8 * synergy)),
      Math.max(6, Math.round(90 - 66 * aw - 12 * hl - 8 * synergy)),
      Math.max(10, Math.round(94 - 66 * cg - 10 * aw - 10 * synergy)),
      Math.max(6, Math.round(88 - 64 * hl - 12 * aw - 8 * synergy)),
      Math.max(9, Math.round(92 - 58 * cg - 16 * hl - 10 * synergy))
    ];

    const meanResidual = residual.reduce((a, b) => a + b, 0) / residual.length;
    const reductionPct = Math.round(100 - meanResidual);

    // Avoided annual global GDP drag (%) relative to 6.1% PM2.5 + multi-hazard baseline
    const gdpSaved = (1.1 + 5.4 * Math.pow(avg, 1.05)).toFixed(1);

    // Blended preventive portfolio ROI (between 4:1 infrastructure and 20:1 health prevention)
    const roi = (3.8 + 7.2 * avg + 3.5 * synergy).toFixed(1);

    let regime = "Acute Exposure Trap";
    if (meanResidual <= 25) regime = "Resilient Convergence";
    else if (meanResidual <= 48) regime = "Partial Shielding";
    else if (meanResidual <= 65) regime = "Uneven Protection";

    return { residual, reductionPct, gdpSaved, roi, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeExposure(55, 50, 60);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: PILLARS,
        datasets: [
          {
            label: "Residual 2050 Exposure Index (0 = Shielded, 100 = Severe)",
            data: init.residual,
            backgroundColor: "rgba(56, 189, 248, 0.84)",
            borderColor: C.sky,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.56
          },
          {
            label: "21st-Century Protection Target (25)",
            type: "line",
            data: [25, 25, 25, 25, 25],
            borderColor: C.terraLight,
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
            backgroundColor: "#020617",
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
    if (!inAirWater || !inCoolGrid || !inHealth) return;
    const awVal = Number(inAirWater.value);
    const cgVal = Number(inCoolGrid.value);
    const hlVal = Number(inHealth.value);

    if (outAirWater) outAirWater.textContent = awVal + "%";
    if (outCoolGrid) outCoolGrid.textContent = cgVal + "%";
    if (outHealth) outHealth.textContent = hlVal + "%";

    const res = computeExposure(awVal, cgVal, hlVal);
    if (kRed) kRed.textContent = "−" + res.reductionPct + "%";
    if (kGdp) kGdp.textContent = "+" + res.gdpSaved + "% GDP";
    if (kRoi) kRoi.textContent = res.roi + ":1";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.residual;
      simChart.update("none");
    }
  }

  [inAirWater, inCoolGrid, inHealth].forEach((el) => {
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
      if (inAirWater) inAirWater.value = p.aw;
      if (inCoolGrid) inCoolGrid.value = p.cg;
      if (inHealth) inHealth.value = p.hl;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
