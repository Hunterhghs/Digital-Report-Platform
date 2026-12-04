/* ===========================================================================
   Report 2026-154: Clean Transition Economics
   Figure 1: 2026 Regional Energy Investment Distribution (IEA, USD Billions)
   Figure 2: 2026–2040 Clean Transition Economics & Useful-Energy Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    viridian: "#065f46",
    emeraldLight: "#34d399",
    gold: "#d97706",
    goldLight: "#fbbf24",
    slate: "#64748b",
    gridLight: "rgba(10, 32, 24, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("cte-progress-bar");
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

  /* 2. Figure 1 — 2026 Regional Energy Investment (IEA World Energy Investment 2026, $B) */
  const ctxCap = document.getElementById("chart-cte-capital");
  if (ctxCap) {
    new Chart(ctxCap, {
      type: "bar",
      data: {
        labels: [
          "China",
          "United States",
          "European Union",
          "Middle East",
          "Latin America",
          "India",
          "Eurasia",
          "Japan & Korea",
          "Africa",
          "Southeast Asia"
        ],
        datasets: [
          {
            label: "2026 Projected Energy Investment ($ Billions)",
            data: [940, 615, 440, 195, 190, 170, 130, 120, 110, 105],
            backgroundColor: [
              "rgba(6, 95, 70, 0.92)",
              "rgba(6, 95, 70, 0.82)",
              "rgba(6, 95, 70, 0.72)",
              "rgba(100, 116, 139, 0.65)",
              "rgba(217, 119, 6, 0.78)",
              "rgba(217, 119, 6, 0.78)",
              "rgba(100, 116, 139, 0.58)",
              "rgba(100, 116, 139, 0.58)",
              "rgba(217, 119, 6, 0.88)",
              "rgba(217, 119, 6, 0.88)"
            ],
            borderColor: [
              C.viridian, C.viridian, C.viridian,
              C.slate, C.gold, C.gold, C.slate, C.slate, C.gold, C.gold
            ],
            borderWidth: 1,
            borderRadius: 5,
            barPercentage: 0.72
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
            backgroundColor: "#0a2018",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` $${ctx.parsed.x}B (IEA 2026)`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 1000,
            grid: { color: C.gridLight },
            ticks: {
              color: "#5a786c",
              font: { family: MONO, size: 11 },
              callback: (v) => "$" + v + "B"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#2b4c3f", font: { size: 11, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — 2026–2040 Clean Transition Economics Simulator */
  const ctxSim = document.getElementById("chart-cte-sim");
  const inCap = document.getElementById("in-cap");
  const inElec = document.getElementById("in-elec");
  const inGrid = document.getElementById("in-grid");
  const outCap = document.getElementById("out-cap");
  const outElec = document.getElementById("out-elec");
  const outGrid = document.getElementById("out-grid");

  const kFuel = document.getElementById("k-fuel");
  const kUseful = document.getElementById("k-useful");
  const kEmde = document.getElementById("k-emde");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const YEARS = ["2026", "2028", "2030", "2032", "2034", "2036", "2038", "2040"];
  // Status-quo drift anchored to IRENA's $480B 2025 avoided fossil-fuel cost baseline
  const DRIFT_CURVE = [500, 560, 625, 690, 755, 815, 870, 920];

  const PRESETS = {
    statusquo: { cap: 25, elec: 30, grid: 25 },
    accelerated: { cap: 65, elec: 60, grid: 55 },
    convergence: { cap: 90, elec: 85, grid: 85 }
  };

  function computeTransition(capPct, elecPct, gridPct) {
    const c = capPct / 100;
    const e = elecPct / 100;
    const g = gridPct / 100;

    const idx = 0.36 * c + 0.34 * e + 0.30 * g;

    // 2040 annual avoided fossil-fuel bill ($B/yr): $750B under weak effort → $2,350B under full convergence
    const target2040 = Math.round(700 + 1680 * Math.pow(idx, 1.12));

    const curve = YEARS.map((_, i) => {
      const t = i / (YEARS.length - 1);
      const val = 500 + (target2040 - 500) * Math.pow(t, 1.18);
      return Math.round(val);
    });

    // Useful-energy efficiency ratio: 2025 baseline 41.0% (275/670 EJ) rising toward ~66%
    const usefulRatio = (41.0 + 25.5 * (0.65 * e + 0.35 * g)).toFixed(1);

    // Non-China EMDE share of global clean capital (%)
    const emdeShare = Math.round(14 + 28 * (0.72 * c + 0.28 * g));

    let regime = "Carbon Lock-In";
    if (idx >= 0.78) regime = "Clean Convergence";
    else if (idx >= 0.56) regime = "Broad Modernization";
    else if (idx >= 0.36) regime = "Bifurcated Transition";

    return { curve, target2040, usefulRatio, emdeShare, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeTransition(65, 60, 55);
    simChart = new Chart(ctxSim, {
      type: "line",
      data: {
        labels: YEARS,
        datasets: [
          {
            label: "Active Clean Transition Pathway ($B/yr Avoided Fuel)",
            data: init.curve,
            borderColor: C.emeraldLight,
            backgroundColor: "rgba(52, 211, 153, 0.16)",
            borderWidth: 2.6,
            pointRadius: 3.5,
            pointBackgroundColor: C.emeraldLight,
            tension: 0.28,
            fill: true
          },
          {
            label: "Fragmented Drift Baseline ($920B/yr by 2040)",
            data: DRIFT_CURVE,
            borderColor: C.goldLight,
            borderDash: [5, 5],
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.25,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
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
            backgroundColor: "#06150f",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: $${ctx.parsed.y.toLocaleString()}B/yr`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#cbd5e1", font: { family: MONO, size: 10.5 } }
          },
          y: {
            beginAtZero: true,
            max: 2500,
            grid: { color: C.gridDark },
            ticks: {
              color: "#94a3b8",
              font: { family: MONO, size: 10.5 },
              callback: (v) => "$" + v + "B"
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inCap || !inElec || !inGrid) return;
    const cVal = Number(inCap.value);
    const eVal = Number(inElec.value);
    const gVal = Number(inGrid.value);

    if (outCap) outCap.textContent = cVal + "%";
    if (outElec) outElec.textContent = eVal + "%";
    if (outGrid) outGrid.textContent = gVal + "%";

    const res = computeTransition(cVal, eVal, gVal);
    if (kFuel) kFuel.textContent = "$" + (res.target2040 / 1000).toFixed(2) + "T/yr";
    if (kUseful) kUseful.textContent = res.usefulRatio + "%";
    if (kEmde) kEmde.textContent = res.emdeShare + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.curve;
      simChart.update("none");
    }
  }

  [inCap, inElec, inGrid].forEach((el) => {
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
      if (inCap) inCap.value = p.cap;
      if (inElec) inElec.value = p.elec;
      if (inGrid) inGrid.value = p.grid;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
