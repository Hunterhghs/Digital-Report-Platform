/* ===========================================================================
   Charts & Transition-Sequencing Simulator — Report 2026-188
   The Political Economy of Clean Leapfrogging: Lock-In & Sequencing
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

  /* --- 2. Figure 1: Empirical Proof of C&I-First Sequencing (South Africa Registered Private Gen) --- */
  const fig1Canvas = document.getElementById("fig1-sa");
  if (fig1Canvas) {
    new Chart(fig1Canvas, {
      type: "bar",
      data: {
        labels: [
          "Pre-Reform Cap\n(2021 Cumulative)",
          "Post-Cap Lift\n(2023 Cumulative)",
          "2025 Annual Record\n(Single-Year Reg.)",
          "Dec 2026 Cumulative\n(NERSA Private C&I)",
          "Eskom Green SPV\n(2026 Target Pipeline)"
        ],
        datasets: [
          {
            label: "Gigawatts (GW)",
            data: [0.6, 4.5, 5.23, 12.2, 6.0],
            backgroundColor: ["#64748b", "#d97706", "#047857", "#059669", "#1e3a5f"],
            borderRadius: 6,
            barPercentage: 0.58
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
              label: (ctx) => " " + ctx.raw + " GW"
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { family: fontSans, size: 10.5, weight: "600" }, color: "#14181f" }
          },
          y: {
            beginAtZero: true,
            max: 14,
            grid: { color: "rgba(20, 24, 31, 0.07)" },
            ticks: {
              font: { family: fontMono, size: 10 },
              color: "#6b7280",
              callback: (v) => v + " GW"
            }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Interactive Political-Feasibility & Transition-Sequencing Simulator --- */
  const fig2Canvas = document.getElementById("fig2-seq");
  if (!fig2Canvas) return;

  const YEARS = ["Year 1", "Year 2", "Year 3", "Year 4", "Year 5"];

  const PRESETS = {
    shock: { ci: 20, dpi: 15, spv: 15 },
    stagnant: { ci: 10, dpi: 10, spv: 10 },
    sequenced: { ci: 90, dpi: 85, spv: 80 }
  };

  const slCi = document.getElementById("sl-ci");
  const slDpi = document.getElementById("sl-dpi");
  const slSpv = document.getElementById("sl-spv");

  const outCi = document.getElementById("out-ci");
  const outDpi = document.getElementById("out-dpi");
  const outSpv = document.getElementById("out-spv");

  const kpiGw = document.getElementById("kpi-gw");
  const kpiRisk = document.getElementById("kpi-risk");
  const kpiRiskBox = document.getElementById("kpi-risk-box");
  const kpiRecovery = document.getElementById("kpi-recovery");
  const kpiSurvival = document.getElementById("kpi-survival");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const seqChart = new Chart(fig2Canvas, {
    type: "line",
    data: {
      labels: YEARS,
      datasets: [
        {
          label: "Cumulative Clean Capacity Unlocked (GW)",
          data: [],
          borderColor: "#34d399",
          backgroundColor: "rgba(52, 211, 153, 0.2)",
          fill: "origin",
          tension: 0.32,
          pointRadius: 4,
          pointBackgroundColor: "#34d399",
          yAxisID: "y"
        },
        {
          label: "Political Backlash / Veto Risk (%)",
          data: [],
          borderColor: "#f87171",
          borderDash: [5, 4],
          fill: false,
          tension: 0.32,
          pointRadius: 3,
          yAxisID: "y1"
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
          labels: { color: "#e2e8f0", font: { family: fontSans, size: 11 }, boxWidth: 12 }
        }
      },
      scales: {
        x: {
          grid: { color: "rgba(255, 255, 255, 0.08)" },
          ticks: { color: "#cbd5e1", font: { family: fontMono, size: 10 } }
        },
        y: {
          position: "left",
          beginAtZero: true,
          max: 16,
          grid: { color: "rgba(255, 255, 255, 0.08)" },
          ticks: {
            color: "#6ee7b7",
            font: { family: fontMono, size: 10 },
            callback: (v) => v + " GW"
          }
        },
        y1: {
          position: "right",
          beginAtZero: true,
          max: 100,
          grid: { drawOnChartArea: false },
          ticks: {
            color: "#fca5a5",
            font: { family: fontMono, size: 10 },
            callback: (v) => v + "%"
          }
        }
      }
    }
  });

  function updateSeqSim() {
    const ci = parseFloat(slCi.value) / 100;   // C&I embedded-gen & wheeling openness
    const dpi = parseFloat(slDpi.value) / 100; // DPI lifeline cash transfers before subsidy phaseout
    const spv = parseFloat(slSpv.value) / 100; // Ring-fenced SPV + concessional PPA buyout

    outCi.textContent = Math.round(ci * 100) + "%";
    outDpi.textContent = Math.round(dpi * 100) + "%";
    outSpv.textContent = Math.round(spv * 100) + "%";

    // 5-year clean GW trajectory (calibrated to South Africa's 12+ GW real-world C&I + SPV scale)
    const gw5 = 0.8 + ci * 8.4 + spv * 4.2 + dpi * 1.4;
    const gwSeries = [0.12, 0.28, 0.50, 0.74, 1.0].map((f) => Number((gw5 * f).toFixed(1)));

    // Political backlash risk drops sharply when C&I relieves blackouts first and DPI protects low-income voters
    const peakRisk = Math.round(Math.max(12, Math.min(92, 86 - dpi * 44 - ci * 20 - spv * 12)));
    const riskSeries = [
      Math.min(95, peakRisk + 8),
      peakRisk,
      Math.max(10, Math.round(peakRisk * 0.86)),
      Math.max(8, Math.round(peakRisk * 0.72)),
      Math.max(6, Math.round(peakRisk * 0.62))
    ];

    const recoveryPP = Math.round(4 + spv * 18 + ci * 9 + dpi * 11);
    const survival = Math.min(96, Math.max(14, 100 - peakRisk));

    kpiGw.textContent = gw5.toFixed(1) + " GW";
    kpiRisk.textContent = peakRisk + "%";
    kpiRecovery.textContent = "+" + recoveryPP + " pp";
    kpiSurvival.textContent = survival + "%";

    if (peakRisk <= 40) {
      kpiRiskBox.classList.remove("hh-skpi--risk");
      kpiRiskBox.classList.add("hh-skpi--safe");
    } else {
      kpiRiskBox.classList.remove("hh-skpi--safe");
      kpiRiskBox.classList.add("hh-skpi--risk");
    }

    seqChart.data.datasets[0].data = gwSeries;
    seqChart.data.datasets[1].data = riskSeries;
    seqChart.update();
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      const p = PRESETS[btn.dataset.preset];
      if (p) {
        slCi.value = String(p.ci);
        slDpi.value = String(p.dpi);
        slSpv.value = String(p.spv);
      }
      updateSeqSim();
    });
  });

  [slCi, slDpi, slSpv].forEach((el) => {
    el.addEventListener("input", () => {
      presetBtns.forEach((b) => b.classList.remove("is-on"));
      updateSeqSim();
    });
  });

  updateSeqSim();
})();
