(function () {
  "use strict";

  const PALETTE = {
    em950: "#081e19",
    em900: "#0f2f27",
    em800: "#174438",
    em700: "#205c4c",
    em500: "#3a8c76",
    brass600: "#a57d24",
    brass500: "#c49a3a",
    brass400: "#ddb85c",
    coral600: "#b2482a",
    coral500: "#c85a3a",
    slate: "#617069",
    grid: "rgba(8, 30, 25, 0.08)"
  };

  if (typeof Chart !== "undefined") {
    Chart.defaults.font.family = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", sans-serif';
    Chart.defaults.color = "#3a4a43";
  }

  /* ------------------------------------------------------------------------
     Figure 2-1: Lifecycle Cost Structure Split (%)
     ------------------------------------------------------------------------ */
  function initCapexSplitChart() {
    const el = document.getElementById("chartCapexSplit");
    if (!el || typeof Chart === "undefined") return;

    new Chart(el, {
      type: "bar",
      data: {
        labels: ["集中式光伏", "陆上风电", "海上风电", "电化学储能 (4h)", "燃气发电 (CCGT)", "燃煤发电"],
        datasets: [
          {
            label: "初始资本开支 (CAPEX)",
            data: [82, 78, 74, 80, 26, 38],
            backgroundColor: PALETTE.em800,
            borderRadius: 3
          },
          {
            label: "固定与可变运维 (OPEX)",
            data: [18, 22, 26, 20, 14, 17],
            backgroundColor: PALETTE.em500,
            borderRadius: 3
          },
          {
            label: "燃料与碳排放成本",
            data: [0, 0, 0, 0, 60, 45],
            backgroundColor: PALETTE.coral500,
            borderRadius: 3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom", labels: { boxWidth: 12, padding: 14 } },
          tooltip: {
            callbacks: {
              label: (ctx) => ctx.dataset.label + "：" + ctx.parsed.y + "%"
            }
          }
        },
        scales: {
          x: { stacked: true, grid: { display: false } },
          y: {
            stacked: true,
            max: 100,
            title: { display: true, text: "全生命周期成本占比 (%)" },
            grid: { color: PALETTE.grid }
          }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Figure 3-1: Global Core Clean Finance Annual Volume (2018-2026E, $B)
     ------------------------------------------------------------------------ */
  function initMarketGrowthChart() {
    const el = document.getElementById("chartMarketGrowth");
    if (!el || typeof Chart === "undefined") return;

    new Chart(el, {
      type: "bar",
      data: {
        labels: ["2018\n($393B)", "2019\n($582B)", "2020\n($691B)", "2021\n($1,345B)", "2022\n($1,331B)", "2023\n($1,480B)", "2024\n($1,662B)", "2025\n($1,870B)", "2026E\n($2,100B)"],
        datasets: [
          {
            label: "绿色债券 (Green Bonds)",
            data: [171, 258, 297, 582, 512, 588, 645, 725, 795],
            backgroundColor: PALETTE.em900
          },
          {
            label: "绿色信贷与项目融资 (Green Loans)",
            data: [152, 215, 256, 435, 488, 565, 640, 710, 800],
            backgroundColor: PALETTE.em500
          },
          {
            label: "可持续发展挂钩与转型债务 (SLB/Transition)",
            data: [38, 68, 86, 205, 196, 192, 222, 260, 305],
            backgroundColor: PALETTE.brass500
          },
          {
            label: "气候科技 VC / PE",
            data: [32, 41, 52, 123, 135, 135, 155, 175, 200],
            backgroundColor: PALETTE.coral500
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom", labels: { boxWidth: 12, padding: 12 } },
          tooltip: {
            callbacks: {
              label: (ctx) => ctx.dataset.label + "：$" + ctx.parsed.y + "B",
              footer: (items) => "年度合计：$" + items.reduce((a, b) => a + b.parsed.y, 0).toLocaleString() + "B"
            }
          }
        },
        scales: {
          x: { stacked: true, grid: { display: false } },
          y: {
            stacked: true,
            max: 2300,
            title: { display: true, text: "年度融资与发行规模（十亿美元）" },
            grid: { color: PALETTE.grid }
          }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Figure 4-1: Interactive Asymmetric WACC-to-LCOE Simulator
     ------------------------------------------------------------------------ */
  function initLcoeAsymSimulator() {
    const el = document.getElementById("chartLcoeAsym");
    if (!el || typeof Chart === "undefined") return;

    const waccGrid = [4, 6, 8, 10, 12, 14];
    // Exact Table 4-1 anchor curves
    const pvTable = [37.2, 43.7, 50.8, 58.5, 66.6, 75.0];
    const windTable = [37.7, 43.7, 50.2, 57.3, 64.8, 72.6];
    const gasTable = [70.6, 73.7, 77.1, 80.7, 84.5, 88.5];

    function interp(w, arr) {
      const clamped = Math.max(4, Math.min(14, w));
      const idx = (clamped - 4) / 2;
      const lo = Math.floor(idx);
      const hi = Math.min(arr.length - 1, Math.ceil(idx));
      const frac = idx - lo;
      return arr[lo] + (arr[hi] - arr[lo]) * frac;
    }

    const chart = new Chart(el, {
      type: "line",
      data: {
        labels: waccGrid.map((v) => v + "%"),
        datasets: [
          {
            label: "集中式光伏 (高 CAPEX 敏感型)",
            data: pvTable.slice(),
            borderColor: PALETTE.brass500,
            backgroundColor: PALETTE.brass500,
            borderWidth: 3,
            tension: 0.25,
            pointRadius: 5
          },
          {
            label: "陆上风电 (高 CAPEX 敏感型)",
            data: windTable.slice(),
            borderColor: PALETTE.em700,
            backgroundColor: PALETTE.em700,
            borderWidth: 3,
            tension: 0.25,
            pointRadius: 5
          },
          {
            label: "燃气发电 CCGT (燃料主导型)",
            data: gasTable.slice(),
            borderColor: PALETTE.coral500,
            backgroundColor: PALETTE.coral500,
            borderDash: [6, 4],
            borderWidth: 2.8,
            tension: 0.2,
            pointRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "bottom", labels: { boxWidth: 12, padding: 14 } },
          tooltip: {
            callbacks: {
              label: (ctx) => ctx.dataset.label + "：$" + ctx.parsed.y.toFixed(1) + "/MWh"
            }
          }
        },
        scales: {
          x: { title: { display: true, text: "名义加权平均资本成本 WACC (%)" }, grid: { display: false } },
          y: {
            min: 25,
            max: 140,
            title: { display: true, text: "平准化度电成本 LCOE (USD/MWh)" },
            grid: { color: PALETTE.grid }
          }
        }
      }
    });

    const slWacc = document.getElementById("slWacc");
    const slCfd = document.getElementById("slCfd");
    const slCarbon = document.getElementById("slCarbon");

    const outWacc = document.getElementById("outWacc");
    const outCfd = document.getElementById("outCfd");
    const outCarbon = document.getElementById("outCarbon");

    const kpiPv = document.getElementById("kpiPv");
    const kpiWind = document.getElementById("kpiWind");
    const kpiGas = document.getElementById("kpiGas");
    const kpiAdv = document.getElementById("kpiAdv");

    function update() {
      const w = parseFloat(slWacc.value);
      const cfdBps = parseInt(slCfd.value, 10);
      const carbon = parseInt(slCarbon.value, 10);

      outWacc.textContent = w.toFixed(1) + "%";
      outCfd.textContent = cfdBps === 0 ? "0 bps" : "-" + cfdBps + " bps";
      outCarbon.textContent = "$" + carbon + "/tCO₂";

      const effWaccClean = Math.max(4.0, w - cfdBps / 100);
      const carbonAdder = carbon * 0.37; // CCGT ~0.37 tCO2/MWh

      const pv = interp(effWaccClean, pvTable);
      const wind = interp(effWaccClean, windTable);
      const gas = interp(w, gasTable) + carbonAdder;
      const advPct = ((pv - gas) / gas) * 100;

      kpiPv.textContent = "$" + pv.toFixed(1) + "/MWh";
      kpiWind.textContent = "$" + wind.toFixed(1) + "/MWh";
      kpiGas.textContent = "$" + gas.toFixed(1) + "/MWh";
      kpiAdv.textContent = advPct.toFixed(1) + "%";

      chart.data.datasets[0].data = waccGrid.map((x) => Number(interp(Math.max(4, x - cfdBps / 100), pvTable).toFixed(1)));
      chart.data.datasets[1].data = waccGrid.map((x) => Number(interp(Math.max(4, x - cfdBps / 100), windTable).toFixed(1)));
      chart.data.datasets[2].data = gasTable.map((g) => Number((g + carbonAdder).toFixed(1)));
      chart.data.datasets[0].pointRadius = waccGrid.map((x) => (Math.abs(x - w) <= 0.9 ? 8 : 4));
      chart.update("none");
    }

    [slWacc, slCfd, slCarbon].forEach((inp) => {
      if (inp) inp.addEventListener("input", update);
    });

    const presets = { low: 4.0, ae: 6.0, em: 8.0, high: 12.0, extreme: 14.0 };
    document.querySelectorAll(".hh-preset-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const val = presets[this.getAttribute("data-preset")];
        if (val === undefined) return;
        document.querySelectorAll(".hh-preset-btn").forEach((b) => b.classList.remove("is-active"));
        this.classList.add("is-active");
        slWacc.value = val;
        update();
      });
    });

    update();
  }

  /* ------------------------------------------------------------------------
     Figure 6-1: 7-Region Large-Scale Solar PV Nominal WACC Decomposition (%)
     ------------------------------------------------------------------------ */
  function initRegionalWaccChart() {
    const el = document.getElementById("chartRegionalWacc");
    if (!el || typeof Chart === "undefined") return;

    new Chart(el, {
      type: "bar",
      data: {
        labels: [
          "欧洲核心区\n(4.8%)",
          "北美\n(5.6%)",
          "中国\n(5.1%)",
          "印度\n(9.9%)",
          "巴西\n(11.1%)",
          "东南亚新兴\n(10.6%)",
          "撒哈拉以南非洲\n(14.0%)"
        ],
        datasets: [
          {
            label: "无风险基准利率",
            data: [2.8, 3.8, 2.6, 3.8, 3.8, 3.8, 3.8],
            backgroundColor: PALETTE.em900
          },
          {
            label: "主权与国家风险溢价",
            data: [0.4, 0.2, 0.7, 2.4, 3.2, 2.8, 4.6],
            backgroundColor: PALETTE.em700
          },
          {
            label: "汇率错配与对冲成本",
            data: [0.1, 0.0, 0.3, 1.8, 2.2, 1.9, 2.8],
            backgroundColor: PALETTE.brass500
          },
          {
            label: "项目执行与承购信用溢价",
            data: [1.5, 1.6, 1.5, 1.9, 1.9, 2.1, 2.8],
            backgroundColor: PALETTE.coral500
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom", labels: { boxWidth: 12, padding: 12 } },
          tooltip: {
            callbacks: {
              label: (ctx) => ctx.dataset.label + "：" + ctx.parsed.y.toFixed(1) + "%",
              footer: (items) => "区域名义 WACC 合计：" + items.reduce((a, b) => a + b.parsed.y, 0).toFixed(1) + "%"
            }
          }
        },
        scales: {
          x: { stacked: true, grid: { display: false } },
          y: {
            stacked: true,
            max: 16,
            title: { display: true, text: "名义加权平均资本成本 WACC (%)" },
            grid: { color: PALETTE.grid }
          }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Figure 8-1: 2025-2050 Clean Economic Convergence Scenarios (AE = 100)
     ------------------------------------------------------------------------ */
  function initConvergence2050Chart() {
    const el = document.getElementById("chartConvergence2050");
    if (!el || typeof Chart === "undefined") return;

    const years = ["2025", "2030", "2035", "2040", "2045", "2050"];
    new Chart(el, {
      type: "line",
      data: {
        labels: years,
        datasets: [
          {
            label: "发达经济体清洁经济生产率基准 (=100)",
            data: [100, 100, 100, 100, 100, 100],
            borderColor: PALETTE.slate,
            borderDash: [4, 4],
            borderWidth: 1.8,
            pointRadius: 0
          },
          {
            label: "情景一：高效率清洁金融与国际协同（加速趋同 · 81.8）",
            data: [34.0, 49.5, 62.0, 71.2, 77.6, 81.8],
            borderColor: PALETTE.em800,
            backgroundColor: "rgba(23, 68, 56, 0.14)",
            borderWidth: 3.2,
            fill: "+2",
            tension: 0.3,
            pointRadius: 5
          },
          {
            label: "情景二：基准转型与渐进金融改革（温和趋同 · 61.5）",
            data: [34.0, 41.2, 47.8, 53.5, 58.0, 61.5],
            borderColor: PALETTE.brass500,
            borderWidth: 2.6,
            tension: 0.25,
            pointRadius: 4
          },
          {
            label: "情景三：高资本成本鸿沟与金融碎片化（绿色分化 · 35.6）",
            data: [34.0, 34.4, 34.8, 35.1, 35.4, 35.6],
            borderColor: PALETTE.coral500,
            borderDash: [6, 4],
            borderWidth: 2.6,
            tension: 0.2,
            pointRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "bottom", labels: { boxWidth: 12, padding: 12, font: { size: 11.5 } } },
          tooltip: {
            callbacks: {
              label: (ctx) => ctx.dataset.label.split("（")[0] + "：" + ctx.parsed.y.toFixed(1)
            }
          }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            min: 25,
            max: 108,
            title: { display: true, text: "发展中经济体相对清洁经济指数（发达=100）" },
            grid: { color: PALETTE.grid }
          }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Sticky TOC Active Section Highlight & Copy Citation
     ------------------------------------------------------------------------ */
  function initInteractions() {
    const tocLinks = Array.from(document.querySelectorAll(".hh-toc a"));
    const sections = tocLinks
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = "#" + entry.target.id;
              tocLinks.forEach((link) => {
                link.classList.toggle("is-active", link.getAttribute("href") === id);
              });
            }
          });
        },
        { rootMargin: "-18% 0px -68% 0px", threshold: 0 }
      );
      sections.forEach((sec) => obs.observe(sec));
    }

    const copyBtn = document.getElementById("copyCiteBtn");
    const citeText = document.getElementById("citeText");
    if (copyBtn && citeText) {
      copyBtn.addEventListener("click", function () {
        const fullCite = citeText.textContent.trim() + " " + window.location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(fullCite).then(() => {
            copyBtn.textContent = "已复制引用格式 ✓";
            setTimeout(() => {
              copyBtn.textContent = "复制标准引用格式";
            }, 2200);
          });
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initCapexSplitChart();
    initMarketGrowthChart();
    initLcoeAsymSimulator();
    initRegionalWaccChart();
    initConvergence2050Chart();
    initInteractions();
  });
})();
