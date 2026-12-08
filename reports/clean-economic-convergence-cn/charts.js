/* ============================================================================
   Digital Report № 2026-191 — 清洁经济趋同（中文完整版）Interactive Charts
   ============================================================================ */
(function () {
  if (typeof Chart === 'undefined') return;

  Chart.defaults.font.family = '"Noto Sans SC", "Inter", sans-serif';
  Chart.defaults.color = '#3b4a62';

  var NAVY = '#16325b';
  var EMERALD = '#0f766e';
  var TEAL = '#2a9d8f';
  var GOLD = '#e59a24';
  var RUST = '#c84b31';
  var PURPLE = '#6d4aff';
  var SLATE = '#64748b';

  // --- 图 1-1: EKC 隧道效应机制 ---------------------------------------------
  var ekcEl = document.getElementById('chart-ekc');
  if (ekcEl) {
    new Chart(ekcEl, {
      type: 'line',
      data: {
        labels: ['低收入起步期', '工业化初期', '快速工业化期', '中上收入转型期', '高收入前期', '高收入成熟期'],
        datasets: [
          {
            label: '传统高碳工业化路径（发达经济体历史轨迹）',
            data: [4.2, 10.5, 20.8, 17.6, 8.2, 3.2],
            borderColor: RUST,
            backgroundColor: 'rgba(200, 75, 49, 0.08)',
            borderDash: [6, 5],
            borderWidth: 2.4,
            tension: 0.42,
            fill: '+1',
            pointRadius: 3.5,
          },
          {
            label: '清洁经济趋同路径（技术跨越与“隧道效应”）',
            data: [3.2, 6.8, 9.4, 6.2, 2.8, 1.8],
            borderColor: EMERALD,
            backgroundColor: 'rgba(15, 118, 110, 0.14)',
            borderWidth: 3,
            tension: 0.42,
            fill: false,
            pointRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 16, font: { size: 12 } } },
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 25,
            title: { display: true, text: '单位 GDP 碳排放强度 / 环境压力指数' },
            grid: { color: '#edf2f7' },
          },
          x: { grid: { display: false } },
        },
      },
    });
  }

  // --- 图 3-1: 全球主要清洁电力与储能 LCOE 演进 (2010–2025) -------------------
  var lcoeEl = document.getElementById('chart-lcoe');
  if (lcoeEl) {
    new Chart(lcoeEl, {
      type: 'line',
      data: {
        labels: ['2010', '2012', '2014', '2016', '2018', '2020', '2022', '2024', '2025'],
        datasets: [
          {
            label: '集中式光伏（Solar PV）',
            data: [417, 300, 178, 114, 79, 57, 49, 45, 44],
            borderColor: GOLD,
            backgroundColor: GOLD,
            borderWidth: 2.8,
            tension: 0.3,
            pointRadius: 3.5,
          },
          {
            label: '4 小时公用事业级锂电储能',
            data: [450, 382, 310, 240, 185, 142, 118, 96, 85],
            borderColor: PURPLE,
            borderDash: [5, 4],
            borderWidth: 2.3,
            tension: 0.3,
            pointRadius: 3,
          },
          {
            label: '海上风电（Offshore Wind）',
            data: [188, 180, 173, 147, 118, 93, 82, 79, 78],
            borderColor: NAVY,
            borderWidth: 2.3,
            tension: 0.3,
            pointRadius: 3,
          },
          {
            label: '陆上风电（Onshore Wind）',
            data: [102, 91, 82, 68, 55, 43, 37, 34, 33],
            borderColor: EMERALD,
            borderWidth: 2.8,
            tension: 0.3,
            pointRadius: 3.5,
          },
          {
            label: '化石燃料发电成本下限（55 美元/MWh）',
            data: [55, 55, 55, 55, 55, 55, 55, 55, 55],
            borderColor: 'rgba(100, 116, 139, 0.55)',
            borderDash: [3, 3],
            borderWidth: 1.5,
            pointRadius: 0,
            fill: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 14, font: { size: 11.5 } } },
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: '平准化成本（美元/MWh，2024 年不变价）' },
            grid: { color: '#edf2f7' },
          },
          x: { grid: { display: false } },
        },
      },
    });
  }

  // --- 图 5-1: 全球能源投资趋势 & 2026E 清洁投资结构切换 ----------------------
  var invEl = document.getElementById('chart-investment');
  var invChart = null;
  function renderInvChart(mode) {
    if (!invEl) return;
    if (invChart) invChart.destroy();
    if (mode === 'mix') {
      invChart = new Chart(invEl, {
        type: 'bar',
        data: {
          labels: ['电网基础设施', '终端电气化与核能', '光伏发电', '能效提升', '其他可再生能源', '电力储能系统'],
          datasets: [
            {
              label: '2026E 投资规模（十亿美元）',
              data: [550, 535, 365, 350, 300, 100],
              backgroundColor: [NAVY, '#4f81bd', GOLD, TEAL, EMERALD, PURPLE],
              borderRadius: 5,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: {
              beginAtZero: true,
              title: { display: true, text: '十亿美元（USD Billions，2026E 合计 2.2 万亿美元）' },
              grid: { color: '#edf2f7' },
            },
            y: { grid: { display: false } },
          },
        },
      });
    } else {
      invChart = new Chart(invEl, {
        type: 'bar',
        data: {
          labels: ['2016', '2018', '2020', '2022', '2024', '2025', '2026E'],
          datasets: [
            {
              label: '清洁能源投资（万亿美元）',
              data: [1.12, 1.18, 1.24, 1.62, 2.0, 2.11, 2.2],
              backgroundColor: EMERALD,
              borderRadius: 4,
            },
            {
              label: '化石燃料投资（万亿美元）',
              data: [1.18, 1.15, 0.96, 1.05, 1.12, 1.13, 1.2],
              backgroundColor: '#94a3b8',
              borderRadius: 4,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'top' } },
          scales: {
            y: {
              beginAtZero: true,
              max: 2.5,
              title: { display: true, text: '万亿美元（USD Trillions）' },
              grid: { color: '#edf2f7' },
            },
            x: { grid: { display: false } },
          },
        },
      });
    }
  }
  if (invEl) {
    renderInvChart('trend');
    document.querySelectorAll('[data-inv-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-inv-view]').forEach(function (b) {
          b.classList.remove('is-active');
        });
        btn.classList.add('is-active');
        renderInvChart(btn.getAttribute('data-inv-view'));
      });
    });
  }

  // --- 图 5-2: 全球主要区域光伏项目名义 WACC 比较 ----------------------------
  var waccEl = document.getElementById('chart-wacc');
  if (waccEl) {
    new Chart(waccEl, {
      type: 'bar',
      data: {
        labels: ['欧洲（欧盟均值）', '中国', '美国', '印度', '东南亚主要经济体', '拉丁美洲（巴西/墨西哥等）', '撒哈拉以南非洲'],
        datasets: [
          {
            label: '名义加权平均资本成本（WACC，%）',
            data: [4.8, 5.0, 5.4, 9.2, 9.8, 10.6, 13.8],
            backgroundColor: [EMERALD, EMERALD, EMERALD, GOLD, GOLD, '#d97706', RUST],
            borderRadius: 5,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            beginAtZero: true,
            max: 16,
            title: { display: true, text: '名义 WACC（%）' },
            grid: { color: '#edf2f7' },
          },
          y: { grid: { display: false } },
        },
      },
    });
  }

  // --- 图 7-1: 五大发展中区域六维能力综合评分 (2026 基准) ---------------------
  var regEl = document.getElementById('chart-regions');
  if (regEl) {
    new Chart(regEl, {
      type: 'bar',
      data: {
        labels: ['劳动生产率与产业升级', '能源效率改善', '碳排放强度下降', '清洁技术制造能力', '数字与电网基础设施', '绿色融资可得性'],
        datasets: [
          { label: '中国', data: [84, 76, 74, 95, 88, 82], backgroundColor: NAVY },
          { label: '印度', data: [72, 65, 62, 64, 75, 58], backgroundColor: EMERALD },
          { label: '东南亚', data: [68, 63, 58, 60, 66, 55], backgroundColor: TEAL },
          { label: '拉丁美洲', data: [56, 70, 76, 52, 62, 54], backgroundColor: GOLD },
          { label: '撒哈拉以南非洲', data: [48, 52, 60, 32, 42, 34], backgroundColor: RUST },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top', labels: { boxWidth: 12, font: { size: 11.5 } } } },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            title: { display: true, text: '综合能力指数（100 = 全球前沿基准）' },
            grid: { color: '#edf2f7' },
          },
          x: { grid: { display: false } },
        },
      },
    });
  }

  // --- 图 8-1: 2026–2050 三大情景 + 互动政策杠杆模拟器 ------------------------
  var simEl = document.getElementById('chart-scenarios');
  var waccInput = document.getElementById('sim-wacc');
  var tradeInput = document.getElementById('sim-trade');
  var waccVal = document.getElementById('sim-wacc-val');
  var tradeVal = document.getElementById('sim-trade-val');
  var kpiGdp = document.getElementById('kpi-gdp');
  var kpiCarbon = document.getElementById('kpi-carbon');
  var kpiElec = document.getElementById('kpi-elec');
  var kpiInv = document.getElementById('kpi-inv');

  var PRESETS = {
    accelerated: { wacc: 375, trade: 90 },
    baseline: { wacc: 125, trade: 55 },
    fragmented: { wacc: -100, trade: 20 },
  };

  if (simEl && waccInput && tradeInput) {
    var years = ['2026', '2030', '2035', '2040', '2045', '2050'];
    var simChart = new Chart(simEl, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'EMDE 人均 GDP 占发达经济体 PPP 均值（%）',
            data: [28, 32, 38, 45, 52, 59],
            borderColor: EMERALD,
            backgroundColor: 'rgba(15, 118, 110, 0.1)',
            borderWidth: 3,
            tension: 0.32,
            yAxisID: 'y',
          },
          {
            label: 'EMDE 单位 GDP 碳排放强度指数（2026 = 100）',
            data: [100, 82, 62, 44, 30, 20],
            borderColor: NAVY,
            borderDash: [6, 4],
            borderWidth: 2.6,
            tension: 0.32,
            yAxisID: 'y1',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { position: 'top' } },
        scales: {
          y: {
            type: 'linear',
            position: 'left',
            min: 20,
            max: 70,
            title: { display: true, text: '人均 GDP 相对发达经济体比例（%）' },
            grid: { color: '#edf2f7' },
          },
          y1: {
            type: 'linear',
            position: 'right',
            min: 0,
            max: 110,
            title: { display: true, text: '碳排放强度指数（2026 = 100）' },
            grid: { drawOnChartArea: false },
          },
        },
      },
    });

    function updateSim() {
      var w = Number(waccInput.value); // -150 to 450 bps reduction
      var t = Number(tradeInput.value); // 15 to 100 openness
      waccVal.textContent = (w >= 0 ? '-' + w : '+' + Math.abs(w)) + ' bps';
      tradeVal.textContent = t + ' / 100';

      // Normalized policy score s in [0, 1] anchored to the 3 published scenarios
      var sW = (w + 100) / 475; // 0 at fragmented (-100), ~0.47 at baseline (125), 1 at accelerated (375)
      var sT = (t - 20) / 70;   // 0 at fragmented (20), 0.5 at baseline (55), 1 at accelerated (90)
      var s = Math.max(0, Math.min(1.1, 0.55 * sW + 0.45 * sT));

      var gdp2050 = Math.round(33 + s * 26); // 33% -> 59%
      var carb2050 = Math.round(Math.max(15, 72 - s * 52)); // 72 -> 20
      var elec2050 = Math.round(31 + s * 25); // 31% -> 56%
      var inv2050 = (2.7 + s * 2.7).toFixed(1); // 2.7 -> 5.4

      var gdpSeries = [0, 0.14, 0.33, 0.55, 0.78, 1].map(function (f) {
        return +(28 + f * (gdp2050 - 28)).toFixed(1);
      });
      var carbSeries = [0, 0.22, 0.47, 0.69, 0.87, 1].map(function (f) {
        return +(100 - f * (100 - carb2050)).toFixed(1);
      });

      simChart.data.datasets[0].data = gdpSeries;
      simChart.data.datasets[1].data = carbSeries;
      simChart.update();

      kpiGdp.textContent = gdp2050 + '%';
      kpiCarbon.textContent = String(carb2050);
      kpiElec.textContent = elec2050 + '%';
      kpiInv.textContent = '$' + inv2050 + ' 万亿';
    }

    waccInput.addEventListener('input', updateSim);
    tradeInput.addEventListener('input', updateSim);
    document.querySelectorAll('[data-sim-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-sim-preset]').forEach(function (b) {
          b.classList.remove('is-active');
        });
        btn.classList.add('is-active');
        var p = PRESETS[btn.getAttribute('data-sim-preset')];
        if (p) {
          waccInput.value = p.wacc;
          tradeInput.value = p.trade;
          updateSim();
        }
      });
    });
    updateSim();
  }

  // --- 复制引用按钮 -----------------------------------------------------------
  var copyBtn = document.getElementById('copy-cite-btn');
  var citeText = document.getElementById('cite-text');
  if (copyBtn && citeText) {
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(citeText.textContent.trim()).then(function () {
          copyBtn.textContent = '已复制引用 ✓';
          setTimeout(function () { copyBtn.textContent = '复制引用文本'; }, 2000);
        });
      }
    });
  }
})();
