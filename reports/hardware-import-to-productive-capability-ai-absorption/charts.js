/* ===========================================================================
   Charts & O-Ring Absorption Simulator — Report 2026-183
   From Hardware Import to Productive Capability: AI Diffusion & Absorption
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

  /* --- 2. Figure 1: Hardware/Tool Adoption vs. Absorption Readiness (0–100 Scale) --- */
  const fig1Canvas = document.getElementById("fig1-gap");
  if (fig1Canvas) {
    new Chart(fig1Canvas, {
      type: "bar",
      data: {
        labels: [
          "Global Org AI Adoption\n(Stanford HAI 2026)",
          "Advanced-Economy AIPI\n(IMF Mean × 100)",
          "Emerging-Market AIPI\n(IMF Mean × 100)",
          "EM Job Exposure to AI\n(IMF Cazzaniga et al.)",
          "LIC Job Exposure to AI\n(IMF Cazzaniga et al.)"
        ],
        datasets: [
          {
            label: "Score / Share (%)",
            data: [88, 68, 46, 40, 26],
            backgroundColor: ["#4338ca", "#0d9488", "#d97706", "#6366f1", "#94a3b8"],
            borderRadius: 6,
            barPercentage: 0.62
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
              label: (ctx) => " " + ctx.raw + " / 100 (or %)"
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 100,
            grid: { color: "rgba(17, 19, 34, 0.07)" },
            ticks: {
              font: { family: fontMono, size: 10 },
              color: "#666c85"
            }
          },
          y: {
            grid: { display: false },
            ticks: {
              font: { family: fontSans, size: 11, weight: "600" },
              color: "#111322"
            }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Interactive O-Ring AI Absorption & TFP Simulator --- */
  const fig2Canvas = document.getElementById("fig2-absorb");
  if (!fig2Canvas) return;

  const PRESETS = {
    importOnly: { grid: 42, lang: 28, sme: 32, tvet: 35 },
    targeted: { grid: 76, lang: 68, sme: 72, tvet: 70 },
    convergent: { grid: 92, lang: 88, sme: 90, tvet: 88 }
  };

  const slGrid = document.getElementById("sl-grid");
  const slLang = document.getElementById("sl-lang");
  const slSme = document.getElementById("sl-sme");
  const slTvet = document.getElementById("sl-tvet");

  const outGrid = document.getElementById("out-grid");
  const outLang = document.getElementById("out-lang");
  const outSme = document.getElementById("out-sme");
  const outTvet = document.getElementById("out-tvet");

  const kpiTfp = document.getElementById("kpi-tfp");
  const kpiGdp = document.getElementById("kpi-gdp");
  const kpiBinding = document.getElementById("kpi-binding");
  const kpiMult = document.getElementById("kpi-mult");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const simChart = new Chart(fig2Canvas, {
    type: "bar",
    data: {
      labels: [
        "Grid Reliability",
        "Local-Language Data",
        "SME Workflow & DPI",
        "Vocational / TVET",
        "Realized TFP Capture"
      ],
      datasets: [
        {
          label: "Capability / Realized TFP Capture (%)",
          data: [],
          backgroundColor: ["#f59e0b", "#818cf8", "#2dd4bf", "#f472b6", "#10b981"],
          borderRadius: 6,
          barPercentage: 0.6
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
            label: (ctx) => " " + ctx.raw + "%"
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: "#cbd5e1", font: { family: fontSans, size: 11 } }
        },
        y: {
          beginAtZero: true,
          max: 100,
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

  function updateSim() {
    const g = parseFloat(slGrid.value);
    const l = parseFloat(slLang.value);
    const s = parseFloat(slSme.value);
    const t = parseFloat(slTvet.value);

    outGrid.textContent = g + "/100";
    outLang.textContent = l + "/100";
    outSme.textContent = s + "/100";
    outTvet.textContent = t + "/100";

    // O-ring / weakest-link complementarity: geometric mean penalized by lowest constraint
    const geoMean = Math.pow((g / 100) * (l / 100) * (s / 100) * (t / 100), 0.25);
    const minVal = Math.min(g, l, s, t) / 100;
    const tfpCapture = Math.round((0.55 * geoMean + 0.45 * minVal) * 100);

    // 10-year cumulative GDP lift scales up to ~11.5% at near-full absorption (calibrated to IMF/task studies)
    const gdpLift = (tfpCapture * 0.115).toFixed(1);
    const roiMult = (0.8 + (tfpCapture / 100) * 3.4).toFixed(1);

    const dims = [
      { name: "Grid Reliability", val: g },
      { name: "Local-Language Data", val: l },
      { name: "SME Workflows", val: s },
      { name: "Vocational / TVET", val: t }
    ];
    dims.sort((a, b) => a.val - b.val);

    kpiTfp.textContent = tfpCapture + "%";
    kpiGdp.textContent = "+" + gdpLift + "%";
    kpiBinding.textContent = dims[0].name;
    kpiMult.textContent = roiMult + "×";

    simChart.data.datasets[0].data = [g, l, s, t, tfpCapture];
    simChart.update();
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      const p = PRESETS[btn.dataset.preset];
      if (p) {
        slGrid.value = String(p.grid);
        slLang.value = String(p.lang);
        slSme.value = String(p.sme);
        slTvet.value = String(p.tvet);
      }
      updateSim();
    });
  });

  [slGrid, slLang, slSme, slTvet].forEach((el) => {
    el.addEventListener("input", () => {
      presetBtns.forEach((b) => b.classList.remove("is-on"));
      updateSim();
    });
  });

  updateSim();
})();
