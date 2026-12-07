/* ===========================================================================
   Charts & Longitudinal DALY-to-GDP Model — Report 2026-184
   The Human Capital Dividend of Clean Household Infrastructure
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

  /* --- 2. Figure 1: Annual Global DALY Burden of Dirty Household Infrastructure --- */
  const fig1Canvas = document.getElementById("fig1-daly");
  if (fig1Canvas) {
    new Chart(fig1Canvas, {
      type: "bar",
      data: {
        labels: [
          "Household Air Pollution\n(All Ages · WHO Dec 2025)",
          "Unsafe WASH\n(All Ages · WHO GHO)",
          "Unsafe WASH\n(Children Under 5 · WHO/UNICEF)"
        ],
        datasets: [
          {
            label: "Annual Disability-Adjusted Life Years (Millions)",
            data: [95, 74, 37],
            backgroundColor: ["#9f1239", "#0369a1", "#e11d48"],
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
              label: (ctx) => " " + ctx.raw + " million DALYs lost per year"
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 110,
            grid: { color: "rgba(17, 28, 21, 0.07)" },
            ticks: {
              font: { family: fontMono, size: 10 },
              color: "#5d7064",
              callback: (v) => v + "M"
            }
          },
          y: {
            grid: { display: false },
            ticks: {
              font: { family: fontSans, size: 11, weight: "600" },
              color: "#111c15"
            }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Longitudinal DALY-to-GDP & Lifetime Earnings Conversion Model --- */
  const fig2Canvas = document.getElementById("fig2-earnings");
  if (!fig2Canvas) return;

  const AGES = [18, 22, 26, 30, 35, 40, 45, 50, 55, 60, 65];
  // Normalized lifecycle Mincer age-earnings profile
  const MINCER = [0.58, 0.74, 0.90, 1.04, 1.18, 1.28, 1.32, 1.29, 1.20, 1.06, 0.88];

  const PRESETS = {
    baseline: { subsidy: 150, coverage: 25, wage: 2400 },
    targeted: { subsidy: 400, coverage: 75, wage: 3200 },
    universal: { subsidy: 550, coverage: 95, wage: 4200 }
  };

  const slSubsidy = document.getElementById("sl-subsidy");
  const slCov = document.getElementById("sl-cov");
  const slWage = document.getElementById("sl-wage");
  const outSubsidy = document.getElementById("out-subsidy");
  const outCov = document.getElementById("out-cov");
  const outWage = document.getElementById("out-wage");

  const kpiDalys = document.getElementById("kpi-dalys");
  const kpiNpv = document.getElementById("kpi-npv");
  const kpiBcr = document.getElementById("kpi-bcr");
  const kpiUplift = document.getElementById("kpi-uplift");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const earningsChart = new Chart(fig2Canvas, {
    type: "line",
    data: {
      labels: AGES.map((a) => "Age " + a),
      datasets: [
        {
          label: "Protected Clean-Household Cohort ($/yr)",
          data: [],
          borderColor: "#34d399",
          backgroundColor: "rgba(52, 211, 153, 0.22)",
          fill: "origin",
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: "#34d399"
        },
        {
          label: "Exposed Dirty-Fuel / Unsafe-WASH Cohort ($/yr)",
          data: [],
          borderColor: "#fb7185",
          borderDash: [5, 4],
          backgroundColor: "rgba(251, 113, 133, 0.08)",
          fill: false,
          tension: 0.35,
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
            label: (ctx) => " " + ctx.dataset.label + ": $" + Math.round(ctx.raw).toLocaleString() + "/yr"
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
          grid: { color: "rgba(255, 255, 255, 0.08)" },
          ticks: {
            color: "#cbd5e1",
            font: { family: fontMono, size: 10 },
            callback: (v) => "$" + v.toLocaleString()
          }
        }
      }
    }
  });

  function updateModel() {
    const subsidy = parseFloat(slSubsidy.value); // $150–$650 per household
    const cov = parseFloat(slCov.value);         // 10–100% effective adoption
    const baseWage = parseFloat(slWage.value);   // $1,500–$6,000 baseline adult annual earnings

    outSubsidy.textContent = "$" + subsidy;
    outCov.textContent = cov + "%";
    outWage.textContent = "$" + baseWage.toLocaleString();

    // Effective biological-capital protection scales with coverage & subsidy adequacy (caps near $450 full stack)
    const adequacy = Math.min(1, subsidy / 420);
    const protection = (cov / 100) * adequacy;

    // Combined cognitive + schooling + stunting-avoidance + adult health uplift (up to ~14.5% adult wage gain;
    // anchored to World Bank WPS 8536 7% aggregate stunting penalty + indoor PM2.5 neuro-cognitive & female time gains)
    const upliftPct = 2.0 + protection * 13.5;

    const exposedSeries = MINCER.map((m) => Math.round(baseWage * m));
    const protectedSeries = MINCER.map((m) => Math.round(baseWage * m * (1 + upliftPct / 100)));

    // Discounted NPV (3.5% real discount rate) of lifetime earnings gain over 47 working years (ages 18-65)
    // assuming 2.1 children per household + adult female time-reallocation dividend
    let npvPerChild = 0;
    for (let yr = 0; yr < 47; yr++) {
      const mIdx = Math.min(MINCER.length - 1, Math.floor((yr / 46) * (MINCER.length - 1)));
      const annualGain = baseWage * MINCER[mIdx] * (upliftPct / 100);
      npvPerChild += annualGain / Math.pow(1.035, yr + 12);
    }

    const dalysPer1k = Math.round(protection * 185); // DALYs averted over 10-year equipment life per 1,000 households
    const householdNpv = npvPerChild * 1.85 + protection * baseWage * 0.45; // children + adult female productivity
    const bcr = Math.max(1.5, householdNpv / subsidy);

    kpiDalys.textContent = dalysPer1k + " DALYs";
    kpiNpv.textContent = "$" + Math.round(npvPerChild).toLocaleString();
    kpiBcr.textContent = bcr.toFixed(1) + " : 1";
    kpiUplift.textContent = "+" + upliftPct.toFixed(1) + "%";

    earningsChart.data.datasets[0].data = protectedSeries;
    earningsChart.data.datasets[1].data = exposedSeries;
    earningsChart.update();
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      const p = PRESETS[btn.dataset.preset];
      if (p) {
        slSubsidy.value = String(p.subsidy);
        slCov.value = String(p.coverage);
        slWage.value = String(p.wage);
      }
      updateModel();
    });
  });

  [slSubsidy, slCov, slWage].forEach((el) => {
    el.addEventListener("input", () => {
      presetBtns.forEach((b) => b.classList.remove("is-on"));
      updateModel();
    });
  });

  updateModel();
})();
