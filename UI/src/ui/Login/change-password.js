const newPasswordInput = document.getElementById("newPassword");

const requirementChecks = [
    { id: "req-length", test: /.{8,}/, label: "Minimum 8 Characters" },
    { id: "req-upper", test: /[A-Z]/, label: "At Least One Uppercase Letter" },
    { id: "req-lower", test: /[a-z]/, label: "At Least One Lowercase Letter" },
    { id: "req-number", test: /\d/, label: "At Least One Number" },
    { id: "req-special", test: /[^A-Za-z0-9]/, label: "At Least One Special Character" }
];

newPasswordInput.addEventListener("input", function() {
    const password = newPasswordInput.value;

    requirementChecks.forEach(req => {
        const item = document.getElementById(req.id);
        const isValid = req.test.test(password);
        item.classList.toggle("valid", isValid);
        item.textContent = isValid ? "✅ " + req.label : req.label;
    });
});

document.getElementById("changePasswordForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const current = document.getElementById("currentPassword").value;
    const password = document.getElementById("newPassword").value;
    const confirm = document.getElementById("confirmPassword").value;

    const message = document.getElementById("changeMessage");

    const strongPassword =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    if (!current || !password || !confirm) {
        message.textContent = "Please complete all fields.";
        return;
    }

    if (!strongPassword.test(password)) {
        message.textContent = "Password does not meet the requirements.";
        return;
    }

    if (password !== confirm) {
        message.textContent = "Passwords do not match.";
        return;
    }

    message.textContent =
        "Password validation successful. Backend integration is required to save it.";
});

