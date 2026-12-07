/* ===========================================================================
   Report 2026-172: The Economics of Sustainable Technological Convergence
   Figure 1: Global Clean Energy Technology Market Scale (IEA ETP 2024–2026)
   Figure 2: 21st-Century Sustainable Technological Convergence Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    teal: "#0d9488",
    tealLight: "#2dd4bf",
    emerald: "#059669",
    bronze: "#b45309",
    amberLight: "#fbbf24",
    slate: "#64748b",
    gridLight: "rgba(15, 31, 30, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("stc-progress-bar");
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

  /* 2. Figure 1 — Global Clean Energy Technology Market Value (USD Trillions) */
  const ctxMarket = document.getElementById("chart-stc-market");
  if (ctxMarket) {
    new Chart(ctxMarket, {
      type: "bar",
      data: {
        labels: [
          "2023 Baseline (IEA ETP 2024)",
          "2025 Estimated (IEA ETP 2026)",
          "2035 Current Policies (CPS)",
          "2035 Stated Policies (STEPS)",
          "2035 Net Zero Emissions (NZE)"
        ],
        datasets: [
          {
            label: "Global Clean-Tech Market Value (USD Trillions)",
            data: [0.7, 1.2, 2.0, 3.0, 5.0],
            backgroundColor: [
              "rgba(100, 116, 139, 0.80)",
              "rgba(13, 148, 136, 0.82)",
              "rgba(13, 148, 136, 0.90)",
              "rgba(180, 83, 9, 0.85)",
              "rgba(5, 150, 105, 0.94)"
            ],
            borderColor: [
              C.slate, C.teal, C.teal, C.bronze, C.emerald
            ],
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
            backgroundColor: "#0f1f1e",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` Market Value: $${ctx.parsed.x.toFixed(1)} Trillion (IEA)`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 5.5,
            grid: { color: C.gridLight },
            ticks: {
              color: "#5e7876",
              font: { family: MONO, size: 11 },
              callback: (v) => "$" + v.toFixed(1) + "T"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#314b49", font: { size: 11, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — 21st-Century Sustainable Technological Convergence Simulator */
  const ctxSim = document.getElementById("chart-stc-sim");
  const inInfuse = document.getElementById("in-infuse");
  const inInnov = document.getElementById("in-innov");
  const inInst = document.getElementById("in-inst");
  const outInfuse = document.getElementById("out-infuse");
  const outInnov = document.getElementById("out-innov");
  const outInst = document.getElementById("out-inst");

  const kCatch = document.getElementById("k-catch");
  const kDec = document.getElementById("k-dec");
  const kMkt = document.getElementById("k-mkt");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const DIMS = [
    "Tech Infusion",
    "Productivity Catch-Up",
    "Carbon Decoupling",
    "Resource Efficiency",
    "Quality of Life"
  ];

  const PRESETS = {
    stall: { inf: 25, inn: 20, ins: 25 },
    overperform: { inf: 60, inn: 50, ins: 55 },
    converge: { inf: 90, inn: 85, ins: 88 }
  };

  function computeConvergence(infPct, innPct, insPct) {
    const f = infPct / 100;
    const n = innPct / 100;
    const s = insPct / 100;

    const coupling = Math.pow(f * n * s, 1 / 3);
    const idx = 0.36 * f + 0.32 * n + 0.32 * s;

    // Annual per-capita income gap closure (% pts/yr faster than frontier)
    const catchUp = (0.4 + 2.6 * idx + 1.0 * coupling).toFixed(1);

    // Annual CO2 intensity reduction (% per year)
    const dec = (1.2 + 4.4 * idx + 1.4 * coupling).toFixed(1);

    // EMDE share of 2035 clean-tech value chain (%)
    const mkt = Math.round(14 + 34 * n + 20 * f);

    // Five-dimension sustainable convergence scores (0–100)
    const scores = [
      Math.round(14 + 52 * f + 20 * s + 12 * coupling),
      Math.round(12 + 34 * f + 34 * n + 18 * s),
      Math.round(14 + 44 * f + 24 * s + 16 * coupling),
      Math.round(14 + 36 * f + 30 * n + 18 * s),
      Math.round(16 + 32 * f + 24 * n + 26 * s)
    ];

    let regime = "Middle-Income Stall";
    if (coupling >= 0.78) regime = "Sustainable Convergence";
    else if (coupling >= 0.50) regime = "Selective Overperformers";
    else if (idx >= 0.40) regime = "Investment-Only Growth";

    return { catchUp, dec, mkt, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeConvergence(60, 50, 55);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: DIMS,
        datasets: [
          {
            label: "Sustainable Convergence Index (0–100)",
            data: init.scores,
            backgroundColor: "rgba(45, 212, 191, 0.84)",
            borderColor: C.tealLight,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.56
          },
          {
            label: "21st-Century Convergence Threshold (75)",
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
            backgroundColor: "#071211",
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
    if (!inInfuse || !inInnov || !inInst) return;
    const fVal = Number(inInfuse.value);
    const nVal = Number(inInnov.value);
    const sVal = Number(inInst.value);

    if (outInfuse) outInfuse.textContent = fVal + "%";
    if (outInnov) outInnov.textContent = nVal + "%";
    if (outInst) outInst.textContent = sVal + "%";

    const res = computeConvergence(fVal, nVal, sVal);
    if (kCatch) kCatch.textContent = "+" + res.catchUp + "%/yr";
    if (kDec) kDec.textContent = "−" + res.dec + "%/yr";
    if (kMkt) kMkt.textContent = res.mkt + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inInfuse, inInnov, inInst].forEach((el) => {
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
      if (inInfuse) inInfuse.value = p.inf;
      if (inInnov) inInnov.value = p.inn;
      if (inInst) inInst.value = p.ins;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
