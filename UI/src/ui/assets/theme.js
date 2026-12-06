document.addEventListener("DOMContentLoaded", () => {

    // Current year
    document.querySelectorAll(".current-year").forEach(element => {
        element.textContent = new Date().getFullYear();
    });

    // Password visibility
    document.querySelectorAll("[data-password-toggle]").forEach(button => {
        button.addEventListener("click", () => {
            const input = document.getElementById(
                button.dataset.passwordToggle
            );

            if (input) {
                input.type =
                    input.type === "password" ? "text" : "password";

                button.textContent =
                    input.type === "password" ? "Show" : "Hide";
            }
        });
    });

});
