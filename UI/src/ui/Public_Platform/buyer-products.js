(() => {
  "use strict";

  const products = window.ReviveStore.getProducts();

  let state = {
    search: "",
    category: "All",
    status: "All",
    grade: "All",
    sortOrder: "none",
    currentPage: 1,
    itemsPerPage: 6
  };

  const productGrid = document.getElementById("productGrid");
  const paginationEl = document.getElementById("pagination");
  const searchForm = document.getElementById("searchForm");
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  const statusFilter = document.getElementById("statusFilter");
  const gradeFilter = document.getElementById("gradeFilter");
  const sortBtn = document.getElementById("sortBtn");
  const resetBtn = document.getElementById("resetBtn");
  const cartCountEl = document.getElementById("cartCount");
  const detailsModal = document.getElementById("detailsModal");
  const modalBody = document.getElementById("modalBody");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const cartModal = document.getElementById("cartModal");
  const cartToggleBtn = document.getElementById("cartToggleBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartItemsList = document.getElementById("cartItemsList");
  const cartTotalEl = document.getElementById("cartTotal");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const toastEl = document.getElementById("toast");
  const appContainer = document.querySelector(".app-container");
  const sidebarToggle = document.getElementById("sidebarToggle");

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toastEl.classList.add("hidden");
    }, 2400);
  }

  function formatINR(num) {
    return new Intl.NumberFormat("en-IN").format(num);
  }

  function getFilteredProducts() {
    let list = products.filter((item) => {
      const query = state.search.trim().toLowerCase();
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.partNo.toLowerCase().includes(query) ||
        item.city.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);

      const matchesCategory = state.category === "All" || item.category === state.category;
      const matchesStatus = state.status === "All" || item.status === state.status;
      const matchesGrade = state.grade === "All" || item.grade === state.grade;

      return matchesSearch && matchesCategory && matchesStatus && matchesGrade;
    });

    if (state.sortOrder === "asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (state.sortOrder === "desc") {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }

  function renderProducts() {
    const filtered = getFilteredProducts();
    const totalPages = Math.max(1, Math.ceil(filtered.length / state.itemsPerPage));
    if (state.currentPage > totalPages) state.currentPage = totalPages;

    const start = (state.currentPage - 1) * state.itemsPerPage;
    const pageItems = filtered.slice(start, start + state.itemsPerPage);

    if (pageItems.length === 0) {
      productGrid.innerHTML = `<p style="grid-column: 1 / -1; color: #64748B;">No spare parts match the selected filters.</p>`;
    } else {
      productGrid.innerHTML = pageItems
        .map(
          (p) => `
        <article class="product-card">
          <div>
            <img src="${p.image}" alt="${p.name}" class="product-image" />
            <div class="product-header">
              <h2 class="product-title">${p.name}</h2>
              <span class="product-price">₹${formatINR(p.price)}</span>
            </div>
            <div class="product-meta">Part No: ${p.partNo} | ${p.grade} | City: ${p.city}</div>
            <div class="product-qty">Available Quantity: <span>${p.quantity} units</span></div>
            <div class="badge-row">
              <span class="badge ${p.tagClass}">${p.tag}</span>
            </div>
          </div>
          <div class="card-actions">
            <button type="button" class="btn-view" data-view-id="${p.id}">View Details</button>
            <button type="button" class="btn-add" data-add-id="${p.id}" ${p.quantity === 0 ? "disabled" : ""}>Add</button>
          </div>
        </article>
      `
        )
        .join("");
    }

    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    let html = `<button class="page-btn" ${state.currentPage === 1 ? "disabled" : ""} data-page-num="${state.currentPage - 1}">&lsaquo;</button>`;
    for (let i = 1; i <= totalPages; i++) {
      html += `<button class="page-btn ${i === state.currentPage ? "active" : ""}" data-page-num="${i}">${i}</button>`;
    }
    html += `<button class="page-btn" ${state.currentPage === totalPages ? "disabled" : ""} data-page-num="${state.currentPage + 1}">&rsaquo;</button>`;
    paginationEl.innerHTML = html;
  }

  function openProductDetails(id) {
    const product = products.find((p) => p.id === id);
    if (!product) return;

    modalBody.innerHTML = `
      <img src="${product.image}" alt="${product.name}" class="modal-img" />
      <h2 class="modal-title">${product.name}</h2>
      <p style="font-size: 0.9rem; color: #475569;">${product.description}</p>
      <ul class="modal-detail-list">
        <li><strong>Part Number:</strong> ${product.partNo}</li>
        <li><strong>Seller:</strong> ${product.seller} (${product.city})</li>
        <li><strong>Category:</strong> ${product.category}</li>
        <li><strong>Quality Grade:</strong> ${product.grade}</li>
        <li><strong>Status:</strong> ${product.status}</li>
        <li><strong>Available Quantity:</strong> ${product.quantity} units</li>
        <li><strong>Unit Price:</strong> ₹${formatINR(product.price)}</li>
      </ul>
      <div class="card-actions">
        <button type="button" class="btn-add" style="width: 100%; padding: 10px;" id="modalAddBtn" data-id="${product.id}">
          Add to RFQ Cart
        </button>
      </div>
    `;
    detailsModal.classList.remove("hidden");
    document.getElementById("modalAddBtn").addEventListener("click", () => {
      handleAddToCart(product.id);
      detailsModal.classList.add("hidden");
    });
  }

  function handleAddToCart(id) {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    const res = window.ReviveStore.addToRfqCart(product);
    if (!res.ok) {
      showToast(res.message);
      return;
    }
    updateCartUI();
    showToast(`Added "${product.name}" (${product.partNo}) to RFQ Cart.`);
  }

  function updateCartUI() {
    const cart = window.ReviveStore.getRfqCart();
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    cartCountEl.textContent = totalItems;
    cartTotalEl.textContent = formatINR(totalAmount);

    if (cart.length === 0) {
      cartItemsList.innerHTML = `<p style="color: #64748B; font-size: 0.9rem;">Your RFQ cart is empty.</p>`;
    } else {
      cartItemsList.innerHTML = cart
        .map(
          (item) => `
        <div class="cart-item-row">
          <div>
            <strong>${item.name}</strong>
            <div style="font-size: 0.8rem; color: #64748B;">${item.partNo} &bull; ${item.city} &bull; ₹${formatINR(item.price)} &times; ${item.qty}</div>
          </div>
          <div>
            <strong>₹${formatINR(item.price * item.qty)}</strong>
          </div>
        </div>
      `
        )
        .join("");
    }
  }

  // Event Delegation on Grid & Pagination
  productGrid.addEventListener("click", (e) => {
    const viewBtn = e.target.closest("[data-view-id]");
    if (viewBtn) {
      openProductDetails(Number(viewBtn.dataset.viewId));
      return;
    }
    const addBtn = e.target.closest("[data-add-id]");
    if (addBtn) {
      handleAddToCart(Number(addBtn.dataset.addId));
    }
  });

  paginationEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-page-num]");
    if (!btn || btn.disabled) return;
    state.currentPage = Number(btn.dataset.pageNum);
    renderProducts();
  });

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    state.search = searchInput.value;
    state.currentPage = 1;
    renderProducts();
  });

  categoryFilter.addEventListener("change", (e) => {
    state.category = e.target.value;
    state.currentPage = 1;
    renderProducts();
  });

  statusFilter.addEventListener("change", (e) => {
    state.status = e.target.value;
    state.currentPage = 1;
    renderProducts();
  });

  gradeFilter.addEventListener("change", (e) => {
    state.grade = e.target.value;
    state.currentPage = 1;
    renderProducts();
  });

  sortBtn.addEventListener("click", () => {
    if (state.sortOrder === "none") {
      state.sortOrder = "asc";
      sortBtn.textContent = "Sort: Low → High";
    } else if (state.sortOrder === "asc") {
      state.sortOrder = "desc";
      sortBtn.textContent = "Sort: High → Low";
    } else {
      state.sortOrder = "none";
      sortBtn.textContent = "Sort: Price";
    }
    renderProducts();
  });

  resetBtn.addEventListener("click", () => {
    state.search = "";
    state.category = "All";
    state.status = "All";
    state.grade = "All";
    state.sortOrder = "none";
    state.currentPage = 1;

    searchInput.value = "";
    categoryFilter.value = "All";
    statusFilter.value = "All";
    gradeFilter.value = "All";
    sortBtn.textContent = "Sort: Price";
    renderProducts();
  });

  sidebarToggle.addEventListener("click", () => {
    const isCollapsed = appContainer.classList.toggle("sidebar-collapsed");
    sidebarToggle.setAttribute("aria-expanded", String(!isCollapsed));
  });

  document.querySelectorAll("[data-utility]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      showToast(`${link.dataset.utility} selected.`);
    });
  });

  closeModalBtn.addEventListener("click", () => detailsModal.classList.add("hidden"));
  cartToggleBtn.addEventListener("click", () => {
    updateCartUI();
    cartModal.classList.remove("hidden");
  });
  closeCartBtn.addEventListener("click", () => cartModal.classList.add("hidden"));

  // Redirect directly to buyer-rfq.html with synced cart items
  checkoutBtn.addEventListener("click", () => {
    const cart = window.ReviveStore.getRfqCart();
    if (cart.length === 0) {
      showToast("Add items to your RFQ cart first.");
      return;
    }
    window.location.href = "buyer-rfq.html";
  });

  renderProducts();
  updateCartUI();
})();

