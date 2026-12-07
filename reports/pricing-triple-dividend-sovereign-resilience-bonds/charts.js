/* ===========================================================================
   Charts & Sovereign Debt-to-GDP Simulator — Report 2026-186
   Pricing the Triple Dividend: Structuring Ex-Ante Resilience Bonds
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

  /* --- 2. Figure 1: WRI 2025 Triple Dividend Average Sectoral ROI (320 Projects, $133B) --- */
  const fig1Canvas = document.getElementById("fig1-roi");
  if (fig1Canvas) {
    new Chart(fig1Canvas, {
      type: "bar",
      data: {
        labels: [
          "Health Resilience\n(Heat & Vector Protection)",
          "Disaster Risk Management\n(Early Warning Systems)",
          "Resilient Infrastructure\n(Energy, Cities, Transport)",
          "Sustainable Agriculture\n& Forestry",
          "320-Project Portfolio\nAverage ($10.50 per $1)"
        ],
        datasets: [
          {
            label: "Average Annualized Return on Investment (%)",
            data: [78, 36, 30, 29, 27],
            backgroundColor: ["#881337", "#0f766e", "#1e3a5f", "#15803d", "#b45309"],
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
              label: (ctx) => " " + ctx.raw + "% average ROI (WRI 2025)"
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 90,
            grid: { color: "rgba(28, 16, 20, 0.07)" },
            ticks: {
              font: { family: fontMono, size: 10 },
              color: "#78636b",
              callback: (v) => v + "%"
            }
          },
          y: {
            grid: { display: false },
            ticks: {
              font: { family: fontSans, size: 11, weight: "600" },
              color: "#1c1014"
            }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: 10-Year Sovereign Debt-to-GDP & Fiscal-Space Simulator --- */
  const fig2Canvas = document.getElementById("fig2-debt");
  if (!fig2Canvas) return;

  const YEARS = [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035, 2036];
  // Baseline Ex-Post Disaster Debt Trajectory (% of GDP) for a climate-vulnerable EMDE ($100B starting GDP, 68% debt)
  // Incorporates compound shock spikes in 2029 and 2033 financed via high-interest emergency debt
  const EX_POST_DEBT = [68.0, 69.2, 70.5, 76.8, 79.4, 81.2, 82.9, 89.6, 92.4, 94.8, 97.2];

  const PRESETS = {
    trap: { alloc: 0.2, piy: 4.5, transfer: 10 },
    balanced: { alloc: 1.2, piy: 7.5, transfer: 55 },
    reform: { alloc: 2.0, piy: 10.5, transfer: 80 }
  };

  const slAlloc = document.getElementById("sl-alloc");
  const slPiy = document.getElementById("sl-piy");
  const slTransfer = document.getElementById("sl-transfer");
  const outAlloc = document.getElementById("out-alloc");
  const outPiy = document.getElementById("out-piy");
  const outTransfer = document.getElementById("out-transfer");

  const kpiSaved = document.getElementById("kpi-saved");
  const kpiBorrow = document.getElementById("kpi-borrow");
  const kpiSpread = document.getElementById("kpi-spread");
  const kpiMult = document.getElementById("kpi-mult");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const debtChart = new Chart(fig2Canvas, {
    type: "line",
    data: {
      labels: YEARS.map(String),
      datasets: [
        {
          label: "Ex-Post Disaster Borrowing Trap (% GDP)",
          data: EX_POST_DEBT,
          borderColor: "#fb7185",
          borderDash: [5, 4],
          backgroundColor: "rgba(251, 113, 133, 0.1)",
          fill: false,
          tension: 0.3,
          pointRadius: 3
        },
        {
          label: "Ex-Ante Resilience Bond + CRDC Trajectory (% GDP)",
          data: [],
          borderColor: "#2dd4bf",
          backgroundColor: "rgba(45, 212, 191, 0.2)",
          fill: "origin",
          tension: 0.3,
          pointRadius: 4,
          pointBackgroundColor: "#2dd4bf"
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
        },
        tooltip: {
          callbacks: {
            label: (ctx) => " " + ctx.dataset.label + ": " + Number(ctx.raw).toFixed(1) + "% GDP"
          }
        }
      },
      scales: {
        x: {
          grid: { color: "rgba(255, 255, 255, 0.08)" },
          ticks: { color: "#cbd5e1", font: { family: fontMono, size: 10 } }
        },
        y: {
          min: 55,
          max: 105,
          grid: { color: "rgba(255, 255, 255, 0.08)" },
          ticks: {
            color: "#cbd5e1",
            font: { family: fontMono, size: 10 },
            callback: (v) => v + "%"
          }
        }
      }
    }
  });

  function updateDebtSim() {
    const alloc = parseFloat(slAlloc.value);       // 0.2–2.5% GDP/yr ex-ante resilience bond/swap spend
    const piy = parseFloat(slPiy.value);           // 4.0–11.0x Preventive Investment Yield
    const transfer = parseFloat(slTransfer.value); // 0–85% parametric cat-bond + CRDC shock buffer

    outAlloc.textContent = alloc.toFixed(1) + "% GDP/yr";
    outPiy.textContent = piy.toFixed(1) + " : 1";
    outTransfer.textContent = transfer + "%";

    // Model ex-ante trajectory: slight upfront outlay in yrs 1-2, then sharp shock dampening & higher denominator GDP growth
    const exAnteSeries = EX_POST_DEBT.map((baseDebt, idx) => {
      if (idx === 0) return baseDebt;
      // Upfront concessional bond issuance adds small initial debt, offset rapidly by Triple Dividend growth & avoided shock debt
      const shockMitigation = (idx >= 3 ? 4.8 : 0) + (idx >= 7 ? 5.6 : 0);
      const mitigatedShock = shockMitigation * (0.45 * (transfer / 100) + 0.55 * Math.min(1, (alloc * piy) / 14));
      const growthDividend = idx * alloc * (piy / 10) * 0.85;
      const upfrontCost = Math.min(idx, 3) * alloc * 0.45;
      const val = baseDebt + upfrontCost - mitigatedShock - growthDividend;
      return Number(Math.max(58, Math.min(baseDebt + 1.5, val)).toFixed(1));
    });

    const finalSavedPP = (EX_POST_DEBT[10] - exAnteSeries[10]).toFixed(1);
    const avoidedDebtB = (parseFloat(finalSavedPP) * 1.15).toFixed(1); // On $115B 2036 economy
    const spreadCut = Math.round(25 + (transfer / 100) * 95 + Math.min(1, alloc / 2) * (piy * 8));
    const fiscalMult = (1.1 + (piy / 11) * 1.45).toFixed(2);

    kpiSaved.textContent = "-" + finalSavedPP + " pp";
    kpiBorrow.textContent = "$" + avoidedDebtB + "B";
    kpiSpread.textContent = "-" + spreadCut + " bps";
    kpiMult.textContent = fiscalMult + "×";

    debtChart.data.datasets[1].data = exAnteSeries;
    debtChart.update();
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      const p = PRESETS[btn.dataset.preset];
      if (p) {
        slAlloc.value = String(p.alloc);
        slPiy.value = String(p.piy);
        slTransfer.value = String(p.transfer);
      }
      updateDebtSim();
    });
  });

  [slAlloc, slPiy, slTransfer].forEach((el) => {
    el.addEventListener("input", () => {
      presetBtns.forEach((b) => b.classList.remove("is-on"));
      updateDebtSim();
    });
  });

  updateDebtSim();
})();
