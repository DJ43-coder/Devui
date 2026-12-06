(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const cartBody = $("#cartBody");
  const itemCount = $("#itemCount");
  const emptyCart = $("#emptyCart");
  const rfqGrid = $("#rfqGrid");
  const historyCount = $("#historyCount");
  const form = $("#rfqForm");
  const estimatedInput = $("#estimatedValue");
  const targetInput = $("#targetPrice");
  const remarksInput = $("#remarks");
  const profileButton = $("#profileButton");
  const profileMenu = $("#profileMenu");
  const sidebarToggle = $("#sidebarToggle");
  const detailsDialog = $("#detailsDialog");
  const dialogActions = $("#dialogActions");
  const logoutDialog = $("#logoutDialog");

  function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    $("#toastRegion").append(toast);
    window.setTimeout(() => toast.remove(), 3500);
  }

  function formatINR(value) {
    return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(Number(value));
  }

  function renderCart() {
    const cart = window.ReviveStore.getRfqCart();
    itemCount.textContent = `${cart.length} ${cart.length === 1 ? "item" : "items"}`;
    emptyCart.hidden = cart.length !== 0;
    cartBody.closest(".parts-table").hidden = cart.length === 0;

    let totalEst = 0;
    cartBody.innerHTML = cart
      .map((item) => {
        totalEst += item.price * item.qty;
        return `
          <tr data-part-no="${item.partNo}">
            <td>${item.partNo}</td>
            <td>${item.name}</td>
            <td>${item.city}</td>
            <td>${item.qty}</td>
            <td>₹${formatINR(item.price)}</td>
            <td class="remove-cell">
              <button class="icon-button remove-part" type="button" data-part-no="${item.partNo}" title="Remove item">
                <svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3m-9 0 1 14h10l1-14M10 11v6M14 11v6"/></svg>
              </button>
            </td>
          </tr>
        `;
      })
      .join("");

    if (totalEst > 0 && !estimatedInput.value) {
      estimatedInput.value = totalEst;
    }
  }

  cartBody.addEventListener("click", (event) => {
    const removeBtn = event.target.closest(".remove-part");
    if (!removeBtn) return;
    const partNo = removeBtn.dataset.partNo;
    window.ReviveStore.removeFromRfqCart(partNo);
    renderCart();
    showToast(`Part ${partNo} removed from RFQ cart.`, "success");
  });

  function setFieldError(input, errorElement, message) {
    errorElement.textContent = message;
    input.classList.toggle("invalid", Boolean(message));
    return !message;
  }

  function validatePrice(input, errorElement, label) {
    const value = input.value.trim();
    if (!value) return setFieldError(input, errorElement, `${label} is required.`);
    if (!Number.isFinite(Number(value)) || Number(value) <= 0) {
      return setFieldError(input, errorElement, `${label} must be greater than zero.`);
    }
    return setFieldError(input, errorElement, "");
  }

  function validateForm() {
    const estimatedValid = validatePrice(estimatedInput, $("#estimatedError"), "Estimated product value");
    const targetValid = validatePrice(targetInput, $("#targetError"), "Buyer target price");
    const cart = window.ReviveStore.getRfqCart();
    if (cart.length === 0) {
      showToast("Add at least one spare part to the RFQ cart before submitting.", "error");
      return false;
    }
    return estimatedValid && targetValid;
  }

  remarksInput.addEventListener("input", () => {
    $("#remarksCount").textContent = `${remarksInput.value.length} / 500`;
  });

  function getBadgeClass(status) {
    if (status === "Rejected") return "rejected";
    if (status === "Counter Offer Received") return "counter";
    if (status === "Approved") return "approved";
    return "pending";
  }

  function renderRfqs() {
    const rfqs = window.ReviveStore.getRfqs();
    historyCount.textContent = `${rfqs.length} requests`;

    rfqGrid.innerHTML = rfqs
      .map((r) => {
        const canConvert = r.status === "Pending" || r.status === "Counter Offer Received" || r.status === "Approved";
        return `
          <article class="rfq-card" data-rfq-id="${r.id}">
            <h3>${r.id}</h3>
            <p>Products: <strong>${r.productsCount}</strong> (${r.seller})</p>
            <p>Target Price: <strong>₹${formatINR(r.target)}</strong></p>
            <p class="status-line">Status: <span class="status-badge ${getBadgeClass(r.status)}">${r.status}</span></p>
            <p class="remark-line">Remark: ${r.remarks || "—"}</p>
            <div class="card-btn-row">
              <button class="details-link" type="button" data-rfq-details="${r.id}">More Details &rarr;</button>
              ${canConvert ? `<button class="convert-btn" type="button" data-convert-rfq="${r.id}">Place Order</button>` : ""}
            </div>
          </article>
        `;
      })
      .join("");
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    const cart = window.ReviveStore.getRfqCart();
    const record = window.ReviveStore.createRfq({
      estimated: Number(estimatedInput.value),
      target: Number(targetInput.value),
      remarks: remarksInput.value.trim() || "Standard buyer quotation request.",
      parts: cart
    });

    window.ReviveStore.clearRfqCart();
    renderCart();
    renderRfqs();
    form.reset();
    $("#remarksCount").textContent = "0 / 500";
    showToast(`${record.id} submitted and synced across portal.`, "success");
  });

  function openRfqDetails(id) {
    const record = window.ReviveStore.getRfqs().find((r) => r.id === id);
    if (!record) return;

    $("#dialogTitle").textContent = record.id;
    const content = $("#dialogContent");
    content.innerHTML = `
      <dl class="detail-list">
        <div><dt>RFQ Number</dt><dd>${record.id}</dd></div>
        <div><dt>Seller</dt><dd>${record.seller}</dd></div>
        <div><dt>Estimated Value</dt><dd>₹${formatINR(record.estimated)}</dd></div>
        <div><dt>Target Price</dt><dd>₹${formatINR(record.target)}</dd></div>
        <div><dt>Status</dt><dd>${record.status}</dd></div>
        <div><dt>Remarks</dt><dd>${record.remarks || "—"}</dd></div>
      </dl>
      ${
        record.parts && record.parts.length
          ? `<h3 style="font-size:13px;margin:16px 0 8px;color:#1E293B">Requested Spare Parts</h3>
             <ul style="margin:0;padding-left:18px;color:#475569;line-height:1.7">
               ${record.parts.map((p) => `<li>${p.partNo} — ${p.name} (${p.city})</li>`).join("")}
             </ul>`
          : ""
      }
    `;

    dialogActions.innerHTML = `<button class="secondary-button dialog-close" type="button">Close</button>`;
    if (record.status !== "Rejected") {
      const orderBtn = document.createElement("button");
      orderBtn.type = "button";
      orderBtn.className = "primary-button";
      orderBtn.textContent = "Convert to Order";
      orderBtn.addEventListener("click", () => {
        convertAndRedirect(record.id);
      });
      dialogActions.append(orderBtn);
    }

    detailsDialog.showModal();
  }

  function convertAndRedirect(rfqId) {
    const order = window.ReviveStore.convertRfqToOrder(rfqId);
    if (!order) return;
    showToast(`Order ${order.orderId} created! Redirecting to Order & Payment Details...`, "success");
    setTimeout(() => {
      window.location.href = `buyer-orders.html?orderId=${encodeURIComponent(order.orderId)}`;
    }, 650);
  }

  rfqGrid.addEventListener("click", (event) => {
    const detailsBtn = event.target.closest("[data-rfq-details]");
    if (detailsBtn) {
      openRfqDetails(detailsBtn.dataset.rfqDetails);
      return;
    }
    const convertBtn = event.target.closest("[data-convert-rfq]");
    if (convertBtn) {
      convertAndRedirect(convertBtn.dataset.convertRfq);
    }
  });

  [detailsDialog, logoutDialog].forEach((dialog) =>
    dialog.addEventListener("click", (e) => {
      if (e.target.closest(".dialog-close")) dialog.close();
    })
  );

  sidebarToggle.addEventListener("click", () => {
    const closed = !document.body.classList.contains("sidebar-collapsed");
    document.body.classList.toggle("sidebar-collapsed", closed);
    sidebarToggle.setAttribute("aria-expanded", String(!closed));
  });

  profileButton.addEventListener("click", () => {
    const isExpanded = profileButton.getAttribute("aria-expanded") === "true";
    profileButton.setAttribute("aria-expanded", String(!isExpanded));
    profileMenu.hidden = isExpanded;
  });

  document.querySelectorAll("[data-utility]").forEach((btn) =>
    btn.addEventListener("click", () => showToast(`${btn.dataset.utility} opened.`))
  );

  $$('[data-action="logout"]').forEach((btn) =>
    btn.addEventListener("click", () => logoutDialog.showModal())
  );
  $("#confirmLogout").addEventListener("click", () => {
    logoutDialog.close();
    window.location.href = "buyer-products.html";
  });

  renderCart();
  renderRfqs();
})();




