/* ===========================================================================
   Report 2026-165: Digital Infrastructure as a Global Development Multiplier
   Figure 1: Broadband & Digitization GDP Multipliers per +10% Expansion (%)
   Figure 2: 4Cs Digital Infrastructure Multiplier & Convergence Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    sapphire: "#0284c7",
    skyLight: "#38bdf8",
    mint: "#059669",
    mintLight: "#34d399",
    slate: "#64748b",
    gridLight: "rgba(10, 25, 41, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("dgm-progress-bar");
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

  /* 2. Figure 1 — Broadband & Digitization GDP Multipliers per +10% Expansion (%) */
  const ctxBb = document.getElementById("chart-dgm-broadband");
  if (ctxBb) {
    new Chart(ctxBb, {
      type: "bar",
      data: {
        labels: [
          "Mobile Broadband (LDCs/LLDCs/SIDS)",
          "Fixed Broadband (LDCs/LLDCs/SIDS)",
          "Global Mobile Broadband (ITU)",
          "Europe Digitization Index (ITU)",
          "Global Fixed Broadband (ITU)"
        ],
        datasets: [
          {
            label: "GDP / GDP-per-Capita Gain per +10% Expansion (%)",
            data: [2.65, 2.15, 1.50, 1.40, 0.80],
            backgroundColor: [
              "rgba(2, 132, 199, 0.90)",
              "rgba(2, 132, 199, 0.76)",
              "rgba(5, 150, 105, 0.82)",
              "rgba(5, 150, 105, 0.68)",
              "rgba(100, 116, 139, 0.74)"
            ],
            borderColor: [C.sapphire, C.sapphire, C.mint, C.mint, C.slate],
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
            backgroundColor: "#0a1929",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` +${ctx.parsed.x.toFixed(2)}% per +10% penetration/digitization`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 3.2,
            grid: { color: C.gridLight },
            ticks: {
              color: "#5a7490",
              font: { family: MONO, size: 11 },
              callback: (v) => "+" + v.toFixed(1) + "%"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#2b4560", font: { size: 11, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — 4Cs Digital Infrastructure Multiplier & Convergence Simulator */
  const ctxSim = document.getElementById("chart-dgm-sim");
  const inConn = document.getElementById("in-conn");
  const inComp = document.getElementById("in-comp");
  const inDpi = document.getElementById("in-dpi");
  const outConn = document.getElementById("out-conn");
  const outComp = document.getElementById("out-comp");
  const outDpi = document.getElementById("out-dpi");

  const kMult = document.getElementById("k-mult");
  const kServ = document.getElementById("k-serv");
  const kSme = document.getElementById("k-sme");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const SECTORS = [
    "Agriculture & Cold Chains",
    "Manufacturing & Logistics",
    "Services & SME Commerce",
    "Health, EdTech & Finance",
    "Public Governance & DPI"
  ];

  const PRESETS = {
    silo: { conn: 55, comp: 20, dpi: 20 },
    mobile: { conn: 65, comp: 50, dpi: 60 },
    full: { conn: 90, comp: 85, dpi: 90 }
  };

  function computeMultiplier(connPct, compPct, dpiPct) {
    const c = connPct / 100;
    const p = compPct / 100;
    const d = dpiPct / 100;

    // Multiplicative complementarity: hardware alone underperforms balanced integration
    const geoMean = Math.pow(c * p * d, 1 / 3);
    const arithMean = 0.34 * c + 0.32 * p + 0.34 * d;
    const effIdx = 0.55 * arithMean + 0.45 * geoMean;

    const mult = (1.10 + 1.65 * effIdx).toFixed(2);
    const servLift = Math.round(18 + 74 * (0.45 * d + 0.35 * c + 0.20 * p));
    const smeInt = Math.round(14 + 78 * (0.50 * p + 0.30 * d + 0.20 * c));

    const scores = [
      Math.round(14 + 80 * (0.45 * c + 0.35 * d + 0.20 * p)),
      Math.round(12 + 82 * (0.50 * p + 0.30 * c + 0.20 * d)),
      Math.round(16 + 80 * (0.40 * d + 0.35 * p + 0.25 * c)),
      Math.round(16 + 82 * (0.48 * d + 0.32 * c + 0.20 * p)),
      Math.round(12 + 86 * (0.65 * d + 0.20 * p + 0.15 * c))
    ];

    let regime = "Digital Paradox";
    if (effIdx >= 0.78) regime = "Full Convergence Multiplier";
    else if (effIdx >= 0.56) regime = "Broad Sectoral Spillover";
    else if (c >= 0.50 && (p < 0.35 || d < 0.35)) regime = "Unconverted Connectivity";

    return { mult, servLift, smeInt, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeMultiplier(65, 50, 60);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: SECTORS,
        datasets: [
          {
            label: "Active Cross-Sector Spillover Score (0–100)",
            data: init.scores,
            backgroundColor: "rgba(56, 189, 248, 0.85)",
            borderColor: C.skyLight,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.60
          },
          {
            label: "Convergence Multiplier Threshold (75)",
            type: "line",
            data: [75, 75, 75, 75, 75],
            borderColor: C.mintLight,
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
            backgroundColor: "#06101a",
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
    if (!inConn || !inComp || !inDpi) return;
    const cVal = Number(inConn.value);
    const pVal = Number(inComp.value);
    const dVal = Number(inDpi.value);

    if (outConn) outConn.textContent = cVal + "%";
    if (outComp) outComp.textContent = pVal + "%";
    if (outDpi) outDpi.textContent = dVal + "%";

    const res = computeMultiplier(cVal, pVal, dVal);
    if (kMult) kMult.textContent = res.mult + "×";
    if (kServ) kServ.textContent = "+" + res.servLift + "%";
    if (kSme) kSme.textContent = res.smeInt + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inConn, inComp, inDpi].forEach((el) => {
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
      if (inConn) inConn.value = p.conn;
      if (inComp) inComp.value = p.comp;
      if (inDpi) inDpi.value = p.dpi;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
