/* ===========================================================================
   Report 2026-171: Digital-Green Development: The Intersection of
   Digitalization and Sustainability
   Figure 1: Verified Digital-Green Efficiency, Abatement & Circularity (%)
   Figure 2: Digital-Green Development & Twin-Transition Synergy Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    cobalt: "#0284c7",
    sky: "#38bdf8",
    leaf: "#16a34a",
    leafLight: "#4ade80",
    amber: "#d97706",
    slate: "#64748b",
    gridLight: "rgba(15, 29, 36, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("dgd-progress-bar");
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

  /* 2. Figure 1 — Verified Digital-Green Efficiency, Abatement & Circularity Benchmarks (%) */
  const ctxMetrics = document.getElementById("chart-dgd-metrics");
  if (ctxMetrics) {
    new Chart(ctxMetrics, {
      type: "bar",
      data: {
        labels: [
          "Fiber vs. Copper Energy Efficiency (World Bank)",
          "EMDEs Linking Tech to Climate Plans (World Bank)",
          "Global Formal E-Waste Collection (UNCTAD)",
          "Digital Abatement Potential by 2050 (WEF/WB)",
          "ICT Share of Global Electricity Upper Est. (UNCTAD)",
          "EMDE Formal E-Waste Collection (UNCTAD)",
          "Data-Center Share of 2030 Global Power (IEA)"
        ],
        datasets: [
          {
            label: "Verified Benchmark (%)",
            data: [85, 67, 24, 20, 12, 7.5, 3],
            backgroundColor: [
              "rgba(22, 163, 74, 0.90)",
              "rgba(2, 132, 199, 0.90)",
              "rgba(217, 119, 6, 0.84)",
              "rgba(22, 163, 74, 0.80)",
              "rgba(100, 116, 139, 0.82)",
              "rgba(217, 119, 6, 0.94)",
              "rgba(2, 132, 199, 0.72)"
            ],
            borderColor: [
              C.leaf, C.cobalt, C.amber, C.leaf, C.slate, C.amber, C.cobalt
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
            backgroundColor: "#0f1d24",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` Benchmark Value: ${ctx.parsed.x}%`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 95,
            grid: { color: C.gridLight },
            ticks: {
              color: "#5e7680",
              font: { family: MONO, size: 11 },
              callback: (v) => v + "%"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#314852", font: { size: 10.5, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — Digital-Green Development & Twin-Transition Synergy Simulator */
  const ctxSim = document.getElementById("chart-dgd-sim");
  const inCleanComp = document.getElementById("in-cleancomp");
  const inSmart = document.getElementById("in-smart");
  const inCirc = document.getElementById("in-circ");
  const outCleanComp = document.getElementById("out-cleancomp");
  const outSmart = document.getElementById("out-smart");
  const outCirc = document.getElementById("out-circ");

  const kAbate = document.getElementById("k-abate");
  const kPerf = document.getElementById("k-perf");
  const kEff = document.getElementById("k-eff");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const DOMAINS = [
    "Smart Grids",
    "Green Data Centers",
    "Precision Agri",
    "Circular Hardware",
    "Smart Mobility"
  ];

  const PRESETS = {
    decoupled: { cc: 25, sm: 25, cr: 20 },
    partial: { cc: 60, sm: 55, cr: 45 },
    integrated: { cc: 90, sm: 88, cr: 85 }
  };

  function computeTwin(ccPct, smPct, crPct) {
    const cc = ccPct / 100;
    const sm = smPct / 100;
    const cr = crPct / 100;

    const coupling = Math.pow(cc * sm * cr, 1 / 3);
    const idx = 0.36 * cc + 0.36 * sm + 0.28 * cr;

    // Net emissions abatement (% across energy, materials, mobility; up to 20% WEF/WB ceiling)
    const abate = (2.5 + 13.5 * idx + 4.5 * coupling).toFixed(1);

    // Firm competitiveness multiple (vs. 2.5x Accenture/WEF twin-transition benchmark)
    const perf = (1.05 + 1.05 * idx + 0.50 * coupling).toFixed(2);

    // Resource & energy efficiency gain (%)
    const eff = Math.round(10 + 38 * idx + 14 * coupling);

    // Five-domain twin-transition scores (0–100)
    const scores = [
      Math.round(14 + 44 * sm + 28 * cc + 12 * coupling),
      Math.round(12 + 52 * cc + 22 * cr + 12 * coupling),
      Math.round(16 + 50 * sm + 18 * cc + 14 * coupling),
      Math.round(8 + 60 * cr + 16 * cc + 14 * coupling),
      Math.round(14 + 38 * sm + 30 * cc + 16 * coupling)
    ];

    let regime = "Siloed Footprints";
    if (coupling >= 0.78) regime = "Integrated Twin Catalyst";
    else if (coupling >= 0.50) regime = "Partial Twin Gains";
    else if (idx >= 0.42) regime = "Linear Digital Growth";

    return { abate, perf, eff, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeTwin(60, 55, 45);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: DOMAINS,
        datasets: [
          {
            label: "Digital-Green Integration Index (0–100)",
            data: init.scores,
            backgroundColor: "rgba(74, 222, 128, 0.84)",
            borderColor: C.leafLight,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.56
          },
          {
            label: "Twin-Transition Synergy Threshold (75)",
            type: "line",
            data: [75, 75, 75, 75, 75],
            borderColor: C.sky,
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
            backgroundColor: "#081217",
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
    if (!inCleanComp || !inSmart || !inCirc) return;
    const ccVal = Number(inCleanComp.value);
    const smVal = Number(inSmart.value);
    const crVal = Number(inCirc.value);

    if (outCleanComp) outCleanComp.textContent = ccVal + "%";
    if (outSmart) outSmart.textContent = smVal + "%";
    if (outCirc) outCirc.textContent = crVal + "%";

    const res = computeTwin(ccVal, smVal, crVal);
    if (kAbate) kAbate.textContent = "−" + res.abate + "%";
    if (kPerf) kPerf.textContent = res.perf + "x";
    if (kEff) kEff.textContent = "+" + res.eff + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inCleanComp, inSmart, inCirc].forEach((el) => {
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
      if (inCleanComp) inCleanComp.value = p.cc;
      if (inSmart) inSmart.value = p.sm;
      if (inCirc) inCirc.value = p.cr;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
