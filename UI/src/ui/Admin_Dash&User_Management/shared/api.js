/* Mock API wrapper over localStorage. We need to swap internals for fetch() when DB is ready. */
(function () {
  var U = "rp_users", A = "rp_activity";
  function read(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function write(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  function pad(n) { return "USR" + String(n).padStart(3, "0"); }
  var Api = {
    init: function () {
      if (localStorage.getItem(U)) return;
      var now = Date.now();
      write(U, MOCK.seedUsers.map(function (s, i) {
        return { id: pad(i + 1), firstName: s[0], lastName: s[1], email: (s[0] + "." + s[1]).toLowerCase() + "@revive.com",
          role: s[2], department: s[3], location: s[4], status: s[5], activation: s[6], createdAt: now - i * 86400000 };
      }));
      write(A, [
        { text: "User Deactivated: Neha Iyer", at: now - 3600000 * 5 },
        { text: "Role Modified: Meera Desai", at: now - 3600000 * 20 },
        { text: "Activation Email Sent: Karan Mehta", at: now - 3600000 * 30 }
      ]);
    },
    getUsers: function () { return read(U, []); },
    saveUsers: function (list) { write(U, list); },
    nextId: function () {
      var max = Api.getUsers().reduce(function (m, u) { return Math.max(m, parseInt(u.id.slice(3), 10) || 0); }, 0);
      return pad(max + 1);
    },
    addUser: function (u) {
      var list = Api.getUsers(); u.id = Api.nextId(); u.createdAt = Date.now(); list.push(u); Api.saveUsers(list);
      Api.logActivity("New User Created: " + u.firstName + " " + u.lastName);
      if (u.activation === "Pending") Api.logActivity("Activation Email Sent: " + u.email);
      return u;
    },
    updateUser: function (id, changes) {
      var list = Api.getUsers(), old;
      list = list.map(function (u) { if (u.id === id) { old = u; return Object.assign({}, u, changes); } return u; });
      Api.saveUsers(list);
      if (old && old.role !== changes.role) Api.logActivity("Role Modified: " + changes.firstName + " " + changes.lastName);
      if (old && old.status !== changes.status && changes.status === "Inactive") Api.logActivity("User Deactivated: " + changes.firstName + " " + changes.lastName);
    },
    getActivity: function () { return read(A, []); },
    logActivity: function (text) { var l = Api.getActivity(); l.unshift({ text: text, at: Date.now() }); write(A, l.slice(0, 50)); }
  };
  Api.init();
  window.Api = Api;
})();