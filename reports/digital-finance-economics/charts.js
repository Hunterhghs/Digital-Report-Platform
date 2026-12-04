/* ===========================================================================
   Report 2026-163: Digital Finance Economics
   Figure 1: Cross-Border Remittance Cost Compression by Channel (Q3 2025)
   Figure 2: Digital Financial Infrastructure & Active-Usage Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    cobalt: "#0369a1",
    skyLight: "#38bdf8",
    violet: "#7c3aed",
    violetLight: "#a78bfa",
    amber: "#d97706",
    crimson: "#b91c1c",
    gridLight: "rgba(10, 27, 43, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("dfe-progress-bar");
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

  /* 2. Figure 1 — Remittance Cost by Channel (World Bank RPW Issue 54, Q3 2025, % of $200) */
  const ctxRemit = document.getElementById("chart-dfe-remit");
  if (ctxRemit) {
    new Chart(ctxRemit, {
      type: "bar",
      data: {
        labels: [
          "Traditional Banks",
          "Sub-Saharan Africa Avg",
          "Global Corridor Average",
          "Digital Remittances Index",
          "Digital-Only MTOs",
          "UN SDG 10.c.1 Target"
        ],
        datasets: [
          {
            label: "Fee as % of $200 Sent (Q3 2025)",
            data: [14.99, 8.46, 6.36, 4.59, 3.54, 3.00],
            backgroundColor: [
              "rgba(185, 28, 28, 0.85)",
              "rgba(217, 119, 6, 0.82)",
              "rgba(100, 116, 139, 0.78)",
              "rgba(3, 105, 161, 0.78)",
              "rgba(3, 105, 161, 0.92)",
              "rgba(124, 58, 237, 0.85)"
            ],
            borderColor: [C.crimson, C.amber, "#64748b", C.cobalt, C.cobalt, C.violet],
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
            backgroundColor: "#0a1b2b",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.parsed.x.toFixed(2)}% of $200 sent`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 16.5,
            grid: { color: C.gridLight },
            ticks: {
              color: "#5c758e",
              font: { family: MONO, size: 11 },
              callback: (v) => v + "%"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#2d4760", font: { size: 11, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — Digital Financial Infrastructure & Active-Usage Simulator */
  const ctxSim = document.getElementById("chart-dfe-sim");
  const inFps = document.getElementById("in-fps");
  const inKyc = document.getElementById("in-kyc");
  const inCred = document.getElementById("in-cred");
  const outFps = document.getElementById("out-fps");
  const outKyc = document.getElementById("out-kyc");
  const outCred = document.getElementById("out-cred");

  const kActive = document.getElementById("k-active");
  const kRemit = document.getElementById("k-remit");
  const kRes = document.getElementById("k-res");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const PILLARS = [
    "Instant Payments & FX",
    "Formal Savings & Buffers",
    "SME Data-Driven Credit",
    "Merchant & Formal Economy"
  ];

  const PRESETS = {
    cash: { fps: 25, kyc: 25, cred: 20 },
    dormant: { fps: 60, kyc: 55, cred: 45 },
    dpi: { fps: 90, kyc: 85, cred: 85 }
  };

  function computeDigitalFin(fpsPct, kycPct, credPct) {
    const f = fpsPct / 100;
    const k = kycPct / 100;
    const c = credPct / 100;

    const idx = 0.38 * f + 0.30 * k + 0.32 * c;

    // 30-day active usage (%): rises from GSMA 25.7% baseline toward ~74%
    const activePct = (16.0 + 62.0 * Math.pow(idx, 1.05)).toFixed(1);

    // Remittance fee (%): drops from ~8.5% down toward ~2.1% (below 3.0% SDG target)
    const remitFee = Math.max(1.8, 9.2 - 7.4 * (0.65 * f + 0.35 * k)).toFixed(2);

    // Emergency resilience (% of adults): rises from Findex 56% baseline toward ~82%
    const resilience = Math.round(38 + 48 * (0.45 * c + 0.30 * k + 0.25 * f));

    // Four pillar maturity scores (0–100)
    const scores = [
      Math.round(14 + 84 * (0.70 * f + 0.30 * k)),
      Math.round(16 + 80 * (0.45 * k + 0.35 * f + 0.20 * c)),
      Math.round(10 + 86 * (0.65 * c + 0.20 * f + 0.15 * k)),
      Math.round(12 + 84 * (0.50 * c + 0.35 * f + 0.15 * k))
    ];

    let regime = "Cash Trap";
    if (idx >= 0.78) regime = "Full Digital Inclusion";
    else if (idx >= 0.56) regime = "Active Payments";
    else if (f >= 0.50 && c < 0.50) regime = "Dormant Accounts";

    return { activePct, remitFee, resilience, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeDigitalFin(60, 55, 45);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: PILLARS,
        datasets: [
          {
            label: "Active Digital-Finance Maturity Score (0–100)",
            data: init.scores,
            backgroundColor: "rgba(56, 189, 248, 0.84)",
            borderColor: C.skyLight,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.58
          },
          {
            label: "Mature Digital Inclusion Benchmark (75)",
            type: "line",
            data: [75, 75, 75, 75],
            borderColor: C.violetLight,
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
            backgroundColor: "#06111c",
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
    if (!inFps || !inKyc || !inCred) return;
    const fVal = Number(inFps.value);
    const kVal = Number(inKyc.value);
    const cVal = Number(inCred.value);

    if (outFps) outFps.textContent = fVal + "%";
    if (outKyc) outKyc.textContent = kVal + "%";
    if (outCred) outCred.textContent = cVal + "%";

    const res = computeDigitalFin(fVal, kVal, cVal);
    if (kActive) kActive.textContent = res.activePct + "%";
    if (kRemit) kRemit.textContent = res.remitFee + "%";
    if (kRes) kRes.textContent = res.resilience + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inFps, inKyc, inCred].forEach((el) => {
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
      if (inFps) inFps.value = p.fps;
      if (inKyc) inKyc.value = p.kyc;
      if (inCred) inCred.value = p.cred;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
