function renderInspectorShell({ activeNav, breadcrumb }) {
  const topbarEl = document.getElementById('app-topbar');
  const sidebarEl = document.getElementById('app-sidebar');
  const footerEl = document.getElementById('app-footer');

  if (topbarEl) {
    topbarEl.innerHTML = `
      <div class="topbar-brand">
        <div class="brand-logo">R</div>
        <div class="brand-title">REVIVE</div>
      </div>
      <div class="topbar-center-title">
        Quality Inspector
      </div>
      <div class="topbar-breadcrumb">
        ${breadcrumb || 'Dashboard'}
      </div>
    `;
  }

  if (sidebarEl) {
    const navItems = [
      { id: 'dashboard', label: 'Dashboard', href: '../dashboard-section/dashboard.html', icon: '⊞' },
      { id: 'batches', label: 'Batches', href: '../operations-section/operations.html', icon: '◫' },
      { id: 'report', label: 'Report', href: '../operations-section/qc-approvals.html', icon: '▤' }
    ];

    sidebarEl.innerHTML = `
      <div class="sidebar-top">
        <div class="sidebar-profile-card">
          <div class="sidebar-profile-avatar">A</div>
          <div class="sidebar-profile-info">
            <span class="sidebar-profile-role">Quality Inspector</span>
            <span class="sidebar-profile-name">Aarav Sharma</span>
          </div>
        </div>
        <nav class="nav-group">
          ${navItems.map(item => `
            <a href="${item.href}" class="nav-item ${activeNav === item.id || activeNav === 'home' && item.id === 'dashboard' ? 'active' : ''}">
              <span class="nav-icon">${item.icon}</span>
              <span>${item.label}</span>
            </a>
          `).join('')}
        </nav>
      </div>
      <div class="sidebar-bottom">
        <a href="#help" class="nav-item"><span class="nav-icon">?</span><span>Help &amp; Support</span></a>
        <a href="#settings" class="nav-item"><span class="nav-icon">⚙</span><span>Settings</span></a>
        <a href="../auth-section/login.html" class="nav-item"><span class="nav-icon">↪</span><span>Log out</span></a>
      </div>
    `;
  }

  if (footerEl) {
    footerEl.innerHTML = `
      <div><strong>REVIVE</strong> &copy; 2026</div>
      <div class="footer-links">
        All rights reserved |
        <a href="#help">Help</a> |
        <a href="#privacy">Privacy Policy</a> |
        <a href="#terms">Terms of Use</a>
      </div>
    `;
  }
}
