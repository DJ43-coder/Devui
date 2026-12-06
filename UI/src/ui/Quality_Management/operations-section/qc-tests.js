renderInspectorShell({ activeNav: 'batches', breadcrumb: 'Component Quality Testing' });

const params = new URLSearchParams(window.location.search);
const batchId = params.get('batch') || 'BCH-2026-101';
const componentId = params.get('component') || 'CMP-101-01';

// Guard: testing stages are not accessible unless authorized from Batches section
const authorizedSession = (() => {
  try {
    return JSON.parse(sessionStorage.getItem('qc_authorized_batch') || 'null');
  } catch (_) {
    return null;
  }
})();

const guardBanner = document.getElementById('batch-guard-notice');
const workflowContainer = document.getElementById('test-workflow-container');

if (!authorizedSession || (params.get('batch') && authorizedSession.batchId !== params.get('batch'))) {
  guardBanner.hidden = false;
  workflowContainer.hidden = true;
}

document.getElementById('component-heading').textContent = `COMPONENT (${componentId})`;
document.getElementById('component-subheading').textContent = `Batch: ${batchId} • Quality Inspection Workflow`;

function goToStep(stepNumber) {
  [1, 2, 3].forEach(step => {
    const panel = document.getElementById(`step-${step}-panel`);
    const pill = document.getElementById(`step-pill-${step}`);
    panel.hidden = step !== stepNumber;

    pill.classList.remove('active', 'completed');
    if (step < stepNumber) {
      pill.classList.add('completed');
    } else if (step === stepNumber) {
      pill.classList.add('active');
    }
  });
}

document.querySelectorAll('.step-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    goToStep(Number(pill.dataset.step));
  });
});

function showToast(message) {
  const toast = document.getElementById('qc-toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2800);
}

function collectTestData() {
  const rating = Number(document.querySelector('input[name="conditionRating"]:checked')?.value || 4);
  const damages = Array.from(document.querySelectorAll('input[name="damage"]:checked')).map(el => el.value);

  const rpm = document.getElementById('rpm-val').value || 'N/A';
  const noise = document.getElementById('noise-val').value || 'N/A';
  const heat = document.getElementById('heat-val').value || 'N/A';
  const functionalStatus = document.querySelector('input[name="functionalStatus"]:checked')?.value || 'PASS';

  const voltage = document.getElementById('voltage-val').value || 'N/A';
  const resistance = document.getElementById('resistance-val').value || 'N/A';
  const continuity = document.querySelector('input[name="continuityTest"]:checked')?.value || 'PASS';
  const insulation = document.querySelector('input[name="insulationTest"]:checked')?.value || 'PASS';

  // Compute A, B, C certification grade
  let grade = 'Grade A (Certified Prime)';
  if (continuity === 'FAIL' || insulation === 'FAIL' || functionalStatus === 'FAIL' || rating <= 2) {
    grade = 'Grade C (Conditional / Salvage)';
  } else if (functionalStatus === 'RECALIBRATE' || rating === 3 || (damages.length > 0 && !damages.includes('None'))) {
    grade = 'Grade B (Certified Standard)';
  }

  return {
    batchId,
    componentId,
    grade,
    engineerName: 'Aarav Sharma',
    engineerId: 'QI-0482',
    attestedDate: new Date().toISOString().split('T')[0],
    visual: {
      rating,
      damages: damages.length ? damages.join(', ') : 'None',
      notes: document.getElementById('notes-step-1').value || '—'
    },
    functional: {
      rpm,
      noise,
      heat,
      status: functionalStatus,
      notes: document.getElementById('notes-step-2').value || '—'
    },
    electrical: {
      voltage,
      resistance,
      continuity,
      insulation,
      notes: document.getElementById('notes-step-3').value || '—'
    }
  };
}

function saveProgress(step) {
  const data = collectTestData();
  localStorage.setItem(`qc_draft_${componentId}`, JSON.stringify(data));
  showToast(`Stage ${step} inspection draft saved for ${componentId}.`);
}

function openPreviewModal() {
  const data = collectTestData();
  const body = document.getElementById('preview-modal-body');
  body.innerHTML = `
    <p><strong>Component:</strong> ${data.componentId} (${data.batchId})</p>
    <hr style="margin:10px 0; border:none; border-top:1px solid #E2E8F0;" />
    <p><strong>1. Visual Testing:</strong> Rating ${data.visual.rating}/5 • Defects: ${data.visual.damages}</p>
    <p><em>Notes:</em> ${data.visual.notes}</p>
    <p><strong>2. Functional Testing:</strong> ${data.functional.status} (RPM: ${data.functional.rpm}, Noise: ${data.functional.noise} dB, Heat: ${data.functional.heat}°C)</p>
    <p><em>Notes:</em> ${data.functional.notes}</p>
    <p><strong>3. Electrical Testing:</strong> Voltage: ${data.electrical.voltage}V, Resistance: ${data.electrical.resistance}Ω • Continuity: ${data.electrical.continuity} • Insulation: ${data.electrical.insulation}</p>
    <p><em>Notes:</em> ${data.electrical.notes}</p>
  `;
  document.getElementById('preview-modal').hidden = false;
}

function closePreviewModal() {
  document.getElementById('preview-modal').hidden = true;
}

function openCertificationModal() {
  const data = collectTestData();
  document.getElementById('cert-modal-body').innerHTML = `
    <div class="cert-grid">
      <div class="cert-field">
        <span>Component ID</span>
        <strong>${data.componentId}</strong>
      </div>
      <div class="cert-field">
        <span>Date of Attest</span>
        <strong>${data.attestedDate}</strong>
      </div>
      <div class="cert-field">
        <span>Certification Grade</span>
        <strong>${data.grade}</strong>
      </div>
      <div class="cert-field">
        <span>Engineer Name & ID</span>
        <strong>${data.engineerName} (${data.engineerId})</strong>
      </div>
    </div>
    <div class="cert-scale-note">
      <strong>A, B, C Tier Criteria:</strong> Grade A = Passed visual, functional & electrical checks; Grade B = Minor wear or recalibration required; Grade C = Failed safety/continuity/insulation or severe defect.
    </div>
  `;
  document.getElementById('cert-modal').hidden = false;
}

function closeCertificationModal() {
  document.getElementById('cert-modal').hidden = true;
}

function submitFinalInspection() {
  const data = collectTestData();
  localStorage.setItem(`qc_completed_${componentId}`, JSON.stringify(data));
  showToast(`Inspection & ${data.grade} submitted for ${componentId}!`);
  setTimeout(() => {
    window.location.href = 'operations.html';
  }, 1100);
}
