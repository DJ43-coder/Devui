/* REVIVE - Marketplace Manager Dashboard */
(function () {
  'use strict';

  /* ---------- Helpers & state ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const THRESHOLD = 10; // stock at/above this is no longer "low"
  const state = {
    listings: 245, rfqs: 18,
    lowStock: [
      { name: 'Fan Motor', part: 'FM-001', stock: 4 },
      { name: 'PCB Board', part: 'PCB-002', stock: 3 }
    ]
  };
  let lastFocus = null, toastTimer;

  /* ---------- Toast ---------- */
  function toast(msg, ok) {
    const t = $('#toast');
    t.textContent = msg;
    t.className = 'toast show' + (ok ? ' success' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
  }

  /* ---------- Low stock table ---------- */
  function renderLowStock() {
    const body = $('#lowStockBody');
    if (!state.lowStock.length) {
      body.innerHTML = '<tr><td colspan="4" class="empty">No low stock alerts. All parts are sufficiently stocked.</td></tr>';
      return;
    }
    body.innerHTML = state.lowStock.map(p => `
      <tr><td>${p.name}</td><td>${p.part}</td>
      <td><span class="badge">${p.stock}</span></td>
      <td><button type="button" class="btn btn-primary btn-sm" data-refill="${p.part}" aria-label="Refill ${p.name}">Refill</button></td></tr>`).join('');
  }
  function renderKpis() {
    $('#valListings').textContent = state.listings;
    $('#valRfqs').textContent = state.rfqs;
  }

  /* ---------- Modals ---------- */
  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    lastFocus = document.activeElement;
    m.hidden = false;
    const first = $('input:not([type=hidden]),select,textarea', m);
    if (first) first.focus();
  }
  function closeModal(m) {
    m.hidden = true;
    const f = $('form', m);
    if (f) resetForm(f);
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener('click', e => {
    const open = e.target.closest('[data-modal]');
    if (open) openModal(open.dataset.modal);
    const tst = e.target.closest('[data-toast]');
    if (tst) toast(tst.dataset.toast);
    if (e.target.closest('[data-close]')) closeModal(e.target.closest('.modal'));
    if (e.target.classList.contains('modal')) closeModal(e.target);
    const rf = e.target.closest('[data-refill]');
    if (rf) {
      const p = state.lowStock.find(x => x.part === rf.dataset.refill);
      $('#refillPart').value = p.part;
      $('#refillPartLabel').textContent = `${p.name} (${p.part}) - current stock: ${p.stock}`;
      openModal('refillModal');
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') $$('.modal:not([hidden])').forEach(closeModal);
  });

  /* ---------- Navigation, sidebar, logout ---------- */
  $$('.nav-link[data-nav]').forEach(link => link.addEventListener('click', e => {
    // e.preventDefault();
    $$('.nav-link').forEach(l => { l.classList.remove('active'); l.removeAttribute('aria-current'); });
    link.classList.add('active'); link.setAttribute('aria-current', 'page');
    if (link.dataset.nav !== 'Dashboard') toast(link.dataset.nav + ' module opens here (not part of this screen).');
    closeSidebar();
  }));
  $('#logoutLink').addEventListener('click', e => {
    e.preventDefault();
    if (confirm('Are you sure you want to log out?')) toast('You have been logged out.', true);
  });
  const sidebar = $('#sidebar'), toggle = $('#menuToggle');
  function closeSidebar() { sidebar.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
  toggle.addEventListener('click', () => {
    const open = sidebar.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  $$('.app-footer a').forEach(a => a.addEventListener('click', e => e.preventDefault()));

  /* ---------- Validation engine ---------- */
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const TYPES = { // each returns true or an error message
    alpha: v => /^[A-Za-z][A-Za-z .'-]*$/.test(v) || 'Use letters and spaces only.',
    numeric: v => /^\d+$/.test(v) || 'Enter digits only (whole number).',
    decimal: v => /^\d+(\.\d{1,2})?$/.test(v) || 'Enter a valid amount (max 2 decimals).',
    email: v => /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v) || 'Enter a valid email address.',
    phone: v => /^[6-9]\d{9}$/.test(v) || 'Enter a valid 10-digit Indian mobile number.',
    gst: v => /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v.toUpperCase()) || 'Enter a valid 15-character GSTIN.',
    partno: v => /^[A-Z]{2,4}-\d{3,4}$/.test(v.toUpperCase()) || 'Format: letters-digits, e.g. FM-001.',
    futuredate: v => (!isNaN(new Date(v)) && new Date(v) >= today()) || 'Date cannot be in the past.'
  };

  function setState(el, msg) {
    const field = el.closest('.field');
    const targets = (el.type === 'radio' || el.type === 'checkbox') ? [] : [el];
    $$('.is-valid,.is-invalid', field).forEach(x => x.classList.remove('is-valid', 'is-invalid'));
    field.querySelector('.error').textContent = msg || '';
    const cls = msg ? 'is-invalid' : 'is-valid';
    (targets.length ? targets : [field.querySelector('.inline,.check') || field]).forEach(x => x.classList.add(cls));
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function check(el) { // returns error message or ''
    const form = el.form, type = el.dataset.type;
    let v = (el.value || '').trim();
    if (el.type === 'radio') v = $$(`[name="${el.name}"]`, form).some(r => r.checked) ? 'x' : '';
    if (el.type === 'checkbox') v = el.checked ? 'x' : '';
    if (el.type === 'file') v = el.files.length ? 'x' : '';
    if (!v) return el.required ? (el.tagName === 'SELECT' ? 'Please select an option.' :
      (el.type === 'checkbox' ? 'You must accept to continue.' : el.type === 'radio' ? 'Please choose one option.' :
      el.type === 'file' ? 'Please upload a file.' : 'This field is required.')) : '';
    if (el.minLength > 0 && v.length < el.minLength) return `Minimum ${el.minLength} characters required.`;
    if (el.maxLength > 0 && v.length > el.maxLength) return `Maximum ${el.maxLength} characters allowed.`;
    if (type === 'file') {
      const f = el.files[0];
      if (!/\.(jpe?g|png)$/i.test(f.name)) return 'Only JPG or PNG files are allowed.';
      if (f.size > 2 * 1024 * 1024) return 'File must be 2 MB or smaller.';
    } else if (TYPES[type]) {
      const r = TYPES[type](v); if (r !== true) return r;
    }
    if (el.dataset.min && Number(v) < Number(el.dataset.min)) return `Value must be at least ${el.dataset.min}.`;
    if (el.dataset.max && Number(v) > Number(el.dataset.max)) return `Value must not exceed ${el.dataset.max}.`;
    return '';
  }

  function validate(el) { const msg = check(el); setState(el, msg); return !msg; }

  function resetForm(form) {
    form.reset();
    $$('.is-valid,.is-invalid', form).forEach(x => x.classList.remove('is-valid', 'is-invalid'));
    $$('.error', form).forEach(x => x.textContent = '');
  }

  /* ---------- Form wiring ---------- */
  const handlers = {
    createListingForm() { state.listings++; renderKpis(); toast('Listing published successfully.', true); },
    verifyBuyerForm(f) { toast(`Buyer ${f.buyerDecision.value === 'Verify' ? 'verified' : 'rejected'} successfully.`, true); },
    quotationForm() { state.rfqs = Math.max(0, state.rfqs - 1); renderKpis(); toast('Quotation decision recorded.', true); },
    refillForm(f) {
      const p = state.lowStock.find(x => x.part === f.refillPart.value);
      p.stock += Number(f.refillQty.value);
      if (p.stock >= THRESHOLD) state.lowStock = state.lowStock.filter(x => x !== p);
      renderLowStock(); toast(`Refill requested for ${p.part}.`, true);
    }
  };

  $$('form[data-validate]').forEach(form => {
    const fields = $$('input:not([type=hidden]),select,textarea', form);
    fields.forEach(el => {
      const evt = (el.tagName === 'SELECT' || ['checkbox', 'radio', 'file', 'date'].includes(el.type)) ? 'change' : 'input';
      el.addEventListener(evt, () => validate(el)); // real-time
      el.addEventListener('blur', () => validate(el));
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const invalid = fields.filter(el => !validate(el));
      if (invalid.length) { invalid[0].focus(); return; } // block + focus first error
      handlers[form.id](form);
      closeModal(form.closest('.modal'));
    });
  });

  /* ---------- Init ---------- */
  renderLowStock();
  renderKpis();
})();