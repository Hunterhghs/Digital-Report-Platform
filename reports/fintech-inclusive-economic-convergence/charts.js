/* ===========================================================================
   Report 2026-177: Financial Technology and Inclusive Economic Convergence
   Figure 1: Cost of Sending $200 in Remittances by Channel & Region (RPW)
   Figure 2: 21st-Century FinTech & Inclusive Economic Convergence Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    sapphire: "#1d4ed8",
    blueLight: "#60a5fa",
    emerald: "#059669",
    emeraldLight: "#34d399",
    amber: "#d97706",
    slate: "#64748b",
    gridLight: "rgba(14, 23, 42, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("fie-progress-bar");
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

  /* 2. Figure 1 — Cost of Sending $200 in Cross-Border Remittances (%) */
  const ctxRemit = document.getElementById("chart-fie-remit");
  if (ctxRemit) {
    new Chart(ctxRemit, {
      type: "bar",
      data: {
        labels: [
          "Traditional Banks (Global Avg)",
          "Sub-Saharan Africa (Receiving Avg)",
          "Non-Digital Remittances (Global Avg)",
          "All-Channel Global Average",
          "Digital Remittances Index",
          "Digital-Only MTO Index",
          "Global SmaRT Benchmark"
        ],
        datasets: [
          {
            label: "Average Transaction Cost (%)",
            data: [14.99, 8.46, 7.30, 6.36, 4.59, 3.54, 3.29],
            backgroundColor: [
              "rgba(217, 119, 6, 0.94)",
              "rgba(217, 119, 6, 0.80)",
              "rgba(100, 116, 139, 0.84)",
              "rgba(100, 116, 139, 0.72)",
              "rgba(29, 78, 216, 0.84)",
              "rgba(5, 150, 105, 0.88)",
              "rgba(5, 150, 105, 0.96)"
            ],
            borderColor: [
              C.amber, C.amber, C.slate, C.slate, C.sapphire, C.emerald, C.emerald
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
            backgroundColor: "#0e172a",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` Average Cost: ${ctx.parsed.x.toFixed(2)}% (World Bank RPW Q3 2025)`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 16.5,
            grid: { color: C.gridLight },
            ticks: {
              color: "#64748b",
              font: { family: MONO, size: 11 },
              callback: (v) => v + "%"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#334155", font: { size: 10.5, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — 21st-Century FinTech & Inclusive Economic Convergence Simulator */
  const ctxSim = document.getElementById("chart-fie-sim");
  const inFps = document.getElementById("in-fps");
  const inMob = document.getElementById("in-mob");
  const inOpen = document.getElementById("in-open");
  const outFps = document.getElementById("out-fps");
  const outMob = document.getElementById("out-mob");
  const outOpen = document.getElementById("out-open");

  const kAcct = document.getElementById("k-acct");
  const kSave = document.getElementById("k-save");
  const kFee = document.getElementById("k-fee");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const CHANNELS = [
    "Account & Savings",
    "Merchant & SMEs",
    "Cost Compression",
    "Capital & Credit",
    "Shock Resilience"
  ];

  const PRESETS = {
    cash: { fp: 20, mb: 25, op: 20 },
    wallet: { fp: 60, mb: 55, op: 50 },
    converge: { fp: 90, mb: 88, op: 88 }
  };

  function computeFintech(fpPct, mbPct, opPct) {
    const f = fpPct / 100;
    const m = mbPct / 100;
    const o = opPct / 100;

    const coupling = Math.pow(f * m * o, 1 / 3);
    const idx = 0.36 * f + 0.34 * m + 0.30 * o;

    // LMIC formal account ownership (%): rises from ~60% to ~95%
    const acct = Math.min(97, Math.round(54 + 26 * m + 16 * f + 4 * coupling));

    // LMIC formal savings rate (%): rises from ~24% to ~68%
    const save = Math.round(18 + 24 * m + 18 * f + 12 * o);

    // Cross-border average transfer fee (%): drops from ~8.2% down to ~2.4% (below 3% SDG target)
    const fee = Math.max(2.2, 8.9 - 4.4 * o - 2.4 * f).toFixed(2);

    // Five-channel inclusive convergence scores (0–100)
    const scores = [
      Math.round(18 + 38 * m + 28 * f + 14 * coupling),
      Math.round(14 + 44 * f + 28 * m + 12 * o),
      Math.round(14 + 46 * o + 30 * f + 10 * coupling),
      Math.round(10 + 54 * o + 24 * f + 10 * coupling),
      Math.round(16 + 34 * m + 26 * f + 22 * o)
    ];

    let regime = "Cash-Dominated Fragmentation";
    if (coupling >= 0.78) regime = "Inclusive FinTech Convergence";
    else if (coupling >= 0.50) regime = "Mobile-Wallet Expansion";
    else if (idx >= 0.40) regime = "Basic Payment Rails";

    return { acct, save, fee, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeFintech(60, 55, 50);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: CHANNELS,
        datasets: [
          {
            label: "Inclusive FinTech Convergence Index (0–100)",
            data: init.scores,
            backgroundColor: "rgba(96, 165, 250, 0.85)",
            borderColor: C.blueLight,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.56
          },
          {
            label: "Inclusive Convergence Threshold (75)",
            type: "line",
            data: [75, 75, 75, 75, 75],
            borderColor: C.emeraldLight,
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
            backgroundColor: "#070d1a",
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
    if (!inFps || !inMob || !inOpen) return;
    const fVal = Number(inFps.value);
    const mVal = Number(inMob.value);
    const oVal = Number(inOpen.value);

    if (outFps) outFps.textContent = fVal + "%";
    if (outMob) outMob.textContent = mVal + "%";
    if (outOpen) outOpen.textContent = oVal + "%";

    const res = computeFintech(fVal, mVal, oVal);
    if (kAcct) kAcct.textContent = res.acct + "%";
    if (kSave) kSave.textContent = res.save + "%";
    if (kFee) kFee.textContent = res.fee + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inFps, inMob, inOpen].forEach((el) => {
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
      if (inFps) inFps.value = p.fp;
      if (inMob) inMob.value = p.mb;
      if (inOpen) inOpen.value = p.op;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
