const newPasswordInput = document.getElementById("newPassword");

const requirementChecks = [
    { id: "req-length", test: /.{8,}/, label: "Minimum 8 Characters" },
    { id: "req-upper", test: /[A-Z]/, label: "One Uppercase Letter" },
    { id: "req-lower", test: /[a-z]/, label: "One Lowercase Letter" },
    { id: "req-number", test: /\d/, label: "One Number" },
    { id: "req-special", test: /[^A-Za-z0-9]/, label: "One Special Character" }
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

document.getElementById("createPasswordForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const password = document.getElementById("newPassword").value;
    const confirm = document.getElementById("confirmPassword").value;

    const message = document.getElementById("createMessage");

    const strongPassword =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    if (!strongPassword.test(password)) {
        message.textContent = "Please follow all password requirements.";
        return;
    }

    if (password !== confirm) {
        message.textContent = "Passwords do not match.";
        return;
    }

    message.textContent = "Password validated successfully.";

    // Real password reset requires a valid reset token and backend.
});


