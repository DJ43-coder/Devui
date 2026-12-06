/* =========================================
   Screen 1: Assigned Recovery Batches
   operations-section/operations.js
   ========================================= */

// Temporary mock data (replace with ../shared/api.js calls when backend is ready)
const MOCK_BATCHES = [
  {
    batchId: 'BATCH-WM-001',
    productType: 'Washing Machine',
    totalProducts: 100,
    products: [
      { id: 'WM001', brandModel: 'LG FHM1207', status: 'Pending', doneParts: 0, totalParts: 10, safetyFlag: 'Intact' },
      { id: 'WM002', brandModel: 'LG FHM1207', status: 'In Progress', doneParts: 6, totalParts: 10, safetyFlag: 'Intact' },
      { id: 'WM003', brandModel: 'LG FHM1207', status: 'Completed', doneParts: 10, totalParts: 10, safetyFlag: 'Damaged' },
      { id: 'WM004', brandModel: 'LG FHM1207', status: 'On Hold', doneParts: 3, totalParts: 10, safetyFlag: 'Hazard' },
      { id: 'WM005', brandModel: 'LG FHM1207', status: 'Pending', doneParts: 0, totalParts: 10, safetyFlag: 'Intact' },
      { id: 'WM006', brandModel: 'LG FHM1207', status: 'In Progress', doneParts: 4, totalParts: 10, safetyFlag: 'Damaged' },
      { id: 'WM007', brandModel: 'LG FHM1207', status: 'Completed', doneParts: 10, totalParts: 10, safetyFlag: 'Intact' },
      { id: 'WM008', brandModel: 'LG FHM1207', status: 'Pending', doneParts: 0, totalParts: 10, safetyFlag: 'Intact' },
      { id: 'WM009', brandModel: 'LG FHM1207', status: 'In Progress', doneParts: 7, totalParts: 10, safetyFlag: 'Intact' },
      { id: 'WM010', brandModel: 'LG FHM1207', status: 'On Hold', doneParts: 2, totalParts: 10, safetyFlag: 'Hazard' }
    ]
  },
  {
    batchId: 'BATCH-WM-002',
    productType: 'Washing Machine',
    totalProducts: 100,
    products: [
      { id: 'WM101', brandModel: 'Samsung WW70T', status: 'In Progress', doneParts: 5, totalParts: 12, safetyFlag: 'Intact' },
      { id: 'WM102', brandModel: 'Samsung WW70T', status: 'Pending', doneParts: 0, totalParts: 12, safetyFlag: 'Intact' },
      { id: 'WM103', brandModel: 'Samsung WW70T', status: 'Completed', doneParts: 12, totalParts: 12, safetyFlag: 'Intact' },
      { id: 'WM104', brandModel: 'Samsung WW70T', status: 'On Hold', doneParts: 1, totalParts: 12, safetyFlag: 'Damaged' },
      { id: 'WM105', brandModel: 'Samsung WW70T', status: 'Pending', doneParts: 0, totalParts: 12, safetyFlag: 'Hazard' }
    ]
  },
  {
    batchId: 'BATCH-WM-003',
    productType: 'Washing Machine',
    totalProducts: 100,
    products: [
      { id: 'WM201', brandModel: 'Bosch WGA142', status: 'Pending', doneParts: 0, totalParts: 10, safetyFlag: 'Intact' },
      { id: 'WM202', brandModel: 'Bosch WGA142', status: 'Pending', doneParts: 0, totalParts: 10, safetyFlag: 'Damaged' },
      { id: 'WM203', brandModel: 'Bosch WGA142', status: 'In Progress', doneParts: 8, totalParts: 10, safetyFlag: 'Intact' },
      { id: 'WM204', brandModel: 'Bosch WGA142', status: 'Completed', doneParts: 10, totalParts: 10, safetyFlag: 'Intact' }
    ]
  }
];

const ROWS_PER_PAGE = 4;

const state = {
  selectedBatchId: MOCK_BATCHES[0].batchId,
  currentPage: 1
};

// DOM References
const batchGridEl = document.getElementById('batchGrid');
const selectedBatchIdEl = document.getElementById('selectedBatchId');
const selectedProductTypeEl = document.getElementById('selectedProductType');
const selectedTotalProductsEl = document.getElementById('selectedTotalProducts');
const productsTableBodyEl = document.getElementById('productsTableBody');
const paginationInfoEl = document.getElementById('paginationInfo');
const paginationControlsEl = document.getElementById('paginationControls');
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
    case 'On Hold':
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
    case 'Intact':
    default:
      return 'badge-intact';
  }
}

function getSelectedBatch() {
  return MOCK_BATCHES.find((b) => b.batchId === state.selectedBatchId) || MOCK_BATCHES[0];
}

