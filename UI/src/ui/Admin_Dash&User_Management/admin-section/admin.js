(function () {
  var esc = Shell.esc, PAGE = 5, page = 1, editId = null;
  var $ = function (id) { return document.getElementById(id); };
  var F = ["firstName", "lastName", "email", "role", "department", "location"];

  function fill(sel, list) { sel.insertAdjacentHTML("beforeend", list.map(function (v) { return "<option>" + esc(v) + "</option>"; }).join("")); }
  fill($("fRole"), MOCK.roles); fill($("role"), MOCK.roles); fill($("department"), MOCK.departments); fill($("location"), MOCK.locations);

  /* ---------- list ---------- */
  function filtered() {
    var q = $("search").value.trim().toLowerCase(), r = $("fRole").value, s = $("fStatus").value, a = $("fAct").value;
    return Api.getUsers().filter(function (u) {
      var hay = (u.id + " " + u.firstName + " " + u.lastName + " " + u.email).toLowerCase();
      return (!q || hay.indexOf(q) > -1) && (!r || u.role === r) && (!s || u.status === s) && (!a || u.activation === a);
    });
  }
  function badge(v, map) { return '<span class="badge ' + (map[v] || "badge-mute") + '">' + esc(v) + "</span>"; }
  var ST = { Active: "badge-ok", Inactive: "badge-mute" };
  var AC = { Activated: "badge-ok", Pending: "badge-warn", Expired: "badge-bad", Failed: "badge-bad" };

  function renderList() {
    var list = filtered(), pages = Math.max(1, Math.ceil(list.length / PAGE));
    if (page > pages) page = pages;
    var slice = list.slice((page - 1) * PAGE, page * PAGE);
    $("rows").innerHTML = slice.length ? slice.map(function (u) {
      return "<tr><td>" + u.id + "</td><td>" + esc(u.firstName + " " + u.lastName) + "</td><td>" + esc(u.email) + "</td><td>" + esc(u.role) + "</td><td>" +
        badge(u.status, ST) + "</td><td>" + badge(u.activation, AC) + '</td><td><button class="btn btn-sm" data-edit="' + u.id + '">View/Edit</button></td></tr>';
    }).join("") : '<tr><td colspan="7" class="empty">No users match these filters. Clear the filters or create a new user.</td></tr>';
    var h = '<button class="btn" data-pg="' + (page - 1) + '"' + (page === 1 ? " disabled" : "") + ' aria-label="Previous page">&lt;</button>';
    for (var i = 1; i <= pages; i++) h += '<button class="btn' + (i === page ? " on" : "") + '" data-pg="' + i + '">' + i + "</button>";
    h += '<button class="btn" data-pg="' + (page + 1) + '"' + (page === pages ? " disabled" : "") + ' aria-label="Next page">&gt;</button>';
    $("pager").innerHTML = h;
  }
  function renderSummary() {
    var all = Api.getUsers();
    $("roleSummary").innerHTML = MOCK.roles.map(function (r) {
      return "<li><span>" + esc(r) + "</span><strong>" + all.filter(function (u) { return u.role === r; }).length + "</strong></li>";
    }).join("");
    var c = function (v) { return all.filter(function (u) { return u.activation === v; }).length; };
    $("actSummary").innerHTML = [["Activated Users", c("Activated")], ["Pending Invitations", c("Pending")], ["Expired Invitations", c("Expired")], ["Failed Deliveries", c("Failed")], ["Not Activated", c("Not Activated")]]
      .map(function (x) { return "<li><span>" + x[0] + "</span><strong>" + x[1] + "</strong></li>"; }).join("");
  }
  function refresh() { renderList(); renderSummary(); }
  function resetPage() { page = 1; renderList(); }

  $("search").addEventListener("input", resetPage); $("searchBtn").addEventListener("click", resetPage);
  ["fRole", "fStatus", "fAct"].forEach(function (id) { $(id).addEventListener("change", resetPage); });
  $("pager").addEventListener("click", function (e) { var b = e.target.closest("[data-pg]"); if (b && !b.disabled) { page = +b.dataset.pg; renderList(); } });
  $("rows").addEventListener("click", function (e) { var b = e.target.closest("[data-edit]"); if (b) openModal(b.dataset.edit); });

  /* ---------- banner ---------- */
  var timer;
  function banner(msg) { var b = $("banner"); b.textContent = msg; b.hidden = false; clearTimeout(timer); timer = setTimeout(function () { b.hidden = true; }, 5000); }

  /* ---------- modal ---------- */
  var lastFocus;
  function clearErrors() {
    F.forEach(function (f) { $("err-" + f).textContent = ""; $(f).closest(".field").classList.remove("invalid"); $(f).removeAttribute("aria-invalid"); });
  }
  function openModal(id) {
    editId = id || null; clearErrors(); $("userForm").reset(); lastFocus = document.activeElement;
    var u = id && Api.getUsers().filter(function (x) { return x.id === id; })[0];
    $("modalTitle").textContent = u ? "Edit User " + u.id : "Create User";
    $("submitBtn").textContent = u ? "Save Changes" : "Create User";
    $("statusField").hidden = !u; $("sendRow").hidden = !!u;
    if (u) { F.forEach(function (f) { $(f).value = u[f] || ""; }); $("status").value = u.status; }
    updateLocks(); $("overlay").hidden = false; $("firstName").focus();
  }
  function closeModal() { $("overlay").hidden = true; if (lastFocus) lastFocus.focus(); }
  $("openCreate").addEventListener("click", function () { openModal(); });
  $("closeModal").addEventListener("click", closeModal); $("cancelBtn").addEventListener("click", closeModal);
  $("overlay").addEventListener("mousedown", function (e) { if (e.target === $("overlay")) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("overlay").hidden) closeModal(); });
  $("resetBtn").addEventListener("click", function () {
    var u = editId && Api.getUsers().filter(function (x) { return x.id === editId; })[0];
    clearErrors(); $("userForm").reset();
    if (u) { F.forEach(function (f) { $(f).value = u[f] || ""; }); $("status").value = u.status; }
    updateLocks(); $("firstName").focus();
  });

  /* ---------- validation ---------- */
  var NAME = /^[A-Za-z][A-Za-z '\-]*$/, MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function check(f) {
    var v = $(f).value.trim();
    if (f === "firstName" || f === "lastName") {
      var label = f === "firstName" ? "First name" : "Last name";
      if (!v) return label + " is required.";
      if (v.length < 2 || v.length > 40) return label + " must be 2 to 40 characters.";
      if (!NAME.test(v)) return label + " can contain letters, spaces, hyphens and apostrophes only.";
    }
    if (f === "email") {
      if (!v) return "Email address is required.";
      if (!MAIL.test(v)) return "Enter a valid email, like name@company.com.";
      var dup = Api.getUsers().some(function (u) { return u.email.toLowerCase() === v.toLowerCase() && u.id !== editId; });
      if (dup) return "A user with this email already exists.";
    }
    if (f === "role" && !v) return "Select a role.";
    if (f === "department" && !v) return "Select a department.";
    return "";
  }
  function show(f) {
    var msg = check(f), box = $(f).closest(".field");
    $("err-" + f).textContent = msg; box.classList.toggle("invalid", !!msg);
    if (msg) $(f).setAttribute("aria-invalid", "true"); else $(f).removeAttribute("aria-invalid");
    return !msg;
  }
  function firstBad() { for (var i = 0; i < F.length; i++) if (check(F[i])) return F[i]; return null; }
  function updateLocks() {
    var locked = false;
    F.forEach(function (f) {
      var el = $(f);
      el.closest(".field").classList.toggle("locked", locked);
      el.tabIndex = locked ? -1 : 0;
      el.setAttribute("aria-disabled", locked ? "true" : "false");
      if (el.tagName === "INPUT") el.readOnly = locked;
      if (!locked && check(f)) locked = true;
    });
  }
  function redirect(e) {
    if (!e.target.closest(".field.locked")) return;
    var b = firstBad(); if (b) { show(b); $(b).focus(); }
  }
  $("userForm").addEventListener("focusin", redirect);
  $("userForm").addEventListener("click", redirect);
  F.forEach(function (f) {
    $(f).addEventListener("blur", function () { show(f); updateLocks(); });
    ["input", "change"].forEach(function (ev) {
      $(f).addEventListener(ev, function () { if ($("err-" + f).textContent) show(f); updateLocks(); });
    });
  });

  $("userForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = F.filter(function (f) { return !show(f); });
    if (bad.length) { $(bad[0]).focus(); return; }
    var data = { firstName: $("firstName").value.trim(), lastName: $("lastName").value.trim(), email: $("email").value.trim().toLowerCase(),
      role: $("role").value, department: $("department").value, location: $("location").value };
    var name = data.firstName + " " + data.lastName;
    if (editId) {
      var old = Api.getUsers().filter(function (x) { return x.id === editId; })[0];
      Api.updateUser(editId, Object.assign({}, old, data, { status: $("status").value }));
      banner("Changes saved for " + name + ".");
    } else {
      var send = $("sendEmail").checked;
      data.status = "Active"; data.activation = send ? "Pending" : "Not Activated";
      var u = Api.addUser(data);
      banner("User " + u.id + " (" + name + ") created." + (send ? " Activation email queued." : ""));
    }
    closeModal(); page = 1; refresh();
  });

  refresh();
})();