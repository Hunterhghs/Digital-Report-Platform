/* ===========================================================================
   Report 2026-155: Clean Development Economics
   Figure 1: Global vs. Sub-Saharan Africa Energy-Access Deficits (SDG 7 2026)
   Figure 2: 2026–2040 Clean Development & Structural Transformation Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    teal: "#0f766e",
    tealLight: "#2dd4bf",
    ochre: "#b45309",
    ochreLight: "#f59e0b",
    slate: "#64748b",
    gridLight: "rgba(10, 32, 30, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("cde-progress-bar");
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

  /* 2. Figure 1 — Global vs. Sub-Saharan Africa Energy-Access Deficits (Millions, SDG 7 2026) */
  const ctxGaps = document.getElementById("chart-cde-gaps");
  if (ctxGaps) {
    new Chart(ctxGaps, {
      type: "bar",
      data: {
        labels: [
          "Without Electricity (655M Total)",
          "Without Clean Cooking (2,000M Total)"
        ],
        datasets: [
          {
            label: "Sub-Saharan Africa",
            data: [560, 970],
            backgroundColor: "rgba(15, 118, 110, 0.88)",
            borderColor: C.teal,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.66,
            categoryPercentage: 0.62
          },
          {
            label: "Rest of World",
            data: [95, 1030],
            backgroundColor: "rgba(180, 83, 9, 0.72)",
            borderColor: C.ochre,
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.66,
            categoryPercentage: 0.62
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top",
            align: "start",
            labels: {
              boxWidth: 12,
              padding: 14,
              color: "#2b4c49",
              font: { size: 11.5, weight: "600" }
            }
          },
          tooltip: {
            backgroundColor: "#0a201e",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y.toLocaleString()}M people`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#2b4c49", font: { size: 11.5, weight: "600" } }
          },
          y: {
            beginAtZero: true,
            max: 1200,
            grid: { color: C.gridLight },
            ticks: {
              color: "#5a7875",
              font: { family: MONO, size: 11 },
              callback: (v) => v + "M"
            },
            title: {
              display: true,
              text: "Population Lacking Access (Millions)",
              color: "#5a7875",
              font: { size: 11, weight: "600" }
            }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — 2026–2040 Clean Development & Structural Transformation Simulator */
  const ctxSim = document.getElementById("chart-cde-sim");
  const inFin = document.getElementById("in-fin");
  const inAcc = document.getElementById("in-acc");
  const inInd = document.getElementById("in-ind");
  const outFin = document.getElementById("out-fin");
  const outAcc = document.getElementById("out-acc");
  const outInd = document.getElementById("out-ind");

  const kElec = document.getElementById("k-elec");
  const kCook = document.getElementById("k-cook");
  const kJobs = document.getElementById("k-jobs");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const YEARS = ["2026", "2028", "2030", "2032", "2034", "2036", "2038", "2040"];
  // Current-pace ODA-only drift: slow reduction from 655M to ~475M by 2040
  const DRIFT_CURVE = [655, 632, 608, 582, 555, 528, 502, 475];

  const PRESETS = {
    oda: { fin: 25, acc: 30, ind: 25 },
    balanced: { fin: 60, acc: 65, ind: 55 },
    convergence: { fin: 90, acc: 90, ind: 85 }
  };

  function computeDev(finPct, accPct, indPct) {
    const f = finPct / 100;
    const a = accPct / 100;
    const d = indPct / 100;

    const idx = 0.36 * f + 0.40 * a + 0.24 * d;

    // 2040 people lacking electricity (M): falls from 655M to ~465M (weak) or ~45M (full push)
    const elec2040 = Math.round(Math.max(35, 655 - 620 * Math.pow(idx, 1.08)));

    const curve = YEARS.map((_, i) => {
      const t = i / (YEARS.length - 1);
      const val = 655 - (655 - elec2040) * Math.pow(t, 1.12);
      return Math.round(val);
    });

    // 2040 people lacking clean cooking (M): down from 2,000M
    const cook2040 = Math.round(Math.max(240, 2000 - 1780 * Math.pow(0.55 * a + 0.45 * f, 1.05)));

    // Global clean-energy jobs (M): anchored to IRENA/ILO 16.6M baseline
    const jobs2040 = (16.6 + 24.5 * (0.45 * d + 0.35 * f + 0.20 * a)).toFixed(1);

    let regime = "Access Stagnation";
    if (elec2040 <= 110) regime = "Inclusive Convergence";
    else if (elec2040 <= 240) regime = "Clean Industrialization";
    else if (elec2040 <= 380) regime = "Partial Access";

    return { curve, elec2040, cook2040, jobs2040, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeDev(60, 65, 55);
    simChart = new Chart(ctxSim, {
      type: "line",
      data: {
        labels: YEARS,
        datasets: [
          {
            label: "Active Clean Development Pathway (M Without Electricity)",
            data: init.curve,
            borderColor: C.tealLight,
            backgroundColor: "rgba(45, 212, 191, 0.16)",
            borderWidth: 2.6,
            pointRadius: 3.5,
            pointBackgroundColor: C.tealLight,
            tension: 0.28,
            fill: true
          },
          {
            label: "ODA-Only Current-Pace Drift (475M by 2040)",
            data: DRIFT_CURVE,
            borderColor: C.ochreLight,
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
            backgroundColor: "#061514",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}M people`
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
            max: 700,
            grid: { color: C.gridDark },
            ticks: {
              color: "#94a3b8",
              font: { family: MONO, size: 10.5 },
              callback: (v) => v + "M"
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inFin || !inAcc || !inInd) return;
    const fVal = Number(inFin.value);
    const aVal = Number(inAcc.value);
    const dVal = Number(inInd.value);

    if (outFin) outFin.textContent = fVal + "%";
    if (outAcc) outAcc.textContent = aVal + "%";
    if (outInd) outInd.textContent = dVal + "%";

    const res = computeDev(fVal, aVal, dVal);
    if (kElec) kElec.textContent = res.elec2040 + "M";
    if (kCook) kCook.textContent = res.cook2040 >= 1000 ? (res.cook2040 / 1000).toFixed(2) + "B" : res.cook2040 + "M";
    if (kJobs) kJobs.textContent = res.jobs2040 + "M";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.curve;
      simChart.update("none");
    }
  }

  [inFin, inAcc, inInd].forEach((el) => {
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
      if (inFin) inFin.value = p.fin;
      if (inAcc) inAcc.value = p.acc;
      if (inInd) inInd.value = p.ind;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
