/* ===========================================================================
   Charts & Multi-Century Explorer — Report 2026-181
   East and Southeast Asia: Population & Developed-World Living Standards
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

  /* --- 2. Figure 1: 2025 World Bank PPP GDP per Capita vs. $40K Benchmark --- */
  const fig1Canvas = document.getElementById("fig1-ppp");
  if (fig1Canvas) {
    const economies = [
      "Singapore",
      "Hong Kong SAR",
      "Rep. of Korea",
      "Japan",
      "Malaysia",
      "China",
      "Mongolia",
      "Viet Nam",
      "Indonesia",
      "Philippines",
      "Lao PDR",
      "Myanmar"
    ];
    const values = [
      163354, 80423, 63125, 55422, 41498, 29333, 20798, 18089, 17660, 12577, 10383, 6012
    ];
    const colors = values.map((v) =>
      v >= 40000 ? "#1f8a5b" : v >= 20000 ? "#0f766e" : "#c88a34"
    );

    const benchmarkLinePlugin = {
      id: "benchmarkLine",
      afterDatasetsDraw(chart) {
        const { ctx, chartArea, scales } = chart;
        if (!scales.x) return;
        const xPos = scales.x.getPixelForValue(40000);
        ctx.save();
        ctx.beginPath();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = "#14532d";
        ctx.lineWidth = 1.6;
        ctx.moveTo(xPos, chartArea.top);
        ctx.lineTo(xPos, chartArea.bottom);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#14532d";
        ctx.font = "600 10px " + fontMono;
        ctx.fillText("$40K Benchmark", xPos + 6, chartArea.top + 13);
        ctx.restore();
      }
    };

    new Chart(fig1Canvas, {
      type: "bar",
      data: {
        labels: economies,
        datasets: [
          {
            label: "2025 GDP per capita, PPP (Int'l $)",
            data: values,
            backgroundColor: colors,
            borderRadius: 5,
            barPercentage: 0.72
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
              label: (ctx) =>
                " $" + ctx.raw.toLocaleString() + " PPP (2025 World Bank)"
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 175000,
            grid: { color: "rgba(15, 31, 24, 0.07)" },
            ticks: {
              font: { family: fontMono, size: 10 },
              color: "#5c7066",
              callback: (v) => "$" + v / 1000 + "k"
            }
          },
          y: {
            grid: { display: false },
            ticks: {
              font: { family: fontSans, size: 11, weight: "600" },
              color: "#0f1f18"
            }
          }
        }
      },
      plugins: [benchmarkLinePlugin]
    });
  }

  /* --- 3. Figure 2: Interactive Multi-Century Population & Benchmark Explorer --- */
  const fig2Canvas = document.getElementById("fig2-sim");
  if (!fig2Canvas) return;

  const YEARS = [2026, 2050, 2100, 2150, 2200, 2250];
  // Baseline Central Population (billions) anchored to UN WPP 2024 & Central 2150 = 1.15B
  const BASE_POP = [2.35, 2.21, 1.52, 1.15, 0.99, 0.92];
  // Baseline Central Share Above Developed-World Benchmark (%) anchored to Central 2150 = 85%
  const BASE_SHARE = [16, 39, 68, 85, 94, 97];

  const PRESETS = {
    central: { label: "Central", tfr: 1.55, conv: 2.7 },
    accelerated: { label: "Accelerated", tfr: 1.70, conv: 3.5 },
    fragmented: { label: "Fragmented", tfr: 1.30, conv: 1.8 }
  };

  let activePreset = "central";

  const slYear = document.getElementById("sl-year");
  const slTfr = document.getElementById("sl-tfr");
  const slConv = document.getElementById("sl-conv");
  const outYear = document.getElementById("out-year");
  const outTfr = document.getElementById("out-tfr");
  const outConv = document.getElementById("out-conv");

  const cardTitle = document.getElementById("sim-card-title");
  const elTotal = document.getElementById("sim-total");
  const elBarAbove = document.getElementById("sim-bar-above");
  const elBarBelow = document.getElementById("sim-bar-below");
  const elAboveNum = document.getElementById("sim-above-num");
  const elAbovePct = document.getElementById("sim-above-pct");
  const elBelowNum = document.getElementById("sim-below-num");
  const elBelowPct = document.getElementById("sim-below-pct");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  function formatPopMillions(billions) {
    const millions = Math.round(billions * 1000);
    if (millions >= 1000) {
      return (millions / 1000).toFixed(2) + "b";
    }
    return millions + "m";
  }

  function computeSeries(tfr, conv) {
    const tfrDelta = tfr - 1.55; // 0 in central
    const convDelta = conv - 2.7; // 0 in central

    const popSeries = YEARS.map((yr, i) => {
      if (i === 0) return BASE_POP[0];
      const decades = (yr - 2026) / 10;
      const mult = Math.exp(tfrDelta * 0.036 * Math.max(0, decades - 1.5));
      return Number((BASE_POP[i] * mult).toFixed(3));
    });

    const shareSeries = YEARS.map((yr, i) => {
      if (i === 0) return BASE_SHARE[0];
      // Logistic-like shift around baseline share; exact 85% at Central 2150
      const base = BASE_SHARE[i];
      const headroom = (100 - base) * 0.52;
      const downside = base * 0.32;
      let adj = 0;
      if (convDelta >= 0) {
        adj = headroom * Math.min(1, convDelta / 1.3);
      } else {
        adj = -downside * Math.min(1, Math.abs(convDelta) / 1.3);
      }
      return Math.round(Math.max(12, Math.min(99, base + adj)));
    });

    const aboveSeries = popSeries.map((p, i) =>
      Number(((p * shareSeries[i]) / 100).toFixed(3))
    );
    const belowSeries = popSeries.map((p, i) =>
      Number((p - aboveSeries[i]).toFixed(3))
    );

    return { popSeries, shareSeries, aboveSeries, belowSeries };
  }

  const simChart = new Chart(fig2Canvas, {
    type: "line",
    data: {
      labels: YEARS.map(String),
      datasets: [
        {
          label: "Above benchmark (Billions)",
          data: [],
          borderColor: "#34d399",
          backgroundColor: "rgba(31, 138, 91, 0.55)",
          fill: "origin",
          tension: 0.32,
          pointRadius: 4,
          pointBackgroundColor: "#34d399",
          stack: "pop"
        },
        {
          label: "Below benchmark (Billions)",
          data: [],
          borderColor: "#fbbf24",
          backgroundColor: "rgba(200, 138, 52, 0.55)",
          fill: "-1",
          tension: 0.32,
          pointRadius: 4,
          pointBackgroundColor: "#fbbf24",
          stack: "pop"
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
          labels: {
            color: "#e2e8f0",
            font: { family: fontSans, size: 11 },
            boxWidth: 12
          }
        },
        tooltip: {
          callbacks: {
            label: (ctx) =>
              " " + ctx.dataset.label + ": " + Number(ctx.raw).toFixed(2) + "B"
          }
        }
      },
      scales: {
        x: {
          grid: { color: "rgba(255, 255, 255, 0.08)" },
          ticks: { color: "#cbd5e1", font: { family: fontMono, size: 11 } }
        },
        y: {
          stacked: true,
          beginAtZero: true,
          max: 2.6,
          grid: { color: "rgba(255, 255, 255, 0.08)" },
          ticks: {
            color: "#cbd5e1",
            font: { family: fontMono, size: 10 },
            callback: (v) => v.toFixed(1) + "B"
          }
        }
      }
    }
  });

  function updateSim() {
    const yrIdx = parseInt(slYear.value, 10);
    const tfr = parseFloat(slTfr.value);
    const conv = parseFloat(slConv.value);

    outYear.textContent = String(YEARS[yrIdx]);
    outTfr.textContent = tfr.toFixed(2) + " TFR";
    outConv.textContent = conv.toFixed(1) + "% / yr";

    const { popSeries, shareSeries, aboveSeries, belowSeries } = computeSeries(tfr, conv);

    const total = popSeries[yrIdx];
    const pctAbove = shareSeries[yrIdx];
    const pctBelow = 100 - pctAbove;
    const aboveB = aboveSeries[yrIdx];
    const belowB = belowSeries[yrIdx];

    const presetName = PRESETS[activePreset] ? PRESETS[activePreset].label : "Custom";
    cardTitle.textContent = presetName + " " + YEARS[yrIdx] + " scenario";
    elTotal.textContent = total.toFixed(2) + " billion";
    elBarAbove.style.width = pctAbove + "%";
    elBarBelow.style.width = pctBelow + "%";
    elAboveNum.textContent = formatPopMillions(aboveB);
    elAbovePct.textContent = pctAbove + "% of population";
    elBelowNum.textContent = formatPopMillions(belowB);
    elBelowPct.textContent = pctBelow + "% of population";

    simChart.data.datasets[0].data = aboveSeries;
    simChart.data.datasets[1].data = belowSeries;
    simChart.update();
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activePreset = btn.dataset.preset;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      const p = PRESETS[activePreset];
      if (p) {
        slTfr.value = String(p.tfr);
        slConv.value = String(p.conv);
      }
      updateSim();
    });
  });

  [slYear, slTfr, slConv].forEach((el) => {
    el.addEventListener("input", () => {
      if (el !== slYear) {
        activePreset = "custom";
        presetBtns.forEach((b) => b.classList.remove("is-on"));
      }
      updateSim();
    });
  });

  updateSim();
})();
