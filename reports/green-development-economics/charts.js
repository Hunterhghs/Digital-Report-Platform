/* ===========================================================================
   Report 2026-164: Green Development Economics
   Figure 1: Natural-Capital Erosion & 2030 Ecosystem-Collapse GDP Losses (%)
   Figure 2: 2026–2050 Material Extraction, Circularity & Wealth Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    moss: "#15803d",
    greenLight: "#4ade80",
    earth: "#b45309",
    amberLight: "#fbbf24",
    crimson: "#b91c1c",
    slate: "#64748b",
    gridLight: "rgba(13, 33, 20, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("gde-progress-bar");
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

  /* 2. Figure 1 — Natural-Capital Erosion & 2030 Ecosystem-Collapse GDP Losses (%) */
  const ctxNat = document.getElementById("chart-gde-nature");
  if (ctxNat) {
    new Chart(ctxNat, {
      type: "bar",
      data: {
        labels: [
          "Low-Income Natural Capital (25-Yr Loss)",
          "Global Natural Capital / Cap (25-Yr Loss)",
          "Sub-Saharan Africa 2030 GDP Loss",
          "South Asia 2030 GDP Loss",
          "Global 2030 GDP Loss ($2.7T/yr)"
        ],
        datasets: [
          {
            label: "Percentage Decline (%)",
            data: [-48.0, -20.0, -9.7, -6.5, -2.3],
            backgroundColor: [
              "rgba(185, 28, 28, 0.88)",
              "rgba(180, 83, 9, 0.85)",
              "rgba(21, 128, 61, 0.84)",
              "rgba(21, 128, 61, 0.70)",
              "rgba(100, 116, 139, 0.76)"
            ],
            borderColor: [C.crimson, C.earth, C.moss, C.moss, C.slate],
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.64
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
            backgroundColor: "#0d2114",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.parsed.x.toFixed(1)}% (World Bank)`
            }
          }
        },
        scales: {
          x: {
            min: -55,
            max: 0,
            grid: { color: C.gridLight },
            ticks: {
              color: "#5d7c68",
              font: { family: MONO, size: 11 },
              callback: (v) => v + "%"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#2f4f3a", font: { size: 11, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — 2026–2050 Material Extraction, Circularity & Wealth Simulator */
  const ctxSim = document.getElementById("chart-gde-sim");
  const inCirc = document.getElementById("in-circ");
  const inPrice = document.getElementById("in-price");
  const inJust = document.getElementById("in-just");
  const outCirc = document.getElementById("out-circ");
  const outPrice = document.getElementById("out-price");
  const outJust = document.getElementById("out-just");

  const kExt = document.getElementById("k-ext");
  const kCirc = document.getElementById("k-circ");
  const kWealth = document.getElementById("k-wealth");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const YEARS = ["2026", "2030", "2034", "2038", "2042", "2046", "2050"];
  // Historical-trend linear drift: 102 Gt in 2026 rising toward 148 Gt in 2050 (on path to 160 Gt by 2060)
  const LINEAR_DRIFT = [102, 110, 118, 126, 134, 141, 148];

  const PRESETS = {
    linear: { circ: 20, price: 25, just: 25 },
    relative: { circ: 55, price: 60, just: 60 },
    absolute: { circ: 90, price: 88, just: 88 }
  };

  function computeGreenDev(circPct, pricePct, justPct) {
    const c = circPct / 100;
    const p = pricePct / 100;
    const j = justPct / 100;

    const idx = 0.42 * c + 0.30 * p + 0.28 * j;

    // 2050 global material extraction (Gt/yr): drops from ~148 Gt linear drift to ~78 Gt under absolute decoupling
    const ext2050 = Math.round(152 - 76 * Math.pow(idx, 1.08));

    const curve = YEARS.map((_, i) => {
      const t = i / (YEARS.length - 1);
      // Smooth bend away from linear trend
      const linearVal = LINEAR_DRIFT[i];
      const delta = (148 - ext2050) * Math.pow(t, 1.25);
      return Math.round(linearVal - delta);
    });

    // Global circularity rate (%): rises from 6.9% baseline toward ~25%
    const circRate = (6.9 + 19.2 * (0.72 * c + 0.28 * p)).toFixed(1);

    // Annual real comprehensive wealth per capita change (%)
    const wealthGrowth = (-0.4 + 2.8 * (0.40 * j + 0.32 * c + 0.28 * p)).toFixed(1);

    let regime = "Ecological Erosion";
    if (ext2050 <= 96) regime = "Absolute Decoupling";
    else if (ext2050 <= 118) regime = "Relative Decoupling";
    else if (ext2050 <= 134) regime = "Linear Growth";

    return { curve, ext2050, circRate, wealthGrowth, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeGreenDev(55, 60, 60);
    simChart = new Chart(ctxSim, {
      type: "line",
      data: {
        labels: YEARS,
        datasets: [
          {
            label: "Active Green Development Path (Gt/yr Material Extraction)",
            data: init.curve,
            borderColor: C.greenLight,
            backgroundColor: "rgba(74, 222, 128, 0.16)",
            borderWidth: 2.6,
            pointRadius: 3.5,
            pointBackgroundColor: C.greenLight,
            tension: 0.3,
            fill: true
          },
          {
            label: "Linear Extraction Drift (~148 Gt by 2050)",
            data: LINEAR_DRIFT,
            borderColor: C.amberLight,
            borderDash: [5, 5],
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.2,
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
            backgroundColor: "#07140c",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y} Gt/yr`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#cbd5e1", font: { family: MONO, size: 10.5 } }
          },
          y: {
            beginAtZero: false,
            min: 60,
            max: 160,
            grid: { color: C.gridDark },
            ticks: {
              color: "#94a3b8",
              font: { family: MONO, size: 10.5 },
              callback: (v) => v + " Gt"
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inCirc || !inPrice || !inJust) return;
    const cVal = Number(inCirc.value);
    const pVal = Number(inPrice.value);
    const jVal = Number(inJust.value);

    if (outCirc) outCirc.textContent = cVal + "%";
    if (outPrice) outPrice.textContent = pVal + "%";
    if (outJust) outJust.textContent = jVal + "%";

    const res = computeGreenDev(cVal, pVal, jVal);
    if (kExt) kExt.textContent = res.ext2050 + " Gt";
    if (kCirc) kCirc.textContent = res.circRate + "%";
    if (kWealth) kWealth.textContent = (Number(res.wealthGrowth) >= 0 ? "+" : "") + res.wealthGrowth + "%/yr";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.curve;
      simChart.update("none");
    }
  }

  [inCirc, inPrice, inJust].forEach((el) => {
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
      if (inCirc) inCirc.value = p.circ;
      if (inPrice) inPrice.value = p.price;
      if (inJust) inJust.value = p.just;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
