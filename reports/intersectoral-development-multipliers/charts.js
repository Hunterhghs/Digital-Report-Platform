/* ===========================================================================
   Report 2026-178: Intersectoral Development Multipliers: A Global Economic
   Assessment
   Figure 1: IMF Fiscal Monitor (Oct 2025) Long-Term GDP Gains (AE vs. EMDE)
   Figure 2: Global Intersectoral Development Multiplier Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    navy: "#1e40af",
    blueLight: "#60a5fa",
    gold: "#b45309",
    goldLight: "#fbbf24",
    emerald: "#059669",
    slate: "#64748b",
    gridLight: "rgba(15, 23, 42, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("idm-progress-bar");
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

  /* 2. Figure 1 — IMF Fiscal Monitor (Oct 2025) Long-Term GDP Output Gains (%) */
  const ctxImf = document.getElementById("chart-idm-imf");
  if (ctxImf) {
    new Chart(ctxImf, {
      type: "bar",
      data: {
        labels: [
          "Public Infrastructure (+1% GDP Reallocation)",
          "Public Human Capital Reallocation",
          "Closing Public Spending Efficiency Gaps"
        ],
        datasets: [
          {
            label: "Advanced Economies (% Long-Term GDP Lift)",
            data: [1.5, 3.0, 1.5],
            backgroundColor: "rgba(100, 116, 139, 0.80)",
            borderColor: C.slate,
            borderWidth: 1,
            borderRadius: 5,
            barPercentage: 0.72
          },
          {
            label: "Emerging & Developing Economies (% Long-Term GDP Lift)",
            data: [3.5, 6.0, 5.0],
            backgroundColor: "rgba(30, 64, 175, 0.90)",
            borderColor: C.navy,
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
              color: "#334155",
              font: { size: 11 }
            }
          },
          tooltip: {
            backgroundColor: "#0f172a",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: +${ctx.parsed.x.toFixed(1)}% GDP`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 7.0,
            grid: { color: C.gridLight },
            ticks: {
              color: "#64748b",
              font: { family: MONO, size: 11 },
              callback: (v) => "+" + v + "%"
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

  /* 3. Figure 2 — Global Intersectoral Development Multiplier Simulator */
  const ctxSim = document.getElementById("chart-idm-sim");
  const inPhys = document.getElementById("in-phys");
  const inDig = document.getElementById("in-dig");
  const inHum = document.getElementById("in-hum");
  const outPhys = document.getElementById("out-phys");
  const outDig = document.getElementById("out-dig");
  const outHum = document.getElementById("out-hum");

  const kMult = document.getElementById("k-mult");
  const kGdp = document.getElementById("k-gdp");
  const kSyn = document.getElementById("k-syn");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const OUTCOMES = [
    "Industry & Trade",
    "Services & FinTech",
    "Agri & Food",
    "Human Capital",
    "Macro Stability"
  ];

  const PRESETS = {
    siloed: { ph: 25, dg: 25, hm: 25 },
    partial: { ph: 55, dg: 55, hm: 55 },
    integrated: { ph: 90, dg: 88, hm: 90 }
  };

  function computeIntersectoral(phPct, dgPct, hmPct) {
    const p = phPct / 100;
    const d = dgPct / 100;
    const h = hmPct / 100;

    // Geometric mean rewards balanced cross-sector coupling
    const coupling = Math.pow(p * d * h, 1 / 3);
    const idx = (p + d + h) / 3;

    // 5-year composite fiscal multiplier (1.0x siloed → 1.95x integrated cross-sector)
    const mult = (0.95 + 0.55 * idx + 0.48 * coupling).toFixed(2);

    // Long-term EMDE real GDP lift (%) calibrated to IMF combined infra + human + efficiency range
    const gdp = (2.0 + 7.2 * idx + 4.3 * coupling).toFixed(1);

    // Tertiary cross-sector synergy premium (%)
    const syn = Math.round(6 + 44 * Math.pow(coupling, 1.15));

    // Five economy-wide outcome scores (0–100)
    const scores = [
      Math.round(14 + 42 * p + 26 * d + 16 * h),
      Math.round(14 + 46 * d + 24 * h + 14 * p),
      Math.round(14 + 44 * p + 22 * h + 18 * d),
      Math.round(16 + 48 * h + 20 * p + 14 * d),
      Math.round(14 + 34 * p + 26 * h + 24 * coupling)
    ];

    let regime = "Siloed Ministries";
    if (coupling >= 0.78) regime = "Intersectoral Convergence";
    else if (coupling >= 0.50) regime = "Partial Co-Investment";
    else if (idx >= 0.40) regime = "Fragmented Multipliers";

    return { mult, gdp, syn, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeIntersectoral(55, 55, 55);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: OUTCOMES,
        datasets: [
          {
            label: "Economy-Wide Spillover Index (0–100)",
            data: init.scores,
            backgroundColor: "rgba(96, 165, 250, 0.85)",
            borderColor: C.blueLight,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.56
          },
          {
            label: "Intersectoral Convergence Threshold (75)",
            type: "line",
            data: [75, 75, 75, 75, 75],
            borderColor: C.goldLight,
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
            backgroundColor: "#060c1a",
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
    if (!inPhys || !inDig || !inHum) return;
    const pVal = Number(inPhys.value);
    const dVal = Number(inDig.value);
    const hVal = Number(inHum.value);

    if (outPhys) outPhys.textContent = pVal + "%";
    if (outDig) outDig.textContent = dVal + "%";
    if (outHum) outHum.textContent = hVal + "%";

    const res = computeIntersectoral(pVal, dVal, hVal);
    if (kMult) kMult.textContent = res.mult + "x";
    if (kGdp) kGdp.textContent = "+" + res.gdp + "%";
    if (kSyn) kSyn.textContent = "+" + res.syn + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inPhys, inDig, inHum].forEach((el) => {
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
      if (inPhys) inPhys.value = p.ph;
      if (inDig) inDig.value = p.dg;
      if (inHum) inHum.value = p.hm;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
