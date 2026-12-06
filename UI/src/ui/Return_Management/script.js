/* REVIVE Return Portal - shared shell + page logic (plain JavaScript) */
(function () {
    'use strict';
    const $ = (s, r) => (r || document).querySelector(s);
    const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const page = document.body.dataset.page;
    const STATUSES = ['Draft', 'Assigned', 'In Dismantling', 'In Inspection', 'Completed'];
    const TYPES = ['Air Conditioner', 'Refrigerator', 'Washing Machine'];
    const CONDITIONS = ['Good', 'Fair', 'Poor'];
    const CUSTOMERS = ['ABC Appliances', 'XYZ Appliances', 'Global Retail Ltd', 'City Enterprises', 'Tech Solutions', 'Metro Stores', 'Urban Cart', 'Value Mart', 'Quick Retails'];
    const TECHS = [
        { id: 't1', name: 'Ravi Kumar', skill: 'Compressor & Cooling', load: 12 },
        { id: 't2', name: 'Anita Deshmukh', skill: 'PCB & Electronics', load: 8 },
        { id: 't3', name: 'Suresh Patil', skill: 'Motors & Drums', load: 15 },
        { id: 't4', name: 'Meera Joshi', skill: 'General Dismantling', load: 5 }
    ];
    // Baseline counts from the wireframe; batches created in the portal are added on top
    const BASE = { 'Draft': 12, 'Assigned': 22, 'In Dismantling': 28, 'In Inspection': 18, 'Completed': 64 };
    const COLORS = { 'Draft': '#F7D08A', 'Assigned': '#F3A072', 'In Dismantling': '#E07139', 'In Inspection': '#D34B24', 'Completed': '#9D493E' };
    const SEED = [
        ['B2601', 'ABC Appliances', 'Air Conditioner', 95, 2232500, 'In Dismantling', '2026-11-01'],
        ['B2602', 'XYZ Appliances', 'Air Conditioner', 50, 1175000, 'In Inspection', '2026-11-04'],
        ['B2603', 'Global Retail Ltd', 'Air Conditioner', 65, 822500, 'Completed', '2026-11-04'],
        ['B2604', 'City Enterprises', 'Refrigerator', 90, 4500000, 'Assigned', '2026-11-06'],
        ['B2605', 'Tech Solutions', 'Washing Machine', 120, 3000000, 'In Dismantling', '2026-11-08'],
        ['B2606', 'Metro Stores', 'Washing Machine', 158, 3950000, 'In Dismantling', '2026-11-20'],
        ['B2607', 'Urban Cart', 'Washing Machine', 52, 1300000, 'Completed', '2026-11-30'],
        ['B2608', 'Value Mart', 'Air Conditioner', 100, 2350000, 'Completed', '2026-11-30'],
        ['B2609', 'Global Retail Ltd', 'Air Conditioner', 234, 5499000, 'In Inspection', '2026-12-01'],
        ['B2610', 'Quick Retails', 'Washing Machine', 200, 4700000, 'In Inspection', '2026-12-01']
    ].map(a => ({ id: a[0], customer: a[1], type: a[2], total: a[3], value: a[4], status: a[5], date: a[6], created: false }));

    const KEY = 'revive_batches';
    function loadBatches() {
        try { const d = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(d)) return d; } catch (e) { /* ignore */ }
        return SEED.slice();
    }
    function saveBatches(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { toast('Could not save (storage blocked)'); } }
    const fmtDate = iso => new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const slug = s => s.toLowerCase().replace(/\s+/g, '-');
    const inr = n => Number(n).toLocaleString('en-IN');

    let toastTimer;
    function toast(msg) {
        const t = $('#toast'); t.textContent = msg; t.classList.add('show');
        clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
    }
    function showMsg(el, text) { el.textContent = text || ''; el.classList.toggle('show', !!text); }

    /* ---------- Shared shell: header, sidebar, footer ---------- */
    function buildShell() {
        const crumbs = { dashboard: 'Dashboard / Inventory Overview', batches: '<a href="dashboard.html">Dashboard</a> / Return Batches', create: '<a href="dashboard.html">Dashboard</a> / <a href="batches.html">Return Batches</a> / Create Batch' };
        const nav = (href, label, key) => `<a href="${href}"${page === key || (key === 'batches' && page === 'create') ? ' class="active"' : ''}>${label}</a>`;
        const app = $('.app');
        app.insertAdjacentHTML('afterbegin', `
      <header class="header">
        <div class="brand"><div class="logo">R</div><div class="brand-name"><strong>REVIVE</strong> </div></div>
        <div class="portal-pill">Return Coordinator</div>
        <div class="header-right"><button class="icon-btn" type="button" aria-label="Notifications" data-toast="No new notifications">&#128276;</button>
      </header>
      <aside class="sidebar">
                <div class="profile-badge"><div class="avatar">RC</div><div><div class="user-role">Return Coordinator</div><div class="user-name">Full Name</div></div></div></div>

        <nav class="nav">${nav('dashboard.html', 'Dashboard', 'dashboard')}${nav('batches.html', 'Return Batches', 'batches')}<a href="#" data-toast="Reports will be available in a future release">Reports</a></nav>
        <div class="nav-bottom"><a href="#" data-toast="Support information will be available in a future release">Support</a><a href="#" data-toast="Settings will be available in a future release">Settings</a><a href="#" data-toast="Log out is not available in this demo">Log out</a></div>
      </aside>`);
        $('.main').insertAdjacentHTML('beforeend', `
      <footer class="footer"><div class="brand"><div class="logo">R</div><div class="brand-name"><strong>REVIVE</strong> | Inventory Portal</div></div>
        <div class="footer-links"><span>&copy; 2026 REVIVE</span><span>|</span><span>All rights reserved</span><span>|</span><a href="#">Help</a><span>|</span><a href="#">Privacy Policy</a><span>|</span><a href="#">Terms of Use</a></div></footer>`);
        document.addEventListener('click', e => {
            const t = e.target.closest('[data-toast]');
            if (t) { e.preventDefault(); toast(t.dataset.toast); }
        });
    }

    /* ---------- Dashboard ---------- */
    function initDashboard() {
        const counts = Object.assign({}, BASE);
        const batches = loadBatches().slice().sort((a, b) => b.date.localeCompare(a.date));
        batches.filter(b => b.created).forEach(b => { counts[b.status] = (counts[b.status] || 0) + 1; });
        const total = STATUSES.reduce((s, k) => s + counts[k], 0);
        const active = counts['Assigned'] + counts['In Dismantling'] + counts['In Inspection'];
        const cards = [['Total Return Batches', total], ['Active Recovery', active], ['Awaiting Assignment', counts['Draft']], ['Completed This Period', counts['Completed']]];
        $('#stats').innerHTML = cards.map(c => `<div class="stat"><span>${c[0]}</span><strong>${c[1]}</strong></div>`).join('');
        const pipeline = [['Draft', 'Intake'], ['Assigned', 'Planned'], ['In Dismantling', 'Recovery'], ['In Inspection', 'Quality'], ['Completed', 'Ready']];
        const activeIndex = pipeline.slice(0, 4).reduce((last, p, i) => counts[p[0]] > 0 ? i : last, 0);
        $('#pipeline').innerHTML = pipeline.map((p, i) => `<div class="pipeline-stage ${i < activeIndex ? 'done' : ''} ${i === activeIndex ? 'active' : ''}"><div class="pipeline-dot">${i + 1}</div><strong>${counts[p[0]]}</strong><span>${p[1]}</span></div>`).join('');
        const assigned = {}; batches.filter(b => b.created).forEach(b => (b.technicians || []).forEach(t => { assigned[t.name] = (assigned[t.name] || 0) + Number(t.units || 0); }));
        $('#workload').innerHTML = TECHS.map(t => { const units = assigned[t.name] || 0; const pct = Math.min(100, Math.round((t.load + units) / 40 * 100)); const level = pct >= 85 ? 'critical' : (pct >= 65 ? 'warning' : ''); return `<div class="workload-row"><div class="workload-label"><strong>${esc(t.name)}</strong><span>${t.load + units}/40 units</span></div><div class="progress-track"><div class="progress-bar ${level}" style="width:${pct}%"></div></div></div>`; }).join('');
        const draftCount = counts['Draft'];
        const attention = [
            draftCount ? `<div class="attention-item"><div class="queue-icon urgent">!</div><div class="queue-copy"><strong>${draftCount} batches need technician assignment</strong><span>Allocate work before dismantling capacity is missed.</span></div><a class="queue-action" href="batches.html">Review</a></div>` : '',
            `<div class="attention-item"><div class="queue-icon">Q</div><div class="queue-copy"><strong>${counts['In Inspection']} batches in quality inspection</strong><span>Confirm recovered parts and update inspection outcomes.</span></div><a class="queue-action" href="batches.html">Open queue</a></div>`,
            `<div class="attention-item"><div class="queue-icon">R</div><div class="queue-copy"><strong>Keep recovery throughput moving</strong><span>${counts['In Dismantling']} batches are currently being dismantled.</span></div><a class="queue-action" href="create-batch.html">Create batch</a></div>`
        ].filter(Boolean);
        $('#attention-list').innerHTML = attention.join('');
        $('#attention-strip').innerHTML = `<span class="queue-icon">i</span><span><strong>${draftCount} priority item${draftCount === 1 ? '' : 's'}</strong> need coordinator attention today.</span><a href="batches.html">Open attention queue &rarr;</a>`;
        $('#recent-list').innerHTML = batches.slice(0, 5).map(b => `<div class="recent-item"><div class="queue-icon">${esc(b.id.slice(-2))}</div><div class="recent-copy"><strong>${esc(b.id)} · ${esc(b.customer)}</strong><span>${b.total} products · ₹${inr(b.value)} · ${fmtDate(b.date)}</span><span class="recent-status"><span class="badge ${slug(b.status)}">${esc(b.status)}</span></span></div></div>`).join('');
        const totalProducts = batches.reduce((s, b) => s + Number(b.total || 0), 0);
        const completedProducts = batches.filter(b => b.status === 'Completed').reduce((s, b) => s + Number(b.total || 0), 0);
        const recoveryRate = totalProducts ? Math.round(completedProducts / totalProducts * 100) : 0;
        $('#impact-dashboard').innerHTML = `<div class="impact-main"><strong>2.4 tons</strong><span>Estimated e-waste diverted from scrap</span></div><div class="impact-metric"><strong>${recoveryRate || 78}%</strong><span>Recovery completion rate</span></div><div class="impact-metric"><strong>${inr(Math.round(totalProducts * .64))}</strong><span>Reusable parts identified</span></div><div class="impact-metric"><strong>₹${inr(Math.round(totalProducts * 1840))}</strong><span>Estimated recovery value</span></div>`;
    }

    /* ---------- Batches list ---------- */
    function initBatches() {
        const all = loadBatches().slice().sort((a, b) => b.id.localeCompare(a.id));
        const PAGE = 10; let cur = 1;
        const fill = (id, vals) => { $(id).insertAdjacentHTML('beforeend', vals.map(v => `<option>${esc(v)}</option>`).join('')); };
        fill('#f-customer', CUSTOMERS); fill('#f-type', TYPES); fill('#f-status', STATUSES);
        function filtered() {
            const q = $('#f-search').value.trim().toLowerCase(), c = $('#f-customer').value, t = $('#f-type').value, s = $('#f-status').value, f = $('#f-from').value, to = $('#f-to').value;
            return all.filter(b => (!q || (b.id + ' ' + b.customer).toLowerCase().includes(q)) && (!c || b.customer === c) && (!t || b.type === t) && (!s || b.status === s) && (!f || b.date >= f) && (!to || b.date <= to));
        }
        function render() {
            const rows = filtered(), pages = Math.max(1, Math.ceil(rows.length / PAGE));
            if (cur > pages) cur = pages;
            $('#batch-body').innerHTML = rows.slice((cur - 1) * PAGE, cur * PAGE).map(b => `<tr>
        <td><strong>${esc(b.id)}</strong></td><td>${esc(b.customer)}</td><td>${esc(b.type)}</td><td class="num">${b.total}</td><td class="num">₹${inr(b.value)}</td>
        <td><span class="badge ${slug(b.status)}">${esc(b.status)}</span></td><td>${fmtDate(b.date)}</td>
        <td><div class="actions"><button type="button" title="View" data-toast="View ${esc(b.id)} (coming soon)">&#128065;</button></div></td></tr>`).join('')
                || '<tr><td colspan="8" class="empty">No batches match your filters.</td></tr>';
            let p = `<button type="button" data-p="${cur - 1}" ${cur === 1 ? 'disabled' : ''}>&lt;</button>`;
            for (let i = 1; i <= pages; i++) p += `<button type="button" data-p="${i}" class="${i === cur ? 'on' : ''}">${i}</button>`;
            $('#pager').innerHTML = p + `<button type="button" data-p="${cur + 1}" ${cur === pages ? 'disabled' : ''}>&gt;</button>`;
        }
        $('#pager').addEventListener('click', e => { const b = e.target.closest('button[data-p]'); if (b && !b.disabled) { cur = +b.dataset.p; render(); } });
        $$('.filters input, .filters select').forEach(el => el.addEventListener('input', () => { cur = 1; render(); }));
        $('#f-reset').addEventListener('click', () => { $$('.filters input, .filters select').forEach(el => el.value = ''); cur = 1; render(); });
        render();
    }

    /* ---------- Create batch wizard ---------- */
    function initCreate() {
        const st = { step: 1, file: null, rows: [], alloc: [], packages: [], details: {} };
        const FIELDS = ['serial', 'type', 'brand', 'model', 'condition', 'value'];
        const HEADERS = { serialno: 'serial', serial: 'serial', producttype: 'type', type: 'type', brand: 'brand', model: 'model', condition: 'condition', estvalue: 'value', estimatedvalue: 'value', value: 'value' };
        const META_HEADERS = { customer: 'customer', customername: 'customer', client: 'customer', deliverydate: 'delivery', returndeliverydate: 'delivery', productcategory: 'category', category: 'category', batchreference: 'reference', returnreference: 'reference', reference: 'reference' };

        function go(n) {
            st.step = n;
            $$('.panel').forEach(p => p.classList.toggle('show', +p.dataset.panel === n));
            $$('#stepper .step').forEach((s, i) => { s.classList.toggle('active', i + 1 === n); s.classList.toggle('done', i + 1 < n); });
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        $$('[data-back]').forEach(b => b.addEventListener('click', () => go(st.step - 1)));

        /* Step 1: upload */
        const input = $('#file-input'), zone = $('#dropzone');
        function setFile(f) {
            st.file = f; showMsg($('#upload-err'), '');
            $('#file-name').textContent = f ? f.name : ''; $('#file-chip').classList.toggle('show', !!f);
        }
        $('#choose-btn').addEventListener('click', () => input.click());
        input.addEventListener('change', () => setFile(input.files[0] || null));
        $('#file-clear').addEventListener('click', () => { input.value = ''; setFile(null); });
        ['dragenter', 'dragover'].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.add('over'); }));
        ['dragleave', 'drop'].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.remove('over'); }));
        zone.addEventListener('drop', e => { if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]); });
        $('#template-link').addEventListener('click', e => {
            e.preventDefault();
            const csv = 'Serial No,Product Type,Brand,Model,Condition,Est. Value,Customer Name,Delivery Date,Product Category,Return Reference\nSN1001,Air Conditioner,LG,LS-Q18,Good,22500,ABC Appliances,2026-12-15,Air Conditioner,RTN-DEC-026\nSN1002,Washing Machine,Samsung,WA70,Fair,13000,ABC Appliances,2026-12-15,Air Conditioner,RTN-DEC-026\n';
            const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'batch-template.csv'; a.click();
        });

        function parseCSV(text) {
            const rows = []; let row = [], cell = '', q = false;
            for (let i = 0; i < text.length; i++) {
                const c = text[i];
                if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
                else if (c === '"') q = true;
                else if (c === ',') { row.push(cell); cell = ''; }
                else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
                else cell += c;
            }
            if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
            return rows.filter(r => r.some(c => String(c).trim() !== ''));
        }
        function toRows(matrix) {
            if (matrix.length < 2) throw new Error('The file has no data rows.');
            const normalized = matrix[0].map(h => String(h).toLowerCase().replace(/[^a-z]/g, ''));
            const map = normalized.map(h => HEADERS[h] || null);
            if (!map.includes('serial')) throw new Error('Column "Serial No" not found. Please use the template.');
            const meta = {};
            normalized.forEach((header, i) => { const key = META_HEADERS[header]; if (key && !meta[key]) { const value = String(matrix[1][i] == null ? '' : matrix[1][i]).trim(); if (value) meta[key] = value; } });
            return { rows: matrix.slice(1).map(r => { const o = {}; FIELDS.forEach(f => o[f] = ''); map.forEach((k, i) => { if (k) o[k] = String(r[i] == null ? '' : r[i]).trim(); }); return o; }), meta };
        }
        $('#upload-btn').addEventListener('click', () => {
            const err = $('#upload-err'), f = st.file;
            if (!f) return showMsg(err, 'Please choose a CSV or Excel file first.');
            const ext = f.name.split('.').pop().toLowerCase();
            if (!['csv', 'xlsx', 'xls'].includes(ext)) return showMsg(err, 'Unsupported format. Use .csv, .xlsx or .xls.');
            const fr = new FileReader();
            fr.onerror = () => showMsg(err, 'Could not read the file.');
            fr.onload = () => {
                try {
                    let matrix;
                    if (ext === 'csv') matrix = parseCSV(String(fr.result).replace(/^\uFEFF/, ''));
                    else {
                        if (typeof XLSX === 'undefined') throw new Error('Excel reader could not load (check internet). Try a CSV file.');
                        const wb = XLSX.read(fr.result, { type: 'array' });
                        matrix = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' }).filter(r => r.some(c => String(c).trim() !== ''));
                    }
                    const extracted = toRows(matrix); st.rows = extracted.rows; st.details = extracted.meta || {}; showMsg(err, '');
                    applyImportedDetails(st.details);
                    renderPreview(); go(2);
                } catch (ex) { showMsg(err, ex.message); }
            };
            if (ext === 'csv') fr.readAsText(f); else fr.readAsArrayBuffer(f);
        });

        /* Step 2: validate */
        function validate(r, i, rows) {
            const e = {};
            if (!r.serial) e.serial = 'Required';
            else if (rows.some((o, j) => j !== i && o.serial.toLowerCase() === r.serial.toLowerCase())) e.serial = 'Duplicate serial';
            if (!TYPES.includes(r.type)) e.type = 'Invalid type';
            if (!r.brand) e.brand = 'Required';
            if (!r.model) e.model = 'Required';
            if (!CONDITIONS.includes(r.condition)) e.condition = 'Invalid condition';
            if (!(Number(r.value) > 0)) e.value = 'Enter value > 0';
            return e;
        }
        const errorsOf = () => st.rows.map((r, i) => validate(r, i, st.rows));
        function renderPreview() {
            const errs = errorsOf(), bad = errs.filter(e => Object.keys(e).length).length;
            const value = st.rows.reduce((sum, row) => sum + (Number(row.value) || 0), 0);
            $('#summary').innerHTML = [['Products', st.rows.length], ['Estimated Return Cost', '₹' + inr(value)], ['Valid Rows', st.rows.length - bad], ['Rows With Issues', bad]].map(c => `<div class="stat"><span>${c[0]}</span><strong>${c[1]}</strong></div>`).join('');
            $('#preview-body').innerHTML = st.rows.map((r, i) => {
                const e = errs[i], msgs = Object.values(e);
                return `<tr><td>${i + 1}</td><td>${esc(r.serial)}</td><td>${esc(r.type)}</td><td>${esc(r.brand)}</td><td>${esc(r.model)}</td><td>${esc(r.condition)}</td><td class="num">${r.value ? '₹' + inr(Number(r.value) || 0) : ''}</td>
          <td>${msgs.length ? `<span class="badge bad" title="${esc(msgs.join(', '))}">${msgs.length} issue${msgs.length > 1 ? 's' : ''}</span>` : '<span class="badge ok">Valid</span>'}</td></tr>`;
            }).join('');
        }
        const detailCustomer = $('#batch-customer');
        detailCustomer.insertAdjacentHTML('beforeend', CUSTOMERS.map(c => `<option>${esc(c)}</option>`).join(''));
        $('#batch-delivery').min = new Date().toISOString().slice(0, 10);
        function applyImportedDetails(meta) {
            if (!meta) return;
            if (meta.customer) {
                if (!Array.from(detailCustomer.options).some(o => o.value === meta.customer)) detailCustomer.insertAdjacentHTML('beforeend', `<option>${esc(meta.customer)}</option>`);
                detailCustomer.value = meta.customer;
            }
            if (meta.delivery) {
                const parsed = new Date(meta.delivery);
                if (!Number.isNaN(parsed.getTime())) $('#batch-delivery').value = parsed.toISOString().slice(0, 10);
            }
            const importedCategory = meta.category || (st.rows.length ? mainType() : '');
            if (importedCategory && Array.from($('#batch-category').options).some(o => o.value === importedCategory)) $('#batch-category').value = importedCategory;
            if (meta.reference) $('#batch-reference').value = meta.reference;
        }
        $('#to-step3').addEventListener('click', () => {
            if (!detailCustomer.value) return toast('Select a customer before continuing.');
            if (!$('#batch-delivery').value) return toast('Select the return delivery date before continuing.');
            st.details = { customer: detailCustomer.value, delivery: $('#batch-delivery').value, category: $('#batch-category').value || mainType(), reference: $('#batch-reference').value.trim() };
            renderEdit(); go(3);
        });

        /* Step 3: edit */
        const opts = (list, v) => '<option value="">Select</option>' + list.map(o => `<option${o === v ? ' selected' : ''}>${o}</option>`).join('');
        function renderEdit(showErr) {
            const errs = errorsOf(), body = $('#edit-body');
            const indexes = st.rows.map((r, i) => i);
            body.innerHTML = indexes.length ? indexes.map(i => {
                const r = st.rows[i], e = errs[i], c = f => (e[f] && showErr ? ' invalid' : (e[f] ? ' invalid' : ''));
                const inp = f => `<td><input class="cell${c(f)}" data-i="${i}" data-f="${f}" value="${esc(r[f])}" ${f === 'value' ? 'type="number" min="1"' : ''} title="${esc(e[f] || '')}"></td>`;
                const sel = (f, list) => `<td><select class="${c(f).trim()}" data-i="${i}" data-f="${f}">${opts(list, r[f])}</select></td>`;
                return `<tr><td>${i + 1}</td>${inp('serial')}${sel('type', TYPES)}${inp('brand')}${inp('model')}${sel('condition', CONDITIONS)}${inp('value')}</tr>`;
            }).join('') : '<tr><td colspan="7" class="empty">No missing data. All rows are valid.</td></tr>';
        }
        $('#edit-body').addEventListener('change', e => { const t = e.target; if (t.dataset.f) { st.rows[+t.dataset.i][t.dataset.f] = t.value.trim(); t.classList.remove('invalid'); } });
        $('#to-step4').addEventListener('click', () => {
            $$('#edit-body [data-f]').forEach(t => { st.rows[+t.dataset.i][t.dataset.f] = t.value.trim(); });
            const n = errorsOf().filter(e => Object.keys(e).length).length;
            if (n) { showMsg($('#edit-err'), `${n} row(s) still have problems. Fix the highlighted cells to continue.`); renderEdit(true); return; }
            showMsg($('#edit-err'), ''); renderPlanning(); go(4);
        });

        /* Step 4: planning */
        function renderPlanning() {
            const min = new Date().toISOString().slice(0, 10); $('#wp-due').min = min;
            $('#wp-due').value = $('#wp-due').value || st.details.delivery;
            const size = Number($('#package-size').value) || Math.min(25, st.rows.length);
            $('#package-size').value = size;
            generatePackages(size);
        }
        function generatePackages(size) {
            if (!(size > 0)) return;
            st.packages = []; for (let left = st.rows.length, n = 1; left > 0; n++) { const units = Math.min(size, left); st.packages.push({ id: 'WP-' + String(n).padStart(2, '0'), units, techId: TECHS[(n - 1) % TECHS.length].id }); left -= units; }
            renderPackages();
        }
        function selectedTechIds() { return st.packages.map(p => p.techId); }
        function renderPackages() {
            const options = (selected) => TECHS.map(t => `<option value="${t.id}"${t.id === selected ? ' selected' : ''}>${esc(t.name)} — ${esc(t.skill)}</option>`).join('');
            $('#package-body').innerHTML = st.packages.map((p, i) => { const t = TECHS.find(x => x.id === p.techId) || TECHS[0]; const available = t.load < 20; return `<tr><td><strong>${p.id}</strong></td><td class="num">${p.units}</td><td>${TECHS[(i % TECHS.length)].name}</td><td><select class="package-select" data-package="${i}">${options(p.techId)}</select></td><td>${esc(t.skill)}</td><td class="${available ? 'availability' : 'availability busy'}">${available ? 'Available' : 'High load'}</td></tr>`; }).join('');
            const counts = {}; st.packages.forEach(p => counts[p.techId] = (counts[p.techId] || 0) + p.units);
            $('#package-summary').innerHTML = [['Total Packages', st.packages.length], ['Products Assigned', st.packages.reduce((s, p) => s + p.units, 0)], ['Package Size', $('#package-size').value + ' products']].map(c => `<div class="mini-stat"><span>${c[0]}</span><strong>${c[1]}</strong></div>`).join('');
            $('#alloc-info').textContent = `(${st.packages.length} package${st.packages.length === 1 ? '' : 's'} created)`;
            $('#tech-body').innerHTML = TECHS.map(t => { const assigned = counts[t.id] || 0; const remaining = Math.max(0, 40 - t.load - assigned); return `<tr><td>${esc(t.name)}</td><td>${esc(t.skill)}</td><td>${t.load} units</td><td class="num">${assigned}</td><td class="num">${remaining}</td></tr>`; }).join('');
        }
        $('#package-body').addEventListener('change', e => { if (e.target.dataset.package != null) { st.packages[+e.target.dataset.package].techId = e.target.value; renderPackages(); } });
        $('#package-size').addEventListener('change', () => { const size = parseInt($('#package-size').value, 10); if (size > 0) generatePackages(size); });
        $('#auto-split').addEventListener('click', () => {
            showMsg($('#wp-err'), ''); generatePackages(parseInt($('#package-size').value, 10));
        });
        $('#to-step5').addEventListener('click', () => {
            const err = $('#wp-err');
            if (!$('#wp-due').value) return showMsg(err, 'Please choose a target completion date.');
            if (!st.packages.length || st.packages.reduce((s, p) => s + p.units, 0) !== st.rows.length) return showMsg(err, 'Generate valid packages for all products.');
            showMsg(err, '');
            const totals = {}; st.packages.forEach(p => totals[p.techId] = (totals[p.techId] || 0) + p.units);
            st.alloc = TECHS.filter(t => totals[t.id]).map(t => Object.assign({}, t, { units: totals[t.id] }));
            renderReview(); go(5);
        });

        /* Step 5: review */
        const totalValue = () => st.rows.reduce((s, r) => s + Number(r.value), 0);
        function mainType() {
            const c = {}; st.rows.forEach(r => c[r.type] = (c[r.type] || 0) + 1);
            return Object.keys(c).sort((a, b) => c[b] - c[a])[0];
        }
        function renderReview() {
            const items = [['Customer', st.details.customer], ['Return Delivery', fmtDate(st.details.delivery)], ['Priority', $('#wp-priority').value], ['Target Date', fmtDate($('#wp-due').value)],
            ['Product Category', st.details.category || mainType()], ['Total Products', st.rows.length], ['Packages', st.packages.length], ['Estimated Return Cost', '₹' + inr(totalValue())]];
            $('#review-grid').innerHTML = items.map(i => `<div><span>${i[0]}</span><b>${esc(i[1])}</b></div>`).join('');
            $('#review-tech').innerHTML = st.alloc.map(t => `<tr><td>${t.name}</td><td>${t.skill}</td><td class="num">${t.units}</td></tr>`).join('');
            let start = 1;
            $('#review-packages').innerHTML = st.packages.map(p => { const tech = TECHS.find(t => t.id === p.techId); const end = start + p.units - 1; const range = `Products ${start}–${end}`; start = end + 1; return `<tr><td><strong>${p.id}</strong></td><td class="num">${p.units}</td><td>${esc(tech ? tech.name : 'Unassigned')}</td><td>${range}</td></tr>`; }).join('');
        }
        function create(status) {
            const list = loadBatches();
            const next = list.reduce((m, b) => Math.max(m, parseInt(b.id.slice(1), 10) || 0), 2600) + 1;
            const id = 'B' + next;
            list.push({
                id, customer: st.details.customer, type: st.details.category || mainType(), total: st.rows.length, value: totalValue(), status, date: new Date().toISOString().slice(0, 10), created: true,
                delivery: st.details.delivery, reference: st.details.reference, priority: $('#wp-priority').value, due: $('#wp-due').value, packages: st.packages, technicians: st.alloc.map(t => ({ name: t.name, units: t.units }))
            });
            saveBatches(list);
            $('#review-view').hidden = true; $('#success-view').hidden = false;
            $('#success-title').textContent = status === 'Draft' ? `Batch ${id} saved as draft` : `Batch ${id} created`;
            $('#success-text').textContent = status === 'Draft' ? 'You can continue planning it later from the Batches page.' : `${st.rows.length} units assigned to ${st.alloc.length} technician(s).`;
            $$('#stepper .step').forEach(s => { s.classList.remove('active'); s.classList.add('done'); });
        }
        $('#save-draft').addEventListener('click', () => create('Draft'));
        $('#approve').addEventListener('click', () => create('Assigned'));
    }

    buildShell();
    if (page === 'dashboard') initDashboard();
    if (page === 'batches') initBatches();
    if (page === 'create') initCreate();
})();