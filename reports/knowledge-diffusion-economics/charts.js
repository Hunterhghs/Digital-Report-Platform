/* ===========================================================================
   Report 2026-158: Knowledge Diffusion Economics
   Figure 1: Social Internal Rate of Return vs. Knowledge Diffusion Delay
   Figure 2: Knowledge Diffusion, Absorptive Capacity & Social-Return Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    burgundy: "#881337",
    roseLight: "#fb7185",
    teal: "#0d9488",
    tealLight: "#2dd4bf",
    slate: "#64748b",
    gridLight: "rgba(34, 11, 18, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("kde-progress-bar");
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

  /* 2. Figure 1 — Social Internal Rate of Return vs. Diffusion Delay (Jones & Summers, NBER 2020) */
  const ctxRet = document.getElementById("chart-kde-returns");
  if (ctxRet) {
    new Chart(ctxRet, {
      type: "bar",
      data: {
        labels: [
          "0-Yr Baseline (Immediate)",
          "3-Yr Commercial Lag",
          "6-Yr Standard Lag",
          "10-Yr Conservative Lag",
          "20-Yr Severe Diffusion Delay"
        ],
        datasets: [
          {
            label: "Internal Social Rate of Return (%)",
            data: [67, 36, 25, 18, 11],
            backgroundColor: [
              "rgba(136, 19, 55, 0.90)",
              "rgba(136, 19, 55, 0.76)",
              "rgba(136, 19, 55, 0.62)",
              "rgba(13, 148, 136, 0.72)",
              "rgba(100, 116, 139, 0.72)"
            ],
            borderColor: [C.burgundy, C.burgundy, C.burgundy, C.teal, C.slate],
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.64
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#1a0d14",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.parsed.y}% internal social rate of return`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#522e39", font: { size: 11, weight: "600" } }
          },
          y: {
            beginAtZero: true,
            max: 75,
            grid: { color: C.gridLight },
            ticks: {
              color: "#825e69",
              font: { family: MONO, size: 11 },
              callback: (v) => v + "%"
            },
            title: {
              display: true,
              text: "Social Internal Rate of Return (%)",
              color: "#825e69",
              font: { size: 11, weight: "600" }
            }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — Knowledge Diffusion, Absorptive Capacity & Social-Return Simulator */
  const ctxSim = document.getElementById("chart-kde-sim");
  const inOpen = document.getElementById("in-open");
  const inTacit = document.getElementById("in-tacit");
  const inAbs = document.getElementById("in-abs");
  const outOpen = document.getElementById("out-open");
  const outTacit = document.getElementById("out-tacit");
  const outAbs = document.getElementById("out-abs");

  const kLag = document.getElementById("k-lag");
  const kRoi = document.getElementById("k-roi");
  const kReach = document.getElementById("k-reach");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const CHANNELS = [
    "Codified Scientific Access",
    "Tacit Industrial Know-How",
    "Institutional Policy Uptake",
    "SME & Frontier Catch-Up"
  ];

  const PRESETS = {
    hoarded: { open: 25, tacit: 25, abs: 30 },
    codified: { open: 75, tacit: 45, abs: 55 },
    commons: { open: 90, tacit: 85, abs: 85 }
  };

  function computeKnowledge(openPct, tacitPct, absPct) {
    const o = openPct / 100;
    const t = tacitPct / 100;
    const a = absPct / 100;

    const idx = 0.34 * o + 0.34 * t + 0.32 * a;

    // Effective diffusion lag shrinks from ~19 yrs (hoarded) to ~2.5 yrs (full commons)
    const lagYrs = Math.max(2.0, 21.0 - 18.5 * idx).toFixed(1);

    // Realized social return per $1 R&D calibrated to Jones & Summers ($13.3 ceiling)
    const socialRoi = (3.2 + 10.1 * Math.pow(idx, 1.05)).toFixed(1);

    // Non-frontier knowledge reach (0–100)
    const reach = Math.round(14 + 80 * idx);

    // Four transmission channel scores (0–100)
    const scores = [
      Math.round(16 + 82 * (0.72 * o + 0.28 * a)),                   // Codified Scientific Access
      Math.round(10 + 86 * (0.68 * t + 0.32 * a)),                   // Tacit Industrial Know-How
      Math.round(14 + 82 * (0.45 * o + 0.30 * t + 0.25 * a)),        // Institutional Policy Uptake
      Math.round(12 + 84 * (0.30 * o + 0.35 * t + 0.35 * a))         // SME & Frontier Catch-Up
    ];

    let regime = "Localized Enclave";
    if (idx >= 0.78) regime = "Global Knowledge Commons";
    else if (idx >= 0.56) regime = "Networked Spillover";
    else if (o >= 0.65 && t < 0.5) regime = "Codified-Only Gap";

    return { lagYrs, socialRoi, reach, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeKnowledge(75, 45, 55);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: CHANNELS,
        datasets: [
          {
            label: "Active Knowledge Transmission Score (0–100)",
            data: init.scores,
            backgroundColor: "rgba(251, 113, 133, 0.84)",
            borderColor: C.roseLight,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.60
          },
          {
            label: "Global Knowledge Commons Threshold (75)",
            type: "line",
            data: [75, 75, 75, 75],
            borderColor: C.tealLight,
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
            backgroundColor: "#11070c",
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
    if (!inOpen || !inTacit || !inAbs) return;
    const oVal = Number(inOpen.value);
    const tVal = Number(inTacit.value);
    const aVal = Number(inAbs.value);

    if (outOpen) outOpen.textContent = oVal + "%";
    if (outTacit) outTacit.textContent = tVal + "%";
    if (outAbs) outAbs.textContent = aVal + "%";

    const res = computeKnowledge(oVal, tVal, aVal);
    if (kLag) kLag.textContent = res.lagYrs + " yrs";
    if (kRoi) kRoi.textContent = "$" + res.socialRoi;
    if (kReach) kReach.textContent = res.reach + " / 100";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inOpen, inTacit, inAbs].forEach((el) => {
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
      if (inOpen) inOpen.value = p.open;
      if (inTacit) inTacit.value = p.tacit;
      if (inAbs) inAbs.value = p.abs;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
