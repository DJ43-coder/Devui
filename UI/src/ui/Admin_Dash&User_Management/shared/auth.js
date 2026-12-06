/* Fake session for now. We will replace with real login/session + role guards. */
(function () {
  var K = "rp_session";
  window.Auth = {
    getSession: function () {
      var s = null; try { s = JSON.parse(localStorage.getItem(K)); } catch (e) {}
      if (!s) { s = { name: "Priya Kapoor", role: "Admin" }; localStorage.setItem(K, JSON.stringify(s)); }
      return s;
    },
    requireRole: function (role) { return true; /* TODO: redirect to login if role mismatch */ },
    logout: function () { localStorage.removeItem(K); location.href = "../auth-section/login.html"; }
  };
})();