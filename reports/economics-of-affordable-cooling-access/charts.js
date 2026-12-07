/* ===========================================================================
   Report 2026-175: The Economics of Affordable Cooling Access
   Figure 1: Verified Sustainable Cooling Savings, Abatement & Exposure (%)
   Figure 2: 21st-Century Affordable Cooling Access & Productivity Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    cerulean: "#0284c7",
    sky: "#38bdf8",
    emerald: "#059669",
    heat: "#ea580c",
    heatLight: "#fb923c",
    slate: "#64748b",
    gridLight: "rgba(15, 27, 43, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("aca-progress-bar");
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

  /* 2. Figure 1 — Verified Sustainable Cooling Savings, Abatement & Exposure (%) */
  const ctxImpact = document.getElementById("chart-aca-impact");
  if (ctxImpact) {
    new Chart(ctxImpact, {
      type: "bar",
      data: {
        labels: [
          "2050 Emissions Cut: Sustainable Cooling + Clean Grid (UNEP)",
          "Workplace Heat Exposures Outside Heatwaves (ILO 2026)",
          "Global Workforce Exposed to Excessive Heat (ILO 2026)",
          "Global Cooling Pledge 2050 Emissions Target (UNEP)",
          "2050 Emissions Cut: Sustainable Cooling Alone (UNEP)",
          "2050 Cooling Equipment Stock Reduction (UNEP)",
          "Energy Savings from Strategic Passive Cooling (UNEP)"
        ],
        datasets: [
          {
            label: "Verified Share (%)",
            data: [97, 90, 71, 68, 64, 40, 29],
            backgroundColor: [
              "rgba(5, 150, 105, 0.94)",
              "rgba(234, 88, 12, 0.90)",
              "rgba(234, 88, 12, 0.78)",
              "rgba(2, 132, 199, 0.88)",
              "rgba(2, 132, 199, 0.78)",
              "rgba(5, 150, 105, 0.78)",
              "rgba(2, 132, 199, 0.66)"
            ],
            borderColor: [
              C.emerald, C.heat, C.heat, C.cerulean, C.cerulean, C.emerald, C.cerulean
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
            backgroundColor: "#0f1b2b",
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
            max: 105,
            grid: { color: C.gridLight },
            ticks: {
              color: "#61778f",
              font: { family: MONO, size: 11 },
              callback: (v) => v + "%"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#33475e", font: { size: 10.2, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — 21st-Century Affordable Cooling Access Simulator */
  const ctxSim = document.getElementById("chart-aca-sim");
  const inPass = document.getElementById("in-pass");
  const inEff = document.getElementById("in-eff");
  const inCaas = document.getElementById("in-caas");
  const outPass = document.getElementById("out-pass");
  const outEff = document.getElementById("out-eff");
  const outCaas = document.getElementById("out-caas");

  const kSave = document.getElementById("k-save");
  const kPeak = document.getElementById("k-peak");
  const kLabor = document.getElementById("k-labor");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const CHANNELS = [
    "Labor Output",
    "Thermal Health",
    "Cold Chains",
    "Bill Affordability",
    "Grid Stability"
  ];

  const PRESETS = {
    bau: { pa: 20, ef: 25, ca: 20 },
    partial: { pa: 55, ef: 55, ca: 50 },
    universal: { pa: 90, ef: 88, ca: 88 }
  };

  function computeCooling(paPct, efPct, caPct) {
    const p = paPct / 100;
    const e = efPct / 100;
    const c = caPct / 100;

    const coupling = Math.pow(p * e * c, 1 / 3);
    const idx = 0.36 * p + 0.34 * e + 0.30 * c;

    // Cumulative 2025–2050 global electricity savings ($ Trillions; up to $17T UNEP benchmark)
    const save = (2.0 + 11.5 * idx + 4.2 * coupling).toFixed(1);

    // Avoided 2050 peak cooling equipment / grid load (%)
    const peak = Math.round(10 + 30 * p + 18 * e);

    // Protected share of heat-stressed labor hours (%)
    const labor = Math.round(18 + 38 * c + 24 * p + 14 * e);

    // Five-channel productive cooling scores (0–100)
    const scores = [
      Math.round(14 + 34 * p + 32 * c + 18 * e),
      Math.round(16 + 40 * p + 26 * c + 16 * e),
      Math.round(12 + 52 * c + 24 * e + 10 * coupling),
      Math.round(14 + 38 * p + 34 * e + 12 * c),
      Math.round(12 + 44 * p + 34 * e + 10 * coupling)
    ];

    let regime = "Unmanaged Heat Trap";
    if (coupling >= 0.78) regime = "Universal Affordable Cooling";
    else if (coupling >= 0.50) regime = "Partial Efficiency";
    else if (idx >= 0.40) regime = "Grid-Strained Access";

    return { save, peak, labor, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeCooling(55, 55, 50);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: CHANNELS,
        datasets: [
          {
            label: "Productive Cooling Infrastructure Index (0–100)",
            data: init.scores,
            backgroundColor: "rgba(56, 189, 248, 0.85)",
            borderColor: C.sky,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.56
          },
          {
            label: "Universal Resilient Access Threshold (75)",
            type: "line",
            data: [75, 75, 75, 75, 75],
            borderColor: C.heatLight,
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
            backgroundColor: "#08101a",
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
    if (!inPass || !inEff || !inCaas) return;
    const pVal = Number(inPass.value);
    const eVal = Number(inEff.value);
    const cVal = Number(inCaas.value);

    if (outPass) outPass.textContent = pVal + "%";
    if (outEff) outEff.textContent = eVal + "%";
    if (outCaas) outCaas.textContent = cVal + "%";

    const res = computeCooling(pVal, eVal, cVal);
    if (kSave) kSave.textContent = "$" + res.save + "T";
    if (kPeak) kPeak.textContent = "−" + res.peak + "%";
    if (kLabor) kLabor.textContent = res.labor + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inPass, inEff, inCaas].forEach((el) => {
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
      if (inPass) inPass.value = p.pa;
      if (inEff) inEff.value = p.ef;
      if (inCaas) inCaas.value = p.ca;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
