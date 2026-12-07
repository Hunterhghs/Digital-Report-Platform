/* ===========================================================================
   Charts & DPI Unit-Economics Simulator — Report 2026-187
   Open-Protocol Digital Public Infrastructure as a Clean Finance Rail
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

  /* --- 2. Figure 1: 24-Month Servicing Cost Stack per $300 Clean-Tech Micro-Lease --- */
  const fig1Canvas = document.getElementById("fig1-unit");
  if (fig1Canvas) {
    new Chart(fig1Canvas, {
      type: "bar",
      data: {
        labels: [
          "Traditional Branch\nMicrofinance ($126)",
          "Closed Mobile-Money\nPAYGo ($68)",
          "Open-Protocol DPI +\nUtility On-Bill ($24)"
        ],
        datasets: [
          {
            label: "Onboarding & KYC",
            data: [22, 10, 1.5],
            backgroundColor: "#1e3a8a",
            borderRadius: 4
          },
          {
            label: "24-Mo Payment Collection",
            data: [38, 19, 3.5],
            backgroundColor: "#1d4ed8",
            borderRadius: 4
          },
          {
            label: "Field / dMRV Verification",
            data: [24, 11, 3.0],
            backgroundColor: "#0891b2",
            borderRadius: 4
          },
          {
            label: "Credit Loss & Lockout Risk",
            data: [42, 28, 16.0],
            backgroundColor: "#059669",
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
            labels: { font: { family: fontSans, size: 11 }, color: "#334155", boxWidth: 12 }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => " " + ctx.dataset.label + ": $" + Number(ctx.raw).toFixed(2)
            }
          }
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            ticks: { font: { family: fontSans, size: 11, weight: "600" }, color: "#0f172a" }
          },
          y: {
            stacked: true,
            beginAtZero: true,
            max: 140,
            grid: { color: "rgba(15, 23, 42, 0.07)" },
            ticks: {
              font: { family: fontMono, size: 10 },
              color: "#64748b",
              callback: (v) => "$" + v
            }
          }
        }
      }
    });
  }

  /* --- 3. Figure 2: Interactive DPI Clean-Finance Unit-Economics Simulator --- */
  const fig2Canvas = document.getElementById("fig2-rail");
  if (!fig2Canvas) return;

  const PRESETS = {
    solar: { ticket: 250, ekyc: 90, pay: 90, dmrv: 85 },
    ecook: { ticket: 180, ekyc: 95, pay: 95, dmrv: 90 },
    caas: { ticket: 450, ekyc: 85, pay: 90, dmrv: 90 }
  };

  const slTicket = document.getElementById("sl-ticket");
  const slEkyc = document.getElementById("sl-ekyc");
  const slPay = document.getElementById("sl-pay");
  const slDmrv = document.getElementById("sl-dmrv");

  const outTicket = document.getElementById("out-ticket");
  const outEkyc = document.getElementById("out-ekyc");
  const outPay = document.getElementById("out-pay");
  const outDmrv = document.getElementById("out-dmrv");

  const kpiApr = document.getElementById("kpi-apr");
  const kpiCut = document.getElementById("kpi-cut");
  const kpiMonthly = document.getElementById("kpi-monthly");
  const kpiRbf = document.getElementById("kpi-rbf");
  const presetBtns = Array.from(document.querySelectorAll(".hh-preset"));

  const railChart = new Chart(fig2Canvas, {
    type: "bar",
    data: {
      labels: [
        "Traditional MFI\n(Branch Cash)",
        "DPI + Utility On-Bill\n(Configured)"
      ],
      datasets: [
        {
          label: "KYC & Collection Friction ($)",
          data: [],
          backgroundColor: "#3b82f6",
          borderRadius: 5
        },
        {
          label: "Verification & Credit Risk ($)",
          data: [],
          backgroundColor: "#34d399",
          borderRadius: 5
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "top",
          labels: { color: "#e2e8f0", font: { family: fontSans, size: 11 }, boxWidth: 12 }
        },
        tooltip: {
          callbacks: {
            label: (ctx) => " " + ctx.dataset.label + ": $" + Number(ctx.raw).toFixed(1)
          }
        }
      },
      scales: {
        x: {
          stacked: true,
          grid: { display: false },
          ticks: { color: "#cbd5e1", font: { family: fontSans, size: 11 } }
        },
        y: {
          stacked: true,
          beginAtZero: true,
          grid: { color: "rgba(255, 255, 255, 0.08)" },
          ticks: {
            color: "#cbd5e1",
            font: { family: fontMono, size: 10 },
            callback: (v) => "$" + v
          }
        }
      }
    }
  });

  function updateRailSim() {
    const ticket = parseFloat(slTicket.value);
    const ekyc = parseFloat(slEkyc.value) / 100;
    const pay = parseFloat(slPay.value) / 100;
    const dmrv = parseFloat(slDmrv.value) / 100;

    outTicket.textContent = "$" + ticket;
    outEkyc.textContent = Math.round(ekyc * 100) + "%";
    outPay.textContent = Math.round(pay * 100) + "%";
    outDmrv.textContent = Math.round(dmrv * 100) + "%";

    // Traditional MFI 24-month costs for given ticket
    const mfiKycPay = 22 + 38; // Fixed onboarding + 24 branch/agent payments ($60)
    const mfiVerRisk = 24 + ticket * 0.14;
    const mfiTotal = mfiKycPay + mfiVerRisk;

    // DPI-enabled 24-month costs
    const dpiKyc = 22 * (1 - 0.93 * ekyc);
    const dpiPay = 38 * (1 - 0.91 * pay);
    const dpiVer = 24 * (1 - 0.88 * dmrv);
    const dpiRisk = ticket * (0.14 - 0.085 * (0.5 * pay + 0.5 * dmrv));
    const dpiTotal = dpiKyc + dpiPay + dpiVer + dpiRisk;

    const cutPct = Math.round(((mfiTotal - dpiTotal) / mfiTotal) * 100);
    // Verified smart-meter dMRV carbon/RBF subsidy offset over 24 months
    const rbfOffset = Math.round(dmrv * (22 + ticket * 0.08));

    // Effective borrower APR (base wholesale funding 8.5% + net servicing/risk spread)
    const netSpread = Math.max(2.5, ((dpiTotal - rbfOffset * 0.4) / ticket) * 50);
    const effApr = Math.max(9.5, Math.min(36, 8.5 + netSpread));

    const netPrincipal = Math.max(40, ticket - rbfOffset * 0.5);
    const monthlyPmt = (netPrincipal * (1 + (effApr / 100) * 1.1)) / 24;

    kpiApr.textContent = effApr.toFixed(1) + "%";
    kpiCut.textContent = "-" + cutPct + "%";
    kpiMonthly.textContent = "$" + monthlyPmt.toFixed(2) + "/mo";
    kpiRbf.textContent = "$" + rbfOffset;

    railChart.data.datasets[0].data = [Number(mfiKycPay.toFixed(1)), Number((dpiKyc + dpiPay).toFixed(1))];
    railChart.data.datasets[1].data = [Number(mfiVerRisk.toFixed(1)), Number((dpiVer + dpiRisk).toFixed(1))];
    railChart.update();
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
      const p = PRESETS[btn.dataset.preset];
      if (p) {
        slTicket.value = String(p.ticket);
        slEkyc.value = String(p.ekyc);
        slPay.value = String(p.pay);
        slDmrv.value = String(p.dmrv);
      }
      updateRailSim();
    });
  });

  [slTicket, slEkyc, slPay, slDmrv].forEach((el) => {
    el.addEventListener("input", () => {
      presetBtns.forEach((b) => b.classList.remove("is-on"));
      updateRailSim();
    });
  });

  updateRailSim();
})();
