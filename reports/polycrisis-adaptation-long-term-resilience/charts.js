/* ===========================================================================
   Report 2026-179: Polycrisis Adaptation and Long-Term Economic Resilience
   Figure 1: WEF Global Risks Report 2026 Outlook Distribution (2-Yr vs 10-Yr)
   Figure 2: 21st-Century Polycrisis Adaptation & Resilience Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    crimson: "#9f1239",
    rose: "#fb7185",
    steel: "#0369a1",
    sky: "#38bdf8",
    emerald: "#059669",
    slate: "#64748b",
    gridLight: "rgba(26, 16, 22, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("par-progress-bar");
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

  /* 2. Figure 1 — WEF Global Risks Report 2026 Outlook Distribution (%) */
  const ctxWef = document.getElementById("chart-par-wef");
  if (ctxWef) {
    new Chart(ctxWef, {
      type: "bar",
      data: {
        labels: [
          "Stormy (Global Catastrophic Risks Looming)",
          "Turbulent (Upheavals & Elevated Catastrophe Risk)",
          "Unsettled (Some Instability, Moderate Risk)",
          "Stable (Isolated Disruptions, Low Risk)",
          "Calm (Negligible Catastrophe Risk)"
        ],
        datasets: [
          {
            label: "Short-Term Outlook (2 Years, to 2028)",
            data: [8, 42, 40, 9, 1],
            backgroundColor: "rgba(3, 105, 161, 0.82)",
            borderColor: C.steel,
            borderWidth: 1,
            borderRadius: 5,
            barPercentage: 0.72
          },
          {
            label: "Long-Term Outlook (10 Years, to 2036)",
            data: [19, 38, 32, 10, 1],
            backgroundColor: "rgba(159, 18, 57, 0.88)",
            borderColor: C.crimson,
            borderWidth: 1,
            borderRadius: 5,
            barPercentage: 0.72
          }
        ]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              boxWidth: 12,
              padding: 14,
              color: "#4a3541",
              font: { size: 11 }
            }
          },
          tooltip: {
            backgroundColor: "#1a1016",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.x}%`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 50,
            grid: { color: C.gridLight },
            ticks: {
              color: "#78606d",
              font: { family: MONO, size: 11 },
              callback: (v) => v + "%"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#4a3541", font: { size: 10.2, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — 21st-Century Polycrisis Adaptation & Resilience Simulator */
  const ctxSim = document.getElementById("chart-par-sim");
  const inEws = document.getElementById("in-ews");
  const inInfra = document.getElementById("in-infra");
  const inFin = document.getElementById("in-fin");
  const outEws = document.getElementById("out-ews");
  const outInfra = document.getElementById("out-infra");
  const outFin = document.getElementById("out-fin");

  const kLoss = document.getElementById("k-loss");
  const kFisc = document.getElementById("k-fisc");
  const kRec = document.getElementById("k-rec");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const OBJECTIVES = [
    "Exposure Cut",
    "Continuity",
    "Inst. Adapt.",
    "Resource Access",
    "EMDE Shield",
    "Long-Term Res."
  ];

  const PRESETS = {
    reactive: { ew: 25, inf: 25, fn: 20 },
    buffer: { ew: 55, inf: 55, fn: 50 },
    adaptive: { ew: 90, inf: 88, fn: 88 }
  };

  function computePolycrisis(ewPct, infPct, fnPct) {
    const e = ewPct / 100;
    const i = infPct / 100;
    const f = fnPct / 100;

    const coupling = Math.pow(e * i * f, 1 / 3);
    const idx = 0.34 * e + 0.36 * i + 0.30 * f;

    // Cascading economic loss cut (%) vs. $2.3T annual UNDRR baseline
    const lossCut = Math.round(10 + 44 * idx + 16 * coupling);

    // Reduction in sovereign fiscal-crisis probability across 61 vulnerable states (%)
    const fiscCut = Math.round(8 + 46 * f + 24 * i + 12 * e);

    // Post-shock GDP recovery speed multiple (1.0x reactive → 2.6x adaptive)
    const rec = (1.0 + 1.1 * idx + 0.55 * coupling).toFixed(1);

    // Six core objective scores (0–100)
    const scores = [
      Math.round(14 + 48 * e + 28 * i + 8 * coupling),
      Math.round(14 + 44 * i + 26 * f + 14 * e),
      Math.round(12 + 38 * e + 34 * f + 14 * i),
      Math.round(14 + 52 * i + 18 * e + 14 * f),
      Math.round(10 + 48 * f + 26 * i + 14 * e),
      Math.round(14 + 30 * e + 32 * i + 22 * f)
    ];

    let regime = "Reactive Crisis Trap";
    if (coupling >= 0.78) regime = "Adaptive Resilience";
    else if (coupling >= 0.50) regime = "Partial Shock Buffering";
    else if (idx >= 0.40) regime = "Fragmented Coping";

    return { lossCut, fiscCut, rec, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computePolycrisis(55, 55, 50);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: OBJECTIVES,
        datasets: [
          {
            label: "Polycrisis Adaptive Resilience Index (0–100)",
            data: init.scores,
            backgroundColor: "rgba(251, 113, 133, 0.85)",
            borderColor: C.rose,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.56
          },
          {
            label: "Adaptive Resilience Threshold (75)",
            type: "line",
            data: [75, 75, 75, 75, 75, 75],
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
            backgroundColor: "#11090e",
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
    if (!inEws || !inInfra || !inFin) return;
    const eVal = Number(inEws.value);
    const iVal = Number(inInfra.value);
    const fVal = Number(inFin.value);

    if (outEws) outEws.textContent = eVal + "%";
    if (outInfra) outInfra.textContent = iVal + "%";
    if (outFin) outFin.textContent = fVal + "%";

    const res = computePolycrisis(eVal, iVal, fVal);
    if (kLoss) kLoss.textContent = "−" + res.lossCut + "%";
    if (kFisc) kFisc.textContent = "−" + res.fiscCut + "%";
    if (kRec) kRec.textContent = res.rec + "x";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inEws, inInfra, inFin].forEach((el) => {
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
      if (inEws) inEws.value = p.ew;
      if (inInfra) inInfra.value = p.inf;
      if (inFin) inFin.value = p.fn;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
