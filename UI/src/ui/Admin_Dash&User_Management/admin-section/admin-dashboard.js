(function () {
  var users = Api.getUsers(), esc = Shell.esc;
  function count(fn) { return users.filter(fn).length; }
  var pending = count(function (u) { return u.activation === "Pending"; });
  var failed = count(function (u) { return u.activation === "Failed"; });
  var noLoc = count(function (u) { return !u.location; });

  var kpis = [
    ["Total Users", users.length], ["Active Users", count(function (u) { return u.status === "Active"; })],
    ["Pending Activations", pending], ["Active Workflows", MOCK.workflows],
    ["Operational Alerts", MOCK.alerts, true], ["System Health", MOCK.health + "%"]
  ];
  document.getElementById("kpis").innerHTML = kpis.map(function (k) {
    return '<div class="kpi' + (k[2] ? " alert" : "") + '"><span>' + k[0] + "</span><strong>" + k[1] + "</strong></div>";
  }).join("");

  document.getElementById("lifecycle").innerHTML = MOCK.lifecycle.map(function (s) { return "<li>" + s + "</li>"; }).join("");

  var max = Math.max(1, Math.max.apply(null, MOCK.roles.map(function (r) { return count(function (u) { return u.role === r; }); })));
  document.getElementById("distribution").innerHTML = MOCK.roles.map(function (r) {
    var n = count(function (u) { return u.role === r; });
    return '<div class="bar-row"><span>' + esc(r) + '</span><div class="bar"><i style="width:' + (n / max * 100) + '%"></i></div><b>' + n + "</b></div>";
  }).join("");

  document.getElementById("pending").innerHTML = [
    ["Pending Activations", pending], ["Failed Email Deliveries", failed],
    ["Users Awaiting Assignment", noLoc], ["Inspection Packages Awaiting Review", MOCK.inspectionPackages]
  ].map(function (p) { return "<li><span>" + p[0] + "</span><strong>" + p[1] + "</strong></li>"; }).join("");

  function ago(t) {
    var m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return "just now"; if (m < 60) return m + " min ago";
    var h = Math.round(m / 60); return h < 24 ? h + " hr ago" : Math.round(h / 24) + " day(s) ago";
  }
  var act = Api.getActivity().slice(0, 6);
  document.getElementById("activity").innerHTML = act.length ? act.map(function (a) {
    var i = a.text.indexOf(": "), head = i > -1 ? a.text.slice(0, i) : a.text, detail = i > -1 ? a.text.slice(i + 2) : "";
    return "<li><div><b>" + esc(head) + "</b>" + (detail ? "<span>" + esc(detail) + "</span>" : "") + "</div><time>" + ago(a.at) + "</time></li>";
  }).join("") : "<li>No activity yet.</li>";
})();