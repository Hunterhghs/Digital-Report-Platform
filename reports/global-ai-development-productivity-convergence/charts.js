/* ===========================================================================
   Report 2026-169: Global AI Development and Productivity Convergence
   Figure 1: Global AI Adoption & Labor-Market Exposure Benchmarks (%)
   Figure 2: 21st-Century Global AI Productivity Convergence Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    violet: "#6d28d9",
    violetLight: "#a78bfa",
    cyan: "#0891b2",
    cyanLight: "#22d3ee",
    emerald: "#059669",
    slate: "#64748b",
    gridLight: "rgba(19, 17, 38, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("aip-progress-bar");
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

  /* 2. Figure 1 — Global AI Adoption & Labor-Market Exposure Benchmarks (%) */
  const ctxExp = document.getElementById("chart-aip-exposure");
  if (ctxExp) {
    new Chart(ctxExp, {
      type: "bar",
      data: {
        labels: [
          "Global Organizational AI Adoption (Stanford 2026)",
          "University Student GenAI Usage (Stanford 2026)",
          "UAE Population GenAI Adoption (Stanford 2026)",
          "Singapore Population GenAI Adoption (Stanford 2026)",
          "Advanced Economy Jobs Exposed to AI (IMF)",
          "Emerging Market Jobs Exposed to AI (IMF)",
          "Low-Income Country Jobs Exposed to AI (IMF)"
        ],
        datasets: [
          {
            label: "Share (%)",
            data: [88, 80, 64, 61, 60, 40, 26],
            backgroundColor: [
              "rgba(109, 40, 217, 0.92)",
              "rgba(109, 40, 217, 0.80)",
              "rgba(8, 145, 178, 0.88)",
              "rgba(8, 145, 178, 0.78)",
              "rgba(5, 150, 105, 0.85)",
              "rgba(100, 116, 139, 0.78)",
              "rgba(100, 116, 139, 0.92)"
            ],
            borderColor: [
              C.violet, C.violet, C.cyan, C.cyan, C.emerald, C.slate, C.slate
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
            backgroundColor: "#131126",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` Benchmark Share: ${ctx.parsed.x}%`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 100,
            grid: { color: C.gridLight },
            ticks: {
              color: "#6c688a",
              font: { family: MONO, size: 11 },
              callback: (v) => v + "%"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#3b3759", font: { size: 10.5, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — 21st-Century Global AI Productivity Convergence Simulator */
  const ctxSim = document.getElementById("chart-aip-sim");
  const inOpen = document.getElementById("in-open");
  const inComp = document.getElementById("in-comp");
  const inGov = document.getElementById("in-gov");
  const outOpen = document.getElementById("out-open");
  const outComp = document.getElementById("out-comp");
  const outGov = document.getElementById("out-gov");

  const kTfp = document.getElementById("k-tfp");
  const kGap = document.getElementById("k-gap");
  const kComp = document.getElementById("k-comp");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const CHANNELS = [
    "SME & Services",
    "Knowledge & Ed",
    "Clinical Health",
    "Public Institutions",
    "Industry & Agri"
  ];

  const PRESETS = {
    diverge: { open: 30, comp: 20, gov: 20 },
    selective: { open: 60, comp: 50, gov: 50 },
    converge: { open: 90, comp: 85, gov: 85 }
  };

  function computeAiConv(openPct, compPct, govPct) {
    const o = openPct / 100;
    const c = compPct / 100;
    const g = govPct / 100;

    const coupling = Math.pow(o * c * g, 1 / 3);
    const idx = 0.34 * o + 0.34 * c + 0.32 * g;

    // Annual EMDE productivity (TFP) lift (pp/yr): spans 0.12 to 0.65 pp/yr (OECD 0.2–0.6 range)
    const tfp = (0.08 + 0.36 * idx + 0.22 * coupling).toFixed(2);

    // 2040 productivity gap closure (%)
    const gap = Math.round(6 + 34 * Math.pow(idx, 1.1) + 12 * coupling);

    // Complementary worker share (%)
    const compShare = Math.round(35 + 32 * g + 18 * o);

    // Five-channel AI multiplier scores (0–100)
    const scores = [
      Math.round(16 + 44 * o + 24 * c + 14 * coupling),
      Math.round(18 + 46 * o + 22 * g + 12 * coupling),
      Math.round(14 + 34 * o + 26 * g + 22 * c),
      Math.round(12 + 48 * g + 24 * c + 14 * coupling),
      Math.round(12 + 44 * c + 24 * o + 18 * coupling)
    ];

    let regime = "AI Divergence";
    if (coupling >= 0.78) regime = "Global Convergence";
    else if (coupling >= 0.50) regime = "Selective Catch-Up";
    else if (idx >= 0.42) regime = "Enclave Adoption";

    return { tfp, gap, compShare, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeAiConv(60, 50, 50);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: CHANNELS,
        datasets: [
          {
            label: "EMDE AI Productivity Multiplier Index (0–100)",
            data: init.scores,
            backgroundColor: "rgba(167, 139, 250, 0.85)",
            borderColor: C.violetLight,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.56
          },
          {
            label: "Broad Convergence Threshold (75)",
            type: "line",
            data: [75, 75, 75, 75, 75],
            borderColor: C.cyanLight,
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
            backgroundColor: "#0a0918",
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
    if (!inOpen || !inComp || !inGov) return;
    const oVal = Number(inOpen.value);
    const cVal = Number(inComp.value);
    const gVal = Number(inGov.value);

    if (outOpen) outOpen.textContent = oVal + "%";
    if (outComp) outComp.textContent = cVal + "%";
    if (outGov) outGov.textContent = gVal + "%";

    const res = computeAiConv(oVal, cVal, gVal);
    if (kTfp) kTfp.textContent = "+" + res.tfp + " pp/yr";
    if (kGap) kGap.textContent = res.gap + "%";
    if (kComp) kComp.textContent = res.compShare + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inOpen, inComp, inGov].forEach((el) => {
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
      if (inComp) inComp.value = p.comp;
      if (inGov) inGov.value = p.gov;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
