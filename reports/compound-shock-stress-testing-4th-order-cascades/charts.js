/* ===========================================================================
   Charts & Live 1,000-Trial Monte Carlo Cascade Simulator — Report 2026-189
   Compound Shock Stress-Testing: Modeling 4th-Order Cascades
   =========================================================================== */
(function () {
  "use strict";

  /* --- 1. Reading Progress & Active Chapter Highlight --- */
  const progressFill = document.getElementById("hh-progress-fill");
  const navLinks = Array.from(document.querySelectorAll(".hh-topbar__chapters a"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function onScroll() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    if (progressFill && max > 0) {
      progressFill.style.width = Math.min(100, (window.scrollY / max) * 100) + "%";
    }
    let activeId = sections[0] ? sections[0].id : "";
    const offset = window.scrollY + 140;
    for (const sec of sections) {
      if (sec.offsetTop <= offset) activeId = sec.id;
    }
    navLinks.forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("href") === "#" + activeId);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (typeof Chart === "undefined") return;

  const fontMono = "'JetBrains Mono', ui-monospace, monospace";
  const fontSans = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";

  /* --- 2. Figure 1: Tier II Intervention Survival & Cascade-Damping Scores --- */
  const fig1Canvas = document.getElementById("fig1-tier2");
  if (fig1Canvas) {
    new Chart(fig1Canvas, {
      type: "bar",
      data: {
        labels: [
          "Distributed Solar + BESS\nMicrogrids (Grid Autonomy)",
          "Parametric Cat-Bonds +\nCRDC Debt Pause (FX/Fiscal)",
          "Passive Cool Roofs +\nHigh-SEER CaaS (Heat Peak)",
          "Solar Desalination +\nAquifer Storage (Drought)",
          "DPI Lifeline Cash Rails\n(Social Stabilization)"
        ],
        datasets: [
          {
            label: "Tri-Shock Survival & Cascade-Damping Index (0–100)",
            data: [92, 88, 84, 81, 79],
            backgroundColor: ["#0d9488", "#1e3a5f", "#d97706", "#0369a1", "#059669"],
            borderRadius: 6,
            barPercentage: 0.6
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
            callbacks: {
              label: (ctx) => " Survival Score: " + ctx.raw + " / 100 under simultaneous tri-shock"
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 100,
            grid: { color: "rgba(18, 20, 23, 0.07)" },
            ticks: { font: { family: fontMono, size: 10 }, color: "#6b7280" }
          },
          y: {
            grid: { display: false },
            ticks: { font: { family: fontSans, size: 11, weight: "600" }, color: "#121417" }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Live 1,000-Trial Monte Carlo 4th-Order Cascade Simulator --- */
  const fig2Canvas = document.getElementById("fig2-mc");
  if (!fig2Canvas) return;

  const PRESETS = {
    unprotected: { sev: 1.8, power: 15, cool: 10, fiscal: 10 },
    partial: { sev: 1.8, power: 55, cool: 40, fiscal: 35 },
    mvrf: { sev: 1.8, power: 80, cool: 75, fiscal: 80 }
  };

  const slSev = document.getElementById("sl-sev");
  const slPower = document.getElementById("sl-power");
  const slCool = document.getElementById("sl-cool");
  const slFiscal = document.getElementById("sl-fiscal");

  const outSev = document.getElementById("out-sev");
  const outPower = document.getElementById("out-power");
  const outCool = document.getElementById("out-cool");
  const outFiscal = document.getElementById("out-fiscal");

  const kpiMed = document.getElementById("kpi-med");
  const kpiVar = document.getElementById("kpi-var");
  const kpiDef = document.getElementById("kpi-def");
  const kpiFloor = document.getElementById("kpi-floor");
  const kpiFloorBox = document.getElementById("kpi-floor-box");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));
  const rerunBtn = document.getElementById("btn-rerun");

  // 12 histogram bins for 3-year cumulative GDP loss: 0-2%, 2-4%, ..., 22-24%+
  const BIN_LABELS = [
    "0–2%", "2–4%", "4–6%", "6–8%", "8–10%", "10–12%",
    "12–14%", "14–16%", "16–18%", "18–20%", "20–22%", "22%+"
  ];

  // Box-Muller normal random generator
  function randn() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  const mcChart = new Chart(fig2Canvas, {
    type: "bar",
    data: {
      labels: BIN_LABELS,
      datasets: [
        {
          label: "Simulated Trials (out of 1,000)",
          data: [],
          backgroundColor: [],
          borderRadius: 4,
          barPercentage: 0.86
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => " " + ctx.raw + " / 1,000 trials (" + (ctx.raw / 10).toFixed(1) + "%)"
          }
        }
      },
      scales: {
        x: {
          title: { display: true, text: "3-Year Cumulative GDP Loss (%)", color: "#94a3b8", font: { family: fontMono, size: 10 } },
          grid: { display: false },
          ticks: { color: "#cbd5e1", font: { family: fontMono, size: 9.5 } }
        },
        y: {
          beginAtZero: true,
          grid: { color: "rgba(255, 255, 255, 0.08)" },
          ticks: { color: "#cbd5e1", font: { family: fontMono, size: 10 } }
        }
      }
    }
  });

  function runMonteCarlo() {
    const sev = parseFloat(slSev.value);          // 1.0–2.5x shock intensity
    const power = parseFloat(slPower.value) / 100; // Solar+storage & decentralized water autonomy
    const cool = parseFloat(slCool.value) / 100;   // Passive cooling & grid peak shaving
    const fiscal = parseFloat(slFiscal.value) / 100; // Parametric cat-bonds, FX hedge & CRDCs

    outSev.textContent = sev.toFixed(1) + "×";
    outPower.textContent = Math.round(power * 100) + "%";
    outCool.textContent = Math.round(cool * 100) + "%";
    outFiscal.textContent = Math.round(fiscal * 100) + "%";

    const N = 1000;
    const losses = new Float64Array(N);
    const bins = new Array(12).fill(0);
    let defaultCount = 0;

    for (let i = 0; i < N; i++) {
      // Three correlated 1st-order shocks (El Nino drought, FX spike, wet-bulb heatwave)
      const common = Math.max(0, 1 + 0.32 * randn());
      const sDrought = Math.max(0.2, sev * common * (0.95 + 0.25 * randn()));
      const sHeat = Math.max(0.2, sev * common * (0.95 + 0.25 * randn()));
      const sFx = Math.max(0.2, sev * (0.65 * common + 0.35) * (0.9 + 0.3 * randn()));

      // Residual unbuffered exposure after Tier II interventions
      const rPower = Math.max(0.12, 1 - 0.78 * power);
      const rCool = Math.max(0.15, 1 - 0.72 * cool);
      const rFiscal = Math.max(0.12, 1 - 0.80 * fiscal);

      // 1st-order direct loss (%)
      const direct = 0.85 * sDrought * rPower + 0.75 * sHeat * rCool + 0.80 * sFx * rFiscal;

      // Non-linear 2nd/3rd/4th-order cascade amplification when multiple residual exposures collide
      const interaction =
        1.15 * (sDrought * rPower) * (sHeat * rCool) +
        1.05 * (sDrought * rPower) * (sFx * rFiscal) +
        0.95 * (sHeat * rCool) * (sFx * rFiscal) +
        0.65 * (sDrought * rPower) * (sHeat * rCool) * (sFx * rFiscal);

      const totalLoss = Math.min(28, direct + interaction);
      losses[i] = totalLoss;
      if (totalLoss >= 10.0) defaultCount++;

      const binIdx = Math.min(11, Math.floor(totalLoss / 2));
      bins[binIdx]++;
    }

    const sorted = Array.from(losses).sort((a, b) => a - b);
    const median = sorted[Math.floor(N * 0.5)];
    const var95 = sorted[Math.floor(N * 0.95)];
    const defProb = (defaultCount / N) * 100;

    kpiMed.textContent = "-" + median.toFixed(1) + "%";
    kpiVar.textContent = "-" + var95.toFixed(1) + "%";
    kpiDef.textContent = defProb.toFixed(1) + "%";

    if (var95 <= 6.5 && defProb <= 5.0) {
      kpiFloor.textContent = "MVRF MET";
      kpiFloorBox.classList.remove("hh-skpi--alert");
      kpiFloorBox.classList.add("hh-skpi--safe");
    } else {
      kpiFloor.textContent = "BREACHED";
      kpiFloorBox.classList.remove("hh-skpi--safe");
      kpiFloorBox.classList.add("hh-skpi--alert");
    }

    mcChart.data.datasets[0].data = bins;
    mcChart.data.datasets[0].backgroundColor = bins.map((_, idx) =>
      idx < 3 ? "#2dd4bf" : idx < 5 ? "#fbbf24" : "#f87171"
    );
    mcChart.update();
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      const p = PRESETS[btn.dataset.preset];
      if (p) {
        slSev.value = String(p.sev);
        slPower.value = String(p.power);
        slCool.value = String(p.cool);
        slFiscal.value = String(p.fiscal);
      }
      runMonteCarlo();
    });
  });

  [slSev, slPower, slCool, slFiscal].forEach((el) => {
    el.addEventListener("input", () => {
      presetBtns.forEach((b) => b.classList.remove("is-on"));
      runMonteCarlo();
    });
  });

  if (rerunBtn) rerunBtn.addEventListener("click", runMonteCarlo);

  runMonteCarlo();
})();
