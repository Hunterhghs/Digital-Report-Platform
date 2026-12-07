/* ===========================================================================
   Report 2026-180: Global Clean Infrastructure Development: A Century-Scale
   Outlook
   Figure 1: Global Populations Lacking Core Clean Infrastructure (Billions)
   Figure 2: Century-Scale Clean Infrastructure Convergence Simulator (2100)
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    teal: "#0f766e",
    tealLight: "#2dd4bf",
    cerulean: "#0284c7",
    copper: "#c2410c",
    copperLight: "#fb923c",
    slate: "#64748b",
    gridLight: "rgba(13, 27, 30, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("gci-progress-bar");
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

  /* 2. Figure 1 — Global Populations Lacking Core Clean Infrastructure (Billions) */
  const ctxGaps = document.getElementById("chart-gci-gaps");
  if (ctxGaps) {
    new Chart(ctxGaps, {
      type: "bar",
      data: {
        labels: [
          "Lack Safely Managed Sanitation (World Bank)",
          "Lack Safely Managed Drinking Water (World Bank)",
          "Digitally Unconnected / Offline (ITU Nov 2026)",
          "High-Risk Extreme Heat / No Cooling (SEforALL)",
          "Live >2 km From All-Season Road (World Bank)",
          "Lack Electricity Access Globally (IEA Nov 2026)"
        ],
        datasets: [
          {
            label: "Unserved Global Population (Billions)",
            data: [3.40, 2.10, 2.00, 1.00, 1.00, 0.72],
            backgroundColor: [
              "rgba(15, 118, 110, 0.94)",
              "rgba(2, 132, 199, 0.88)",
              "rgba(2, 132, 199, 0.76)",
              "rgba(194, 65, 12, 0.88)",
              "rgba(100, 116, 139, 0.82)",
              "rgba(194, 65, 12, 0.74)"
            ],
            borderColor: [
              C.teal, C.cerulean, C.cerulean, C.copper, C.slate, C.copper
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
            backgroundColor: "#0d1b1e",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` Unserved Population: ${ctx.parsed.x.toFixed(2)} billion people`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 3.8,
            grid: { color: C.gridLight },
            ticks: {
              color: "#5c757a",
              font: { family: MONO, size: 11 },
              callback: (v) => v.toFixed(1) + "B"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#2f484d", font: { size: 10.5, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — Century-Scale Clean Infrastructure Convergence Simulator (2026–2100) */
  const ctxSim = document.getElementById("chart-gci-sim");
  const inGdp = document.getElementById("in-gdp");
  const inOm = document.getElementById("in-om");
  const inPriv = document.getElementById("in-priv");
  const outGdp = document.getElementById("out-gdp");
  const outOm = document.getElementById("out-om");
  const outPriv = document.getElementById("out-priv");

  const kYear = document.getElementById("k-year");
  const kOm = document.getElementById("k-om");
  const kIdx = document.getElementById("k-idx");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const SYSTEMS = [
    "Clean Power",
    "Transport",
    "Water",
    "Sanitation",
    "Cooling",
    "Digital",
    "Clean Industry"
  ];

  const PRESETS = {
    under: { gdp: 2.5, om: 30, pr: 25 },
    preferred: { gdp: 4.5, om: 60, pr: 55 },
    century: { gdp: 6.0, om: 90, pr: 88 }
  };

  function computeCentury(gdpPct, omPct, prPct) {
    // Normalize GDP spend (2.0%–6.5% → 0.15–1.0)
    const g = Math.min(1, Math.max(0.15, (gdpPct - 1.5) / 5.0));
    const o = omPct / 100;
    const p = prPct / 100;

    const coupling = Math.pow(g * o * p, 1 / 3);
    const idx = 0.42 * g + 0.30 * o + 0.28 * p;

    // Estimated year of universal core clean infrastructure access (2042 → 2095+)
    const yearNum = Math.round(2098 - 54 * idx);
    const yearStr = yearNum >= 2090 ? "Post-2090" : String(yearNum);

    // Lifecycle cost savings from O&M (%) (World Bank >50% benchmark)
    const omSave = Math.round(12 + 44 * o + 6 * g);

    // Seven-system 2100 clean infrastructure convergence scores (0–100)
    const scores = [
      Math.round(20 + 44 * g + 20 * p + 14 * o),
      Math.round(14 + 42 * g + 26 * o + 16 * p),
      Math.round(16 + 40 * g + 30 * o + 12 * p),
      Math.round(12 + 42 * g + 32 * o + 12 * coupling),
      Math.round(14 + 38 * g + 26 * p + 20 * o),
      Math.round(22 + 34 * g + 34 * p + 8 * o),
      Math.round(14 + 38 * g + 30 * p + 16 * coupling)
    ];

    const meanIdx = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);

    let regime = "Persistent Infrastructure Gap";
    if (meanIdx >= 82) regime = "Century Convergence (2100)";
    else if (meanIdx >= 62) regime = "Preferred 4.5% Pathway";
    else if (meanIdx >= 45) regime = "Uneven Regional Buildout";

    return { yearStr, omSave, meanIdx, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeCentury(4.5, 60, 55);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: SYSTEMS,
        datasets: [
          {
            label: "2100 Clean Infrastructure Convergence Index (0–100)",
            data: init.scores,
            backgroundColor: "rgba(45, 212, 191, 0.85)",
            borderColor: C.tealLight,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.56
          },
          {
            label: "Century Convergence Threshold (80)",
            type: "line",
            data: [80, 80, 80, 80, 80, 80, 80],
            borderColor: C.copperLight,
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
            ticks: { color: "#cbd5e1", font: { size: 10, weight: "600" } }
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
    if (!inGdp || !inOm || !inPriv) return;
    const gVal = Number(inGdp.value);
    const oVal = Number(inOm.value);
    const pVal = Number(inPriv.value);

    if (outGdp) outGdp.textContent = gVal.toFixed(1) + "%";
    if (outOm) outOm.textContent = oVal + "%";
    if (outPriv) outPriv.textContent = pVal + "%";

    const res = computeCentury(gVal, oVal, pVal);
    if (kYear) kYear.textContent = res.yearStr;
    if (kOm) kOm.textContent = "−" + res.omSave + "%";
    if (kIdx) kIdx.textContent = res.meanIdx + "/100";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inGdp, inOm, inPriv].forEach((el) => {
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
      if (inGdp) inGdp.value = p.gdp;
      if (inOm) inOm.value = p.om;
      if (inPriv) inPriv.value = p.pr;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
