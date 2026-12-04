/* ===========================================================================
   Report 2026-159: Innovation Adoption Economics
   Figure 1: Everett Rogers' Five Adopter Cohorts & Cumulative S-Curve
   Figure 2: Griliches–Foster–Rosenzweig 20-Year Adoption S-Curve Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    copper: "#9a3412",
    copperLight: "#fb923c",
    indigo: "#4338ca",
    indigoLight: "#818cf8",
    slate: "#64748b",
    gridLight: "rgba(33, 16, 10, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("iae-progress-bar");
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

  /* 2. Figure 1 — Rogers' Five Adopter Cohorts + Cumulative S-Curve */
  const ctxRogers = document.getElementById("chart-iae-rogers");
  if (ctxRogers) {
    new Chart(ctxRogers, {
      type: "bar",
      data: {
        labels: [
          "Innovators",
          "Early Adopters",
          "Early Majority",
          "Late Majority",
          "Laggards"
        ],
        datasets: [
          {
            label: "Cohort Share (%)",
            data: [2.5, 13.5, 34.0, 34.0, 16.0],
            backgroundColor: "rgba(154, 52, 18, 0.78)",
            borderColor: C.copper,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.58,
            yAxisID: "y"
          },
          {
            label: "Cumulative Adoption S-Curve (%)",
            type: "line",
            data: [2.5, 16.0, 50.0, 84.0, 100.0],
            borderColor: C.indigo,
            backgroundColor: "rgba(67, 56, 202, 0.10)",
            borderWidth: 2.8,
            pointRadius: 4.5,
            pointBackgroundColor: C.indigo,
            tension: 0.35,
            fill: false,
            yAxisID: "y"
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            position: "top",
            align: "start",
            labels: {
              boxWidth: 12,
              padding: 14,
              color: "#523428",
              font: { size: 11.5, weight: "600" }
            }
          },
          tooltip: {
            backgroundColor: "#1a110e",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y.toFixed(1)}%`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#523428", font: { size: 11.5, weight: "600" } }
          },
          y: {
            beginAtZero: true,
            max: 105,
            grid: { color: C.gridLight },
            ticks: {
              color: "#826458",
              font: { family: MONO, size: 11 },
              stepSize: 20,
              callback: (v) => v + "%"
            },
            title: {
              display: true,
              text: "Share of Target Population (%)",
              color: "#826458",
              font: { size: 11, weight: "600" }
            }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — Griliches–Foster–Rosenzweig 20-Year Adoption S-Curve Simulator */
  const ctxSim = document.getElementById("chart-iae-sim");
  const inRet = document.getElementById("in-ret");
  const inSoc = document.getElementById("in-soc");
  const inSup = document.getElementById("in-sup");
  const outRet = document.getElementById("out-ret");
  const outSoc = document.getElementById("out-soc");
  const outSup = document.getElementById("out-sup");

  const kOrigin = document.getElementById("k-origin");
  const kCeil = document.getElementById("k-ceil");
  const kMaj = document.getElementById("k-maj");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const YRS20 = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
  function logistic(t, K, mid, slope) {
    return K / (1 + Math.exp(-slope * (t - mid)));
  }

  // High-friction baseline stalling near 26%
  const BASELINE_20 = YRS20.map((t) => Math.round(logistic(t, 26, 9, 0.28)));

  const PRESETS = {
    chasm: { ret: 25, soc: 25, sup: 25 },
    majority: { ret: 60, soc: 55, sup: 55 },
    optimal: { ret: 88, soc: 85, sup: 85 }
  };

  function computeAdoption(retPct, socPct, supPct) {
    const r = retPct / 100;
    const s = socPct / 100;
    const u = supPct / 100;

    // Equilibrium ceiling K (%) governed by expected return & supply access
    const K = Math.round(18 + 78 * (0.48 * r + 0.34 * u + 0.18 * s));
    // Slope governed by social learning & peer proof
    const slope = 0.22 + 0.36 * (0.55 * s + 0.25 * r + 0.20 * u);
    // Midpoint shifts earlier when affordability & supply access are strong
    const mid = 13.5 - 8.0 * (0.45 * u + 0.35 * r + 0.20 * s);

    const curve = YRS20.map((t) => Math.round(logistic(t, K, mid, slope)));

    // Find exact 10% Origin year (Griliches threshold) and 50% Majority crossing
    let originYr = "Not Reached";
    let majYr = "Not Reached";
    for (let yr = 0; yr <= 20; yr += 0.5) {
      const val = logistic(yr, K, mid, slope);
      if (originYr === "Not Reached" && val >= 10) originYr = "Yr " + yr.toFixed(1);
      if (majYr === "Not Reached" && val >= 50) majYr = "Yr " + yr.toFixed(1);
    }

    let regime = "Early-Adopter Chasm";
    if (K >= 80 && majYr !== "Not Reached") regime = "Universal Adoption";
    else if (K >= 58 && majYr !== "Not Reached") regime = "Majority Take-Off";
    else if (K >= 36) regime = "Slow Diffusion";

    return { curve, originYr, K, majYr, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeAdoption(60, 55, 55);
    simChart = new Chart(ctxSim, {
      type: "line",
      data: {
        labels: YRS20.map((y) => `Yr ${y}`),
        datasets: [
          {
            label: "Active Adoption Pathway (% Cumulative Adopters)",
            data: init.curve,
            borderColor: C.copperLight,
            backgroundColor: "rgba(251, 146, 60, 0.16)",
            borderWidth: 2.6,
            pointRadius: 3.5,
            pointBackgroundColor: C.copperLight,
            tension: 0.32,
            fill: true
          },
          {
            label: "High-Friction Constrained Baseline (~26% Stall)",
            data: BASELINE_20,
            borderColor: C.indigoLight,
            borderDash: [5, 5],
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.3,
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
            backgroundColor: "#110a08",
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
    if (!inRet || !inSoc || !inSup) return;
    const rVal = Number(inRet.value);
    const sVal = Number(inSoc.value);
    const uVal = Number(inSup.value);

    if (outRet) outRet.textContent = rVal + "%";
    if (outSoc) outSoc.textContent = sVal + "%";
    if (outSup) outSup.textContent = uVal + "%";

    const res = computeAdoption(rVal, sVal, uVal);
    if (kOrigin) kOrigin.textContent = res.originYr;
    if (kCeil) kCeil.textContent = res.K + "%";
    if (kMaj) kMaj.textContent = res.majYr;
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.curve;
      simChart.update("none");
    }
  }

  [inRet, inSoc, inSup].forEach((el) => {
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
      if (inRet) inRet.value = p.ret;
      if (inSoc) inSoc.value = p.soc;
      if (inSup) inSup.value = p.sup;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
