/* ===========================================================================
   Report 2026-176: The Economics of Clean Air Development
   Figure 1: Global Clean Air Funding Structure & 2040 Abatement Potential (%)
   Figure 2: 21st-Century Clean Air Development & Productive Infra Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    azure: "#0369a1",
    sky: "#38bdf8",
    mint: "#059669",
    mintLight: "#34d399",
    amber: "#d97706",
    slate: "#64748b",
    gridLight: "rgba(13, 27, 42, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("cad-progress-bar");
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

  /* 2. Figure 1 — Global Clean Air Funding Structure & 2040 Abatement Potential (%) */
  const ctxFund = document.getElementById("chart-cad-funding");
  if (ctxFund) {
    new Chart(ctxFund, {
      type: "bar",
      data: {
        labels: [
          "Air Quality Funding Delivered as Loans (CAF 2026)",
          "Air Funding Without Explicit Air Goal (CAF 2026)",
          "2040 PM2.5 Exposure Cut: Full Policy (World Bank)",
          "Transport Share of Total Air Funding (CAF 2026)",
          "Outdoor Air Funding in Top 10 Projects (CAF 2026)",
          "Outdoor Air Pollution Cost (% Global GDP, WB)",
          "Dev Finance Explicitly Targeting Clean Air (CAF 2026)"
        ],
        datasets: [
          {
            label: "Verified Share (%)",
            data: [89, 87, 67, 62, 53, 5.0, 0.9],
            backgroundColor: [
              "rgba(100, 116, 139, 0.85)",
              "rgba(100, 116, 139, 0.75)",
              "rgba(5, 150, 105, 0.92)",
              "rgba(3, 105, 161, 0.86)",
              "rgba(217, 119, 6, 0.80)",
              "rgba(217, 119, 6, 0.92)",
              "rgba(217, 119, 6, 0.96)"
            ],
            borderColor: [
              C.slate, C.slate, C.mint, C.azure, C.amber, C.amber, C.amber
            ],
            borderWidth: 1,
            borderRadius: 5,
            barPercentage: 0.66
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
            backgroundColor: "#0d1b2a",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` Verified Share: ${ctx.parsed.x}%`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 100,
            grid: { color: C.gridLight },
            ticks: {
              color: "#5d748c",
              font: { family: MONO, size: 11 },
              callback: (v) => v + "%"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#30475e", font: { size: 10.2, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — 21st-Century Clean Air Development Simulator */
  const ctxSim = document.getElementById("chart-cad-sim");
  const inPower = document.getElementById("in-power");
  const inCook = document.getElementById("in-cook");
  const inGov = document.getElementById("in-gov");
  const outPower = document.getElementById("out-power");
  const outCook = document.getElementById("out-cook");
  const outGov = document.getElementById("out-gov");

  const kCut = document.getElementById("k-cut");
  const kVal = document.getElementById("k-val");
  const kLife = document.getElementById("k-life");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const CHANNELS = [
    "Human Capital & IQ",
    "Labor Output",
    "Crop Yields",
    "Health Efficiency",
    "Urban Resilience"
  ];

  const PRESETS = {
    bau: { pw: 25, ck: 20, gv: 20 },
    cobenefit: { pw: 55, ck: 50, gv: 50 },
    clean2040: { pw: 90, ck: 88, gv: 88 }
  };

  function computeCleanAir(pwPct, ckPct, gvPct) {
    const p = pwPct / 100;
    const c = ckPct / 100;
    const g = gvPct / 100;

    const coupling = Math.pow(p * c * g, 1 / 3);
    const idx = 0.36 * p + 0.34 * c + 0.30 * g;

    // 2040 PM2.5 population-weighted exposure cut (% up to 67% World Bank ceiling)
    const cut = Math.round(10 + 44 * idx + 16 * coupling);

    // Annual averted mortality economic benefit ($ Trillions; World Bank $1.9T–$2.4T target)
    const val = (0.35 + 1.55 * idx + 0.65 * coupling).toFixed(2);

    // Average global life expectancy gained (years; EPIC AQLI ~2.0 yr ceiling)
    const life = (0.25 + 1.25 * idx + 0.45 * coupling).toFixed(2);

    // Five productive-infrastructure scores (0–100)
    const scores = [
      Math.round(14 + 34 * p + 38 * c + 12 * g),
      Math.round(14 + 42 * p + 26 * c + 16 * g),
      Math.round(12 + 48 * c + 24 * p + 14 * g),
      Math.round(16 + 34 * p + 32 * c + 16 * g),
      Math.round(12 + 36 * p + 22 * c + 28 * g)
    ];

    let regime = "Persistent Smog Drag";
    if (coupling >= 0.78) regime = "2040 Clean Air Convergence";
    else if (coupling >= 0.50) regime = "Partial Co-Benefits";
    else if (idx >= 0.40) regime = "Fragmented Controls";

    return { cut, val, life, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeCleanAir(55, 50, 50);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: CHANNELS,
        datasets: [
          {
            label: "Clean Air Productive Infrastructure Index (0–100)",
            data: init.scores,
            backgroundColor: "rgba(56, 189, 248, 0.85)",
            borderColor: C.sky,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.56
          },
          {
            label: "Clean Air Convergence Threshold (75)",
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
            backgroundColor: "#071019",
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
    if (!inPower || !inCook || !inGov) return;
    const pVal = Number(inPower.value);
    const cVal = Number(inCook.value);
    const gVal = Number(inGov.value);

    if (outPower) outPower.textContent = pVal + "%";
    if (outCook) outCook.textContent = cVal + "%";
    if (outGov) outGov.textContent = gVal + "%";

    const res = computeCleanAir(pVal, cVal, gVal);
    if (kCut) kCut.textContent = "−" + res.cut + "%";
    if (kVal) kVal.textContent = "$" + res.val + "T";
    if (kLife) kLife.textContent = "+" + res.life + " yrs";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inPower, inCook, inGov].forEach((el) => {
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
      if (inPower) inPower.value = p.pw;
      if (inCook) inCook.value = p.ck;
      if (inGov) inGov.value = p.gv;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
