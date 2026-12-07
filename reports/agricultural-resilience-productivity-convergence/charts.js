/* ===========================================================================
   Report 2026-174: Agricultural Resilience and Productivity Convergence
   Figure 1: Annual Agricultural TFP Growth vs. 2050 Requirement (2026 GAP)
   Figure 2: 21st-Century Agricultural Resilience & Convergence Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    olive: "#3f6212",
    lime: "#a3e635",
    emerald: "#059669",
    wheat: "#b45309",
    amberLight: "#fbbf24",
    slate: "#64748b",
    gridLight: "rgba(23, 33, 16, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("arp-progress-bar");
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

  /* 2. Figure 1 — Annual Agricultural TFP Growth Rates (%) */
  const ctxTfp = document.getElementById("chart-arp-tfp");
  if (ctxTfp) {
    new Chart(ctxTfp, {
      type: "bar",
      data: {
        labels: [
          "Required Global TFP Through 2050 (GAP 2026)",
          "Northeast Asia Regional Avg (2015–2024)",
          "Prior Global Window (2014–2023)",
          "Current Global Avg (2015–2024)",
          "Sub-Saharan Africa Regional Avg (2015–2024)",
          "2024 Single-Year Global TFP Growth"
        ],
        datasets: [
          {
            label: "Annual Agricultural TFP Growth (%)",
            data: [2.10, 1.79, 0.76, 0.63, 0.39, 0.32],
            backgroundColor: [
              "rgba(5, 150, 105, 0.92)",
              "rgba(63, 98, 18, 0.88)",
              "rgba(100, 116, 139, 0.78)",
              "rgba(180, 83, 9, 0.86)",
              "rgba(180, 83, 9, 0.72)",
              "rgba(180, 83, 9, 0.96)"
            ],
            borderColor: [
              C.emerald, C.olive, C.slate, C.wheat, C.wheat, C.wheat
            ],
            borderWidth: 1,
            borderRadius: 5,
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
            backgroundColor: "#172110",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` Annual TFP Growth: ${ctx.parsed.x.toFixed(2)}% (GAP 2026)`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 2.4,
            grid: { color: C.gridLight },
            ticks: {
              color: "#657459",
              font: { family: MONO, size: 11 },
              callback: (v) => v.toFixed(1) + "%"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#3b4a2f", font: { size: 10.5, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — 21st-Century Agricultural Resilience & Productivity Simulator */
  const ctxSim = document.getElementById("chart-arp-sim");
  const inRd = document.getElementById("in-rd");
  const inSoil = document.getElementById("in-soil");
  const inMkt = document.getElementById("in-mkt");
  const outRd = document.getElementById("out-rd");
  const outSoil = document.getElementById("out-soil");
  const outMkt = document.getElementById("out-mkt");

  const kTfp = document.getElementById("k-tfp");
  const kComp = document.getElementById("k-comp");
  const kShock = document.getElementById("k-shock");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const DIMS = [
    "Smallholder TFP",
    "Climate Resilience",
    "Water & Soil Eff.",
    "Farm Income Stability",
    "Diet Affordability"
  ];

  const PRESETS = {
    slowdown: { rd: 25, sl: 25, mk: 20 },
    partial: { rd: 55, sl: 55, mk: 50 },
    converge: { rd: 90, sl: 88, mk: 85 }
  };

  function computeAgri(rdPct, slPct, mkPct) {
    const r = rdPct / 100;
    const s = slPct / 100;
    const m = mkPct / 100;

    const coupling = Math.pow(r * s * m, 1 / 3);
    const idx = 0.38 * r + 0.34 * s + 0.28 * m;

    // Annual agricultural TFP growth (%): rises from ~0.63% slowdown toward ~2.25% resilient convergence
    const tfpNum = 0.25 + 1.45 * idx + 0.65 * coupling;
    const tfp = tfpNum.toFixed(2);

    // 10-year compounded efficiency lift (%)
    const comp = ((Math.pow(1 + tfpNum / 100, 10) - 1) * 100).toFixed(1);

    // Climate shock yield-loss reduction (%)
    const shock = Math.round(12 + 48 * s + 24 * r + 10 * coupling);

    // Five-dimension food-system convergence scores (0–100)
    const scores = [
      Math.round(14 + 48 * r + 24 * s + 12 * m),
      Math.round(14 + 42 * s + 34 * r + 10 * coupling),
      Math.round(14 + 54 * s + 20 * r + 10 * coupling),
      Math.round(12 + 44 * m + 26 * s + 16 * r),
      Math.round(14 + 38 * m + 30 * r + 16 * s)
    ];

    let regime = "TFP Slowdown Trap";
    if (tfpNum >= 2.0) regime = "Resilient Convergence";
    else if (tfpNum >= 1.35) regime = "Partial Modernization";
    else if (tfpNum >= 0.90) regime = "Input-Heavy Growth";

    return { tfp, comp, shock, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeAgri(55, 55, 50);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: DIMS,
        datasets: [
          {
            label: "Agricultural Convergence Index (0–100)",
            data: init.scores,
            backgroundColor: "rgba(163, 230, 53, 0.84)",
            borderColor: C.lime,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.56
          },
          {
            label: "Resilient Convergence Threshold (75)",
            type: "line",
            data: [75, 75, 75, 75, 75],
            borderColor: C.amberLight,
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
            backgroundColor: "#0c1208",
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
    if (!inRd || !inSoil || !inMkt) return;
    const rVal = Number(inRd.value);
    const sVal = Number(inSoil.value);
    const mVal = Number(inMkt.value);

    if (outRd) outRd.textContent = rVal + "%";
    if (outSoil) outSoil.textContent = sVal + "%";
    if (outMkt) outMkt.textContent = mVal + "%";

    const res = computeAgri(rVal, sVal, mVal);
    if (kTfp) kTfp.textContent = res.tfp + "%/yr";
    if (kComp) kComp.textContent = "+" + res.comp + "%";
    if (kShock) kShock.textContent = "−" + res.shock + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inRd, inSoil, inMkt].forEach((el) => {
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
      if (inRd) inRd.value = p.rd;
      if (inSoil) inSoil.value = p.sl;
      if (inMkt) inMkt.value = p.mk;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
