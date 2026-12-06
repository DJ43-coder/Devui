document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("forgotForm");
    const emailInput = document.getElementById("resetEmail");
    const message = document.getElementById("resetMessage");

    form.addEventListener("submit", function (e) {

        e.preventDefault();

        const email = emailInput.value.trim();

        if (!email) {
            message.textContent = "Please enter your registered email address.";
            return;
        }

        message.textContent =
            "If this email is registered, password reset instructions will be sent.";

    });

});