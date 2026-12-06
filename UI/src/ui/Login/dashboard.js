
document.addEventListener("DOMContentLoaded", function() {

    const launcher = document.getElementById("kbLauncher");
    const panel = document.getElementById("kbPanel");
    const expand = document.getElementById("kbExpand");
    const collapse = document.getElementById("kbCollapse");
    const close = document.getElementById("kbClose");

    let currentState = 0;

    function updatePanel(state) {

        currentState = state;

        panel.classList.remove("compact", "expanded");

        if (state === 0) {
            panel.style.width = "0";
            panel.setAttribute("aria-hidden", "true");
            launcher.style.display = "block";
        }

        else if (state === 1) {
            panel.style.width = "";
            panel.classList.add("compact");
            panel.setAttribute("aria-hidden", "false");
            launcher.style.display = "none";
        }

        else if (state === 2) {
            panel.style.width = "";
            panel.classList.add("expanded");
            panel.setAttribute("aria-hidden", "false");
            launcher.style.display = "none";
        }

        expand.textContent =
            state === 2 ? "Collapse to 30%" : "Expand to 100%";
    }

    // State 1: Open 30%
    launcher.addEventListener("click", function() {
        updatePanel(1);
    });

    // State 2: Expand to 100%
    expand.addEventListener("click", function() {
        updatePanel(currentState === 1 ? 2 : 1);
    });

    // Return to 30%
    collapse.addEventListener("click", function() {
        updatePanel(1);
    });

    // Close completely
    close.addEventListener("click", function() {
        updatePanel(0);
    });

    updatePanel(0);

});
