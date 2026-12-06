renderInspectorShell({ activeNav: 'report', breadcrumb: 'QC Reports' });

function loadAllReports() {
  const reports = [...QC_MOCK_DATA.reports];
  Object.keys(localStorage).forEach(key => {
    if (key.startsWith('qc_completed_')) {
      try {
        const parsed = JSON.parse(localStorage.getItem(key));
        reports.unshift({
          reportId: `QCR-${parsed.componentId.slice(-4)}`,
          componentId: parsed.componentId,
          batchId: parsed.batchId,
          componentType: 'Inspected Unit',
          brand: 'Verified',
          rating: `${parsed.visual.rating}/5`,
          functional: parsed.functional.status,
          electrical: `${parsed.electrical.continuity}/${parsed.electrical.insulation}`,
          status: 'SUBMITTED',
          inspectedAt: 'Just now',
          details: parsed
        });
      } catch (_) {}
    }
  });
  return reports;
}

const allReports = loadAllReports();

document.getElementById('reports-table-body').innerHTML = allReports.map((r, idx) => {
  const badgeClass = r.status === 'APPROVED' || r.status === 'SUBMITTED'
    ? 'badge-completed'
    : 'badge-pending';

  return `
    <tr>
      <td><strong>${r.reportId}</strong></td>
      <td>${r.componentId}</td>
      <td>${r.batchId}</td>
      <td>${r.rating}</td>
      <td>${r.functional}</td>
      <td>${r.electrical}</td>
      <td><span class="badge ${badgeClass}">${r.status}</span></td>
      <td><button class="btn btn-secondary btn-sm" onclick="openReportModal(${idx})">VIEW</button></td>
    </tr>
  `;
}).join('');

function openReportModal(index) {
  const r = allReports[index];
  document.getElementById('report-modal-title').textContent = `${r.reportId} — ${r.componentId}`;
  document.getElementById('report-modal-body').innerHTML = `
    <p><strong>Batch ID:</strong> ${r.batchId}</p>
    <p><strong>Visual Condition Rating:</strong> ${r.rating}</p>
    <p><strong>Functional Status:</strong> ${r.functional}</p>
    <p><strong>Electrical Check:</strong> ${r.electrical}</p>
    <p><strong>Timestamp:</strong> ${r.inspectedAt}</p>
    <p><strong>Status:</strong> ${r.status}</p>
  `;
  document.getElementById('report-modal').hidden = false;
}

function closeReportModal() {
  document.getElementById('report-modal').hidden = true;
}
