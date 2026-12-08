/* ===========================================================================
   Charts & Four-Pillar Dietary Transition Simulator — Report 2026-190
   The Transition to Healthier Eating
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

  /* --- 2. Figure 1: Regional Unaffordability of a Healthy Diet (SOFI 2026) --- */
  const fig1Canvas = document.getElementById("fig1-sofi");
  if (fig1Canvas) {
    new Chart(fig1Canvas, {
      type: "bar",
      data: {
        labels: [
          "Africa\n(Moving Backwards)",
          "World Average\n(2.69 Billion People)",
          "Asia\n(Steady Decline)",
          "Latin America &\nthe Caribbean"
        ],
        datasets: [
          {
            label: "Share Unable to Afford $4.28 PPP/Day Healthy Diet (2025)",
            data: [66.6, 32.7, 28.9, 25.7],
            backgroundColor: ["#c2410c", "#1b4332", "#2f6f4e", "#0d9488"],
            borderRadius: 6,
            barPercentage: 0.56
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
              label: (ctx) => " " + ctx.raw + "% of population unable to afford a healthy diet (SOFI 2026)"
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 75,
            grid: { color: "rgba(22, 29, 23, 0.07)" },
            ticks: {
              font: { family: fontMono, size: 10 },
              color: "#657367",
              callback: (v) => v + "%"
            }
          },
          y: {
            grid: { display: false },
            ticks: {
              font: { family: fontSans, size: 11, weight: "600" },
              color: "#161d17"
            }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: 10-Year Four-Pillar Dietary Transition Simulator --- */
  const fig2Canvas = document.getElementById("fig2-diet");
  if (!fig2Canvas) return;

  const YEARS = ["Yr 0", "Yr 1", "Yr 2", "Yr 3", "Yr 4", "Yr 5", "Yr 6", "Yr 7", "Yr 8", "Yr 9", "Yr 10"];
  // Reference willpower-only adherence curve (rapid year 1–3 relapse)
  const WILLPOWER = [72, 42, 27, 20, 17, 15, 14, 13, 13, 12, 12];

  const PRESETS = {
    willpower: { econ: 0, behav: 15, upf: 10, habit: 20 },
    fiscal: { econ: 20, behav: 65, upf: 30, habit: 55 },
    integrated: { econ: 35, behav: 85, upf: 50, habit: 85 }
  };

  const slEcon = document.getElementById("sl-econ");
  const slBehav = document.getElementById("sl-behav");
  const slUpf = document.getElementById("sl-upf");
  const slHabit = document.getElementById("sl-habit");

  const outEcon = document.getElementById("out-econ");
  const outBehav = document.getElementById("out-behav");
  const outUpf = document.getElementById("out-upf");
  const outHabit = document.getElementById("out-habit");

  const kpiAdh = document.getElementById("kpi-adh");
  const kpiCvd = document.getElementById("kpi-cvd");
  const kpiGhg = document.getElementById("kpi-ghg");
  const kpiCost = document.getElementById("kpi-cost");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const dietChart = new Chart(fig2Canvas, {
    type: "line",
    data: {
      labels: YEARS,
      datasets: [
        {
          label: "Four-Pillar Supported Dietary Adherence (%)",
          data: [],
          borderColor: "#4ade80",
          backgroundColor: "rgba(74, 222, 128, 0.2)",
          fill: "origin",
          tension: 0.34,
          pointRadius: 4,
          pointBackgroundColor: "#4ade80"
        },
        {
          label: "Willpower-Only / Information-Only Baseline (%)",
          data: WILLPOWER,
          borderColor: "#fb923c",
          borderDash: [5, 4],
          fill: false,
          tension: 0.34,
          pointRadius: 3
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
            label: (ctx) => " " + ctx.dataset.label + ": " + ctx.raw + "%"
          }
        }
      },
      scales: {
        x: {
          grid: { color: "rgba(255, 255, 255, 0.08)" },
          ticks: { color: "#cbd5e1", font: { family: fontMono, size: 10 } }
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

  function updateDietSim() {
    const econ = parseFloat(slEcon.value);   // 0–40% healthy-diet cost reduction
    const behav = parseFloat(slBehav.value); // 0–100% FoP labeling & choice architecture
    const upf = parseFloat(slUpf.value);     // 0–60% UPF displacement
    const habit = parseFloat(slHabit.value); // 0–100% culinary skill & social habit support

    outEcon.textContent = "-" + econ + "% cost";
    outBehav.textContent = behav + "/100";
    outUpf.textContent = "-" + upf + "% UPF";
    outHabit.textContent = habit + "/100";

    // Long-run equilibrium adherence driven by all four pillars
    const supportScore = (econ / 40) * 0.30 + (behav / 100) * 0.25 + (upf / 60) * 0.20 + (habit / 100) * 0.25;
    const eqAdh = Math.round(14 + supportScore * 72); // 14% to 86%

    const series = YEARS.map((_, yr) => {
      if (yr === 0) return 72;
      const decay = Math.exp(-0.45 * yr);
      const val = eqAdh + (72 - eqAdh) * decay;
      return Math.round(Math.max(10, Math.min(92, val)));
    });

    const adh5 = series[5];
    // Cardiometabolic risk reduction scales with sustained adherence and UPF displacement (ICO 2026 / EAT-Lancet)
    const cvdCut = Math.round((adh5 / 100) * (14 + (upf / 60) * 20));
    // Food-system GHG cut scales toward EAT-Lancet >50% potential under high adherence + plant-rich shift
    const ghgCut = Math.round((adh5 / 100) * (18 + (habit / 100) * 20 + (upf / 60) * 18));
    // Effective daily healthy-diet cost down from $4.28 PPP (SOFI 2026)
    const effCost = (4.28 * (1 - econ / 100)).toFixed(2);

    kpiAdh.textContent = adh5 + "%";
    kpiCvd.textContent = "-" + cvdCut + "%";
    kpiGhg.textContent = "-" + ghgCut + "%";
    kpiCost.textContent = "$" + effCost;

    dietChart.data.datasets[0].data = series;
    dietChart.update();
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      const p = PRESETS[btn.dataset.preset];
      if (p) {
        slEcon.value = String(p.econ);
        slBehav.value = String(p.behav);
        slUpf.value = String(p.upf);
        slHabit.value = String(p.habit);
      }
      updateDietSim();
    });
  });

  [slEcon, slBehav, slUpf, slHabit].forEach((el) => {
    el.addEventListener("input", () => {
      presetBtns.forEach((b) => b.classList.remove("is-on"));
      updateDietSim();
    });
  });

  updateDietSim();
})();
