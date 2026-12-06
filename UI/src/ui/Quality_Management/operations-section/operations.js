renderInspectorShell({ activeNav: 'batches', breadcrumb: 'Assigned Batches' });

const MOCK_BATCHES = [
  {
    batchId: 'BCH-2026-101',
    componentType: 'BLDC Motor Assembly',
    totalProducts: 12,
    components: [
      { id: 'CMP-101-01', type: 'BLDC Motor', brand: 'LG Electronics', progress: 'RESUME', submitted: false, score: '92/100 (Grade A)' },
      { id: 'CMP-101-02', type: 'BLDC Motor', brand: 'Bosch', progress: 'START', submitted: false, score: 'Pending' },
      { id: 'CMP-101-03', type: 'BLDC Motor', brand: 'Samsung', progress: 'COMPLETED', submitted: true, score: '88/100 (Grade A)' },
      { id: 'CMP-101-04', type: 'BLDC Motor', brand: 'Whirlpool', progress: 'RESUME', submitted: false, score: 'Stage 2/3' },
      { id: 'CMP-101-05', type: 'BLDC Motor', brand: 'IFB', progress: 'START', submitted: false, score: 'Pending' }
    ]
  },
  {
    batchId: 'BCH-2026-102',
    componentType: 'Inverter Compressor',
    totalProducts: 8,
    components: [
      { id: 'CMP-102-01', type: 'Inverter Compressor', brand: 'Daikin', progress: 'RESUME', submitted: false, score: '95/100 (Grade A)' },
      { id: 'CMP-102-02', type: 'Inverter Compressor', brand: 'Voltas', progress: 'START', submitted: false, score: 'Pending' },
      { id: 'CMP-102-03', type: 'Inverter Compressor', brand: 'Hitachi', progress: 'COMPLETED', submitted: true, score: '79/100 (Grade B)' }
    ]
  },
  {
    batchId: 'BCH-2026-103',
    componentType: 'Main Control PCB',
    totalProducts: 15,
    components: [
      { id: 'CMP-103-01', type: 'Control PCB', brand: 'Samsung', progress: 'START', submitted: false, score: 'Pending' },
      { id: 'CMP-103-02', type: 'Control PCB', brand: 'LG Electronics', progress: 'RESUME', submitted: false, score: '90/100 (Grade A)' }
    ]
  }
];

let selectedBatchIndex = 0;
let currentPage = 1;
const rowsPerPage = 4;

function authorizeBatchSession(batch) {
  sessionStorage.setItem('qc_authorized_batch', JSON.stringify({
    batchId: batch.batchId,
    componentType: batch.componentType,
    unlockedAt: Date.now()
  }));
}

function openTestForComponent(batch, compId) {
  authorizeBatchSession(batch);
  window.location.href = `qc-tests.html?batch=${encodeURIComponent(batch.batchId)}&component=${encodeURIComponent(compId)}`;
}

function renderBatchCards() {
  const container = document.getElementById('batch-cards-container');
  container.innerHTML = MOCK_BATCHES.map((batch, idx) => `
    <div class="batch-card ${idx === selectedBatchIndex ? 'selected' : ''}">
      <div>
        <div class="batch-card-row"><span>Batch ID:</span> <strong>${batch.batchId}</strong></div>
        <div class="batch-card-row"><span>Component Type:</span> <strong>${batch.componentType}</strong></div>
        <div class="batch-card-row"><span>Products:</span> <strong>${batch.totalProducts} Units</strong></div>
      </div>
      <button class="btn ${idx === selectedBatchIndex ? 'btn-primary' : 'btn-secondary'} btn-sm" onclick="selectBatch(${idx})">
        OPEN BATCH
      </button>
    </div>
  `).join('');
}

function selectBatch(index) {
  selectedBatchIndex = index;
  currentPage = 1;
  authorizeBatchSession(MOCK_BATCHES[selectedBatchIndex]);
  renderBatchCards();
  renderSelectedBatchDetails();
}

function renderSelectedBatchDetails() {
  const batch = MOCK_BATCHES[selectedBatchIndex];
  document.getElementById('banner-batch-id').textContent = batch.batchId;
  document.getElementById('banner-product-type').textContent = batch.componentType;
  document.getElementById('banner-total-products').textContent = `${batch.totalProducts} Units`;

  const start = (currentPage - 1) * rowsPerPage;
  const paginated = batch.components.slice(start, start + rowsPerPage);

  const tbody = document.getElementById('components-table-body');
  tbody.innerHTML = paginated.map(comp => {
    const isCompleted = comp.progress === 'COMPLETED' || comp.submitted;
    const progressActionHtml = isCompleted
      ? `<span class="badge badge-completed">SUBMITTED</span>`
      : `
        <button type="button" class="btn btn-soft btn-sm" onclick="openTestForComponent(MOCK_BATCHES[${selectedBatchIndex}], '${comp.id}')">
          ${comp.progress === 'START' ? 'START' : 'RESUME'}
        </button>
      `;

    return `
      <tr>
        <td><strong>${comp.id}</strong></td>
        <td>${comp.type}</td>
        <td>${comp.brand}</td>
        <td>${progressActionHtml}</td>
        <td>
          <button type="button" class="btn btn-secondary btn-sm" onclick="viewComponentResult('${comp.id}', '${comp.type}', '${comp.brand}', '${comp.score}')">
            VIEW
          </button>
        </td>
        <td>
          <button type="button" class="btn btn-secondary btn-sm"
            ${comp.submitted ? 'disabled' : ''}
            onclick="submitComponent('${comp.id}')">
            ${comp.submitted ? 'SUBMITTED' : 'SUBMIT'}
          </button>
        </td>
      </tr>
    `;
  }).join('');

  renderPagination(batch.components.length);
}

function renderPagination(totalItems) {
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const container = document.getElementById('pagination-controls');
  let html = `<button class="page-btn" onclick="changePage(${Math.max(1, currentPage - 1)})">&lt;</button>`;
  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">${i}</button>`;
  }
  html += `<button class="page-btn" onclick="changePage(${Math.min(totalPages, currentPage + 1)})">&gt;</button>`;
  container.innerHTML = html;
}

function changePage(page) {
  currentPage = page;
  renderSelectedBatchDetails();
}

function viewComponentResult(id, type, brand, score) {
  const modal = document.getElementById('result-modal');
  document.getElementById('modal-title').textContent = `${id} — QC Inspection Result`;
  document.getElementById('modal-body').innerHTML = `
    <p><strong>Component Type:</strong> ${type}</p>
    <p><strong>Brand:</strong> ${brand}</p>
    <p><strong>Inspection Outcome:</strong> ${score}</p>
    <p><strong>Visual / Functional / Electrical:</strong> Checked per SOP-QC-09</p>
  `;
  modal.hidden = false;
}

function submitComponent(compId) {
  const batch = MOCK_BATCHES[selectedBatchIndex];
  const item = batch.components.find(c => c.id === compId);
  if (!item) return;

  if (item.progress !== 'RESUME') {
    openTestForComponent(batch, compId);
    return;
  }

  item.progress = 'COMPLETED';
  item.submitted = true;
  renderSelectedBatchDetails();
}

document.getElementById('close-modal-btn').addEventListener('click', () => {
  document.getElementById('result-modal').hidden = true;
});

authorizeBatchSession(MOCK_BATCHES[selectedBatchIndex]);
renderBatchCards();
renderSelectedBatchDetails();
