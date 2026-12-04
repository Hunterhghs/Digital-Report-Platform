/* ===========================================================================
   Report 2026-160: Climate Adaptation Economics (Subfield Definition)
   Figure 1: UNEP 2026 Adaptation Finance Flows vs. 2035 Needs ($ Billions)
   Figure 2: Triple-Dividend Adaptation Return & Maladaptation-Guard Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    ocean: "#0f4c5c",
    oceanLight: "#38bdf8",
    emerald: "#059669",
    emeraldLight: "#34d399",
    amber: "#d97706",
    slate: "#64748b",
    gridLight: "rgba(9, 30, 36, 0.08)",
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

  /* 2. Figure 1 — UNEP Adaptation Gap Report 2026 Finance Benchmarks ($ Billions) */
  const ctxGap = document.getElementById("chart-cae-gap");
  if (ctxGap) {
    new Chart(ctxGap, {
      type: "bar",
      data: {
        labels: [
          "2035 Developing-Country Need",
          "COP30 Tripled Public Ceiling (29%)",
          "2024 Public Flows (Upper Bound)",
          "2024 Public Flows (Lower Bound)",
          "Loss & Damage Round-1 Requests"
        ],
        datasets: [
          {
            label: "USD Billions",
            data: [305.0, 88.5, 31.7, 28.2, 2.8],
            backgroundColor: [
              "rgba(15, 76, 92, 0.90)",
              "rgba(5, 150, 105, 0.78)",
              "rgba(217, 119, 6, 0.80)",
              "rgba(217, 119, 6, 0.65)",
              "rgba(100, 116, 139, 0.72)"
            ],
            borderColor: [C.ocean, C.emerald, C.amber, C.amber, C.slate],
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
            backgroundColor: "#091e24",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` $${ctx.parsed.x.toFixed(1)}B (UNEP 2026)`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 340,
            grid: { color: C.gridLight },
            ticks: {
              color: "#587880",
              font: { family: MONO, size: 11 },
              callback: (v) => "$" + v + "B"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#284b54", font: { size: 11, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — Triple-Dividend Adaptation Return & Maladaptation-Guard Simulator */
  const ctxSim = document.getElementById("chart-cae-sim");
  const inPro = document.getElementById("in-pro");
  const inGuard = document.getElementById("in-guard");
  const inFin = document.getElementById("in-fin");
  const outPro = document.getElementById("out-pro");
  const outGuard = document.getElementById("out-guard");
  const outFin = document.getElementById("out-fin");

  const kBcr = document.getElementById("k-bcr");
  const kIrr = document.getElementById("k-irr");
  const kGap = document.getElementById("k-gap");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const DIV_LABELS = [
    "Dividend 1: Avoided Damages",
    "Dividend 2: Induced Growth",
    "Dividend 3: Social & Health"
  ];

  const PRESETS = {
    reactive: { pro: 25, guard: 25, fin: 25 },
    proactive: { pro: 65, guard: 60, fin: 55 },
    triple: { pro: 90, guard: 90, fin: 85 }
  };

  function computeAdaptation(proPct, guardPct, finPct) {
    const p = proPct / 100;
    const g = guardPct / 100;
    const f = finPct / 100;

    // Three dividends ($ per $1 invested over 10 yrs), calibrated so top regime reaches ~$10.50+ (WRI 2025)
    const d1 = Number((0.9 + 3.4 * (0.65 * p + 0.35 * g)).toFixed(2));
    const d2 = Number((0.3 + 3.4 * (0.45 * p + 0.35 * g + 0.20 * f)).toFixed(2));
    const d3 = Number((0.2 + 3.3 * (0.40 * p + 0.45 * g + 0.15 * f)).toFixed(2));
    const totalBcr = (d1 + d2 + d3).toFixed(2);

    // Annualized return calibrated to WRI's 20%–27% range at strong proactive design
    const irr = (5.0 + 24.0 * Math.pow(0.5 * p + 0.5 * g, 1.05)).toFixed(1);

    // 2035 Developing-country finance gap coverage (%)
    const gapCov = Math.round(11 + 82 * (0.72 * f + 0.28 * g));

    let regime = "Maladaptive Drift";
    if (Number(totalBcr) >= 9.0 && gapCov >= 65) regime = "Triple-Dividend Frontier";
    else if (Number(totalBcr) >= 6.2) regime = "Proactive Resilience";
    else if (Number(totalBcr) >= 3.8) regime = "Partial Buffering";

    return { dividends: [d1, d2, d3], totalBcr, irr, gapCov, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeAdaptation(65, 60, 55);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: DIV_LABELS,
        datasets: [
          {
            label: "Active 10-Year Benefit per $1 Invested ($ USD)",
            data: init.dividends,
            backgroundColor: [
              "rgba(56, 189, 248, 0.85)",
              "rgba(52, 211, 153, 0.85)",
              "rgba(251, 191, 36, 0.85)"
            ],
            borderColor: [C.oceanLight, C.emeraldLight, "#fbbf24"],
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.56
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
            backgroundColor: "#051216",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` $${ctx.parsed.y.toFixed(2)} per $1 invested`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#cbd5e1", font: { size: 11, weight: "600" } }
          },
          y: {
            beginAtZero: true,
            max: 5,
            grid: { color: C.gridDark },
            ticks: {
              color: "#94a3b8",
              font: { family: MONO, size: 10.5 },
              callback: (v) => "$" + v.toFixed(1)
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inPro || !inGuard || !inFin) return;
    const pVal = Number(inPro.value);
    const gVal = Number(inGuard.value);
    const fVal = Number(inFin.value);

    if (outPro) outPro.textContent = pVal + "%";
    if (outGuard) outGuard.textContent = gVal + "%";
    if (outFin) outFin.textContent = fVal + "%";

    const res = computeAdaptation(pVal, gVal, fVal);
    if (kBcr) kBcr.textContent = "$" + res.totalBcr;
    if (kIrr) kIrr.textContent = res.irr + "%";
    if (kGap) kGap.textContent = res.gapCov + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.dividends;
      simChart.update("none");
    }
  }

  [inPro, inGuard, inFin].forEach((el) => {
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
      if (inPro) inPro.value = p.pro;
      if (inGuard) inGuard.value = p.guard;
      if (inFin) inFin.value = p.fin;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
