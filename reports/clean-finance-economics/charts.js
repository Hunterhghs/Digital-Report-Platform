/* ===========================================================================
   Report 2026-162: Clean Finance Economics
   Figure 1: Global Sustainable Finance & Green Debt Market Tiers ($ Trillions)
   Figure 2: Lanteri–Rampini Financing Constraints & Orderly Reallocation Model
   =========================================================================== */

(function () {
  "use strict";

  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const C = {
    forest: "#14532d",
    emeraldLight: "#4ade80",
    gold: "#ca8a04",
    goldLight: "#facc15",
    slate: "#64748b",
    gridLight: "rgba(11, 31, 18, 0.08)",
    gridDark: "rgba(255, 255, 255, 0.09)"
  };

  /* 1. Reading progress hairline & scroll-spy */
  const progressBar = document.getElementById("cfe-progress-bar");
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

  /* 2. Figure 1 — Global Sustainable Finance & Green Debt Market Tiers ($ Trillions) */
  const ctxMkt = document.getElementById("chart-cfe-markets");
  if (ctxMkt) {
    new Chart(ctxMkt, {
      type: "bar",
      data: {
        labels: [
          "Sustainable Finance Market (2026 Proj.)",
          "Sustainable Finance Market (2025 Est.)",
          "Cumulative Aligned GSS+ Debt (May 2026)",
          "Cumulative Global Green Bonds (Jul 2026)",
          "Annual Direct Climate Finance (2025 Est.)",
          "Annual Aligned GSS+ Issuance (2025)"
        ],
        datasets: [
          {
            label: "USD Trillions",
            data: [15.0, 13.0, 7.0, 4.0, 2.1, 1.0],
            backgroundColor: [
              "rgba(20, 83, 45, 0.92)",
              "rgba(20, 83, 45, 0.78)",
              "rgba(202, 138, 4, 0.85)",
              "rgba(202, 138, 4, 0.72)",
              "rgba(100, 116, 139, 0.78)",
              "rgba(100, 116, 139, 0.64)"
            ],
            borderColor: [C.forest, C.forest, C.gold, C.gold, C.slate, C.slate],
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.64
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
            backgroundColor: "#0b1f12",
            titleFont: { family: FONT, size: 12, weight: "600" },
            bodyFont: { family: MONO, size: 11.5 },
            padding: 10,
            callbacks: {
              label: (ctx) => ` $${ctx.parsed.x.toFixed(1)} Trillion`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 16.5,
            grid: { color: C.gridLight },
            ticks: {
              color: "#5d7a67",
              font: { family: MONO, size: 11 },
              callback: (v) => "$" + v + "T"
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#2e4d38", font: { size: 11, weight: "600" } }
          }
        }
      }
    });
  }

  /* 3. Figure 2 — Lanteri–Rampini Financing Constraints & Orderly Reallocation Simulator */
  const ctxSim = document.getElementById("chart-cfe-sim");
  const inColl = document.getElementById("in-coll");
  const inBank = document.getElementById("in-bank");
  const inNgfs = document.getElementById("in-ngfs");
  const outColl = document.getElementById("out-coll");
  const outBank = document.getElementById("out-bank");
  const outNgfs = document.getElementById("out-ngfs");

  const kShare = document.getElementById("k-share");
  const kSpread = document.getElementById("k-spread");
  const kRisk = document.getElementById("k-risk");
  const kRegime = document.getElementById("k-regime");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const YEARS = ["2026", "2028", "2030", "2032", "2034", "2036", "2038", "2040"];
  // Credit-constrained dirty-capital baseline stalling near 34% clean stock share
  const BASELINE_DIRTY = [18, 21, 24, 27, 29, 31, 33, 34];

  const PRESETS = {
    locked: { coll: 25, bank: 25, ngfs: 25 },
    disorderly: { coll: 55, bank: 55, ngfs: 50 },
    orderly: { coll: 88, bank: 85, ngfs: 90 }
  };

  function computeCleanFinance(collPct, bankPct, ngfsPct) {
    const c = collPct / 100;
    const b = bankPct / 100;
    const n = ngfsPct / 100;

    const idx = 0.42 * c + 0.30 * b + 0.28 * n;

    // 2040 clean capital-stock share among financially constrained firms (%)
    const share2040 = Math.round(28 + 64 * Math.pow(idx, 1.05));

    const curve = YEARS.map((_, i) => {
      const t = i / (YEARS.length - 1);
      const val = 18 + (share2040 - 18) * Math.pow(t, 1.15);
      return Math.round(val);
    });

    // Effective financing spread advantage (bps) from greenium, green banks & collateralizability
    const spreadBps = Math.round(20 + 260 * (0.45 * c + 0.35 * b + 0.20 * n));

    let risk = "Severe (Hot House)";
    if (n >= 0.75 && idx >= 0.72) risk = "Low (Orderly)";
    else if (n >= 0.50) risk = "Moderate (Disorderly)";
    else if (n >= 0.35) risk = "Elevated (Delayed)";

    let regime = "Dirty-Capital Lock-In";
    if (share2040 >= 78) regime = "Orderly Convergence";
    else if (share2040 >= 58) regime = "Catalytic Reallocation";
    else if (share2040 >= 42) regime = "Fragmented Pricing";

    return { curve, share2040, spreadBps, risk, regime };
  }

  let simChart = null;
  if (ctxSim) {
    const init = computeCleanFinance(55, 55, 50);
    simChart = new Chart(ctxSim, {
      type: "line",
      data: {
        labels: YEARS,
        datasets: [
          {
            label: "Active Clean Finance System (% Clean Capital Stock)",
            data: init.curve,
            borderColor: C.emeraldLight,
            backgroundColor: "rgba(74, 222, 128, 0.16)",
            borderWidth: 2.6,
            pointRadius: 3.5,
            pointBackgroundColor: C.emeraldLight,
            tension: 0.3,
            fill: true
          },
          {
            label: "Credit-Constrained Dirty-Capital Baseline (~34% Stall)",
            data: BASELINE_DIRTY,
            borderColor: C.goldLight,
            borderDash: [5, 5],
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.25,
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
            backgroundColor: "#06140b",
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
    if (!inColl || !inBank || !inNgfs) return;
    const cVal = Number(inColl.value);
    const bVal = Number(inBank.value);
    const nVal = Number(inNgfs.value);

    if (outColl) outColl.textContent = cVal + "%";
    if (outBank) outBank.textContent = bVal + "%";
    if (outNgfs) outNgfs.textContent = nVal + "%";

    const res = computeCleanFinance(cVal, bVal, nVal);
    if (kShare) kShare.textContent = res.share2040 + "%";
    if (kSpread) kSpread.textContent = "−" + res.spreadBps + " bps";
    if (kRisk) kRisk.textContent = res.risk;
    if (kRegime) kRegime.textContent = res.regime;

    if (simChart) {
      simChart.data.datasets[0].data = res.curve;
      simChart.update("none");
    }
  }

  [inColl, inBank, inNgfs].forEach((el) => {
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
      if (inColl) inColl.value = p.coll;
      if (inBank) inBank.value = p.bank;
      if (inNgfs) inNgfs.value = p.ngfs;
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      updateSim();
    });
  });

  updateSim();
})();
