/* ===========================================================================
   Report 2026-152: Cooling Access Economics (Foundational Monograph HH-2026-126)
   Figure 1: Non-Linear WBGT Labor Capacity Decay (24–34°C WBGT)
   Figure 2: 10-Year Household TCO, First-Cost Trap & CaaS Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    teal: "#0e7490",
    tealLight: "#22d3ee",
    coral: "#ea580c",
    coralLight: "#fb923c",
    slate: "#64748b",
    gridLight: "rgba(11, 31, 42, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("cae-progress-bar");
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

  /* 2. Figure 1 — WBGT Non-Linear Labor Capacity Decay (24°C–34°C WBGT) */
  const ctxWbgt = document.getElementById("chart-cae-wbgt");
  if (ctxWbgt) {
    new Chart(ctxWbgt, {
      type: "line",
      data: {
        labels: ["24°C", "26°C", "28°C", "30°C", "32°C", "34°C"],
        datasets: [
          {
            label: "Passive + Efficient Active Cooling Access",
            data: [100, 100, 98, 94, 88, 78],
            borderColor: C.teal,
            backgroundColor: "rgba(14, 116, 144, 0.12)",
            borderWidth: 2.6,
            pointRadius: 4,
            pointBackgroundColor: C.teal,
            tension: 0.3,
            fill: true
          },
          {
            label: "Unconditioned / Outdoor Labor Capacity",
            data: [100, 96, 85, 52, 26, 10],
            borderColor: C.coral,
            backgroundColor: "rgba(234, 88, 12, 0.08)",
            borderWidth: 2.6,
            borderDash: [6, 4],
            pointRadius: 4.5,
            pointBackgroundColor: C.coral,
            tension: 0.32,
            fill: true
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
            align: "start",
            labels: {
              boxWidth: 12,
              padding: 14,
              color: "#2d4c5c",
              font: { size: 11.5, weight: "600" }
            }
          },
          tooltip: {
            backgroundColor: "#0b1f2a",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              title: (items) => `Ambient ${items[0].label} WBGT`,
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}% work capacity`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#2d4c5c", font: { family: MONO, size: 11, weight: "600" } },
            title: {
              display: true,
              text: "Ambient Wet-Bulb Globe Temperature (WBGT)",
              color: "#5b7888",
              font: { size: 11, weight: "600" }
            }
          },
          y: {
            beginAtZero: true,
            max: 105,
            grid: { color: C.gridLight },
            ticks: {
              color: "#5b7888",
              font: { family: MONO, size: 11 },
              stepSize: 20,
              callback: (v) => v + "%"
            },
            title: {
              display: true,
              text: "Effective Labor Capacity (%)",
              color: "#5b7888",
              font: { size: 11, weight: "600" }
            }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — 10-Year Household TCO, First-Cost Trap & CaaS Simulator */
  const ctxSim = document.getElementById("chart-cae-sim");
  const inPassive = document.getElementById("in-passive");
  const inSeer = document.getElementById("in-seer");
  const inCaas = document.getElementById("in-caas");
  const outPassive = document.getElementById("out-passive");
  const outSeer = document.getElementById("out-seer");
  const outCaas = document.getElementById("out-caas");

  const kTco = document.getElementById("k-tco");
  const kUpfront = document.getElementById("k-upfront");
  const kGrid = document.getElementById("k-grid");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const YEARS = ["Yr 0", "Yr 1", "Yr 2", "Yr 3", "Yr 4", "Yr 5", "Yr 6", "Yr 7", "Yr 8", "Yr 9", "Yr 10"];

  // Calibrated to monograph baseline: $340 low-efficiency unit + $218/yr electricity = $2,520 over 10 yrs
  const BASE_UPFRONT = 340;
  const BASE_ANNUAL_ELEC = 218;
  const BASELINE_CURVE = YEARS.map((_, i) => Math.round(BASE_UPFRONT + i * BASE_ANNUAL_ELEC));

  const PRESETS = {
    trap: { passive: 0, seer: 10, caas: 0 },
    inverter: { passive: 15, seer: 19, caas: 50 },
    stack: { passive: 55, seer: 21, caas: 90 }
  };

  function computeTco(passivePct, seerTenths, caasPct) {
    const p = passivePct / 100;
    const seer = seerTenths / 10;
    const caas = caasPct / 100;

    // Sticker CapEx: higher SEER adds equipment cost; passive adds modest retrofit cost
    const equipCapex = BASE_UPFRONT + (seer - 1.0) * 265;
    const passiveCapex = p * 220;
    const totalCapex = equipCapex + passiveCapex;

    // CaaS / on-bill financing spreads financed CapEx over 10 years (modest 6% blended service fee)
    const upfrontCash = Math.round(totalCapex * (1 - caas));
    const annualFinanced = (totalCapex * caas * 1.06) / 10;

    // Annual electricity scales inversely with SEER and passive load cut
    const loadFactor = (1 - 0.85 * p) / seer;
    const annualElec = BASE_ANNUAL_ELEC * loadFactor;

    const curve = YEARS.map((_, i) =>
      Math.round(upfrontCash + i * (annualElec + annualFinanced))
    );

    const tco10 = curve[10];
    const peakCut = Math.round(Math.max(0, Math.min(84, (1 - loadFactor) * 100)));

    let regime = "First-Cost Trap";
    if (tco10 <= 1150 && upfrontCash <= 150) regime = "Optimal Equity";
    else if (tco10 <= 1550) regime = "Affordable Tier";
    else if (tco10 <= 2050) regime = "Transitional";

    return { curve, tco10, upfrontCash, peakCut, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeTco(15, 19, 50);
    simChart = new Chart(ctxSim, {
      type: "line",
      data: {
        labels: YEARS,
        datasets: [
          {
            label: "Active Cooling Pathway ($ USD)",
            data: init.curve,
            borderColor: C.tealLight,
            backgroundColor: "rgba(34, 211, 238, 0.14)",
            borderWidth: 2.6,
            pointRadius: 3.5,
            pointBackgroundColor: C.tealLight,
            tension: 0.2,
            fill: true
          },
          {
            label: "Low-Efficiency First-Cost Trap ($2,520)",
            data: BASELINE_CURVE,
            borderColor: C.coralLight,
            borderDash: [5, 5],
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.1,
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
            backgroundColor: "#06131a",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: $${ctx.parsed.y.toLocaleString()}`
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
            max: 2800,
            grid: { color: C.gridDark },
            ticks: {
              color: "#94a3b8",
              font: { family: MONO, size: 10.5 },
              callback: (v) => "$" + v.toLocaleString()
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inPassive || !inSeer || !inCaas) return;
    const pVal = Number(inPassive.value);
    const sVal = Number(inSeer.value);
    const cVal = Number(inCaas.value);

    if (outPassive) outPassive.textContent = pVal + "%";
    if (outSeer) outSeer.textContent = (sVal / 10).toFixed(1) + "×";
    if (outCaas) outCaas.textContent = cVal + "%";

    const res = computeTco(pVal, sVal, cVal);
    if (kTco) kTco.textContent = "$" + res.tco10.toLocaleString();
    if (kUpfront) kUpfront.textContent = "$" + res.upfrontCash.toLocaleString();
    if (kGrid) kGrid.textContent = "−" + res.peakCut + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.curve;
      simChart.update("none");
    }
  }

  [inPassive, inSeer, inCaas].forEach((el) => {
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
      if (inPassive) inPassive.value = p.passive;
      if (inSeer) inSeer.value = p.seer;
      if (inCaas) inCaas.value = p.caas;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
