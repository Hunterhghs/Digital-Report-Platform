/* ===========================================================================
   Report 2026-161: Clean Development Finance
   Figure 1: Global Climate Finance Flows vs. 2035 Targets ($ Billions)
   Figure 2: Blended-Finance Capital Stack & WACC Compression Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    navy: "#1e3a5f",
    navyLight: "#60a5fa",
    gold: "#b45309",
    goldLight: "#fbbf24",
    emeraldLight: "#34d399",
    slate: "#64748b",
    gridLight: "rgba(12, 25, 43, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("cdf-progress-bar");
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

  /* 2. Figure 1 — Global Climate Finance Flows vs. 2035 Targets ($ Billions) */
  const ctxFlows = document.getElementById("chart-cdf-flows");
  if (ctxFlows) {
    new Chart(ctxFlows, {
      type: "bar",
      data: {
        labels: [
          "Global Climate Finance (2025 Est.)",
          "Baku-to-Belém 2035 Roadmap",
          "Household Low-Carbon (2024)",
          "NCQG 2035 Core Public/MDB Goal",
          "CTF Expected Co-Financing (RY26)",
          "Global Adaptation Finance (2024)"
        ],
        datasets: [
          {
            label: "USD Billions",
            data: [2100, 1300, 332, 300, 64.1, 64.0],
            backgroundColor: [
              "rgba(30, 58, 95, 0.92)",
              "rgba(30, 58, 95, 0.78)",
              "rgba(180, 83, 9, 0.80)",
              "rgba(180, 83, 9, 0.68)",
              "rgba(5, 150, 105, 0.80)",
              "rgba(100, 116, 139, 0.76)"
            ],
            borderColor: [C.navy, C.navy, C.gold, C.gold, "#059669", C.slate],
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
            backgroundColor: "#0c192b",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` $${ctx.parsed.x.toLocaleString()}B`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 2300,
            grid: { color: C.gridLight },
            ticks: {
              color: "#62748f",
              font: { family: MONO, size: 11 },
              callback: (v) => "$" + v + "B"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#314563", font: { size: 11, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — Blended-Finance Capital Stack & WACC Compression Simulator */
  const ctxSim = document.getElementById("chart-cdf-sim");
  const inConc = document.getElementById("in-conc");
  const inFx = document.getElementById("in-fx");
  const inDom = document.getElementById("in-dom");
  const outConc = document.getElementById("out-conc");
  const outFx = document.getElementById("out-fx");
  const outDom = document.getElementById("out-dom");

  const kWacc = document.getElementById("k-wacc");
  const kRatio = document.getElementById("k-ratio");
  const kLcoe = document.getElementById("k-lcoe");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const STACK_LABELS = [
    "Concessional / First-Loss",
    "MDB Senior & Mezzanine",
    "Private Institutional Capital",
    "Domestic Bonds & Equity"
  ];

  const PRESETS = {
    debt: { conc: 5, fx: 20, dom: 20 },
    mdb: { conc: 15, fx: 60, dom: 55 },
    ctf: { conc: 10, fx: 90, dom: 85 }
  };

  function computeStack(concPct, fxPct, domPct) {
    const c = concPct / 100;
    const f = fxPct / 100;
    const d = domPct / 100;

    // Effective project WACC (%): drops from ~14.8% (unblended EMDE) toward ~5.8%
    const wacc = Math.max(5.4, 15.2 - 3.2 * (c / 0.35) - 4.4 * f - 2.6 * d);

    // LCOE reduction (%) from WACC compression (roughly 5.5% LCOE cut per 100 bps WACC drop)
    const lcoeCut = Math.round(Math.max(4, Math.min(48, (15.0 - wacc) * 4.9)));

    // Capital stack allocation out of $100M project
    const concessional = concPct;
    const rem = 100 - concessional;
    const privateShare = Math.round(rem * (0.20 + 0.44 * f + 0.14 * (c > 0.05 ? 1 : 0)));
    const domesticShare = Math.round(rem * (0.12 + 0.30 * d));
    const mdbShare = Math.max(8, 100 - concessional - privateShare - domesticShare);
    const adjPrivate = 100 - concessional - mdbShare - domesticShare;

    // Mobilization ratio (total non-concessional per $1 concessional, capped near 1:14)
    const mobRatio = ((100 - concessional) / concessional * (0.55 + 0.55 * (0.55 * f + 0.45 * d))).toFixed(1);

    let regime = "Unbankable Debt Trap";
    if (wacc <= 7.6) regime = "Investment-Grade Scale";
    else if (wacc <= 10.2) regime = "Crowded-In Private";
    else if (wacc <= 12.5) regime = "Public-Led Pilot";

    return {
      wacc: wacc.toFixed(1),
      mobRatio,
      lcoeCut,
      stack: [concessional, mdbShare, adjPrivate, domesticShare],
      regime
    };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeStack(15, 60, 55);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: STACK_LABELS,
        datasets: [
          {
            label: "Capital Allocation ($M per $100M Project)",
            data: init.stack,
            backgroundColor: [
              "rgba(251, 191, 36, 0.85)",
              "rgba(96, 165, 250, 0.85)",
              "rgba(52, 211, 153, 0.85)",
              "rgba(167, 139, 250, 0.85)"
            ],
            borderColor: [C.goldLight, C.navyLight, C.emeraldLight, "#a78bfa"],
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.58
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
            backgroundColor: "#08101c",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` $${ctx.parsed.y}M (${ctx.parsed.y}% of capital stack)`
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
            max: 70,
            grid: { color: C.gridDark },
            ticks: {
              color: "#94a3b8",
              font: { family: MONO, size: 10.5 },
              callback: (v) => "$" + v + "M"
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inConc || !inFx || !inDom) return;
    const cVal = Number(inConc.value);
    const fVal = Number(inFx.value);
    const dVal = Number(inDom.value);

    if (outConc) outConc.textContent = cVal + "%";
    if (outFx) outFx.textContent = fVal + "%";
    if (outDom) outDom.textContent = dVal + "%";

    const res = computeStack(cVal, fVal, dVal);
    if (kWacc) kWacc.textContent = res.wacc + "%";
    if (kRatio) kRatio.textContent = "1 : " + res.mobRatio;
    if (kLcoe) kLcoe.textContent = "−" + res.lcoeCut + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.stack;
      simChart.update("none");
    }
  }

  [inConc, inFx, inDom].forEach((el) => {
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
      if (inConc) inConc.value = p.conc;
      if (inFx) inFx.value = p.fx;
      if (inDom) inDom.value = p.dom;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
