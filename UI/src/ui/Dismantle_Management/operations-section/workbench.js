/* =========================================
   Screen 2: Dismantling Workbench
   operations-section/workbench.js
   ========================================= */

const ROWS_PER_PAGE = 7;

// Load batch & product passed from Screen 1 (fallback to wireframe defaults)
const activeBatch = sessionStorage.getItem('revive_active_batch') || 'BATCH-WM-001';
const activeProduct = sessionStorage.getItem('revive_active_product') || 'WM-500';

const state = {
  batchId: activeBatch,
  productName: `Washing Machine ${activeProduct}`,
  assignedDate: '02-Dec-2026',
  status: 'In Progress',
  currentPage: 1,
  noteAuthor: 'Technician A',
  noteTimestamp: '03-Dec-2026, 10:45 PM',
  notesText:
    'Motor removed successfully.\nMinor rust observed on mounting bracket.\nNo visible cracks detected.',
  components: [
    { name: 'Outer Body', bomLevel: 'Level 1', sparePartId: 'SP-001', condition: 'Recovered' },
    { name: 'Main Drum Assembly', bomLevel: 'Level 1', sparePartId: 'SP-002', condition: 'Recovered' },
    { name: 'Inverter Drive Motor', bomLevel: 'Level 2', sparePartId: 'SP-003', condition: 'Recovered' },
    { name: 'Control PCB Module', bomLevel: 'Level 2', sparePartId: 'SP-004', condition: 'Recovered' },
    { name: 'Drain Pump Assembly', bomLevel: 'Level 2', sparePartId: 'SP-005', condition: 'Damaged' },
    { name: 'Door Lock Switch', bomLevel: 'Level 2', sparePartId: 'SP-006', condition: 'Recovered' },
    { name: 'Inlet Solenoid Valve', bomLevel: 'Level 2', sparePartId: 'SP-007', condition: 'Pending' },
    { name: 'Shock Absorber Set', bomLevel: 'Level 1', sparePartId: 'SP-008', condition: 'Pending' },
    { name: 'Heating Element', bomLevel: 'Level 2', sparePartId: 'SP-009', condition: 'Pending' },
    { name: 'Wiring Harness', bomLevel: 'Level 3', sparePartId: 'SP-010', condition: 'Pending' }
  ]
};

// DOM References
const infoBatchIdEl = document.getElementById('infoBatchId');
const infoProductEl = document.getElementById('infoProduct');
const infoAssignedDateEl = document.getElementById('infoAssignedDate');
const infoStatusBadgeEl = document.getElementById('infoStatusBadge');

const componentsTableBodyEl = document.getElementById('componentsTableBody');
const paginationInfoEl = document.getElementById('paginationInfo');
const paginationControlsEl = document.getElementById('paginationControls');
const progressPillEl = document.getElementById('progressPill');

const notesDisplayEl = document.getElementById('notesDisplay');
const notesTextareaEl = document.getElementById('notesTextarea');
const noteAuthorEl = document.getElementById('noteAuthor');
const noteTimestampEl = document.getElementById('noteTimestamp');
const editNoteBtn = document.getElementById('editNoteBtn');
const saveNoteBtn = document.getElementById('saveNoteBtn');
const cancelNoteBtn = document.getElementById('cancelNoteBtn');

const saveProgressBtn = document.getElementById('saveProgressBtn');
const completeDismantlingBtn = document.getElementById('completeDismantlingBtn');
const proceedQcBtn = document.getElementById('proceedQcBtn');

const updateModalEl = document.getElementById('updateModal');
const updateComponentForm = document.getElementById('updateComponentForm');
const editComponentIndexEl = document.getElementById('editComponentIndex');
const editComponentNameEl = document.getElementById('editComponentName');
const editSparePartIdEl = document.getElementById('editSparePartId');
const editConditionEl = document.getElementById('editCondition');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');

const sidebarEl = document.getElementById('sidebar');
const toggleSidebarBtn = document.getElementById('toggleSidebarBtn');
const toastEl = document.getElementById('toastMessage');

let toastTimer = null;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 2800);
}

function getConditionBadgeClass(condition) {
  switch (condition) {
    case 'Recovered':
      return 'badge-recovered';
    case 'Damaged':
      return 'badge-damaged';
    case 'Scrap':
      return 'badge-scrap';
    case 'Pending':
    default:
      return 'badge-pending';
  }
}

function getProcessedCount() {
  return state.components.filter((c) => c.condition !== 'Pending').length;
}

function renderProductInfo() {
  infoBatchIdEl.textContent = state.batchId;
  infoProductEl.textContent = state.productName;
  infoAssignedDateEl.textContent = state.assignedDate;
  infoStatusBadgeEl.textContent = state.status;
  infoStatusBadgeEl.className = `badge ${
    state.status === 'Completed' ? 'badge-completed' : 'badge-progress'
  }`;
}

function renderProgress() {
  const processed = getProcessedCount();
  const total = state.components.length;
  progressPillEl.textContent = `Progress: ${processed} / ${total} Components Processed`;
}

