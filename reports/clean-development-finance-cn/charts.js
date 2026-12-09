(function () {
  "use strict";

  const PALETTE = {
    plum950: "#180915",
    plum900: "#261022",
    plum800: "#391833",
    plum700: "#512248",
    plum500: "#7d3a70",
    gold500: "#c89446",
    gold400: "#ddb068",
    gold200: "#f0d9b1",
    jade700: "#155c52",
    jade600: "#1d786b",
    jade400: "#3da394",
    crimson: "#9e3247",
    slate: "#6c5e72",
    grid: "rgba(38, 16, 34, 0.08)"
  };

  if (typeof Chart !== "undefined") {
    Chart.defaults.font.family = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", sans-serif';
    Chart.defaults.color = "#433748";
  }

  /* ------------------------------------------------------------------------
     Figure 2-1: Regional Nominal WACC 4-Layer Stacked Breakdown (%)
     ------------------------------------------------------------------------ */
  function initWaccChart() {
    const el = document.getElementById("chartWacc");
    if (!el || typeof Chart === "undefined") return;

    new Chart(el, {
      type: "bar",
      data: {
        labels: [
          "欧美发达经济体\n(4.8%)",
          "中国\n(4.8%)",
          "东南亚\n(8.8%)",
          "印度与南亚\n(10.2%)",
          "拉丁美洲\n(12.0%)",
          "撒哈拉以南非洲\n(16.4%)"
        ],
        datasets: [
          {
            label: "无风险基准利率",
            data: [3.6, 2.8, 3.7, 4.1, 4.4, 4.8],
            backgroundColor: PALETTE.plum900,
            borderRadius: 3
          },
          {
            label: "主权与国家风险溢价",
            data: [0.4, 0.8, 2.0, 2.4, 3.3, 5.2],
            backgroundColor: PALETTE.crimson,
            borderRadius: 3
          },
          {
            label: "汇率与宏观波动溢价",
            data: [0.2, 0.4, 1.4, 1.8, 2.2, 3.6],
            backgroundColor: PALETTE.gold500,
            borderRadius: 3
          },
          {
            label: "项目执行与消纳风险溢价",
            data: [0.6, 0.8, 1.7, 1.9, 2.1, 2.8],
            backgroundColor: PALETTE.jade600,
            borderRadius: 3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: { boxWidth: 12, padding: 14, font: { size: 12 } }
          },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                return ctx.dataset.label + "：" + ctx.parsed.y.toFixed(1) + "%";
              },
              footer: function (items) {
                const sum = items.reduce((acc, it) => acc + it.parsed.y, 0);
                return "区域名义 WACC 合计：" + sum.toFixed(1) + "%";
              }
            }
          }
        },
        scales: {
          x: { stacked: true, grid: { display: false } },
          y: {
            stacked: true,
            max: 18,
            title: { display: true, text: "名义资本成本 WACC (%)" },
            grid: { color: PALETTE.grid }
          }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Figure 3-1: Blended Finance 4-Tranche Capital Waterfall
     ------------------------------------------------------------------------ */
  function initWaterfallChart() {
    const el = document.getElementById("chartWaterfall");
    if (!el || typeof Chart === "undefined") return;

    const meta = [
      { returnRange: "0%–2%", role: "吸收前 12% 首损与项目准备成本（气候基金/赠款）" },
      { returnRange: "3%–5%", role: "多边部分风险担保与主权防火墙（MDBs/NDBs）" },
      { returnRange: "6%–9%", role: "建设期耐心股权与夹层过渡（DFIs/转型基金）" },
      { returnRange: "5%–7%", role: "投资级 BBB- 及以上，利率压降 300–550 bps（商业银行/险资）" }
    ];

    new Chart(el, {
      type: "bar",
      data: {
        labels: [
          "1. 第一损失 / 优惠赠款层 (12%)",
          "2. 多边次级债 / PRG (18%)",
          "3. 夹层资本 / 转型基金 (20%)",
          "4. 优先商业贷款与绿债 (50%)"
        ],
        datasets: [
          {
            label: "资本结构占比 (%)",
            data: [12, 18, 20, 50],
            backgroundColor: [
              PALETTE.crimson,
              PALETTE.gold500,
              PALETTE.plum700,
              PALETTE.jade600
            ],
            borderRadius: 6,
            barThickness: 36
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
              label: function (ctx) {
                const m = meta[ctx.dataIndex];
                return [
                  "资本结构占比：" + ctx.parsed.x + "%",
                  "目标年化回报：" + m.returnRange,
                  "核心功能：" + m.role
                ];
              }
            }
          }
        },
        scales: {
          x: {
            max: 60,
            title: { display: true, text: "占总资本结构比重 (%)" },
            grid: { color: PALETTE.grid }
          },
          y: { grid: { display: false } }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Figure 5-1: 2026-2035 Sectoral Annual Investment Demand ($B)
     ------------------------------------------------------------------------ */
  function initSectorDemandChart() {
    const el = document.getElementById("chartSectorDemand");
    if (!el || typeof Chart === "undefined") return;

    new Chart(el, {
      type: "bar",
      data: {
        labels: ["2026 ($665B)", "2028 ($980B)", "2030 ($1,390B)", "2032 ($1,815B)", "2035 ($2,300B)"],
        datasets: [
          { label: "清洁发电", data: [225, 310, 410, 500, 590], backgroundColor: PALETTE.plum900 },
          { label: "智能电网与储能", data: [115, 175, 240, 315, 390], backgroundColor: PALETTE.plum500 },
          { label: "清洁交通与电动化", data: [120, 185, 270, 365, 460], backgroundColor: PALETTE.gold500 },
          { label: "低碳工业", data: [95, 150, 220, 320, 420], backgroundColor: PALETTE.crimson },
          { label: "水资源与气候韧性", data: [75, 110, 155, 205, 265], backgroundColor: PALETTE.jade600 },
          { label: "制冷与农业冷链", data: [23, 32, 55, 70, 110], backgroundColor: PALETTE.jade400 },
          { label: "清洁烹饪", data: [12, 18, 40, 40, 65], backgroundColor: PALETTE.gold400 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: { boxWidth: 12, padding: 12, font: { size: 12 } }
          },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                return ctx.dataset.label + "：$" + ctx.parsed.y + "B";
              },
              footer: function (items) {
                const sum = items.reduce((a, b) => a + b.parsed.y, 0);
                return "当年七大领域合计：$" + sum.toLocaleString() + "B";
              }
            }
          }
        },
        scales: {
          x: { stacked: true, grid: { display: false } },
          y: {
            stacked: true,
            max: 2500,
            title: { display: true, text: "年度清洁投资需求（十亿美元）" },
            grid: { color: PALETTE.grid }
          }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Figure 7-1: Interactive WACC-to-LCOE & Bankable Pipeline Simulator
     ------------------------------------------------------------------------ */
  function initWaccSimulator() {
    const el = document.getElementById("chartWaccSim");
    if (!el || typeof Chart === "undefined") return;

    const waccGrid = [15, 13, 11, 9, 7, 5, 3];
    const baseLcoe = [118, 102, 87, 74, 62, 51, 42];
    const basePipe = [180, 260, 390, 580, 860, 1240, 1680];

    function calcLcoe(rPct, capex, years) {
      const r = rPct / 100;
      const crf = (r * Math.pow(1 + r, years)) / (Math.pow(1 + r, years) - 1);
      const opexFixed = 24;
      const opexVar = 4.2;
      const eAnnual = 1750; // kWh/kW/yr solar+storage effective yield
      return ((capex * crf + opexFixed) / eAnnual) * 1000 + opexVar;
    }

    function calcPipeline(rPct) {
      // Smooth exponential calibration matching report anchors:
      // 15%->180B, 13%->260B, 11%->390B, 9%->580B, 7%->860B, 5%->1240B, 3%->1680B
      return Math.round(2820 * Math.exp(-0.182 * rPct));
    }

    function calcLeverage(rPct) {
      // 11.8% -> ~1.4x, 9.1% -> ~2.6x, 6.8% -> ~4.1x
      const lev = 1.0 + Math.max(0, (13.8 - rPct) * 0.445);
      return Math.min(5.2, Math.max(1.1, lev));
    }

    function calcGdpBoost(rPct) {
      // 11.8% -> +0.18pp, 9.1% -> +0.52pp, 6.8% -> +0.95pp
      const boost = 0.14 + Math.max(0, (12.2 - rPct) * 0.15);
      return Math.min(1.35, Math.max(0.12, boost));
    }

    const simChart = new Chart(el, {
      type: "line",
      data: {
        labels: waccGrid.map((v) => v + "%"),
        datasets: [
          {
            label: "平准化度电成本 LCOE ($/MWh)",
            data: baseLcoe.slice(),
            borderColor: PALETTE.plum800,
            backgroundColor: "rgba(57, 24, 51, 0.12)",
            yAxisID: "yLcoe",
            tension: 0.32,
            borderWidth: 3,
            pointRadius: 5,
            pointBackgroundColor: PALETTE.plum900
          },
          {
            label: "可融资年度项目管线 ($B)",
            data: basePipe.slice(),
            borderColor: PALETTE.jade600,
            backgroundColor: "rgba(29, 120, 107, 0.14)",
            fill: true,
            yAxisID: "yPipe",
            tension: 0.34,
            borderWidth: 3,
            pointRadius: 5,
            pointBackgroundColor: PALETTE.jade700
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
            labels: { boxWidth: 12, padding: 14 }
          }
        },
        scales: {
          x: {
            title: { display: true, text: "项目名义资本成本 WACC（由高向低压缩）" },
            grid: { display: false }
          },
          yLcoe: {
            type: "linear",
            position: "left",
            min: 20,
            max: 150,
            title: { display: true, text: "LCOE ($/MWh)" },
            grid: { color: PALETTE.grid }
          },
          yPipe: {
            type: "linear",
            position: "right",
            min: 0,
            max: 1900,
            title: { display: true, text: "可融资年度管线 ($B)" },
            grid: { drawOnChartArea: false }
          }
        }
      }
    });

    const inWacc = document.getElementById("simWacc");
    const inCapex = document.getElementById("simCapex");
    const inLife = document.getElementById("simLife");
    const inPublic = document.getElementById("simPublic");

    const outWacc = document.getElementById("outWacc");
    const outCapex = document.getElementById("outCapex");
    const outLife = document.getElementById("outLife");
    const outPublic = document.getElementById("outPublic");

    const kpiLcoe = document.getElementById("kpiLcoe");
    const kpiPipeline = document.getElementById("kpiPipeline");
    const kpiPrivate = document.getElementById("kpiPrivate");
    const kpiGdp = document.getElementById("kpiGdp");

    function updateSim() {
      const w = parseFloat(inWacc.value);
      const c = parseFloat(inCapex.value);
      const n = parseInt(inLife.value, 10);
      const p = parseFloat(inPublic.value);

      outWacc.textContent = w.toFixed(1) + "%";
      outCapex.textContent = "$" + c.toLocaleString() + "/kW";
      outLife.textContent = n + " 年";
      outPublic.textContent = "$" + p + "B/年";

      const lcoe = calcLcoe(w, c, n);
      const pipe = calcPipeline(w);
      const lev = calcLeverage(w);
      const privT = (p * lev) / 1000;
      const gdp = calcGdpBoost(w);

      kpiLcoe.textContent = "$" + lcoe.toFixed(1) + "/MWh";
      kpiPipeline.textContent = "$" + pipe.toLocaleString() + "B";
      kpiPrivate.textContent = "$" + privT.toFixed(2) + "T (" + lev.toFixed(1) + "x)";
      kpiGdp.textContent = "+" + gdp.toFixed(2) + "pp";

      // Update curve dynamically for CAPEX & lifetime
      simChart.data.datasets[0].data = waccGrid.map((r) => Number(calcLcoe(r, c, n).toFixed(1)));
      simChart.data.datasets[0].pointRadius = waccGrid.map((r) => (Math.abs(r - w) <= 1.0 ? 8 : 4));
      simChart.data.datasets[0].pointBackgroundColor = waccGrid.map((r) =>
        Math.abs(r - w) <= 1.0 ? PALETTE.gold500 : PALETTE.plum900
      );
      simChart.update("none");
    }

    [inWacc, inCapex, inLife, inPublic].forEach((inp) => {
      if (inp) inp.addEventListener("input", updateSim);
    });

    const presets = {
      bau: { w: 11.8, c: 1150, n: 25, p: 320 },
      gradual: { w: 9.1, c: 1150, n: 25, p: 400 },
      accelerated: { w: 6.8, c: 1150, n: 25, p: 460 },
      ssa: { w: 15.0, c: 1250, n: 20, p: 240 }
    };

    document.querySelectorAll(".hh-preset-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const key = this.getAttribute("data-preset");
        const cfg = presets[key];
        if (!cfg) return;
        document.querySelectorAll(".hh-preset-btn").forEach((b) => b.classList.remove("is-active"));
        this.classList.add("is-active");
        inWacc.value = cfg.w;
        inCapex.value = cfg.c;
        inLife.value = cfg.n;
        inPublic.value = cfg.p;
        updateSim();
      });
    });

    updateSim();
  }

  /* ------------------------------------------------------------------------
     Figure 9-1: 2026-2035 Capital Mobilization & Leverage Multiple (1.2x -> 4.1x)
     ------------------------------------------------------------------------ */
  function initMobilizationChart() {
    const el = document.getElementById("chartMobilization");
    if (!el || typeof Chart === "undefined") return;

    const years = ["2026", "2027", "2028", "2029", "2030", "2031", "2032", "2033", "2034", "2035"];
    const publicCap = [302, 335, 377, 405, 421, 435, 454, 460, 468, 470];
    const leverage = [1.2, 1.4, 1.6, 1.9, 2.3, 2.7, 3.0, 3.4, 3.7, 4.1];
    const privateCap = publicCap.map((p, i) => Math.round(p * leverage[i]));

    new Chart(el, {
      type: "bar",
      data: {
        labels: years,
        datasets: [
          {
            type: "bar",
            label: "公共与多边催化资本 ($B)",
            data: publicCap,
            backgroundColor: PALETTE.plum800,
            stack: "cap",
            yAxisID: "yCap",
            borderRadius: 3
          },
          {
            type: "bar",
            label: "撬动私人与商业资本 ($B)",
            data: privateCap,
            backgroundColor: PALETTE.jade600,
            stack: "cap",
            yAxisID: "yCap",
            borderRadius: 3
          },
          {
            type: "line",
            label: "私人 / 公共资本撬动倍数 (x)",
            data: leverage,
            borderColor: PALETTE.gold500,
            backgroundColor: PALETTE.gold500,
            yAxisID: "yLev",
            borderWidth: 3,
            pointRadius: 5,
            tension: 0.25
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
            labels: { boxWidth: 12, padding: 14 }
          },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                if (ctx.dataset.yAxisID === "yLev") {
                  return ctx.dataset.label + "：" + ctx.parsed.y.toFixed(1) + "x";
                }
                return ctx.dataset.label + "：$" + ctx.parsed.y.toLocaleString() + "B";
              }
            }
          }
        },
        scales: {
          x: { stacked: true, grid: { display: false } },
          yCap: {
            stacked: true,
            position: "left",
            max: 2600,
            title: { display: true, text: "年度资本动员规模（十亿美元）" },
            grid: { color: PALETTE.grid }
          },
          yLev: {
            position: "right",
            min: 0,
            max: 5,
            title: { display: true, text: "撬动倍数 (x)" },
            grid: { drawOnChartArea: false }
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
    initWaccChart();
    initWaterfallChart();
    initSectorDemandChart();
    initWaccSimulator();
    initMobilizationChart();
    initInteractions();
  });
})();
