function handleLogin(e) {
    if (e) e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    const message = document.getElementById("loginMessage");
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !password) {
        message.textContent = "Please enter your credentials.";
        return;
    }

    if (!emailPattern.test(email)) {
        message.textContent = "Please enter a valid email address.";
        return;
    }

    // Frontend prototype navigation
    window.location.href = "dashboard.html";
}

document.getElementById("loginForm").addEventListener("submit", handleLogin);
