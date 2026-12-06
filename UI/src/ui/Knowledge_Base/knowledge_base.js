document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // ELEMENT REFERENCES
    // ==========================================

    const mainContent = document.getElementById("mainContent");
    const layoutToggle = document.getElementById("layoutToggle");

    const searchInput = document.getElementById("knowledgeSearch");
    const searchBtn = document.getElementById("searchBtn");

    const categoryFilter = document.getElementById("categoryFilter");
    const dateFilter = document.getElementById("dateFilter");
    const sortFilter = document.getElementById("sortFilter");

    const tableBody = document.getElementById("knowledgeTableBody");
    const resultCount = document.getElementById("resultCount");
    const paginationInfo = document.getElementById("paginationInfo");
    const emptyState = document.getElementById("emptyState");

    const totalArticles = document.getElementById("totalArticles");

    const addModal = document.getElementById("addModal");
    const viewModal = document.getElementById("viewModal");

    const knowledgeForm = document.getElementById("knowledgeForm");

    let articleCount = Number(totalArticles.textContent);
    let nextId = 1;

    const categoryNames = {
        procedures: "Dismantling Guide",
        testing: "Testing Guide",
        decision: "Decision Repository",
        history: "Historical Case",
        failure: "Failure Pattern",
        best: "Best Practices"
    };


    // ==========================================
    // 1. EXPAND / SHORTEN KNOWLEDGE WORKSPACE
    // ==========================================

    function setWorkspaceExpanded(expanded) {

        mainContent.classList.toggle("expanded", expanded);
        mainContent.classList.toggle("compact", !expanded);

        layoutToggle.textContent = expanded ? ">" : "<";

        layoutToggle.title = expanded
            ? "Shorten workspace"
            : "Expand workspace";

        layoutToggle.setAttribute(
            "aria-label",
            expanded
                ? "Shorten knowledge workspace"
                : "Expand knowledge workspace"
        );
    }

    // Initial state: compact
    setWorkspaceExpanded(false);

    layoutToggle.addEventListener("click", () {

        const expanded =
            mainContent.classList.contains("expanded");

        setWorkspaceExpanded(!expanded);

    });


    // ==========================================
    // 2. GET TABLE ROW INFORMATION
    // ==========================================

    function getRowData(row) {

        const cells = row.children;

        return {
            title: row.dataset.title || "",
            category: row.dataset.category || "",
            part: cells[2]?.textContent.trim() || "",
            model: cells[3]?.textContent.trim() || "",
            date: row.dataset.date || "",
            author: cells[5]?.textContent.trim() || "",
            description: row.dataset.description ||
                cells[0]?.textContent.trim() || "",
            keywords: row.dataset.keywords || ""
        };
    }


    // ==========================================
    // 3. SEARCH AND FILTER
    // ==========================================

    function filterKnowledge() {

        const keyword = searchInput.value
            .trim()
            .toLowerCase();

        const selectedCategory = categoryFilter.value;
        const selectedDate = dateFilter.value;

        const rows = Array.from(
            tableBody.querySelectorAll("tr")
        );

        const today = new Date();
        today.setHours(23, 59, 59, 999);

        let visibleCount = 0;

        rows.forEach(row => {

            const data = getRowData(row);

            const searchableText = [
                data.title,
                data.category,
                data.part,
                data.model,
                data.author,
                data.description,
                data.keywords
            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(keyword);

            const matchesCategory =
                selectedCategory === "all" ||
                data.category === selectedCategory;

            const articleDate = new Date(data.date + "T00:00:00");

            const ageInDays =
                (today - articleDate) / (1000 * 60 * 60 * 24);

            let matchesDate = true;

            if (selectedDate === "recent") {
                matchesDate =
                    ageInDays >= 0 && ageInDays <= 30;
            }

            if (selectedDate === "updated") {
                matchesDate =
                    ageInDays >= 0 && ageInDays <= 90;
            }

            const visible =
                matchesSearch &&
                matchesCategory &&
                matchesDate;

            row.hidden = !visible;

            if (visible) {
                visibleCount++;
            }

        });

        resultCount.textContent =
            `Showing ${visibleCount} records`;

        paginationInfo.textContent =
            `Showing ${visibleCount} of ${rows.length} records`;

        emptyState.hidden = visibleCount !== 0;

    }


    // Search button
    searchBtn.addEventListener("click", filterKnowledge);

    // Live search
    searchInput.addEventListener("input", filterKnowledge);

    // Filters
    categoryFilter.addEventListener("change", filterKnowledge);
    dateFilter.addEventListener("change", filterKnowledge);


    // ==========================================
    // 4. SORTING
    // ==========================================

    sortFilter.addEventListener("change", () => {

        const rows = Array.from(
            tableBody.querySelectorAll("tr")
        );

        const sortType = sortFilter.value;

        rows.sort((a, b) => {

            const dataA = getRowData(a);
            const dataB = getRowData(b);

            if (sortType === "newest") {
                return dataB.date.localeCompare(dataA.date);
            }

            if (sortType === "oldest") {
                return dataA.date.localeCompare(dataB.date);
            }

            if (sortType === "az") {
                return dataA.title.localeCompare(dataB.title);
            }

            return 0;

        });

        rows.forEach(row => tableBody.appendChild(row));

        filterKnowledge();

    });


    // ==========================================
    // 5. RESET FILTERS
    // ==========================================

    document.getElementById("resetFilters")
        .addEventListener("click", () => {

            searchInput.value = "";
            categoryFilter.value = "all";
            dateFilter.value = "all";
            sortFilter.value = "newest";

            sortFilter.dispatchEvent(
                new Event("change")
            );

        });


    // ==========================================
    // 6. CATEGORY CARD FILTER
    // ==========================================

    document.querySelectorAll(".category-card")
        .forEach(card => {

            card.addEventListener("click", () => {

                categoryFilter.value = card.dataset.category;

                filterKnowledge();

                document.querySelector(".repository-section")
                    .scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });

            });

        });


    // View all categories
    document.getElementById("viewAllCategories")
        .addEventListener("click", () => {

            categoryFilter.value = "all";
            filterKnowledge();

        });


    // ==========================================
    // 7. MODAL FUNCTIONS
    // ==========================================

    function openModal(modal) {
        modal.classList.add("show");
    }

    function closeModal(modal) {
        modal.classList.remove("show");
    }

    document.getElementById("addKnowledgeBtn")
        .addEventListener("click", () => {
            openModal(addModal);
        });

    document.getElementById("closeModal")
        .addEventListener("click", () => {
            closeModal(addModal);
        });

    document.getElementById("cancelModal")
        .addEventListener("click", () => {
            closeModal(addModal);
        });

    document.getElementById("closeViewModal")
        .addEventListener("click", () => {
            closeModal(viewModal);
        });

    document.getElementById("closeViewButton")
        .addEventListener("click", () => {
            closeModal(viewModal);
        });


    // Close modal by clicking outside
    [addModal, viewModal].forEach(modal => {

        modal.addEventListener("click", event => {

            if (event.target === modal) {
                closeModal(modal);
            }

        });

    });


    // Close modal using Escape
    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closeModal(addModal);
            closeModal(viewModal);
        }

    });


    // ==========================================
    // 8. ADD NEW KNOWLEDGE
    // ==========================================

    knowledgeForm.addEventListener("submit", event => {

        event.preventDefault();

        const title =
            document.getElementById("articleTitle")
                .value.trim();

        const category =
            document.getElementById("articleCategory").value;

        const part =
            document.getElementById("articlePart")
                .value.trim();

        const model =
            document.getElementById("articleModel")
                .value.trim();

        const author =
            document.getElementById("articleAuthor")
                .value.trim() || "Inventory Manager";

        const description =
            document.getElementById("articleDescription")
                .value.trim();

        const keywords =
            document.getElementById("articleKeywords")
                .value.trim();

        if (!title || !category || !description) {
            alert("Please fill in all required fields.");
            return;
        }

        const now = new Date();

        const isoDate =
            now.toISOString().split("T")[0];

        const formattedDate =
            now.toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            });

        const row = document.createElement("tr");

        row.dataset.id = nextId++;
        row.dataset.title = title;
        row.dataset.category = category;
        row.dataset.date = isoDate;
        row.dataset.description = description;
        row.dataset.keywords = keywords;

        // Create cells safely
        const titleCell = document.createElement("td");

        const titleStrong = document.createElement("strong");
        titleStrong.textContent = title;

        const titleSmall = document.createElement("small");
        titleSmall.textContent = description;

        titleCell.append(titleStrong, titleSmall);

        const categoryCell = document.createElement("td");

        const badge = document.createElement("span");

        badge.className = `status-badge ${category}`;
        badge.textContent = categoryNames[category];

        categoryCell.appendChild(badge);

        const partCell = document.createElement("td");
        partCell.textContent = part || "-";

        const modelCell = document.createElement("td");
        modelCell.textContent = model || "-";

        const dateCell = document.createElement("td");
        dateCell.textContent = formattedDate;

        const authorCell = document.createElement("td");
        authorCell.textContent = author;

        const actionCell = document.createElement("td");

        const viewButton = document.createElement("button");

        viewButton.type = "button";
        viewButton.className = "view-btn";
        viewButton.textContent = "View";

        actionCell.appendChild(viewButton);

        row.append(
            titleCell,
            categoryCell,
            partCell,
            modelCell,
            dateCell,
            authorCell,
            actionCell
        );

        // Add record
        tableBody.prepend(row);

        // Update article count
        articleCount++;
        totalArticles.textContent = articleCount;

        // Reset form
        knowledgeForm.reset();

        closeModal(addModal);

        // Clear filters to show new article
        searchInput.value = "";
        categoryFilter.value = "all";
        dateFilter.value = "all";
        sortFilter.value = "newest";

        sortFilter.dispatchEvent(
            new Event("change")
        );

        filterKnowledge();

        row.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    });


    // ==========================================
    // 9. VIEW ARTICLE DETAILS
    // ==========================================

    function showKnowledgeDetails(row) {

        const data = getRowData(row);

        document.getElementById("viewTitle")
            .textContent = data.title;

        document.getElementById("viewCategory")
            .textContent = categoryNames[data.category] || data.category;

        document.getElementById("viewPart")
            .textContent = data.part;

        document.getElementById("viewModel")
            .textContent = data.model;

        document.getElementById("viewAuthor")
            .textContent = data.author;

        document.getElementById("viewDate")
            .textContent = data.date
                ? new Date(data.date + "T00:00:00")
                    .toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric"
                    })
                : "-";

        document.getElementById("viewDescription")
            .textContent = data.description;

        openModal(viewModal);

    }


    // Event delegation: works for existing and newly added rows
    tableBody.addEventListener("click", event => {

        const button = event.target.closest(".view-btn");

        if (!button) return;

        const row = button.closest("tr");

        if (row) {
            showKnowledgeDetails(row);
        }

    });


    // ==========================================
    // 10. RECENTLY ADDED VIEW BUTTONS
    // ==========================================

    document.querySelectorAll(".recent-view")
        .forEach(button => {

            button.addEventListener("click", () => {

                const title = button.dataset.title;

                const rows = Array.from(
                    tableBody.querySelectorAll("tr")
                );

                const matchingRow = rows.find(row =>
                    row.dataset.title === title
                );

                if (matchingRow) {
                    showKnowledgeDetails(matchingRow);
                }

            });

        });


    // ==========================================
    // 11. VIEW REPOSITORY
    // ==========================================

    document.getElementById("viewAllRecent")
        .addEventListener("click", () => {

            searchInput.value = "";
            categoryFilter.value = "all";
            dateFilter.value = "all";

            filterKnowledge();

            document.querySelector(".repository-section")
                .scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

        });


    // ==========================================
    // 12. INITIALIZE DASHBOARD
    // ==========================================

    filterKnowledge();

});
