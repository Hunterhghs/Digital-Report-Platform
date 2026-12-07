/* ===========================================================================
   Report 2026-173: Global Water Security and Development Economics
   Figure 1: Global Water Withdrawals, Stress & Macroeconomic Risk (%)
   Figure 2: 21st-Century Global Water Security & Development Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    marine: "#0284c7",
    sky: "#38bdf8",
    aqua: "#0d9488",
    aquaLight: "#2dd4bf",
    amber: "#d97706",
    slate: "#64748b",
    gridLight: "rgba(11, 25, 44, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("gws-progress-bar");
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

  /* 2. Figure 1 — Global Water Withdrawals, Stress & Macroeconomic Risk (%) */
  const ctxRisk = document.getElementById("chart-gws-risk");
  if (ctxRisk) {
    new Chart(ctxRisk, {
      type: "bar",
      data: {
        labels: [
          "N. Africa/W. Asia & S./C. Asia Water Stress (UNSD)",
          "Agriculture Share of Global Withdrawals (FAO)",
          "Global Food Production at Risk by 2050 (GCEW)",
          "Global Population Facing Monthly Stress (WRI)",
          "Global GDP Exposed to High Stress by 2050 (WRI)",
          "Industry Share of Global Withdrawals (FAO)",
          "Lower-Income GDP Loss Risk by 2050 (GCEW)",
          "Global Median GDP Loss Risk by 2050 (GCEW)"
        ],
        datasets: [
          {
            label: "Verified Share (%)",
            data: [75, 72, 50, 50, 31, 15, 15, 8],
            backgroundColor: [
              "rgba(217, 119, 6, 0.92)",
              "rgba(13, 148, 136, 0.90)",
              "rgba(217, 119, 6, 0.80)",
              "rgba(2, 132, 199, 0.88)",
              "rgba(2, 132, 199, 0.78)",
              "rgba(100, 116, 139, 0.78)",
              "rgba(217, 119, 6, 0.72)",
              "rgba(100, 116, 139, 0.88)"
            ],
            borderColor: [
              C.amber, C.aqua, C.amber, C.marine, C.marine, C.slate, C.amber, C.slate
            ],
            borderWidth: 1,
            borderRadius: 5,
            barPercentage: 0.68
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
            backgroundColor: "#0b192c",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` Benchmark Share: ${ctx.parsed.x}%`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 85,
            grid: { color: C.gridLight },
            ticks: {
              color: "#5b738c",
              font: { family: MONO, size: 11 },
              callback: (v) => v + "%"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#2d445d", font: { size: 10.2, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — 21st-Century Global Water Security Simulator */
  const ctxSim = document.getElementById("chart-gws-sim");
  const inAgri = document.getElementById("in-agri");
  const inWash = document.getElementById("in-wash");
  const inBasin = document.getElementById("in-basin");
  const outAgri = document.getElementById("out-agri");
  const outWash = document.getElementById("out-wash");
  const outBasin = document.getElementById("out-basin");

  const kGdp = document.getElementById("k-gdp");
  const kAgri = document.getElementById("k-agri");
  const kShield = document.getElementById("k-shield");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const PILLARS = [
    "Food & Agri Output",
    "Health & Labor",
    "Industry & Energy",
    "Utility Solvency",
    "Drought/Flood Shield"
  ];

  const PRESETS = {
    bau: { ag: 25, wa: 25, ba: 20 },
    partial: { ag: 55, wa: 55, ba: 50 },
    secure: { ag: 88, wa: 88, ba: 85 }
  };

  function computeWater(agPct, waPct, baPct) {
    const a = agPct / 100;
    const w = waPct / 100;
    const b = baPct / 100;

    const coupling = Math.pow(a * w * b, 1 / 3);
    const idx = 0.36 * a + 0.34 * w + 0.30 * b;

    // Avoided 2050 GDP loss (% pts protected out of 15% LMIC vulnerability ceiling)
    const gdpAvoided = (1.8 + 8.8 * idx + 3.2 * coupling).toFixed(1);

    // Agricultural water productivity gain (%)
    const agriLift = Math.round(14 + 58 * a + 22 * b);

    // Share of high-stress GDP shielded (%)
    const shielded = Math.round(18 + 52 * idx + 18 * coupling);

    // Five-pillar water security scores (0–100)
    const scores = [
      Math.round(14 + 52 * a + 22 * b + 10 * coupling),
      Math.round(16 + 56 * w + 16 * b + 10 * coupling),
      Math.round(14 + 34 * w + 32 * b + 18 * a),
      Math.round(10 + 50 * w + 26 * b + 12 * coupling),
      Math.round(12 + 46 * b + 24 * a + 16 * coupling)
    ];

    let regime = "Hydrological Stress";
    if (coupling >= 0.78) regime = "Water-Secure Convergence";
    else if (coupling >= 0.50) regime = "Partial Basin Reform";
    else if (idx >= 0.40) regime = "Fragmented Supply";

    return { gdpAvoided, agriLift, shielded, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeWater(55, 55, 50);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: PILLARS,
        datasets: [
          {
            label: "Water-Development Resilience Index (0–100)",
            data: init.scores,
            backgroundColor: "rgba(56, 189, 248, 0.84)",
            borderColor: C.sky,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.56
          },
          {
            label: "Water-Secure Convergence Threshold (75)",
            type: "line",
            data: [75, 75, 75, 75, 75],
            borderColor: C.aquaLight,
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
            backgroundColor: "#06101d",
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
    if (!inAgri || !inWash || !inBasin) return;
    const aVal = Number(inAgri.value);
    const wVal = Number(inWash.value);
    const bVal = Number(inBasin.value);

    if (outAgri) outAgri.textContent = aVal + "%";
    if (outWash) outWash.textContent = wVal + "%";
    if (outBasin) outBasin.textContent = bVal + "%";

    const res = computeWater(aVal, wVal, bVal);
    if (kGdp) kGdp.textContent = "+" + res.gdpAvoided + "% GDP";
    if (kAgri) kAgri.textContent = "+" + res.agriLift + "%";
    if (kShield) kShield.textContent = res.shielded + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inAgri, inWash, inBasin].forEach((el) => {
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
      if (inAgri) inAgri.value = p.ag;
      if (inWash) inWash.value = p.wa;
      if (inBasin) inBasin.value = p.ba;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
