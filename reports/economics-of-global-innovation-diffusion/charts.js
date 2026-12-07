/* ===========================================================================
   Report 2026-166: The Economics of Global Innovation Diffusion
   Figure 1: IMF AI Preparedness Index Across Global Country Groups (0–1)
   Figure 2: Multi-Sector Global Innovation Diffusion & Convergence Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    indigo: "#4f46e5",
    indigoLight: "#818cf8",
    coral: "#ea580c",
    coralLight: "#fb923c",
    emerald: "#059669",
    slate: "#64748b",
    gridLight: "rgba(17, 16, 41, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("gid-progress-bar");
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

  /* 2. Figure 1 — IMF AI Preparedness Index Across Country Groups (0–1 Scale) */
  const ctxAipi = document.getElementById("chart-gid-aipi");
  if (ctxAipi) {
    new Chart(ctxAipi, {
      type: "bar",
      data: {
        labels: [
          "Major Advanced (G7)",
          "Advanced Economies",
          "Euro Area",
          "ASEAN-5",
          "Emerging Markets",
          "Latin America & Caribbean",
          "Middle East & Central Asia",
          "Low-Income Countries"
        ],
        datasets: [
          {
            label: "IMF AI Preparedness Index (0–1)",
            data: [0.72, 0.68, 0.67, 0.60, 0.46, 0.43, 0.40, 0.32],
            backgroundColor: [
              "rgba(79, 70, 229, 0.92)",
              "rgba(79, 70, 229, 0.80)",
              "rgba(79, 70, 229, 0.72)",
              "rgba(5, 150, 105, 0.85)",
              "rgba(234, 88, 12, 0.82)",
              "rgba(234, 88, 12, 0.72)",
              "rgba(234, 88, 12, 0.64)",
              "rgba(100, 116, 139, 0.82)"
            ],
            borderColor: [
              C.indigo, C.indigo, C.indigo, C.emerald, C.coral, C.coral, C.coral, C.slate
            ],
            borderWidth: 1,
            borderRadius: 5,
            barPercentage: 0.68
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
            backgroundColor: "#111029",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` AIPI Score: ${ctx.parsed.x.toFixed(2)} / 1.00 (IMF)`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 0.85,
            grid: { color: C.gridLight },
            ticks: {
              color: "#68688c",
              font: { family: MONO, size: 11 },
              callback: (v) => v.toFixed(2)
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#38375c", font: { size: 11, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — Multi-Sector Global Innovation Diffusion Simulator */
  const ctxSim = document.getElementById("chart-gid-sim");
  const inAas = document.getElementById("in-aas");
  const inSkill = document.getElementById("in-skill");
  const inStd = document.getElementById("in-std");
  const outAas = document.getElementById("out-aas");
  const outSkill = document.getElementById("out-skill");
  const outStd = document.getElementById("out-std");

  const kAipi = document.getElementById("k-aipi");
  const kLag = document.getElementById("k-lag");
  const kTfp = document.getElementById("k-tfp");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const WAVES = [
    "Fintech & Fast Payments",
    "Applied AI & Cloud",
    "Industrial Robotics (RaaS)",
    "4IR Advanced Manufacturing"
  ];

  const PRESETS = {
    enclave: { aas: 25, skill: 25, std: 25 },
    uneven: { aas: 60, skill: 55, std: 55 },
    converge: { aas: 88, skill: 85, std: 88 }
  };

  function computeGlobalDiff(aasPct, skillPct, stdPct) {
    const a = aasPct / 100;
    const s = skillPct / 100;
    const d = stdPct / 100;

    const idx = 0.36 * a + 0.34 * s + 0.30 * d;

    // EMDE AIPI-equivalent score: rises from 0.36 (enclave) toward 0.74 (G7 convergence)
    const aipi = (0.30 + 0.46 * idx).toFixed(2);

    // Mean diffusion lag (years): drops from ~15 yrs to ~3.2 yrs
    const lag = Math.max(2.8, 16.5 - 13.5 * idx).toFixed(1);

    // 10-year cumulative TFP lift (%)
    const tfp = (4.0 + 28.0 * Math.pow(idx, 1.12)).toFixed(1);

    // Four wave adoption indices (0–100): fintech leads, hardware lags unless RaaS + skills scale
    const scores = [
      Math.round(28 + 68 * (0.45 * d + 0.35 * a + 0.20 * s)),
      Math.round(16 + 78 * (0.40 * a + 0.35 * s + 0.25 * d)),
      Math.round(10 + 82 * (0.48 * a + 0.32 * s + 0.20 * d)),
      Math.round(10 + 80 * (0.45 * s + 0.30 * d + 0.25 * a))
    ];

    let regime = "Bifurcated World";
    if (idx >= 0.78) regime = "Global Convergence";
    else if (idx >= 0.56) regime = "Multi-Sector Diffusion";
    else if (scores[0] >= 55 && scores[2] < 40) regime = "Fintech-Only Catch-Up";

    return { aipi, lag, tfp, scores, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeGlobalDiff(60, 55, 55);
    simChart = new Chart(ctxSim, {
      type: "bar",
      data: {
        labels: WAVES,
        datasets: [
          {
            label: "Active EMDE Adoption Index (0–100)",
            data: init.scores,
            backgroundColor: "rgba(129, 140, 248, 0.85)",
            borderColor: C.indigoLight,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.58
          },
          {
            label: "Frontier Convergence Benchmark (75)",
            type: "line",
            data: [75, 75, 75, 75],
            borderColor: C.coralLight,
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
            backgroundColor: "#0a091a",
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
    if (!inAas || !inSkill || !inStd) return;
    const aVal = Number(inAas.value);
    const sVal = Number(inSkill.value);
    const dVal = Number(inStd.value);

    if (outAas) outAas.textContent = aVal + "%";
    if (outSkill) outSkill.textContent = sVal + "%";
    if (outStd) outStd.textContent = dVal + "%";

    const res = computeGlobalDiff(aVal, sVal, dVal);
    if (kAipi) kAipi.textContent = res.aipi;
    if (kLag) kLag.textContent = res.lag + " yrs";
    if (kTfp) kTfp.textContent = "+" + res.tfp + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.scores;
      simChart.update("none");
    }
  }

  [inAas, inSkill, inStd].forEach((el) => {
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
      if (inAas) inAas.value = p.aas;
      if (inSkill) inSkill.value = p.skill;
      if (inStd) inStd.value = p.std;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
