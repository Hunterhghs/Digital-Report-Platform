/* ============================================================================
   Digital Report № 2026-193 — 清洁转型（中文完整版）Interactive Charts
   Palette: Deep Petrol-Teal, Electric Cyan, Solar Citrine & Coral Accent
   ============================================================================ */
(function () {
  if (typeof Chart === 'undefined') return;

  Chart.defaults.font.family = '"PingFang SC", "Noto Sans SC", "Inter", sans-serif';
  Chart.defaults.color = '#374b54';

  var PETROL = '#0d3b46';
  var CYAN = '#0e7490';
  var BRIGHT = '#06b6d4';
  var TEAL = '#14b8a6';
  var CITRINE = '#d97706';
  var GOLD = '#eab308';
  var CORAL = '#e11d48';
  var SLATE = '#94a3b8';

  // --- 图 2-1: 2018–2030 全球清洁转型投资 vs 化石供给投资 ---------------------
  var invEl = document.getElementById('chart-inv-trend');
  if (invEl) {
    new Chart(invEl, {
      type: 'bar',
      data: {
        labels: ['2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026E', '2026–30 年均'],
        datasets: [
          {
            type: 'bar',
            label: '清洁能源与转型投资（万亿美元）',
            data: [1.05, 1.12, 1.18, 1.42, 1.68, 1.92, 2.13, 2.3, 2.42, 2.9],
            backgroundColor: PETROL,
            borderRadius: 4,
            yAxisID: 'y',
          },
          {
            type: 'bar',
            label: '传统化石能源供给投资（万亿美元）',
            data: [1.02, 1.0, 0.88, 0.94, 0.98, 1.02, 1.01, 1.0, 1.03, 0.94],
            backgroundColor: SLATE,
            borderRadius: 4,
            yAxisID: 'y',
          },
          {
            type: 'line',
            label: '清洁 / 化石投资比值（倍，右轴）',
            data: [1.0, 1.1, 1.3, 1.5, 1.7, 1.9, 2.1, 2.3, 2.35, 3.1],
            borderColor: CITRINE,
            backgroundColor: GOLD,
            borderWidth: 2.8,
            tension: 0.3,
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
          y: { beginAtZero: true, max: 3.5, title: { display: true, text: '年度投资规模（万亿美元）' }, grid: { color: '#e6f0f3' } },
          y1: { position: 'right', min: 0.5, max: 3.6, title: { display: true, text: '清洁/化石投资比值（倍）' }, grid: { drawOnChartArea: false } },
          x: { grid: { display: false } },
        },
      },
    });
  }

  // --- 图 3-1: 2025 全球 692 GW 新增可再生装机切换视图 ------------------------
  var capEl = document.getElementById('chart-capacity');
  var capChart = null;
  function renderCap(mode) {
    if (!capEl) return;
    if (capChart) capChart.destroy();
    if (mode === 'tech') {
      capChart = new Chart(capEl, {
        type: 'doughnut',
        data: {
          labels: ['太阳能光伏：542 GW (78.3%)', '风电（陆上+海上）：128 GW (18.5%)', '水电：16 GW (2.3%)', '生物质能及其他：6 GW (0.9%)'],
          datasets: [{ data: [542, 128, 16, 6], backgroundColor: [PETROL, CYAN, TEAL, GOLD], borderWidth: 2, borderColor: '#fff' }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '56%',
          plugins: { legend: { position: 'bottom', labels: { padding: 14 } } },
        },
      });
    } else {
      capChart = new Chart(capEl, {
        type: 'bar',
        data: {
          labels: ['亚洲（含中国、印度等）', '欧洲', '北美洲', '拉丁美洲与加勒比', '中东与非洲', '大洋洲及其他'],
          datasets: [
            {
              label: '2025 年新增可再生装机容量（GW）',
              data: [513.3, 76.5, 58.2, 24.8, 12.1, 7.1],
              backgroundColor: [PETROL, CYAN, BRIGHT, TEAL, CITRINE, SLATE],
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
            x: { beginAtZero: true, max: 580, title: { display: true, text: '新增装机容量（GW，总计 692 GW）' }, grid: { color: '#e6f0f3' } },
            y: { grid: { display: false } },
          },
        },
      });
    }
  }
  if (capEl) {
    renderCap('region');
    document.querySelectorAll('[data-cap-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-cap-view]').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        renderCap(btn.getAttribute('data-cap-view'));
      });
    });
  }

  // --- 图 4-1: 八大核心部门商业成熟度 × 系统减排潜力气泡矩阵 -------------------
  var matEl = document.getElementById('chart-matrix');
  if (matEl) {
    new Chart(matEl, {
      type: 'bubble',
      data: {
        datasets: [
          { label: '能源与电力系统', data: [{ x: 9.0, y: 8.6, r: 22 }], backgroundColor: 'rgba(13, 59, 70, 0.82)' },
          { label: '交通运输（EV与航运）', data: [{ x: 8.0, y: 7.5, r: 19 }], backgroundColor: 'rgba(14, 116, 144, 0.82)' },
          { label: '工业制造（钢铁/水泥/化工）', data: [{ x: 4.6, y: 8.6, r: 20 }], backgroundColor: 'rgba(225, 29, 72, 0.78)' },
          { label: '建筑与城市系统', data: [{ x: 7.4, y: 6.1, r: 16 }], backgroundColor: 'rgba(20, 184, 166, 0.82)' },
          { label: '农业与土地利用', data: [{ x: 4.8, y: 6.3, r: 15 }], backgroundColor: 'rgba(217, 119, 6, 0.82)' },
          { label: '数字基础设施与 AI 算力', data: [{ x: 7.8, y: 4.4, r: 13 }], backgroundColor: 'rgba(6, 182, 212, 0.82)' },
          { label: '水资源与循环经济', data: [{ x: 6.2, y: 4.8, r: 13 }], backgroundColor: 'rgba(59, 130, 246, 0.78)' },
          { label: '终端消费与生活方式', data: [{ x: 4.3, y: 5.0, r: 11 }], backgroundColor: 'rgba(148, 163, 184, 0.82)' },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } },
        scales: {
          x: { min: 3, max: 10, title: { display: true, text: '技术商业化与规模部署成熟度评分（1–10 分）' }, grid: { color: '#e6f0f3' } },
          y: { min: 3, max: 10, title: { display: true, text: '系统脱碳与资源效率提升潜力评分（1–10 分）' }, grid: { color: '#e6f0f3' } },
        },
      },
    });
  }

  // --- 图 6-1: 全球五大区域清洁转型五维能力指数对比 ----------------------------
  var rdyEl = document.getElementById('chart-readiness');
  if (rdyEl) {
    new Chart(rdyEl, {
      type: 'bar',
      data: {
        labels: ['技术创新与专利', '绿色资本供给', '电网与基础设施', '政策与制度能力', '清洁制造供应链'],
        datasets: [
          { label: '发达经济体（美/欧/日）', data: [92, 88, 76, 85, 62], backgroundColor: PETROL },
          { label: '中国', data: [86, 84, 88, 84, 95], backgroundColor: CYAN },
          { label: '新兴亚洲（印度/东盟）', data: [52, 54, 56, 62, 58], backgroundColor: TEAL },
          { label: '拉丁美洲', data: [46, 48, 55, 58, 42], backgroundColor: CITRINE },
          { label: '撒哈拉以南非洲', data: [26, 22, 28, 36, 24], backgroundColor: CORAL },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top', labels: { boxWidth: 12, font: { size: 11.5 } } } },
        scales: {
          y: { beginAtZero: true, max: 105, title: { display: true, text: '能力评估指数（0–100 分）' }, grid: { color: '#e6f0f3' } },
          x: { grid: { display: false } },
        },
      },
    });
  }

  // --- 图 8-1: 2025–2050 三阶段演进路径与政策加速器模拟 ------------------------
  var roadEl = document.getElementById('chart-roadmap');
  var gridSlider = document.getElementById('road-grid');
  var finSlider = document.getElementById('road-fin');
  var gridVal = document.getElementById('road-grid-val');
  var finVal = document.getElementById('road-fin-val');
  var rPower = document.getElementById('rkpi-power');
  var rEv = document.getElementById('rkpi-ev');
  var rInd = document.getElementById('rkpi-ind');
  var rCarb = document.getElementById('rkpi-carb');

  if (roadEl && gridSlider && finSlider) {
    var years = ['2025', '2030', '2035', '2040', '2045', '2050'];
    var roadChart = new Chart(roadEl, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          { label: '清洁电力占全球发电量比例（%）', data: [42, 60, 74, 85, 91, 95], borderColor: PETROL, borderWidth: 2.8, tension: 0.3 },
          { label: '新能源乘用车占新车销量比例（%）', data: [25, 52, 72, 85, 92, 96], borderColor: TEAL, borderWidth: 2.6, tension: 0.3 },
          { label: '工业部门清洁能源与绿氢渗透率（%）', data: [12, 22, 40, 60, 75, 86], borderColor: CITRINE, borderWidth: 2.4, tension: 0.3 },
          { label: '全球 GDP 碳排放强度指数（2025=100）', data: [100, 76, 52, 33, 18, 8], borderColor: CORAL, borderDash: [6, 4], borderWidth: 2.6, tension: 0.3 },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { position: 'top', labels: { boxWidth: 14, font: { size: 11.5 } } } },
        scales: {
          y: { beginAtZero: true, max: 105, title: { display: true, text: '占比（%） / 指数（2025 = 100）' }, grid: { color: '#e6f0f3' } },
          x: { grid: { display: false } },
        },
      },
    });

    function updateRoad() {
      var g = Number(gridSlider.value); // 30 - 100
      var f = Number(finSlider.value);  // 0 - 500 bps
      gridVal.textContent = g + '%';
      finVal.textContent = '-' + f + ' bps';

      var k = 0.55 + 0.30 * ((g - 30) / 70) + 0.20 * (f / 500);
      var p2050 = Math.min(98, Math.round(42 + (95 - 42) * k));
      var e2050 = Math.min(98, Math.round(25 + (96 - 25) * k));
      var i2050 = Math.min(92, Math.round(12 + (86 - 12) * k));
      var c2050 = Math.max(5, Math.round(100 - (100 - 8) * k));

      var fracP = [0, 0.34, 0.60, 0.81, 0.92, 1];
      var fracE = [0, 0.38, 0.66, 0.85, 0.94, 1];
      var fracI = [0, 0.14, 0.38, 0.65, 0.85, 1];
      var fracC = [0, 0.26, 0.52, 0.73, 0.89, 1];

      roadChart.data.datasets[0].data = fracP.map(function (t) { return Math.round(42 + t * (p2050 - 42)); });
      roadChart.data.datasets[1].data = fracE.map(function (t) { return Math.round(25 + t * (e2050 - 25)); });
      roadChart.data.datasets[2].data = fracI.map(function (t) { return Math.round(12 + t * (i2050 - 12)); });
      roadChart.data.datasets[3].data = fracC.map(function (t) { return Math.round(100 - t * (100 - c2050)); });
      roadChart.update();

      rPower.textContent = p2050 + '%';
      rEv.textContent = e2050 + '%';
      rInd.textContent = i2050 + '%';
      rCarb.textContent = String(c2050);
    }

    gridSlider.addEventListener('input', updateRoad);
    finSlider.addEventListener('input', updateRoad);
    document.querySelectorAll('[data-road-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-road-preset]').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        if (btn.getAttribute('data-road-preset') === 'moderate') {
          gridSlider.value = 55;
          finSlider.value = 150;
        } else {
          gridSlider.value = 90;
          finSlider.value = 400;
        }
        updateRoad();
      });
    });
    updateRoad();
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
