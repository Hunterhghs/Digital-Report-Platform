/* ===========================================================================
   Report 2026-151: Polycrisis Resilience: Origin, Definition & Formal Framework
   Figure 1: Coupled-Domain Stress Amplification (rho = 0.0 vs. rho = 0.5)
   Figure 2: Six-Capacity Preventive Development & Weakest-Link Rubric Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    emerald: "#0f5132",
    emeraldLight: "#34d399",
    ochre: "#b45309",
    ochreLight: "#f59e0b",
    slate: "#64748b",
    slateSoft: "#94a3b8",
    gridLight: "rgba(12, 31, 23, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("odf-progress-bar");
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

  /* 2. Figure 1 — Coupled-Domain Stress Amplification (8 Stress Domains) */
  const ctxCoupling = document.getElementById("chart-odf-coupling");
  if (ctxCoupling) {
    new Chart(ctxCoupling, {
      type: "bar",
      data: {
        labels: [
          "1 Isolated Domain in Stress",
          "3+ Domains Simultaneously",
          "5+ Domains Simultaneously"
        ],
        datasets: [
          {
            label: "Independent Hazards (ρ = 0.0)",
            data: [57.0, 3.8, 0.04],
            backgroundColor: "rgba(100, 116, 139, 0.72)",
            borderColor: C.slate,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.76,
            categoryPercentage: 0.64
          },
          {
            label: "Coupled Polycrisis Regime (ρ = 0.5)",
            data: [37.0, 11.1, 3.6],
            backgroundColor: "rgba(15, 81, 50, 0.88)",
            borderColor: C.emerald,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.76,
            categoryPercentage: 0.64
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top",
            align: "start",
            labels: {
              boxWidth: 12,
              padding: 14,
              color: "#2e4a3d",
              font: { size: 11.5, weight: "600" }
            }
          },
          tooltip: {
            backgroundColor: "#0c1f17",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => {
                const v = ctx.parsed.y;
                const formatted = v < 1 ? v.toFixed(2) + "%" : v.toFixed(1) + "%";
                return ` ${ctx.dataset.label}: ${formatted}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#2e4a3d", font: { size: 11.5, weight: "600" } }
          },
          y: {
            beginAtZero: true,
            max: 65,
            grid: { color: C.gridLight },
            ticks: {
              color: "#5b7568",
              font: { family: MONO, size: 11 },
              callback: (v) => v + "%"
            },
            title: {
              display: true,
              text: "Annual Probability (%)",
              color: "#5b7568",
              font: { size: 11, weight: "600" }
            }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — Six-Capacity Preventive Development & Weakest-Link Simulator */
  const ctxSim = document.getElementById("chart-odf-sim");
  const inPrev = document.getElementById("in-prev");
  const inRho = document.getElementById("in-rho");
  const inInst = document.getElementById("in-inst");
  const outPrev = document.getElementById("out-prev");
  const outRho = document.getElementById("out-rho");
  const outInst = document.getElementById("out-inst");

  const kComp = document.getElementById("k-comp");
  const kWeak = document.getElementById("k-weak");
  const kWeakSub = document.getElementById("k-weak-sub");
  const kBuf = document.getElementById("k-buf");
  const kTier = document.getElementById("k-tier");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const CAP_LABELS = [
    "Risk Reduction",
    "Preventive",
    "Absorptive",
    "Recovery",
    "Adaptive",
    "Transformative"
  ];

  const PRESETS = {
    silo: { prev: 20, rho: 55, inst: 25 },
    buildout: { prev: 60, rho: 40, inst: 55 },
    frontier: { prev: 85, rho: 25, inst: 85 }
  };

  function computeRubric(prevPct, rhoInt, instPct) {
    const p = prevPct / 100;
    const rho = rhoInt / 100;
    const inst = instPct / 100;

    // Coupling penalty increases non-linearly when coordination is weak
    const couplingDrag = rho * (1 - 0.55 * inst) * 28;

    const scores = [
      18 + 56 * p + 18 * inst - 0.85 * couplingDrag,           // Risk Reduction
      14 + 62 * p + 16 * inst - 1.05 * couplingDrag,           // Preventive
      22 + 38 * p + 28 * inst - 0.70 * couplingDrag,           // Absorptive
      24 + 34 * p + 30 * inst - 0.65 * couplingDrag,           // Recovery
      16 + 44 * p + 32 * inst - 0.80 * couplingDrag,           // Adaptive
      12 + 50 * p + 30 * inst - 1.10 * couplingDrag            // Transformative
    ].map((v) => Math.round(Math.max(8, Math.min(96, v))));

    const meanScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    let minIdx = 0;
    for (let i = 1; i < scores.length; i++) {
      if (scores[i] < scores[minIdx]) minIdx = i;
    }

    // Effective composite reflects weakest-link drag (25% weight on weakest link)
    const composite = Math.round(0.75 * meanScore + 0.25 * scores[minIdx]);
    const attenuation = Math.round(Math.max(8, Math.min(82, (composite - 12) * 0.92 - rho * 16)));

    let tier = "Fragile";
    if (composite >= 72) tier = "Resilient Frontier";
    else if (composite >= 55) tier = "Buffered";
    else if (composite >= 36) tier = "Transitional";

    return {
      scores,
      composite,
      weakestName: CAP_LABELS[minIdx],
      weakestScore: scores[minIdx],
      attenuation,
      tier
    };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeRubric(60, 40, 55);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: CAP_LABELS,
        datasets: [
          {
            label: "Active Six-Capacity Profile",
            data: init.scores,
            backgroundColor: "rgba(52, 211, 153, 0.85)",
            borderColor: C.emeraldLight,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.68
          },
          {
            label: "High-Income Benchmark (70)",
            type: "line",
            data: [70, 70, 70, 70, 70, 70],
            borderColor: C.ochreLight,
            borderDash: [5, 5],
            borderWidth: 1.8,
            pointRadius: 0,
            fill: false
          },
          {
            label: "Low-Income Baseline (22)",
            type: "line",
            data: [22, 22, 22, 22, 22, 22],
            borderColor: C.slateSoft,
            borderDash: [3, 4],
            borderWidth: 1.5,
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
            backgroundColor: "#08140f",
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
    if (!inPrev || !inRho || !inInst) return;
    const prevVal = Number(inPrev.value);
    const rhoVal = Number(inRho.value);
    const instVal = Number(inInst.value);

    if (outPrev) outPrev.textContent = prevVal + "%";
    if (outRho) outRho.textContent = (rhoVal / 100).toFixed(2);
    if (outInst) outInst.textContent = instVal + "%";

    const res = computeRubric(prevVal, rhoVal, instVal);
    if (kComp) kComp.textContent = res.composite + " / 100";
    if (kWeak) kWeak.textContent = res.weakestScore + " / 100";
    if (kWeakSub) kWeakSub.textContent = "Binding: " + res.weakestName;
    if (kBuf) kBuf.textContent = "−" + res.attenuation + "%";
    if (kTier) kTier.textContent = res.tier;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inPrev, inRho, inInst].forEach((el) => {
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
      if (inPrev) inPrev.value = p.prev;
      if (inRho) inRho.value = p.rho;
      if (inInst) inInst.value = p.inst;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
