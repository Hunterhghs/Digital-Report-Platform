(function () {
  "use strict";

  const PALETTE = {
    obs950: "#0d1016",
    obs900: "#161b24",
    obs700: "#333e54",
    copper600: "#b85d22",
    copper500: "#d97736",
    copper400: "#ec9a62",
    cobalt700: "#1d4ed8",
    cobalt600: "#2563eb",
    cobalt400: "#60a5fa",
    teal600: "#0f766e",
    teal400: "#2dd4bf",
    slate: "#64748b",
    grid: "rgba(22, 27, 36, 0.08)"
  };

  if (typeof Chart !== "undefined") {
    Chart.defaults.font.family = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", sans-serif';
    Chart.defaults.color = "#3a4457";
  }

  /* ------------------------------------------------------------------------
     Figure 2-1: Tech-specific Nominal WACC Comparison (%)
     ------------------------------------------------------------------------ */
  function initTechWaccChart() {
    const el = document.getElementById("chartTechWacc");
    if (!el || typeof Chart === "undefined") return;

    new Chart(el, {
      type: "bar",
      data: {
        labels: ["集中式光伏\n(Solar PV)", "陆上风电\n(Onshore Wind)", "公用级储能\n(Battery Storage)", "天然气发电\n(Gas-Fired)"],
        datasets: [
          {
            label: "发达经济体 (4%–5%)",
            data: [4.5, 4.8, 5.2, 5.0],
            backgroundColor: PALETTE.cobalt600,
            borderRadius: 4
          },
          {
            label: "新兴市场现状 (12%–15%)",
            data: [13.2, 13.8, 14.5, 11.8],
            backgroundColor: PALETTE.copper500,
            borderRadius: 4
          },
          {
            label: "清洁趋同金融目标 (6.5%–8.5%)",
            data: [6.8, 7.2, 7.8, 8.5],
            backgroundColor: PALETTE.teal600,
            borderRadius: 4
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
              label: (ctx) => ctx.dataset.label + "：" + ctx.parsed.y.toFixed(1) + "%"
            }
          }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            max: 17,
            title: { display: true, text: "名义税后 WACC (%)" },
            grid: { color: PALETTE.grid }
          }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Figure 3-1: 2026-2050 Cumulative Economic Convergence Gains ($T)
     ------------------------------------------------------------------------ */
  function initGains2050Chart() {
    const el = document.getElementById("chartGains2050");
    if (!el || typeof Chart === "undefined") return;

    const years = ["2026", "2030", "2035", "2040", "2045", "2050"];
    new Chart(el, {
      type: "line",
      data: {
        labels: years,
        datasets: [
          {
            label: "加速趋同上限 ($78.0T)",
            data: [0.8, 5.4, 16.2, 33.8, 55.2, 78.0],
            borderColor: PALETTE.cobalt600,
            backgroundColor: "rgba(37, 99, 235, 0.08)",
            borderDash: [6, 4],
            borderWidth: 2.2,
            fill: "+1",
            tension: 0.34,
            pointRadius: 4
          },
          {
            label: "基准中枢情景 ($61.5T · NPV $36.4T)",
            data: [0.6, 4.1, 12.6, 26.2, 43.0, 61.5],
            borderColor: PALETTE.obs900,
            backgroundColor: "rgba(217, 119, 54, 0.14)",
            borderWidth: 3.2,
            fill: "+1",
            tension: 0.34,
            pointRadius: 5,
            pointBackgroundColor: PALETTE.copper500
          },
          {
            label: "保守情景下限 ($45.0T)",
            data: [0.4, 3.0, 9.2, 19.0, 31.2, 45.0],
            borderColor: PALETTE.copper600,
            borderDash: [4, 4],
            borderWidth: 2.2,
            fill: false,
            tension: 0.34,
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
              label: (ctx) => ctx.dataset.label.split(" (")[0] + "：$" + ctx.parsed.y.toFixed(1) + " 万亿"
            }
          }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            max: 85,
            title: { display: true, text: "累计经济趋同收益（万亿美元，2025 不变价）" },
            grid: { color: PALETTE.grid }
          }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Figure 3-2: CECI Four Equal-Weight Pillars Regional Scores (0-100)
     ------------------------------------------------------------------------ */
  function initCeciChart() {
    const el = document.getElementById("chartCeci");
    if (!el || typeof Chart === "undefined") return;

    new Chart(el, {
      type: "bar",
      data: {
        labels: [
          "支柱一 (25%)\n经济与生产率追赶",
          "支柱二 (25%)\n清洁技术与基建强度",
          "支柱三 (25%)\n资源与碳生产率",
          "支柱四 (25%)\n制度与人类繁荣能力"
        ],
        datasets: [
          { label: "发达经济体 (AE)", data: [84, 79, 76, 86], backgroundColor: PALETTE.obs900, borderRadius: 3 },
          { label: "东亚及东南亚新兴", data: [68, 71, 58, 66], backgroundColor: PALETTE.cobalt600, borderRadius: 3 },
          { label: "拉丁美洲与加勒比", data: [54, 62, 65, 60], backgroundColor: PALETTE.teal600, borderRadius: 3 },
          { label: "南亚（含印度）", data: [61, 55, 52, 54], backgroundColor: PALETTE.copper500, borderRadius: 3 },
          { label: "撒哈拉以南非洲", data: [38, 34, 46, 41], backgroundColor: "#94a3b8", borderRadius: 3 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom", labels: { boxWidth: 11, padding: 12, font: { size: 11.5 } } },
          tooltip: {
            callbacks: {
              label: (ctx) => ctx.dataset.label + "：" + ctx.parsed.y + " 分"
            }
          }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            max: 100,
            title: { display: true, text: "CECI 支柱基准得分 (0–100)" },
            grid: { color: PALETTE.grid }
          }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Figure 4-1: Interactive 750-bps Blended Finance WACC Waterfall Simulator
     ------------------------------------------------------------------------ */
  function initWaterfall750() {
    const el = document.getElementById("chartWaterfall750");
    if (!el || typeof Chart === "undefined") return;

    const slMdb = document.getElementById("slMdb");
    const slFx = document.getElementById("slFx");
    const slPpa = document.getElementById("slPpa");
    const slLocal = document.getElementById("slLocal");

    const outMdb = document.getElementById("outMdb");
    const outFx = document.getElementById("outFx");
    const outPpa = document.getElementById("outPpa");
    const outLocal = document.getElementById("outLocal");

    const kpiTargetWacc = document.getElementById("kpiTargetWacc");
    const kpiBpsCut = document.getElementById("kpiBpsCut");
    const kpiSolarLcoe = document.getElementById("kpiSolarLcoe");
    const kpiGain2050 = document.getElementById("kpiGain2050");

    const baseWacc = 14.0;

    function computeWaterfall(m, f, p, l) {
      const s1 = baseWacc - m / 100;
      const s2 = s1 - f / 100;
      const s3 = s2 - p / 100;
      const s4 = Math.max(4.5, s3 - l / 100);
      return {
        bars: [
          [0, baseWacc],
          [s1, baseWacc],
          [s2, s1],
          [s3, s2],
          [s4, s3],
          [0, s4]
        ],
        target: s4,
        totalCutBps: Math.round((baseWacc - s4) * 100)
      };
    }

    const init = computeWaterfall(240, 210, 180, 120);
    const chart = new Chart(el, {
      type: "bar",
      data: {
        labels: [
          "EMDE 基准\n商业融资",
          "MDB 首损\n与担保",
          "汇率对冲\n与本币债",
          "长期 PPA\n与电网改革",
          "本土机构\n与项目准备",
          "CCF 目标\nWACC"
        ],
        datasets: [
          {
            label: "名义税后 WACC (%)",
            data: init.bars,
            backgroundColor: [
              PALETTE.copper500,
              PALETTE.teal600,
              PALETTE.cobalt600,
              PALETTE.cobalt400,
              PALETTE.copper400,
              PALETTE.obs900
            ],
            borderRadius: 5,
            borderSkipped: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                const raw = ctx.raw;
                if (ctx.dataIndex === 0 || ctx.dataIndex === 5) {
                  return "名义 WACC：" + raw[1].toFixed(2) + "%";
                }
                const diff = Math.round((raw[1] - raw[0]) * 100);
                return "压降幅度：-" + diff + " bps（降至 " + raw[0].toFixed(2) + "%）";
              }
            }
          }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            min: 0,
            max: 16,
            title: { display: true, text: "项目名义税后 WACC (%)" },
            grid: { color: PALETTE.grid }
          }
        }
      }
    });

    function update() {
      const m = parseInt(slMdb.value, 10);
      const f = parseInt(slFx.value, 10);
      const p = parseInt(slPpa.value, 10);
      const l = parseInt(slLocal.value, 10);

      outMdb.textContent = "-" + m + " bps";
      outFx.textContent = "-" + f + " bps";
      outPpa.textContent = "-" + p + " bps";
      outLocal.textContent = "-" + l + " bps";

      const res = computeWaterfall(m, f, p, l);
      chart.data.datasets[0].data = res.bars;
      chart.update("none");

      // Calibrated Solar PV LCOE: 4.5% -> $35/MWh, 14.0% -> $68.5/MWh
      const lcoe = 35 + Math.max(0, res.target - 4.5) * 3.53;
      // Calibrated 2026-2050 Cumulative Gain: 0 bps cut -> $14T, 750 bps cut -> $61.5T, 950 bps -> $74T
      const gain = Math.min(78.0, 14.0 + (res.totalCutBps / 750) * 47.5);

      kpiTargetWacc.textContent = res.target.toFixed(1) + "%";
      kpiBpsCut.textContent = "-" + res.totalCutBps + " bps";
      kpiSolarLcoe.textContent = "$" + lcoe.toFixed(1) + "/MWh";
      kpiGain2050.textContent = "$" + gain.toFixed(1) + "T";
    }

    [slMdb, slFx, slPpa, slLocal].forEach((s) => {
      if (s) s.addEventListener("input", update);
    });

    const presets = {
      baseline: { m: 0, f: 0, p: 0, l: 0 },
      partial: { m: 140, f: 110, p: 100, l: 70 },
      full: { m: 240, f: 210, p: 180, l: 120 },
      frontier: { m: 290, f: 220, p: 80, l: 60 }
    };

    document.querySelectorAll(".hh-preset-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const cfg = presets[this.getAttribute("data-preset")];
        if (!cfg) return;
        document.querySelectorAll(".hh-preset-btn").forEach((b) => b.classList.remove("is-active"));
        this.classList.add("is-active");
        slMdb.value = cfg.m;
        slFx.value = cfg.f;
        slPpa.value = cfg.p;
        slLocal.value = cfg.l;
        update();
      });
    });

    update();
  }

  /* ------------------------------------------------------------------------
     Figure 4-2: 2026-2031 Global Renewables Additions & 2025 Blended Finance
     ------------------------------------------------------------------------ */
  function initMomentumChart() {
    const el = document.getElementById("chartMomentum");
    if (!el || typeof Chart === "undefined") return;

    new Chart(el, {
      type: "bar",
      data: {
        labels: [
          "全球新增可再生装机\n(GW · 6年合计)",
          "非中国 EMDE 装机\n(GW · 首次追平发达)",
          "气候混合金融交易\n(笔数 · 同比 +31%)",
          "适应性混合金融规模\n(亿美元 · 同比 +133%)"
        ],
        datasets: [
          {
            label: "前期基准 (2020–2025 / 2024年)",
            data: [3060, 480, 94, 24],
            backgroundColor: PALETTE.slate,
            borderRadius: 4
          },
          {
            label: "最新预测与跃升 (2026–2031 / 2025年)",
            data: [4800, 1128, 123, 56],
            backgroundColor: PALETTE.copper500,
            borderRadius: 4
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
              label: function (ctx) {
                const units = [" GW", " GW", " 笔", " 亿美元"];
                return ctx.dataset.label + "：" + ctx.parsed.y.toLocaleString() + units[ctx.dataIndex];
              }
            }
          }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            type: "logarithmic",
            min: 10,
            max: 10000,
            title: { display: true, text: "指标规模（对数刻度，悬停查看精确单位）" },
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
    initTechWaccChart();
    initGains2050Chart();
    initCeciChart();
    initWaterfall750();
    initMomentumChart();
    initInteractions();
  });
})();
