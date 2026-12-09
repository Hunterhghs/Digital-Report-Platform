/* ==========================================================================
   H Heuristics Digital Report 2026-197
   清洁发展经济学 (Clean Development Economics — Chinese Edition)
   Interactive Charts (Chart.js), CDEI 5-Dimension Simulator, TOC Spy & Copy Cite
   Palette: Deep Venetian Crimson (#3c121b / #742636), Warm Sand-Gold (#c29342),
            Cerulean Slate-Teal (#1a657a), Neutral Slate (#7b7174)
   ========================================================================== */

(function () {
  "use strict";

  const PALETTE = {
    claretDark: "#3c121b",
    claret: "#742636",
    claretSoft: "rgba(116, 38, 54, 0.16)",
    gold: "#c29342",
    goldDark: "#9f7328",
    goldSoft: "rgba(194, 147, 66, 0.22)",
    teal: "#1a657a",
    tealBright: "#26829b",
    tealSoft: "rgba(26, 101, 122, 0.16)",
    slate: "#756a6d",
    slateSoft: "rgba(117, 106, 109, 0.15)",
    grid: "rgba(60, 18, 27, 0.08)",
    ink: "#1e1618"
  };

  function initCharts() {
    if (typeof window.Chart === "undefined") return;

    Chart.defaults.font.family =
      '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", sans-serif';
    Chart.defaults.color = "#48383c";

    /* ----------------------------------------------------------------------
       Fig 1: 2026–2075 传统高碳路径 vs 清洁发展协同路径（产出与碳强双轴）
       ---------------------------------------------------------------------- */
    const ctx1 = document.getElementById("chart-fig1");
    if (ctx1) {
      new Chart(ctx1, {
        type: "line",
        data: {
          labels: ["2026", "2035", "2045", "2055", "2065", "2075"],
          datasets: [
            {
              label: "清洁协同路径 · 实际产出指数（左轴）",
              data: [100, 148, 218, 305, 398, 490],
              borderColor: PALETTE.teal,
              backgroundColor: PALETTE.tealSoft,
              borderWidth: 3,
              pointRadius: 4,
              tension: 0.32,
              yAxisID: "y"
            },
            {
              label: "传统高碳路径 · 实际产出指数（左轴）",
              data: [100, 138, 174, 206, 232, 255],
              borderColor: PALETTE.claret,
              backgroundColor: PALETTE.claretSoft,
              borderWidth: 2.5,
              borderDash: [6, 4],
              pointRadius: 3.5,
              tension: 0.3,
              yAxisID: "y"
            },
            {
              label: "清洁协同路径 · 单位 GDP 碳强（右轴）",
              data: [100, 68, 38, 18, 8, 5.5],
              borderColor: PALETTE.gold,
              backgroundColor: PALETTE.goldSoft,
              borderWidth: 2.6,
              pointRadius: 3.5,
              tension: 0.32,
              yAxisID: "y1"
            },
            {
              label: "传统高碳路径 · 单位 GDP 碳强（右轴）",
              data: [100, 88, 76, 66, 57, 50],
              borderColor: PALETTE.slate,
              borderWidth: 2,
              borderDash: [3, 4],
              pointRadius: 3,
              tension: 0.25,
              yAxisID: "y1"
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 14, padding: 14, font: { size: 12 } } },
            tooltip: {
              callbacks: {
                label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y}`
              }
            }
          },
          scales: {
            x: { grid: { display: false } },
            y: {
              type: "linear",
              position: "left",
              title: { display: true, text: "实际产出指数 (2026=100)", color: PALETTE.teal },
              min: 0,
              max: 550,
              grid: { color: PALETTE.grid }
            },
            y1: {
              type: "linear",
              position: "right",
              title: { display: true, text: "单位 GDP 碳强度 (2026=100)", color: PALETTE.goldDark },
              min: 0,
              max: 115,
              grid: { drawOnChartArea: false }
            }
          }
        }
      });
    }

    /* ----------------------------------------------------------------------
       Fig 2: 2015–2040 主要清洁电力与储能 LCOE/LCOS vs 煤电基准
       ---------------------------------------------------------------------- */
    const ctx2 = document.getElementById("chart-fig2");
    if (ctx2) {
      new Chart(ctx2, {
        type: "line",
        data: {
          labels: ["2015", "2018", "2021", "2024", "2026", "2030E", "2035E", "2040E"],
          datasets: [
            {
              label: "公用级锂电储能 LCOS",
              data: [290, 195, 132, 95, 78, 58, 45, 36],
              borderColor: PALETTE.teal,
              backgroundColor: PALETTE.tealSoft,
              borderWidth: 3,
              pointRadius: 4,
              tension: 0.3
            },
            {
              label: "公用级光伏 LCOE",
              data: [122, 76, 48, 38, 33, 28, 24, 22],
              borderColor: PALETTE.gold,
              backgroundColor: PALETTE.goldSoft,
              borderWidth: 3,
              pointRadius: 4,
              tension: 0.3
            },
            {
              label: "陆上风电 LCOE",
              data: [80, 58, 44, 38, 35, 31, 28, 26],
              borderColor: "#3c8d7a",
              borderWidth: 2.5,
              pointRadius: 3.5,
              tension: 0.3
            },
            {
              label: "煤电基准（含碳价预期）",
              data: [70, 72, 75, 78, 80, 88, 98, 108],
              borderColor: PALETTE.claret,
              borderWidth: 2.8,
              borderDash: [7, 4],
              pointRadius: 3.5,
              tension: 0.25
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 14, padding: 14, font: { size: 12 } } },
            tooltip: {
              callbacks: {
                label: (ctx) => `${ctx.dataset.label}: $${ctx.parsed.y}/MWh`
              }
            }
          },
          scales: {
            x: { grid: { display: false } },
            y: {
              title: { display: true, text: "平准化成本 (USD / MWh)" },
              min: 0,
              max: 310,
              grid: { color: PALETTE.grid }
            }
          }
        }
      });
    }

    /* ----------------------------------------------------------------------
       Fig 3: 互动 CDEI 五维雷达图与国别模拟器
       ---------------------------------------------------------------------- */
    const ctx3 = document.getElementById("chart-fig3");
    if (ctx3) {
      const dims = [
        "清洁生产力与脱钩",
        "能源系统韧性",
        "技术扩散速率",
        "资源循环效率",
        "制度与金融适配"
      ];
      const weights = [0.25, 0.20, 0.20, 0.15, 0.20];

      const PRESETS = {
        emerging: [68, 65, 79, 58, 66],
        advanced: [78, 74, 82, 72, 86],
        resource: [52, 56, 45, 44, 48],
        lowincome: [36, 34, 35, 54, 41],
        leapfrog: [82, 80, 88, 75, 81]
      };

      const radarChart = new Chart(ctx3, {
        type: "radar",
        data: {
          labels: dims,
          datasets: [
            {
              label: "当前模拟经济体",
              data: [...PRESETS.emerging],
              borderColor: PALETTE.claret,
              backgroundColor: "rgba(116, 38, 54, 0.24)",
              borderWidth: 3,
              pointBackgroundColor: PALETTE.claret,
              pointRadius: 4.5
            },
            {
              label: "发达经济体均值",
              data: PRESETS.advanced,
              borderColor: PALETTE.teal,
              backgroundColor: "rgba(26, 101, 122, 0.08)",
              borderWidth: 2,
              pointRadius: 3
            },
            {
              label: "资源依赖型发展中",
              data: PRESETS.resource,
              borderColor: PALETTE.gold,
              backgroundColor: "rgba(194, 147, 66, 0.06)",
              borderWidth: 1.8,
              borderDash: [5, 3],
              pointRadius: 2.5
            },
            {
              label: "低收入能源匮乏",
              data: PRESETS.lowincome,
              borderColor: PALETTE.slate,
              backgroundColor: "rgba(117, 106, 109, 0.05)",
              borderWidth: 1.6,
              borderDash: [2, 3],
              pointRadius: 2.5
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 12, padding: 12, font: { size: 11.5 } } }
          },
          scales: {
            r: {
              min: 0,
              max: 100,
              ticks: { stepSize: 20, backdropColor: "transparent", font: { size: 10 } },
              grid: { color: "rgba(60, 18, 27, 0.1)" },
              angleLines: { color: "rgba(60, 18, 27, 0.1)" },
              pointLabels: { font: { size: 11.5, weight: "600" }, color: PALETTE.ink }
            }
          }
        }
      });

      const sliders = [
        { el: document.getElementById("sl-prod"), out: document.getElementById("out-prod") },
        { el: document.getElementById("sl-grid"), out: document.getElementById("out-grid") },
        { el: document.getElementById("sl-tech"), out: document.getElementById("out-tech") },
        { el: document.getElementById("sl-circ"), out: document.getElementById("out-circ") },
        { el: document.getElementById("sl-inst"), out: document.getElementById("out-inst") }
      ];

      const kpiScore = document.getElementById("kpi-cdei-score");
      const kpiTier = document.getElementById("kpi-cdei-tier");
      const kpiGap = document.getElementById("kpi-cdei-gap");
      const kpiBottleneck = document.getElementById("kpi-cdei-bottleneck");

      function updateCDEI() {
        const vals = sliders.map((s) => Number(s.el.value));
        sliders.forEach((s, idx) => {
          if (s.out) s.out.textContent = vals[idx];
        });

        const score = vals.reduce((acc, v, i) => acc + v * weights[i], 0);
        const gap = score - 79.0;

        let tier = "起步筑基期";
        if (score >= 78) tier = "前沿引领期";
        else if (score >= 62) tier = "加速跃升期";
        else if (score >= 46) tier = "结构转型期";

        let minIdx = 0;
        for (let i = 1; i < vals.length; i++) {
          if (vals[i] < vals[minIdx]) minIdx = i;
        }

        if (kpiScore) kpiScore.textContent = score.toFixed(1);
        if (kpiTier) kpiTier.textContent = tier;
        if (kpiGap) kpiGap.textContent = `${gap >= 0 ? "+" : ""}${gap.toFixed(1)} 分`;
        if (kpiBottleneck) kpiBottleneck.textContent = dims[minIdx];

        radarChart.data.datasets[0].data = vals;
        radarChart.update();
      }

      sliders.forEach((s) => {
        if (s.el) s.el.addEventListener("input", () => {
          document.querySelectorAll(".hh-preset-btn").forEach((b) => b.classList.remove("is-active"));
          updateCDEI();
        });
      });

      document.querySelectorAll(".hh-preset-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.getAttribute("data-preset");
          if (!PRESETS[key]) return;
          document.querySelectorAll(".hh-preset-btn").forEach((b) => b.classList.remove("is-active"));
          btn.classList.add("is-active");
          PRESETS[key].forEach((val, idx) => {
            if (sliders[idx] && sliders[idx].el) sliders[idx].el.value = val;
          });
          updateCDEI();
        });
      });

      updateCDEI();
    }

    /* ----------------------------------------------------------------------
       Fig 4: 2026–2050 六大区域年均清洁发展投资需求与融资缺口
       ---------------------------------------------------------------------- */
    const ctx4 = document.getElementById("chart-fig4");
    if (ctx4) {
      new Chart(ctx4, {
        type: "bar",
        data: {
          labels: [
            "东亚与太平洋",
            "北美与欧洲",
            "南亚地区",
            "拉美与加勒比",
            "撒哈拉以南非洲",
            "中东与北非"
          ],
          datasets: [
            {
              label: "已落实 / 基准趋势资金（万亿美元/年）",
              data: [1.15, 1.25, 0.18, 0.15, 0.06, 0.10],
              backgroundColor: PALETTE.teal,
              borderRadius: 4
            },
            {
              label: "年度新增融资缺口（万亿美元/年）",
              data: [0.55, 0.45, 0.34, 0.23, 0.28, 0.20],
              backgroundColor: PALETTE.claret,
              borderRadius: 4
            }
          ]
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 14, padding: 14, font: { size: 12 } } },
            tooltip: {
              callbacks: {
                label: (ctx) => `${ctx.dataset.label}: $${ctx.parsed.x.toFixed(2)} 万亿/年`
              }
            }
          },
          scales: {
            x: {
              stacked: true,
              title: { display: true, text: "年均清洁发展投资规模（万亿美元 / 年）" },
              max: 1.9,
              grid: { color: PALETTE.grid }
            },
            y: {
              stacked: true,
              grid: { display: false }
            }
          }
        }
      });
    }

    /* ----------------------------------------------------------------------
       Fig 5: 2026–2126 百年尺度四阶段演进路径
       ---------------------------------------------------------------------- */
    const ctx5 = document.getElementById("chart-fig5");
    if (ctx5) {
      new Chart(ctx5, {
        type: "line",
        data: {
          labels: ["2026", "2035", "2040", "2050", "2065", "2080", "2095", "2110", "2126"],
          datasets: [
            {
              label: "一次能源清洁占比（%，左轴）",
              data: [21, 34, 42, 65, 85, 92, 96, 98, 99],
              borderColor: PALETTE.teal,
              backgroundColor: PALETTE.tealSoft,
              fill: true,
              borderWidth: 3,
              pointRadius: 3.5,
              tension: 0.32,
              yAxisID: "y"
            },
            {
              label: "全球净碳排放（相对 2026 基准 %，左轴）",
              data: [100, 96, 86, 42, 0, -9, -12, -10, -4],
              borderColor: PALETTE.claret,
              borderWidth: 2.6,
              borderDash: [6, 4],
              pointRadius: 3.5,
              tension: 0.3,
              yAxisID: "y"
            },
            {
              label: "发展中经济体人均实际 GDP 指数（2026=100，右轴）",
              data: [100, 145, 175, 240, 320, 375, 420, 505, 580],
              borderColor: PALETTE.gold,
              backgroundColor: PALETTE.goldSoft,
              borderWidth: 3,
              pointRadius: 4,
              tension: 0.32,
              yAxisID: "y1"
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 14, padding: 14, font: { size: 12 } } }
          },
          scales: {
            x: { grid: { display: false } },
            y: {
              position: "left",
              title: { display: true, text: "清洁能源占比 (%) / 净排放 (%)", color: PALETTE.teal },
              min: -20,
              max: 110,
              grid: { color: PALETTE.grid }
            },
            y1: {
              position: "right",
              title: { display: true, text: "发展中人均实际 GDP 指数 (2026=100)", color: PALETTE.goldDark },
              min: 0,
              max: 620,
              grid: { drawOnChartArea: false }
            }
          }
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     TOC Active Link Scroll Spy
     ------------------------------------------------------------------------ */
  function initTocSpy() {
    const tocLinks = Array.from(document.querySelectorAll(".hh-toc a"));
    if (!tocLinks.length) return;

    const targets = tocLinks
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = "#" + entry.target.id;
            tocLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === id));
          }
        });
      },
      { rootMargin: "-18% 0px -70% 0px", threshold: 0 }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     Copy Citation Button (Dynamically appends live page URL)
     ------------------------------------------------------------------------ */
  function initCopyCite() {
    const btn = document.getElementById("btn-copy-cite");
    const box = document.getElementById("cite-text");
    if (!btn || !box) return;

    btn.addEventListener("click", () => {
      const citation = `${box.textContent.trim()} ${window.location.href}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(citation).then(() => {
          btn.textContent = "已复制引用信息 ✓";
          setTimeout(() => {
            btn.textContent = "复制引用信息";
          }, 2200);
        });
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initCharts();
    initTocSpy();
    initCopyCite();
  });
})();
