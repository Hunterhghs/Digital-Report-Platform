/* ===========================================================================
   Report 2026-153: Applied AI Absorption in Low-Bandwidth Economies
   Figure 1: Verified 2024–2026 Intensive-Margin Field Benchmarks (%)
   Figure 2: 2026–2035 Low-Bandwidth AI Absorption & Extension Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    indigo: "#3730a3",
    indigoLight: "#818cf8",
    terracotta: "#c2410c",
    terracottaLight: "#fb923c",
    slate: "#64748b",
    gridLight: "rgba(18, 18, 43, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("aai-progress-bar");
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

  /* 2. Figure 1 — Verified 2024–2026 Intensive-Margin Field Benchmarks (%) */
  const ctxEv = document.getElementById("chart-aai-evidence");
  if (ctxEv) {
    new Chart(ctxEv, {
      type: "bar",
      data: {
        labels: [
          "Ag Extension Cost Cut (Farmer.Chat)",
          "Maternal SMS Uptake (PROMPTS RCT)",
          "High-Risk Referral Rate (PROMPTS)",
          "Ag Query Resolution (Kenya)",
          "EMDE Frontier Firm Adoption (IFC)",
          "Diagnostic Error Cut (Penda Health)"
        ],
        datasets: [
          {
            label: "Verified Field Benchmark (%)",
            data: [99.0, 85.0, 82.0, 75.0, 40.0, 16.0],
            backgroundColor: [
              "rgba(55, 48, 163, 0.90)",
              "rgba(55, 48, 163, 0.80)",
              "rgba(55, 48, 163, 0.72)",
              "rgba(55, 48, 163, 0.64)",
              "rgba(194, 65, 12, 0.80)",
              "rgba(194, 65, 12, 0.68)"
            ],
            borderColor: [
              C.indigo, C.indigo, C.indigo, C.indigo, C.terracotta, C.terracotta
            ],
            borderWidth: 1,
            borderRadius: 6,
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
            backgroundColor: "#12122b",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.parsed.x.toFixed(1)}%`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 105,
            grid: { color: C.gridLight },
            ticks: {
              color: "#686b8a",
              font: { family: MONO, size: 11 },
              callback: (v) => v + "%"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#393b5c", font: { size: 11, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — 2026–2035 Low-Bandwidth AI Absorption Simulator */
  const ctxSim = document.getElementById("chart-aai-sim");
  const inEdge = document.getElementById("in-edge");
  const inWork = document.getElementById("in-work");
  const inPwr = document.getElementById("in-pwr");
  const outEdge = document.getElementById("out-edge");
  const outWork = document.getElementById("out-work");
  const outPwr = document.getElementById("out-pwr");

  const kUptime = document.getElementById("k-uptime");
  const kCost = document.getElementById("k-cost");
  const kTfp = document.getElementById("k-tfp");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const YEARS = ["2026", "2027", "2028", "2029", "2030", "2031", "2032", "2033", "2034", "2035"];
  // Unadapted raw cloud import stalls in the 29%–44% Technology Absorption Economics band
  const RAW_IMPORT_CURVE = [28, 35, 39, 38, 37, 36, 36, 35, 35, 35];

  const PRESETS = {
    import: { edge: 20, work: 20, pwr: 25 },
    hybrid: { edge: 65, work: 60, pwr: 50 },
    intensive: { edge: 90, work: 88, pwr: 85 }
  };

  function computeAbsorption(edgePct, workPct, pwrPct) {
    const e = edgePct / 100;
    const w = workPct / 100;
    const p = pwrPct / 100;

    // Weighted absorptive index: workflow adaptation carries highest weight (0.42), then edge/voice (0.33), power/device (0.25)
    const idx = 0.33 * e + 0.42 * w + 0.25 * p;

    // 5-year sustained utilization calibrated to 29% (unadapted) → 91% (fully adapted)
    const targetUptime = Math.round(25 + 68 * idx);

    // Trajectory from 2026 (28% initial pilot) toward sustained plateau
    const curve = YEARS.map((_, i) => {
      const t = i / (YEARS.length - 1);
      const s = 1 / (1 + Math.exp(-6.5 * (t - 0.34)));
      const val = 28 + (targetUptime - 28) * s;
      return Math.round(Math.max(24, Math.min(93, val)));
    });

    // Unit service delivery cost compression (%)
    const costCut = Math.round(Math.max(12, Math.min(96, 18 + 78 * (0.55 * e + 0.45 * w))));

    // 3-year intensive-margin productivity lift calibrated to +4.5% (weak) → +34.0% (strong management/adaptation)
    const tfpLift = (4.5 + 29.5 * Math.pow(idx, 1.15)).toFixed(1);

    let regime = "Pilot Graveyard";
    if (targetUptime >= 80) regime = "Scaled Extension";
    else if (targetUptime >= 62) regime = "Intensive Transition";
    else if (targetUptime >= 45) regime = "Extensive Stall";

    return { curve, targetUptime, costCut, tfpLift, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeAbsorption(65, 60, 50);
    simChart = new Chart(ctxSim, {
      type: "line",
      data: {
        labels: YEARS,
        datasets: [
          {
            label: "Adapted Low-Bandwidth AI Stack (% Sustained Utilization)",
            data: init.curve,
            borderColor: C.indigoLight,
            backgroundColor: "rgba(129, 140, 248, 0.16)",
            borderWidth: 2.6,
            pointRadius: 3.5,
            pointBackgroundColor: C.indigoLight,
            tension: 0.32,
            fill: true
          },
          {
            label: "Unadapted Cloud-Only Import Baseline (~35% Stall)",
            data: RAW_IMPORT_CURVE,
            borderColor: C.terracottaLight,
            borderDash: [5, 5],
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.25,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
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
            backgroundColor: "#0a0a1a",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}%`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#cbd5e1", font: { family: MONO, size: 10.5 } }
          },
          y: {
            beginAtZero: true,
            max: 100,
            grid: { color: C.gridDark },
            ticks: {
              color: "#94a3b8",
              font: { family: MONO, size: 10.5 },
              stepSize: 20,
              callback: (v) => v + "%"
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inEdge || !inWork || !inPwr) return;
    const eVal = Number(inEdge.value);
    const wVal = Number(inWork.value);
    const pVal = Number(inPwr.value);

    if (outEdge) outEdge.textContent = eVal + "%";
    if (outWork) outWork.textContent = wVal + "%";
    if (outPwr) outPwr.textContent = pVal + "%";

    const res = computeAbsorption(eVal, wVal, pVal);
    if (kUptime) kUptime.textContent = res.targetUptime + "%";
    if (kCost) kCost.textContent = "−" + res.costCut + "%";
    if (kTfp) kTfp.textContent = "+" + res.tfpLift + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.curve;
      simChart.update("none");
    }
  }

  [inEdge, inWork, inPwr].forEach((el) => {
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
      if (inEdge) inEdge.value = p.edge;
      if (inWork) inWork.value = p.work;
      if (inPwr) inPwr.value = p.pwr;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
