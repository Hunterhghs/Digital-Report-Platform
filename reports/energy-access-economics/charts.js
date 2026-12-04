/* ===========================================================================
   Report 2026-157: Energy Access Economics
   Figure 1: Inclusive Growth Lift (+10% Access) vs. Blackout Employment Drag
   Figure 2: Multi-Tier Energy Access & Cross-Sector Development Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    amber: "#b45309",
    amberLight: "#f59e0b",
    navy: "#1e3a8a",
    navyLight: "#60a5fa",
    crimson: "#b91c1c",
    gridLight: "rgba(28, 21, 12, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("eae-progress-bar");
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

  /* 2. Figure 1 — Inclusive Growth Lift (+10% Access) vs. Blackout Employment Drag */
  const ctxElast = document.getElementById("chart-eae-elasticity");
  if (ctxElast) {
    new Chart(ctxElast, {
      type: "bar",
      data: {
        labels: [
          "Electricity Access (+10% Lift)",
          "Clean Cooking (+10% Lift)",
          "Blackout Jobs Drag (Low)",
          "Blackout Jobs Drag (High)"
        ],
        datasets: [
          {
            label: "Percentage Impact (% / pp)",
            data: [16.5, 3.9, -5.0, -14.0],
            backgroundColor: [
              "rgba(180, 83, 9, 0.88)",
              "rgba(30, 58, 138, 0.80)",
              "rgba(185, 28, 28, 0.62)",
              "rgba(185, 28, 28, 0.86)"
            ],
            borderColor: [C.amber, C.navy, C.crimson, C.crimson],
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.62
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
            backgroundColor: "#141923",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => {
                const v = ctx.parsed.x;
                return v >= 0
                  ? ` +${v.toFixed(1)}% inclusive growth (Opoku et al., 2025)`
                  : ` ${v.toFixed(1)} pp employment rate loss (World Bank)`;
              }
            }
          }
        },
        scales: {
          x: {
            min: -16,
            max: 20,
            grid: { color: C.gridLight },
            ticks: {
              color: "#7a6955",
              font: { family: MONO, size: 11 },
              callback: (v) => (v > 0 ? "+" + v + "%" : v + "%")
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#4a3b2a", font: { size: 11.5, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — Multi-Tier Energy Access & Cross-Sector Development Simulator */
  const ctxSim = document.getElementById("chart-eae-sim");
  const inElec = document.getElementById("in-elec");
  const inCook = document.getElementById("in-cook");
  const inRel = document.getElementById("in-rel");
  const outElec = document.getElementById("out-elec");
  const outCook = document.getElementById("out-cook");
  const outRel = document.getElementById("out-rel");

  const kGrowth = document.getElementById("k-growth");
  const kDrag = document.getElementById("k-drag");
  const kTier = document.getElementById("k-tier");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const SECTOR_LABELS = [
    "Productive Enterprise",
    "Household Health & Time",
    "Digital & EdTech",
    "Clinic Cold Chains",
    "Wage Employment"
  ];

  const PRESETS = {
    fragile: { elec: 25, cook: 20, rel: 20 },
    mission300: { elec: 60, cook: 55, rel: 55 },
    tier5: { elec: 90, cook: 85, rel: 90 }
  };

  function computeAccess(elecPct, cookPct, relPct) {
    const e = elecPct / 100;
    const c = cookPct / 100;
    const r = relPct / 100;

    // Effective reliability-weighted electricity expansion
    const effElec = e * (0.45 + 0.55 * r);

    // Inclusive growth lift calibrated to Opoku et al. (1.65 electricity / 0.39 clean cooking) over a +20% horizon
    const growthLift = (effElec * 16.5 + c * 3.9).toFixed(1);

    // Blackout employment drag shrinks from -14.0 pp (low reliability) to -1.2 pp (high reliability)
    const outageDrag = (14.5 - 13.3 * r).toFixed(1);

    // MTF Tier (0–5)
    const tierScore = 0.50 * r + 0.35 * e + 0.15 * c;
    let mtfTier = "Tier 1";
    if (tierScore >= 0.82) mtfTier = "Tier 5";
    else if (tierScore >= 0.65) mtfTier = "Tier 4";
    else if (tierScore >= 0.48) mtfTier = "Tier 3";
    else if (tierScore >= 0.30) mtfTier = "Tier 2";

    // Five cross-sector development capability scores (0–100)
    const sectors = [
      Math.round(12 + 84 * (0.45 * e + 0.55 * r)),                    // Productive Enterprise
      Math.round(14 + 82 * (0.68 * c + 0.20 * e + 0.12 * r)),         // Household Health & Time
      Math.round(10 + 86 * (0.55 * e + 0.45 * r)),                    // Digital & EdTech
      Math.round(12 + 84 * (0.40 * e + 0.60 * r)),                    // Clinic Cold Chains
      Math.round(12 + 84 * (0.42 * e + 0.40 * r + 0.18 * c))          // Wage Employment
    ];

    let regime = "Energy Poverty Trap";
    if (tierScore >= 0.78) regime = "Convergence Frontier";
    else if (tierScore >= 0.55) regime = "Productive Use";
    else if (tierScore >= 0.35) regime = "Basic Illumination";

    return { growthLift, outageDrag, mtfTier, sectors, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeAccess(60, 55, 55);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: SECTOR_LABELS,
        datasets: [
          {
            label: "Active Cross-Sector Capability Score (0–100)",
            data: init.sectors,
            backgroundColor: "rgba(245, 158, 11, 0.84)",
            borderColor: C.amberLight,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.62
          },
          {
            label: "Tier 4–5 Convergence Threshold (75)",
            type: "line",
            data: [75, 75, 75, 75, 75],
            borderColor: C.navyLight,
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
            backgroundColor: "#0c1017",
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
    if (!inElec || !inCook || !inRel) return;
    const eVal = Number(inElec.value);
    const cVal = Number(inCook.value);
    const rVal = Number(inRel.value);

    if (outElec) outElec.textContent = eVal + "%";
    if (outCook) outCook.textContent = cVal + "%";
    if (outRel) outRel.textContent = rVal + "%";

    const res = computeAccess(eVal, cVal, rVal);
    if (kGrowth) kGrowth.textContent = "+" + res.growthLift + "%";
    if (kDrag) kDrag.textContent = "−" + res.outageDrag + " pp";
    if (kTier) kTier.textContent = res.mtfTier;
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.sectors;
      simChart.update("none");
    }
  }

  [inElec, inCook, inRel].forEach((el) => {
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
      if (inElec) inElec.value = p.elec;
      if (inCook) inCook.value = p.cook;
      if (inRel) inRel.value = p.rel;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
