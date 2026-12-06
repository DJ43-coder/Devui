renderInspectorShell({ activeNav: 'home', breadcrumb: 'Inspector Home' });

const kpis = [
  { label: 'Assigned Batches', value: QC_MOCK_DATA.kpis.assignedBatches, tag: 'Active Queue' },
  { label: 'Pending Component Tests', value: QC_MOCK_DATA.kpis.pendingTests, tag: 'Visual / Func / Elec' },
  { label: 'Completed Today', value: QC_MOCK_DATA.kpis.completedToday, tag: QC_MOCK_DATA.inspector.shift },
  { label: 'QC Pass Rate', value: QC_MOCK_DATA.kpis.passRate, tag: 'Target ≥ 90%' }
];

document.getElementById('kpi-grid').innerHTML = kpis.map(k => `
  <div class="kpi-card">
    <div class="kpi-label">${k.label}</div>
    <div class="kpi-value">${k.value}</div>
    <span class="kpi-accent">${k.tag}</span>
  </div>
`).join('');

document.getElementById('active-queue-list').innerHTML = QC_MOCK_DATA.batches.map(b => `
  <div class="queue-row">
    <div>
      <strong>${b.batchId} — ${b.componentType}</strong>
      <span>${b.totalProducts} Units • Due ${b.dueDate}</span>
    </div>
    <a href="../operations-section/operations.html" class="btn btn-soft btn-sm">Inspect</a>
  </div>
`).join('');
