/* ===========================================================================
   Report 2026-156: Technology Diffusion Economics
   Figure 1: Canonical S-Shaped Logistic Diffusion Regimes (0–50 Years)
   Figure 2: Two-Margin (Extensive Lag + Intensive Penetration) Simulator
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    cobalt: "#1d4ed8",
    cobaltLight: "#60a5fa",
    amber: "#d97706",
    amberLight: "#fbbf24",
    slate: "#64748b",
    gridLight: "rgba(13, 22, 48, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("tde-progress-bar");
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

  function logistic(t, ceiling, midpoint, steepness) {
    return ceiling / (1 + Math.exp(-steepness * (t - midpoint)));
  }

  /* 2. Figure 1 — Canonical S-Shaped Logistic Diffusion Curves (0–50 Years Post-Invention) */
  const ctxSCurve = document.getElementById("chart-tde-scurve");
  if (ctxSCurve) {
    const yrs50 = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
    const frontier = yrs50.map((t) => Math.round(logistic(t, 92, 12, 0.24)));
    const constrained = yrs50.map((t) => Math.round(logistic(t, 36, 15, 0.22)));
    const historicalLag = yrs50.map((t) => Math.round(logistic(t, 78, 45, 0.16)));

    new Chart(ctxSCurve, {
      type: "line",
      data: {
        labels: yrs50.map((y) => `Yr ${y}`),
        datasets: [
          {
            label: "Global Frontier Economy (Fast Arrival, Deep Penetration)",
            data: frontier,
            borderColor: C.cobalt,
            backgroundColor: "rgba(29, 78, 216, 0.10)",
            borderWidth: 2.6,
            pointRadius: 3.5,
            pointBackgroundColor: C.cobalt,
            tension: 0.32,
            fill: true
          },
          {
            label: "Modern Constrained Economy (Fast Arrival, Shallow Use)",
            data: constrained,
            borderColor: C.amber,
            backgroundColor: "rgba(217, 119, 6, 0.08)",
            borderWidth: 2.4,
            borderDash: [5, 4],
            pointRadius: 3.5,
            pointBackgroundColor: C.amber,
            tension: 0.32,
            fill: false
          },
          {
            label: "Historical 45-Yr Lag Regime (Comin–Hobijn Mean)",
            data: historicalLag,
            borderColor: C.slate,
            borderWidth: 2,
            borderDash: [2, 4],
            pointRadius: 3,
            pointBackgroundColor: C.slate,
            tension: 0.32,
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
            position: "top",
            align: "start",
            labels: {
              boxWidth: 12,
              padding: 12,
              color: "#334163",
              font: { size: 11, weight: "600" }
            }
          },
          tooltip: {
            backgroundColor: "#0d1630",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}% penetration`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#334163", font: { family: MONO, size: 10.5 } }
          },
          y: {
            beginAtZero: true,
            max: 100,
            grid: { color: C.gridLight },
            ticks: {
              color: "#647494",
              font: { family: MONO, size: 11 },
              stepSize: 20,
              callback: (v) => v + "%"
            },
            title: {
              display: true,
              text: "Intensive Adoption / Penetration (%)",
              color: "#647494",
              font: { size: 11, weight: "600" }
            }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — Two-Margin Technology Diffusion Simulator (0–30 Years) */
  const ctxSim = document.getElementById("chart-tde-sim");
  const inInfra = document.getElementById("in-infra");
  const inMkt = document.getElementById("in-mkt");
  const inGpt = document.getElementById("in-gpt");
  const outInfra = document.getElementById("out-infra");
  const outMkt = document.getElementById("out-mkt");
  const outGpt = document.getElementById("out-gpt");

  const kLag = document.getElementById("k-lag");
  const kPen = document.getElementById("k-pen");
  const kGap = document.getElementById("k-gap");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const YRS30 = [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30];
  const FRONTIER_30 = YRS30.map((t) => Math.round(logistic(t, 92, 9, 0.30)));

  const PRESETS = {
    lag: { infra: 25, mkt: 25, gpt: 25 },
    extensive: { infra: 60, mkt: 45, gpt: 40 },
    converge: { infra: 85, mkt: 85, gpt: 85 }
  };

  function computeDiffusion(infraPct, mktPct, gptPct) {
    const inf = infraPct / 100;
    const mkt = mktPct / 100;
    const gpt = gptPct / 100;

    // Extensive arrival lag (years): drops from ~32 yrs (weak) to ~3 yrs (strong infra/markets)
    const arrivalLag = Math.max(2, Math.round(35 - 32 * (0.60 * inf + 0.40 * mkt)));

    // Intensive penetration ceiling (%): governed primarily by skills/GPT complements & competition
    const ceiling = Math.round(24 + 68 * (0.48 * gpt + 0.32 * mkt + 0.20 * inf));

    const midpoint = arrivalLag + 7;
    const steepness = 0.16 + 0.14 * (0.5 * inf + 0.5 * mkt);
    const curve = YRS30.map((t) => Math.round(logistic(t, ceiling, midpoint, steepness)));

    const pen20 = Math.round(logistic(20, ceiling, midpoint, steepness));
    const gapClosure = Math.round(Math.max(8, Math.min(92, (pen20 / 90) * 100 * (1 - arrivalLag / 70))));

    let regime = "Lag Trap";
    if (pen20 >= 72 && arrivalLag <= 8) regime = "Frontier Convergence";
    else if (pen20 >= 50) regime = "Broad Diffusion";
    else if (arrivalLag <= 15) regime = "Extensive-Only Stall";

    return { curve, arrivalLag, pen20, gapClosure, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeDiffusion(60, 45, 40);
    simChart = new Chart(ctxSim, {
      type: "line",
      data: {
        labels: YRS30.map((y) => `Yr ${y}`),
        datasets: [
          {
            label: "Active Economy Diffusion Curve (%)",
            data: init.curve,
            borderColor: C.cobaltLight,
            backgroundColor: "rgba(96, 165, 250, 0.16)",
            borderWidth: 2.6,
            pointRadius: 3.5,
            pointBackgroundColor: C.cobaltLight,
            tension: 0.3,
            fill: true
          },
          {
            label: "Global Frontier Benchmark (~92% Ceiling)",
            data: FRONTIER_30,
            borderColor: C.amberLight,
            borderDash: [5, 5],
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.3,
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
            backgroundColor: "#080e1f",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}%`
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
            max: 100,
            grid: { color: C.gridDark },
            ticks: {
              color: "#94a3b8",
              font: { family: MONO, size: 10.5 },
              stepSize: 20,
              callback: (v) => v + "%"
            }
          }
        }
      }
    });
  }

  function updateSim() {
    if (!inInfra || !inMkt || !inGpt) return;
    const iVal = Number(inInfra.value);
    const mVal = Number(inMkt.value);
    const gVal = Number(inGpt.value);

    if (outInfra) outInfra.textContent = iVal + "%";
    if (outMkt) outMkt.textContent = mVal + "%";
    if (outGpt) outGpt.textContent = gVal + "%";

    const res = computeDiffusion(iVal, mVal, gVal);
    if (kLag) kLag.textContent = res.arrivalLag + " yrs";
    if (kPen) kPen.textContent = res.pen20 + "%";
    if (kGap) kGap.textContent = res.gapClosure + "%";
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.curve;
      simChart.update("none");
    }
  }

  [inInfra, inMkt, inGpt].forEach((el) => {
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
      if (inInfra) inInfra.value = p.infra;
      if (inMkt) inMkt.value = p.mkt;
      if (inGpt) inGpt.value = p.gpt;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
