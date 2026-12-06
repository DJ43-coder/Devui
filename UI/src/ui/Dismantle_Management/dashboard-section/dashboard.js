/* =========================================
   Dashboard Section — Charts & Priority Queue
   dashboard-section/dashboard.js
   ========================================= */

const PRIORITY_QUEUE = [
  { batchId: 'BATCH-WM-001', productId: 'WM002', brandModel: 'LG FHM1207', status: 'In Progress', safetyFlag: 'Intact' },
  { batchId: 'BATCH-WM-001', productId: 'WM004', brandModel: 'LG FHM1207', status: 'On Hold', safetyFlag: 'Hazard' },
  { batchId: 'BATCH-WM-002', productId: 'WM101', brandModel: 'Samsung WW70T', status: 'In Progress', safetyFlag: 'Intact' },
  { batchId: 'BATCH-WM-002', productId: 'WM105', brandModel: 'Samsung WW70T', status: 'Pending', safetyFlag: 'Hazard' },
  { batchId: 'BATCH-WM-003', productId: 'WM203', brandModel: 'Bosch WGA142', status: 'In Progress', safetyFlag: 'Damaged' }
];

const priorityQueueBodyEl = document.getElementById('priorityQueueBody');
const sidebarEl = document.getElementById('sidebar');
const toggleSidebarBtn = document.getElementById('toggleSidebarBtn');

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Pending':
      return 'badge-pending';
    case 'In Progress':
      return 'badge-progress';
    case 'Completed':
      return 'badge-completed';
    default:
      return 'badge-hold';
  }
}

function getSafetyBadgeClass(flag) {
  switch (flag) {
    case 'Hazard':
      return 'badge-hazard';
    case 'Damaged':
      return 'badge-damaged';
    default:
      return 'badge-intact';
  }
}

function renderPriorityQueue() {
  priorityQueueBodyEl.innerHTML = PRIORITY_QUEUE.map((item) => `
    <tr>
      <td class="bold-cell">${item.batchId}</td>
      <td class="bold-cell">${item.productId}</td>
      <td>${item.brandModel}</td>
      <td><span class="badge ${getStatusBadgeClass(item.status)}">${item.status}</span></td>
      <td><span class="badge ${getSafetyBadgeClass(item.safetyFlag)}">${item.safetyFlag}</span></td>
      <td class="action-col">
        <button
          type="button"
          class="btn btn-primary resume-btn"
          data-batch="${item.batchId}"
          data-product="${item.productId}"
        >
          Open Workbench
        </button>
      </td>
    </tr>
  `).join('');

  priorityQueueBodyEl.querySelectorAll('.resume-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sessionStorage.setItem('revive_active_batch', btn.dataset.batch);
      sessionStorage.setItem('revive_active_product', btn.dataset.product);
      window.location.href = '../operations-section/workbench.html';
    });
  });
}

function initCharts() {
  // 1. Unit Status by Stage (Bar Chart — Light Sunset Progression)
  const barCtx = document.getElementById('stageBarChart');
  new Chart(barCtx, {
    type: 'bar',
    data: {
      labels: ['Pending', 'In Progress', 'Completed', 'On Hold / Hazard'],
      datasets: [
        {
          label: 'Units',
          data: [14, 9, 18, 3],
          backgroundColor: ['#F7D08A', '#F3A072', '#E07139', '#AC3935'],
          borderRadius: 6,
          maxBarThickness: 48
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: '#E2E8F0' },
          ticks: { color: '#475569' }
        },
        x: {
          grid: { display: false },
          ticks: { color: '#1E293B', font: { weight: '600' } }
        }
      }
    }
  });

  // 2. Component Recovery Split (Doughnut Chart)
  const doughnutCtx = document.getElementById('recoveryDoughnutChart');
  new Chart(doughnutCtx, {
    type: 'doughnut',
    data: {
      labels: ['Recovered', 'Pending', 'Damaged', 'Scrap'],
      datasets: [
        {
          data: [142, 34, 18, 9],
          backgroundColor: ['#F3A072', '#F7D08A', '#E07139', '#AC3935'],
          borderWidth: 2,
          borderColor: '#FFFFFF'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '64%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: '#334155',
            padding: 16,
            usePointStyle: true
          }
        }
      }
    }
  });
}

// Sidebar collapse toggle
toggleSidebarBtn.addEventListener('click', () => {
  sidebarEl.classList.toggle('collapsed');
  toggleSidebarBtn.innerHTML = sidebarEl.classList.contains('collapsed') ? '&raquo;' : '&laquo;';
});

// Initialize
renderPriorityQueue();
initCharts();