function renderBatchCards() {
  batchGridEl.innerHTML = MOCK_BATCHES.map((batch) => {
    const isSelected = batch.batchId === state.selectedBatchId;
    return `
      <article class="batch-card ${isSelected ? 'is-selected' : ''}">
        <div class="batch-card-id">Batch ID: ${batch.batchId}</div>
        <div class="batch-card-meta">Product Type: ${batch.productType}</div>
        <div class="batch-card-meta">Products: ${batch.totalProducts}</div>
        <button
          type="button"
          class="btn ${isSelected ? 'btn-primary' : 'btn-outline'}"
          data-batch-id="${batch.batchId}"
        >
          ${isSelected ? 'Batch Open' : 'Open Batch'}
        </button>
      </article>
    `;
  }).join('');

  batchGridEl.querySelectorAll('button[data-batch-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedBatchId = btn.dataset.batchId;
      state.currentPage = 1;
      renderAll();
    });
  });
}

function renderSelectedBatchBanner() {
  const batch = getSelectedBatch();
  selectedBatchIdEl.textContent = batch.batchId;
  selectedProductTypeEl.textContent = batch.productType;
  selectedTotalProductsEl.textContent = batch.totalProducts;
}

function renderProductsTable() {
  const batch = getSelectedBatch();
  const totalItems = batch.products.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ROWS_PER_PAGE));

  if (state.currentPage > totalPages) {
    state.currentPage = totalPages;
  }

  const startIdx = (state.currentPage - 1) * ROWS_PER_PAGE;
  const pageItems = batch.products.slice(startIdx, startIdx + ROWS_PER_PAGE);

  productsTableBodyEl.innerHTML = pageItems.map((item) => {
    const pct = Math.round((item.doneParts / item.totalParts) * 100);
    return `
      <tr>
        <td class="product-id-cell">${item.id}</td>
        <td>${item.brandModel}</td>
        <td>
          <span class="badge ${getStatusBadgeClass(item.status)}">${item.status}</span>
        </td>
        <td>
          <div class="progress-wrap">
            <span class="progress-text">${item.doneParts} / ${item.totalParts} Parts</span>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${pct}%;"></div>
            </div>
          </div>
        </td>
        <td>
          <span class="badge ${getSafetyBadgeClass(item.safetyFlag)}">${item.safetyFlag}</span>
        </td>
        <td class="action-col">
          <button
            type="button"
            class="btn btn-primary open-product-btn"
            data-product-id="${item.id}"
          >
            Open Product
          </button>
        </td>
      </tr>
    `;
  }).join('');

  // Bind Open Product action
  productsTableBodyEl.querySelectorAll('.open-product-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const productId = btn.dataset.productId;
      openProductWorkbench(batch.batchId, productId);
    });
  });

  // Update pagination info
  const showingFrom = totalItems === 0 ? 0 : startIdx + 1;
  const showingTo = Math.min(startIdx + ROWS_PER_PAGE, totalItems);
  paginationInfoEl.textContent = `Showing ${showingFrom}–${showingTo} of ${totalItems} loaded products`;

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  let html = `
    <button type="button" class="page-btn" data-page="${state.currentPage - 1}" ${state.currentPage === 1 ? 'disabled' : ''}>
      &lsaquo;
    </button>
  `;

  for (let p = 1; p <= totalPages; p++) {
    html += `
      <button type="button" class="page-btn ${p === state.currentPage ? 'active' : ''}" data-page="${p}">
        ${p}
      </button>
    `;
  }

  html += `
    <button type="button" class="page-btn" data-page="${state.currentPage + 1}" ${state.currentPage === totalPages ? 'disabled' : ''}>
      &rsaquo;
    </button>
  `;

  paginationControlsEl.innerHTML = html;

  paginationControlsEl.querySelectorAll('.page-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetPage = Number(btn.dataset.page);
      if (targetPage >= 1 && targetPage <= totalPages) {
        state.currentPage = targetPage;
        renderProductsTable();
      }
    });
  });
}

function openProductWorkbench(batchId, productId) {
  // Persist selection so Screen 2 (Dismantling Workbench) knows which unit to load
  sessionStorage.setItem('revive_active_batch', batchId);
  sessionStorage.setItem('revive_active_product', productId);

  // Swap this alert with: window.location.href = `./workbench.html?batch=${batchId}&product=${productId}`;
  window.location.href = './workbench.html';
}

// Sidebar collapse toggle (<< button from wireframe)
toggleSidebarBtn.addEventListener('click', () => {
  sidebarEl.classList.toggle('collapsed');
  toggleSidebarBtn.innerHTML = sidebarEl.classList.contains('collapsed') ? '&raquo;' : '&laquo;';
});

function renderAll() {
  renderBatchCards();
  renderSelectedBatchBanner();
  renderProductsTable();
}

// Initial render
renderAll();