function renderComponentsTable() {
  const totalItems = state.components.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ROWS_PER_PAGE));

  if (state.currentPage > totalPages) {
    state.currentPage = totalPages;
  }

  const startIdx = (state.currentPage - 1) * ROWS_PER_PAGE;
  const pageItems = state.components.slice(startIdx, startIdx + ROWS_PER_PAGE);

  componentsTableBodyEl.innerHTML = pageItems
    .map((comp, idx) => {
      const globalIndex = startIdx + idx;
      return `
        <tr>
          <td class="component-name-cell">${comp.name}</td>
          <td>${comp.bomLevel}</td>
          <td>${comp.sparePartId}</td>
          <td>
            <span class="badge ${getConditionBadgeClass(comp.condition)}">${comp.condition}</span>
          </td>
          <td class="action-col">
            <button
              type="button"
              class="btn btn-primary update-comp-btn"
              data-index="${globalIndex}"
            >
              Update
            </button>
          </td>
        </tr>
      `;
    })
    .join('');

  componentsTableBodyEl.querySelectorAll('.update-comp-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openUpdateModal(Number(btn.dataset.index));
    });
  });

  const showingFrom = totalItems === 0 ? 0 : startIdx + 1;
  const showingTo = Math.min(startIdx + ROWS_PER_PAGE, totalItems);
  paginationInfoEl.textContent = `Showing ${showingFrom}–${showingTo} of ${totalItems} components`;

  renderPagination(totalPages);
  renderProgress();
}

function renderPagination(totalPages) {
  let html = `
    <button type="button" class="page-btn" data-page="${state.currentPage - 1}" ${
      state.currentPage === 1 ? 'disabled' : ''
    }>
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
    <button type="button" class="page-btn" data-page="${state.currentPage + 1}" ${
      state.currentPage === totalPages ? 'disabled' : ''
    }>
      &rsaquo;
    </button>
  `;

  paginationControlsEl.innerHTML = html;

  paginationControlsEl.querySelectorAll('.page-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetPage = Number(btn.dataset.page);
      if (targetPage >= 1 && targetPage <= totalPages) {
        state.currentPage = targetPage;
        renderComponentsTable();
      }
    });
  });
}

function renderNotes() {
  notesDisplayEl.textContent = state.notesText;
  noteAuthorEl.textContent = state.noteAuthor;
  noteTimestampEl.textContent = state.noteTimestamp;
}

/* ---------- Modal Logic ---------- */
function openUpdateModal(index) {
  const comp = state.components[index];
  if (!comp) return;

  editComponentIndexEl.value = index;
  editComponentNameEl.value = comp.name;
  editSparePartIdEl.value = comp.sparePartId;
  editConditionEl.value = comp.condition;

  updateModalEl.classList.remove('hidden');
}

function closeUpdateModal() {
  updateModalEl.classList.add('hidden');
}

updateComponentForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const idx = Number(editComponentIndexEl.value);
  state.components[idx].sparePartId = editSparePartIdEl.value.trim();
  state.components[idx].condition = editConditionEl.value;

  closeUpdateModal();
  renderComponentsTable();
  showToast(`Updated ${state.components[idx].name} to ${state.components[idx].condition}.`);
});

closeModalBtn.addEventListener('click', closeUpdateModal);
cancelModalBtn.addEventListener('click', closeUpdateModal);
updateModalEl.addEventListener('click', (e) => {
  if (e.target === updateModalEl) closeUpdateModal();
});

/* ---------- Notes Edit Logic ---------- */
editNoteBtn.addEventListener('click', () => {
  notesTextareaEl.value = state.notesText;
  notesDisplayEl.classList.add('hidden');
  notesTextareaEl.classList.remove('hidden');
  editNoteBtn.classList.add('hidden');
  saveNoteBtn.classList.remove('hidden');
  cancelNoteBtn.classList.remove('hidden');
  notesTextareaEl.focus();
});

cancelNoteBtn.addEventListener('click', () => {
  notesDisplayEl.classList.remove('hidden');
  notesTextareaEl.classList.add('hidden');
  editNoteBtn.classList.remove('hidden');
  saveNoteBtn.classList.add('hidden');
  cancelNoteBtn.classList.add('hidden');
});

saveNoteBtn.addEventListener('click', () => {
  state.notesText = notesTextareaEl.value.trim() || 'No observations recorded.';
  state.noteTimestamp = new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  renderNotes();
  cancelNoteBtn.click();
  showToast('Observations & notes saved.');
});

/* ---------- Bottom Action Buttons ---------- */
saveProgressBtn.addEventListener('click', () => {
  localStorage.setItem(`revive_workbench_${state.batchId}_${activeProduct}`, JSON.stringify(state));
  showToast('Dismantling progress saved.');
});

completeDismantlingBtn.addEventListener('click', () => {
  const processed = getProcessedCount();
  const total = state.components.length;

  if (processed < total) {
    showToast(`Complete all ${total} components first (${processed}/${total} done).`);
    return;
  }

  state.status = 'Completed';
  renderProductInfo();
  showToast('Dismantling marked as Completed.');
});

proceedQcBtn.addEventListener('click', () => {
  if (state.status !== 'Completed') {
    showToast('Mark dismantling as Completed before submitting to QC.');
    return;
  }
  showToast(`Submitted ${state.productName} (${state.batchId}) for QC approval.`);
  // Uncomment when Screen 3 (QC Approvals) is ready:
  // window.location.href = './qc-approvals.html';
});

/* ---------- Sidebar Toggle ---------- */
toggleSidebarBtn.addEventListener('click', () => {
  sidebarEl.classList.toggle('collapsed');
  toggleSidebarBtn.innerHTML = sidebarEl.classList.contains('collapsed') ? '&raquo;' : '&laquo;';
});

/* ---------- Initial Render ---------- */
renderProductInfo();
renderComponentsTable();
renderNotes();