/* Renders shared header, sidebar and footer. Page sets <body data-active="dashboard|users|..."> and data-title. */
(function () {
  var APP = "REVIVE";
  var NAV = [
    { key: "dashboard", label: "Dashboard", href: "../admin-section/admin-dashboard.html" },
    { key: "users", label: "User Management", href: "../admin-section/admin.html" },
    { key: "operations", label: "Operations", href: "../operations-section/operations.html" },
    { key: "revenue", label: "Revenue", href: "#" }
  ];
  var NAV_BOTTOM = [
    { label: "Help & Support", href: "#" }, { label: "Settings", href: "#" }, { label: "Log out", id: "logoutLink" }
  ];
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function link(n, active) {
    return '<a class="nav-link' + (active ? " active" : "") + '" href="' + (n.href || "#") + '"' + (n.id ? ' id="' + n.id + '"' : "") + (active ? ' aria-current="page"' : "") + ">" + n.label + "</a>";
  }
  function render() {
    var b = document.body, active = b.dataset.active, s = Auth.getSession();
    document.getElementById("shell-header").innerHTML =
      '<div class="brand"><span class="logo">R</span><span class="brand-name">' + APP + ' <span class="muted">| Recovery Platform</span></span></div>' +
      '<h1 class="page-title">' + esc(b.dataset.title || "Admin Dashboard") + "</h1>";
    document.getElementById("shell-sidebar").innerHTML =
      '<div class="user-badge"><span class="avatar">' + esc(s.name.charAt(0)) + '</span><span><small>' + esc(s.role) + "</small><strong>" + esc(s.name) + "</strong></span></div>" +
      '<nav class="nav">' + NAV.map(function (n) { return link(n, n.key === active); }).join("") + "</nav>" +
      '<nav class="nav nav-bottom">' + NAV_BOTTOM.map(function (n) { return link(n, false); }).join("") + "</nav>";
    document.getElementById("shell-footer").innerHTML =
      '<span>&copy; 2026 ' + APP + '</span><span>All rights reserved | <a href="#">Help</a> | <a href="#">Privacy Policy</a> | <a href="#">Terms of Use</a></span>';
    document.getElementById("logoutLink").addEventListener("click", function (e) { e.preventDefault(); Auth.logout(); });
  }
  window.Shell = { esc: esc };
  document.addEventListener("DOMContentLoaded", render);
})();