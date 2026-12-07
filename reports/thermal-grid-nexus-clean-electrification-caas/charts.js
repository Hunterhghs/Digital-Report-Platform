/* ===========================================================================
   Charts & Peak-Shaving Grid Simulator — Report 2026-182
   The Thermal-Grid Nexus: Clean Electrification & Cooling-as-a-Service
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

  /* --- 2. Figure 1: 10-Year Cooling TCO Breakdown (Baseline vs. Passive + High-SEER CaaS) --- */
  const fig1Canvas = document.getElementById("fig1-tco");
  if (fig1Canvas) {
    new Chart(fig1Canvas, {
      type: "bar",
      data: {
        labels: [
          "Conventional Low-SEER AC\n(100% Baseline TCO)",
          "Passive Retrofit Only\n(~76% TCO)",
          "Passive + High-SEER CaaS\n(~46% TCO · -54%)"
        ],
        datasets: [
          {
            label: "Equipment CapEx / Service Fee",
            data: [22, 20, 17],
            backgroundColor: "#7c2d12",
            borderRadius: 4
          },
          {
            label: "Electricity & Peak-Tariff Energy",
            data: [62, 44, 23],
            backgroundColor: "#ea580c",
            borderRadius: 4
          },
          {
            label: "O&M, Refrigerant & Outage Backup",
            data: [16, 12, 6],
            backgroundColor: "#0369a1",
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top",
            labels: { font: { family: fontSans, size: 11 }, color: "#443731", boxWidth: 12 }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => " " + ctx.dataset.label + ": " + ctx.raw + "% of baseline TCO"
            }
          }
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            ticks: { font: { family: fontSans, size: 11, weight: "600" }, color: "#171210" }
          },
          y: {
            stacked: true,
            beginAtZero: true,
            max: 110,
            grid: { color: "rgba(23, 18, 16, 0.07)" },
            ticks: {
              font: { family: fontMono, size: 10 },
              color: "#73655e",
              callback: (v) => v + "%"
            }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: 24-Hour Wet-Bulb Heatwave Peak-Shaving Grid Simulator --- */
  const fig2Canvas = document.getElementById("fig2-grid");
  if (!fig2Canvas) return;

  const HOURS = [
    "00:00", "02:00", "04:00", "06:00", "08:00", "10:00",
    "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"
  ];
  const SUBSTATION_LIMIT = 500; // MW safe urban feeder capacity during 44°C / 33°C wet-bulb derating

  // Base non-cooling urban load (MW)
  const BASE_LOAD = [215, 200, 195, 225, 270, 305, 315, 310, 305, 325, 315, 260];
  // Unmitigated extreme heatwave cooling load (MW) — peaks mid-afternoon & humid evening
  const COOL_LOAD = [115, 95, 85, 90, 130, 185, 245, 285, 295, 265, 235, 170];
  const UNMITIGATED = BASE_LOAD.map((b, i) => b + COOL_LOAD[i]); // Peaks at 600 MW (+100 MW over blackout limit)

  // Normalized solar + thermal/battery peak-shaving dispatch curve (0–1)
  const DISPATCH_SHAPE = [0.15, 0.10, 0.05, 0.10, 0.35, 0.65, 0.90, 1.00, 0.95, 0.85, 0.60, 0.30];

  const PRESETS = {
    blackout: { passive: 5, caas: 5, storage: 10 },
    nexus: { passive: 55, caas: 60, storage: 85 },
    maxres: { passive: 80, caas: 80, storage: 135 }
  };

  const slPassive = document.getElementById("sl-passive");
  const slCaas = document.getElementById("sl-caas");
  const slStorage = document.getElementById("sl-storage");
  const outPassive = document.getElementById("out-passive");
  const outCaas = document.getElementById("out-caas");
  const outStorage = document.getElementById("out-storage");

  const kpiPeak = document.getElementById("kpi-peak");
  const kpiStatus = document.getElementById("kpi-status");
  const kpiStatusBox = document.getElementById("kpi-status-box");
  const kpiStatusSub = document.getElementById("kpi-status-sub");
  const kpiShaved = document.getElementById("kpi-shaved");
  const kpiTco = document.getElementById("kpi-tco");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const limitLinePlugin = {
    id: "substationLimit",
    afterDatasetsDraw(chart) {
      const { ctx, chartArea, scales } = chart;
      if (!scales.y) return;
      const yPos = scales.y.getPixelForValue(SUBSTATION_LIMIT);
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 1.6;
      ctx.moveTo(chartArea.left, yPos);
      ctx.lineTo(chartArea.right, yPos);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#fca5a5";
      ctx.font = "600 10px " + fontMono;
      ctx.fillText("500 MW Substation Blackout Threshold (Thermal Derating)", chartArea.left + 8, yPos - 6);
      ctx.restore();
    }
  };

  const gridChart = new Chart(fig2Canvas, {
    type: "line",
    data: {
      labels: HOURS,
      datasets: [
        {
          label: "Unmitigated Heatwave Demand (MW)",
          data: UNMITIGATED,
          borderColor: "#fb923c",
          borderDash: [5, 4],
          backgroundColor: "rgba(251, 146, 60, 0.12)",
          fill: false,
          tension: 0.35,
          pointRadius: 3
        },
        {
          label: "Co-Designed Net Feeder Load (MW)",
          data: [],
          borderColor: "#38bdf8",
          backgroundColor: "rgba(56, 189, 248, 0.24)",
          fill: "origin",
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: "#38bdf8"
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
            label: (ctx) => " " + ctx.dataset.label + ": " + Math.round(ctx.raw) + " MW"
          }
        }
      },
      scales: {
        x: {
          grid: { color: "rgba(255, 255, 255, 0.08)" },
          ticks: { color: "#cbd5e1", font: { family: fontMono, size: 10 } }
        },
        y: {
          beginAtZero: false,
          min: 150,
          max: 640,
          grid: { color: "rgba(255, 255, 255, 0.08)" },
          ticks: {
            color: "#cbd5e1",
            font: { family: fontMono, size: 10 },
            callback: (v) => v + " MW"
          }
        }
      }
    },
    plugins: [limitLinePlugin]
  });

  function updateGridSim() {
    const passivePct = parseFloat(slPassive.value); // 0–85%
    const caasPct = parseFloat(slCaas.value);       // 0–85%
    const storageMW = parseFloat(slStorage.value);  // 0–160 MW

    outPassive.textContent = passivePct + "%";
    outCaas.textContent = caasPct + "%";
    outStorage.textContent = storageMW + " MW";

    // Passive retrofits cut building cooling load by up to 28% at 100% adoption
    const passiveFactor = 1 - (passivePct / 100) * 0.28;
    // High-SEER CaaS cuts active AC electrical draw by ~48% vs. low-SEER baseline
    const caasFactor = 1 - (caasPct / 100) * 0.48;

    const netLoad = BASE_LOAD.map((base, i) => {
      const reducedCool = COOL_LOAD[i] * passiveFactor * caasFactor;
      const dispatch = storageMW * DISPATCH_SHAPE[i];
      return Math.max(160, Math.round(base + reducedCool - dispatch));
    });

    const basePeak = Math.max(...UNMITIGATED); // 600 MW
    const newPeak = Math.max(...netLoad);
    const shavedPct = Math.round(((basePeak - newPeak) / basePeak) * 100);
    const margin = SUBSTATION_LIMIT - newPeak;

    // 10-year cooling TCO reduction scales up to ~54% under high passive + CaaS co-design
    const tcoCut = Math.min(58, Math.round((passivePct / 100) * 24 + (caasPct / 100) * 44));

    kpiPeak.textContent = newPeak + " MW";
    kpiShaved.textContent = "-" + shavedPct + "%";
    kpiTco.textContent = "-" + tcoCut + "%";

    if (margin >= 0) {
      kpiStatus.textContent = "STABLE (+" + margin + " MW)";
      kpiStatusSub.textContent = "Blackout averted across 24h peak";
      kpiStatusBox.classList.remove("hh-skpi--alert");
      kpiStatusBox.classList.add("hh-skpi--safe");
    } else {
      kpiStatus.textContent = "OVERLOAD (" + margin + " MW)";
      kpiStatusSub.textContent = "Cascading load-shedding risk";
      kpiStatusBox.classList.remove("hh-skpi--safe");
      kpiStatusBox.classList.add("hh-skpi--alert");
    }

    gridChart.data.datasets[1].data = netLoad;
    gridChart.update();
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      const p = PRESETS[btn.dataset.preset];
      if (p) {
        slPassive.value = String(p.passive);
        slCaas.value = String(p.caas);
        slStorage.value = String(p.storage);
      }
      updateGridSim();
    });
  });

  [slPassive, slCaas, slStorage].forEach((el) => {
    el.addEventListener("input", () => {
      presetBtns.forEach((b) => b.classList.remove("is-on"));
      updateGridSim();
    });
  });

  updateGridSim();
})();
