/* ============================================================================
   Digital Report № 2026-192 — 清洁烹饪经济学（中文完整版）Interactive Charts
   Palette: Deep Forest, Warm Terracotta, Jade Clean-Air & Ochre Sand
   ============================================================================ */
(function () {
  if (typeof Chart === 'undefined') return;

  Chart.defaults.font.family = '"PingFang SC", "Noto Sans SC", "Inter", sans-serif';
  Chart.defaults.color = '#434d47';

  var FOREST = '#1e3128';
  var JADE = '#1b7f5f';
  var SAGE = '#52a388';
  var TERRA = '#c8561e';
  var AMBER = '#e08b36';
  var OCHRE = '#b8862d';
  var SLATE = '#7c857e';

  // --- 图 2-1: 全球普及率演进 & 未普及人口分布切换 ----------------------------
  var globalEl = document.getElementById('chart-global');
  var globalChart = null;
  function renderGlobal(mode) {
    if (!globalEl) return;
    if (globalChart) globalChart.destroy();
    if (mode === 'gap') {
      globalChart = new Chart(globalEl, {
        type: 'bar',
        data: {
          labels: ['撒哈拉以南非洲', '中亚与南亚', '东亚与东南亚', '拉美与其他地区'],
          datasets: [
            { label: '2024 年实际未普及人口（百万人）', data: [970, 610, 320, 100], backgroundColor: FOREST, borderRadius: 4 },
            { label: '2030 年基准预测缺口（百万人）', data: [1060, 440, 210, 90], backgroundColor: TERRA, borderRadius: 4 },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'top' } },
          scales: {
            y: { beginAtZero: true, max: 1200, title: { display: true, text: '百万人' }, grid: { color: '#efe9e0' } },
            x: { grid: { display: false } },
          },
        },
      });
    } else {
      globalChart = new Chart(globalEl, {
        type: 'line',
        data: {
          labels: ['2010', '2015', '2020', '2024', '2030 (STEPS)'],
          datasets: [
            { label: '全球城市普及率（%）', data: [81, 84, 87, 89, 91], borderColor: FOREST, borderWidth: 2.6, tension: 0.25 },
            { label: '全球平均普及率（%）', data: [57, 63, 70, 75, 78], borderColor: JADE, borderWidth: 2.8, tension: 0.25 },
            { label: '全球农村普及率（%）', data: [34, 41, 50, 56, 61], borderColor: AMBER, borderWidth: 2.4, tension: 0.25 },
            { label: '撒哈拉以南非洲（%）', data: [12, 15, 18, 21, 26], borderColor: TERRA, borderDash: [6, 4], borderWidth: 2.6, tension: 0.25 },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: { legend: { position: 'top' } },
          scales: {
            y: { beginAtZero: true, max: 100, title: { display: true, text: '清洁烹饪普及率（%）' }, grid: { color: '#efe9e0' } },
            x: { grid: { display: false } },
          },
        },
      });
    }
  }
  if (globalEl) {
    renderGlobal('rate');
    document.querySelectorAll('[data-global-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-global-view]').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        renderGlobal(btn.getAttribute('data-global-view'));
      });
    });
  }

  // --- 图 3-1: 家庭年度综合成本 vs 日均劳动时间 --------------------------------
  var tcoEl = document.getElementById('chart-tco');
  var tcoChart = null;
  function renderTco(mode) {
    if (!tcoEl) return;
    if (tcoChart) tcoChart.destroy();
    if (mode === 'time') {
      tcoChart = new Chart(tcoEl, {
        type: 'bar',
        data: {
          labels: ['传统三石灶', '改良生物质灶 ICS', '传统木炭灶', '液化石油气 LPG', '高效电炊具'],
          datasets: [
            { label: '燃料采集与准备耗时（小时/天）', data: [1.8, 0.9, 0.3, 0.1, 0.05], backgroundColor: TERRA },
            { label: '日常烹饪与灶具清理耗时（小时/天）', data: [2.9, 1.9, 2.2, 1.2, 1.05], backgroundColor: JADE },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'top' } },
          scales: {
            x: { stacked: true, grid: { display: false } },
            y: { stacked: true, beginAtZero: true, max: 5.5, title: { display: true, text: '日均劳动耗时（小时/户·天）' }, grid: { color: '#efe9e0' } },
          },
        },
      });
    } else {
      tcoChart = new Chart(tcoEl, {
        type: 'bar',
        data: {
          labels: ['传统木炭灶（市购）', '传统三石灶（自采薪柴）', '改良生物质灶（ICS）', '液化石油气（LPG）', '高效电炊具（电磁炉/EPC）'],
          datasets: [
            { label: '设备年化折旧成本', data: [12, 5, 38, 70, 65], backgroundColor: FOREST },
            { label: '年度燃料采购支出', data: [298, 25, 145, 220, 190], backgroundColor: JADE },
            { label: '时间机会成本估值（影子工资）', data: [115, 340, 162, 45, 35], backgroundColor: AMBER },
          ],
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'top' } },
          scales: {
            x: { stacked: true, beginAtZero: true, max: 480, title: { display: true, text: '年度综合经济成本（美元/户·年）' }, grid: { color: '#efe9e0' } },
            y: { stacked: true, grid: { display: false } },
          },
        },
      });
    }
  }
  if (tcoEl) {
    renderTco('cost');
    document.querySelectorAll('[data-tco-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-tco-view]').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        renderTco(btn.getAttribute('data-tco-view'));
      });
    });
  }

  // --- 图 4-1: 2.4 万亿美元“不作为成本”分解 & PM2.5 暴露对比 ------------------
  var healthEl = document.getElementById('chart-health');
  var healthChart = null;
  function renderHealth(mode) {
    if (!healthEl) return;
    if (healthChart) healthChart.destroy();
    if (mode === 'pm25') {
      healthChart = new Chart(healthEl, {
        type: 'bar',
        data: {
          labels: ['WHO 安全指导阈值', '电力烹饪 (eCooking)', '液化石油气 (LPG)', '改良生物质灶 (Tier 3)', '传统木炭灶', '传统开放式三石灶'],
          datasets: [
            {
              label: '厨房 24 小时平均 PM2.5 浓度（μg/m³）',
              data: [15, 22, 35, 180, 380, 950],
              backgroundColor: [JADE, SAGE, '#38b28e', AMBER, '#d97724', TERRA],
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
              type: 'logarithmic',
              min: 10,
              max: 1500,
              title: { display: true, text: '厨房 24 小时平均 PM2.5 浓度（μg/m³，对数坐标）' },
              grid: { color: '#efe9e0' },
            },
            y: { grid: { display: false } },
          },
        },
      });
    } else {
      healthChart = new Chart(healthEl, {
        type: 'doughnut',
        data: {
          labels: ['公共卫生与健康损失（$1.4 万亿 · 58.3%）', '女性时间与生产力损失（$0.8 万亿 · 33.3%）', '气候与森林生态损失（$0.2 万亿 · 8.4%）'],
          datasets: [
            {
              data: [1.4, 0.8, 0.2],
              backgroundColor: [TERRA, FOREST, JADE],
              borderWidth: 2,
              borderColor: '#ffffff',
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '56%',
          plugins: { legend: { position: 'bottom', labels: { padding: 14, font: { size: 12 } } } },
        },
      });
    }
  }
  if (healthEl) {
    renderHealth('coi');
    document.querySelectorAll('[data-health-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-health-view]').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        renderHealth(btn.getAttribute('data-health-view'));
      });
    });
  }

  // --- 图 6-1: 五大主流清洁烹饪技术五维绩效评估 -------------------------------
  var techEl = document.getElementById('chart-tech');
  if (techEl) {
    new Chart(techEl, {
      type: 'bar',
      data: {
        labels: ['健康减排效益', '热效率与烹饪速度', '全生命周期气候效益', '偏远农村可达性', '家庭支付可负担性'],
        datasets: [
          { label: '液化石油气 (LPG)', data: [9.0, 8.8, 7.2, 6.2, 6.0], backgroundColor: FOREST },
          { label: '电力烹饪 (eCooking)', data: [9.8, 9.5, 9.2, 4.8, 6.5], backgroundColor: JADE },
          { label: '改良生物质灶 (ICS)', data: [5.2, 5.8, 5.5, 9.2, 8.8], backgroundColor: AMBER },
          { label: '户用沼气 (Biogas)', data: [8.6, 7.5, 9.0, 7.0, 5.8], backgroundColor: SAGE },
          { label: '生物乙醇 (Bioethanol)', data: [8.8, 8.2, 8.5, 5.8, 5.5], backgroundColor: TERRA },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top', labels: { boxWidth: 12, font: { size: 11.5 } } } },
        scales: {
          y: { beginAtZero: true, max: 10, title: { display: true, text: '综合绩效评分（0–10 分，越高越优）' }, grid: { color: '#efe9e0' } },
          x: { grid: { display: false } },
        },
      },
    });
  }

  // --- 图 7-1: 印度农村 LPG 接入—持续使用剪刀差 & 续气频次 -------------------
  var indiaEl = document.getElementById('chart-india');
  var indiaChart = null;
  function renderIndia(mode) {
    if (!indiaEl) return;
    if (indiaChart) indiaChart.destroy();
    if (mode === 'refill') {
      indiaChart = new Chart(indiaEl, {
        type: 'line',
        data: {
          labels: ['2021–22 财年', '2022–23 财年', '2023–24 财年', '2024–25 财年'],
          datasets: [
            { label: 'PMUY 受益户年均续气次数（罐/年）', data: [3.7, 3.7, 4.0, 4.5], borderColor: FOREST, backgroundColor: FOREST, borderWidth: 3, tension: 0.25 },
            { label: '完全替代薪柴所需年均基准（7.5 罐/年）', data: [7.5, 7.5, 7.5, 7.5], borderColor: TERRA, borderDash: [6, 4], borderWidth: 2, pointRadius: 0 },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'top' } },
          scales: {
            y: { beginAtZero: true, max: 9, title: { display: true, text: '14.2kg 钢瓶年均续气次数（罐/户·年）' }, grid: { color: '#efe9e0' } },
            x: { grid: { display: false } },
          },
        },
      });
    } else {
      indiaChart = new Chart(indiaEl, {
        type: 'bar',
        data: {
          labels: ['全国 LPG 家庭覆盖率', '农村近 3 月使用过 LPG', '以 LPG 为主要烹饪燃料', '纯 LPG 排他性烹饪（无叠加）'],
          datasets: [
            {
              label: '比例（%）',
              data: [99, 73, 48, 23],
              backgroundColor: [FOREST, JADE, AMBER, TERRA],
              borderRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, max: 105, title: { display: true, text: '家庭比例（%）' }, grid: { color: '#efe9e0' } },
            x: { grid: { display: false } },
          },
        },
      });
    }
  }
  if (indiaEl) {
    renderIndia('gap');
    document.querySelectorAll('[data-india-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-india-view]').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        renderIndia(btn.getAttribute('data-india-view'));
      });
    });
  }

  // --- 图 8-1: 混合金融架构 & 资金缺口 + 互动政策回报模拟器 -------------------
  var finEl = document.getElementById('chart-finance');
  var finChart = null;
  function renderFin(mode) {
    if (!finEl) return;
    if (finChart) finChart.destroy();
    if (mode === 'gap') {
      finChart = new Chart(finEl, {
        type: 'bar',
        data: {
          labels: ['撒哈拉以南非洲（十亿美元/年）', '全球发展中经济体（十亿美元/年）'],
          datasets: [
            { label: '当前年度实际投资（2024 基准）', data: [0.77, 2.5], backgroundColor: TERRA, borderRadius: 5 },
            { label: '2030 普及目标年度资金需求', data: [4.0, 8.5], backgroundColor: FOREST, borderRadius: 5 },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'top' } },
          scales: {
            y: { beginAtZero: true, max: 10, title: { display: true, text: '十亿美元 / 年' }, grid: { color: '#efe9e0' } },
            x: { grid: { display: false } },
          },
        },
      });
    } else {
      finChart = new Chart(finEl, {
        type: 'bar',
        data: {
          labels: ['多边开发银行优惠贷款与担保', '主权财政补贴与结果导向融资 (RBF)', '私营商业资本与本土银行信贷', '高诚信碳信用 (Article 6 / VCM)', '国际气候基金与慈善赠款'],
          datasets: [
            {
              label: '建议混合金融资本结构占比（%）',
              data: [30, 22, 20, 18, 10],
              backgroundColor: [FOREST, '#2d5342', AMBER, JADE, TERRA],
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
            x: { beginAtZero: true, max: 35, title: { display: true, text: '建议资本结构占比（%）' }, grid: { color: '#efe9e0' } },
            y: { grid: { display: false } },
          },
        },
      });
    }
  }
  if (finEl) {
    renderFin('blend');
    document.querySelectorAll('[data-fin-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-fin-view]').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        renderFin(btn.getAttribute('data-fin-view'));
      });
    });
  }

  // 互动回报测算滑块
  var invSlider = document.getElementById('sim-invest');
  var exSlider = document.getElementById('sim-exclusive');
  var invVal = document.getElementById('sim-invest-val');
  var exVal = document.getElementById('sim-exclusive-val');
  var kpiLives = document.getElementById('kpi-lives');
  var kpiBenefit = document.getElementById('kpi-benefit');
  var kpiCo2 = document.getElementById('kpi-co2');
  var kpiBcr = document.getElementById('kpi-bcr');

  function updateSim() {
    if (!invSlider || !exSlider) return;
    var inv = parseFloat(invSlider.value); // 2.5 - 10.0 B
    var ex = parseFloat(exSlider.value) / 100; // 0.25 - 0.95
    invVal.textContent = '$' + inv.toFixed(1) + ' 十亿 / 年';
    exVal.textContent = Math.round(ex * 100) + '%';

    var coverageFactor = Math.min(1, inv / 9.0);
    // Nonlinear IER health curve: low exclusive use yields disproportionately lower health gain
    var healthFactor = Math.pow(ex, 1.35) * coverageFactor;
    var lives = Math.round(300 * healthFactor);
    var benefit = +(2.4 * (0.583 * healthFactor + 0.417 * ex * coverageFactor)).toFixed(2);
    var co2 = +(10.0 * ex * coverageFactor).toFixed(1);
    var bcr = Math.round((benefit * 1000) / inv);

    kpiLives.textContent = lives + ' 万人';
    kpiBenefit.textContent = '$' + benefit.toFixed(2) + ' 万亿';
    kpiCo2.textContent = co2.toFixed(1) + ' 亿吨';
    kpiBcr.textContent = bcr + ' : 1';
  }
  if (invSlider && exSlider) {
    invSlider.addEventListener('input', updateSim);
    exSlider.addEventListener('input', updateSim);
    updateSim();
  }

  // --- 复制引用按钮 -----------------------------------------------------------
  var copyBtn = document.getElementById('copy-cite-btn');
  var citeText = document.getElementById('cite-text');
  if (copyBtn && citeText) {
    copyBtn.addEventListener('click', function () {
      var fullCite = citeText.textContent.trim() + ' ' + window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(fullCite).then(function () {
          copyBtn.textContent = '已复制引用 ✓';
          setTimeout(function () { copyBtn.textContent = '复制引用文本'; }, 2000);
        });
      }
    });
  }
})();
