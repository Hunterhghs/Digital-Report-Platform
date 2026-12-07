/* ===========================================================================
   Charts & Open-Source WACC Waterfall Simulator — Report 2026-185
   Anatomy of a 700-Basis-Point WACC Compression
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

  /* --- 2. Figure 1: Reference 700-bps WACC Compression Waterfall --- */
  const fig1Canvas = document.getElementById("fig1-waterfall");
  if (fig1Canvas) {
    new Chart(fig1Canvas, {
      type: "bar",
      data: {
        labels: [
          "Unmitigated\nEMDE WACC",
          "First-Loss &\nPRG (-210 bps)",
          "FX Hedging\nPool (-240 bps)",
          "Concessional\nMezz (-170 bps)",
          "PPA & Legal\nStd (-80 bps)",
          "Standardized\nBlended WACC"
        ],
        datasets: [
          {
            label: "WACC Bridge (%)",
            data: [
              [0, 13.5],
              [11.4, 13.5],
              [9.0, 11.4],
              [7.3, 9.0],
              [6.5, 7.3],
              [0, 6.5]
            ],
            backgroundColor: [
              "#991b1b",
              "#b45309",
              "#d97706",
              "#0369a1",
              "#0d9488",
              "#1e3a5f"
            ],
            borderRadius: 6,
            barPercentage: 0.62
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
              label: (ctx) => {
                const r = ctx.raw;
                if (ctx.dataIndex === 0 || ctx.dataIndex === 5) {
                  return " Nominal WACC: " + r[1].toFixed(2) + "%";
                }
                const drop = Math.round((r[1] - r[0]) * 100);
                return " Compression: -" + drop + " bps (to " + r[0].toFixed(2) + "%)";
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { family: fontSans, size: 10.5, weight: "600" }, color: "#0f1b2d" }
          },
          y: {
            beginAtZero: true,
            max: 15,
            grid: { color: "rgba(15, 27, 45, 0.07)" },
            ticks: {
              font: { family: fontMono, size: 10 },
              color: "#64748b",
              callback: (v) => v.toFixed(1) + "%"
            }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Interactive Open-Source WACC Structuring Simulator --- */
  const fig2Canvas = document.getElementById("fig2-wacc");
  if (!fig2Canvas) return;

  const PRESETS = {
    solar: { base: 13.5, flg: 15, fx: 80, mezz: 15, ppa: 85 },
    transmission: { base: 12.8, flg: 20, fx: 85, mezz: 18, ppa: 90 },
    industrial: { base: 14.2, flg: 18, fx: 75, mezz: 20, ppa: 80 }
  };

  let baseWacc = 13.5;

  const slFlg = document.getElementById("sl-flg");
  const slFx = document.getElementById("sl-fx");
  const slMezz = document.getElementById("sl-mezz");
  const slPpa = document.getElementById("sl-ppa");

  const outFlg = document.getElementById("out-flg");
  const outFx = document.getElementById("out-fx");
  const outMezz = document.getElementById("out-mezz");
  const outPpa = document.getElementById("out-ppa");

  const kpiWacc = document.getElementById("kpi-wacc");
  const kpiBps = document.getElementById("kpi-bps");
  const kpiMob = document.getElementById("kpi-mob");
  const kpiLcoe = document.getElementById("kpi-lcoe");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const simChart = new Chart(fig2Canvas, {
    type: "bar",
    data: {
      labels: [
        "Baseline WACC",
        "First-Loss PRG",
        "FX Hedge Pool",
        "Concessional Mezz",
        "PPA / Curtailment",
        "Compressed WACC"
      ],
      datasets: [
        {
          label: "WACC Waterfall (%)",
          data: [],
          backgroundColor: ["#ef4444", "#f59e0b", "#fbbf24", "#38bdf8", "#2dd4bf", "#34d399"],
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
            label: (ctx) => {
              const r = ctx.raw;
              if (ctx.dataIndex === 0 || ctx.dataIndex === 5) {
                return " Nominal WACC: " + r[1].toFixed(2) + "%";
              }
              return " -" + Math.round((r[1] - r[0]) * 100) + " bps";
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: "#cbd5e1", font: { family: fontSans, size: 10.5 } }
        },
        y: {
          beginAtZero: true,
          max: 16,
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

  function updateWaccSim() {
    const flg = parseFloat(slFlg.value);   // 0–25% of senior debt
    const fx = parseFloat(slFx.value);     // 0–100% FX hedge coverage
    const mezz = parseFloat(slMezz.value); // 0–25% concessional mezzanine
    const ppa = parseFloat(slPpa.value);   // 0–100% standardized PPA & curtailment shield

    outFlg.textContent = flg + "% debt";
    outFx.textContent = fx + "% hedged";
    outMezz.textContent = mezz + "% stack";
    outPpa.textContent = ppa + "%";

    // Calibrated so solar preset (15%, 80%, 15%, 85%) yields ~700 bps compression (13.50% -> 6.50%)
    const cutFlg = Number(((flg / 15) * 2.1).toFixed(2));
    const cutFx = Number(((fx / 80) * 2.4).toFixed(2));
    const cutMezz = Number(((mezz / 15) * 1.7).toFixed(2));
    const cutPpa = Number(((ppa / 85) * 0.8).toFixed(2));

    const step1 = Math.max(4.5, baseWacc - cutFlg);
    const step2 = Math.max(4.5, step1 - cutFx);
    const step3 = Math.max(4.5, step2 - cutMezz);
    const finalWacc = Math.max(4.5, step3 - cutPpa);

    const totalBps = Math.round((baseWacc - finalWacc) * 100);
    // Effective concessional capital share (mezz + ~35% capital-weighted guarantee & FX subsidy)
    const concShare = Math.max(4, mezz + flg * 0.32 + fx * 0.04);
    const mobilization = Math.max(1.2, (100 - concShare) / concShare);
    // ~7.2% LCOE reduction per 100 bps WACC cut for capital-intensive clean infra
    const lcoeCut = Math.min(58, Math.round((totalBps / 100) * 7.2));

    kpiWacc.textContent = finalWacc.toFixed(2) + "%";
    kpiBps.textContent = "-" + totalBps + " bps";
    kpiMob.textContent = "$" + mobilization.toFixed(2) + " : $1";
    kpiLcoe.textContent = "-" + lcoeCut + "%";

    simChart.data.datasets[0].data = [
      [0, baseWacc],
      [step1, baseWacc],
      [step2, step1],
      [step3, step2],
      [finalWacc, step3],
      [0, finalWacc]
    ];
    simChart.update();
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      const p = PRESETS[btn.dataset.preset];
      if (p) {
        baseWacc = p.base;
        slFlg.value = String(p.flg);
        slFx.value = String(p.fx);
        slMezz.value = String(p.mezz);
        slPpa.value = String(p.ppa);
      }
      updateWaccSim();
    });
  });

  [slFlg, slFx, slMezz, slPpa].forEach((el) => {
    el.addEventListener("input", () => {
      presetBtns.forEach((b) => b.classList.remove("is-on"));
      updateWaccSim();
    });
  });

  updateWaccSim();
})();
