
(() => {
  "use strict";

  const orderSearch = document.getElementById("orderSearch");
  const orderStatus = document.getElementById("orderStatus");
  const orderTableBody = document.getElementById("orderTableBody");
  const orderDetailsSection = document.getElementById("orderDetailsSection");
  const payNowBtn = document.getElementById("payNowBtn");
  const viewInvoiceBtn = document.getElementById("viewInvoiceBtn");
  const cancelOrderBtn = document.getElementById("cancelOrderBtn");

  const uploadProofBtn = document.getElementById("uploadProofBtn");
  const buyerTransactionIdInput = document.getElementById("buyerTransactionId");
  const buyerPaymentAmountInput = document.getElementById("buyerPaymentAmount");
  const paymentProofFile = document.getElementById("paymentProofFile");
  const paymentProofRemarks = document.getElementById("paymentProofRemarks");
  const uploadedProofInfo = document.getElementById("uploadedProofInfo");
  const submittedTxnList = document.getElementById("submittedTxnList");

  const summaryTotalAmount = document.getElementById("summaryTotalAmount");
  const summaryPaidAmount = document.getElementById("summaryPaidAmount");
  const summaryRemainingAmount = document.getElementById("summaryRemainingAmount");
  const paymentProgressBar = document.getElementById("paymentProgressBar");

  // Local map of buyer-submitted Transaction IDs per orderId
  const orderTransactionsMap = {};

  function showToast(title, content) {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `
      <div class="toast-title">${title}</div>
      <div class="toast-content">${content}</div>
    `;

    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 5000);
  }

  let selectedOrder = null;
  let activeTabStatus = "All";

  function formatINR(num) {
    return new Intl.NumberFormat("en-IN").format(Number(num) || 0);
  }

  function getEffectivePaidAmount(order) {
    const total = Math.max(0, Number(order.amount) || 0);
    if (order.advancePaid !== undefined && order.advancePaid !== null && Number(order.advancePaid) > 0) {
      return Math.min(total, Number(order.advancePaid));
    }
    if (order.paymentStatus === "Paid") {
      return total;
    }
    return 0;
  }

  function getStatusClass(status) {
    switch (status) {
      case "Processing":
        return "processing";
      case "Shipped":
        return "shipped";
      case "Delivered":
        return "delivered";
      case "Cancelled":
        return "cancelled";
      case "Paid":
        return "paid";
      case "Pending":
        return "pending";
      default:
        return "";
    }
  }

  function updateKPIs(orders) {
    document.getElementById("kpiTotal").textContent = orders.length;
    document.getElementById("kpiActive").textContent = orders.filter(
      (o) => o.status === "Processing" || o.status === "Shipped"
    ).length;
    document.getElementById("kpiDelivered").textContent = orders.filter(
      (o) => o.status === "Delivered"
    ).length;
    const paidSum = orders.reduce((acc, o) => acc + getEffectivePaidAmount(o), 0);
    document.getElementById("kpiPaidAmount").textContent = `₹${formatINR(paidSum)}`;
  }

  function renderTable() {
    const orders = window.ReviveStore.getOrders();
    updateKPIs(orders);

    const query = orderSearch.value.toLowerCase().trim();
    const dropdownStatus = orderStatus.value;

    const filtered = orders.filter((o) => {
      const matchesTab = activeTabStatus === "All" || o.status === activeTabStatus;
      const matchesDrop = !dropdownStatus || o.status === dropdownStatus;
      const hay = `${o.orderId} ${o.rfqId} ${o.buyer} ${o.seller} ${o.utr || ""}`.toLowerCase();
      const matchesSearch = !query || hay.includes(query);
      return matchesTab && matchesDrop && matchesSearch;
    });

    if (filtered.length === 0) {
      orderTableBody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:#64748B;">No matching orders found.</td></tr>`;
      return;
    }

    orderTableBody.innerHTML = filtered
      .map(
        (o) => `
        <tr>
          <td><strong>${o.orderId}</strong></td>
          <td>${o.rfqId}</td>
          <td>${o.buyer}</td>
          <td>${o.seller}</td>
          <td><strong>₹${formatINR(o.amount)}</strong></td>
          <td><span class="status ${getStatusClass(o.paymentStatus)}">${o.paymentStatus}</span></td>
          <td><span class="status ${getStatusClass(o.status)}">${o.status}</span></td>
          <td><button type="button" class="view-order-btn" data-order="${o.orderId}">View Details</button></td>
        </tr>
      `
      )
      .join("");
  }

  function renderSubmittedTransactions(orderId) {
    const txns = orderTransactionsMap[orderId] || [];
    if (txns.length === 0) {
      submittedTxnList.innerHTML = "";
      return;
    }

    submittedTxnList.innerHTML = txns
      .map(
        (t) => `
        <li class="txn-history-item">
          <span><strong>Txn ID:</strong> ${t.txnId}</span>
          <span><strong>Amount:</strong> ₹${formatINR(t.amount)} | <strong>Proof:</strong> ${t.fileName}</span>
        </li>
      `
      )
      .join("");
  }

  function loadOrderDetails(orderId) {
    const orders = window.ReviveStore.getOrders();
    const order = orders.find((o) => o.orderId === orderId);
    if (!order) return;

    selectedOrder = order;
    const totalAmount = Math.max(0, Number(order.amount) || 0);
    const paidAmount = getEffectivePaidAmount(order);
    const remainingAmount = Math.max(0, totalAmount - paidAmount);
    const rawPercent = totalAmount > 0 ? (paidAmount / totalAmount) * 100 : 0;
    const paymentProgress = Math.min(100, Math.max(0, Math.round(rawPercent)));

    document.getElementById("detailHeaderId").textContent = order.orderId;
    document.getElementById("orderId").textContent = order.orderId;
    document.getElementById("orderRFQ").textContent = order.rfqId;
    document.getElementById("orderBuyer").textContent = order.buyer;
    document.getElementById("orderSeller").textContent = order.seller;
    document.getElementById("orderValue").textContent = `₹${formatINR(totalAmount)}`;

    document.getElementById("advancePaidValue").textContent = `₹${formatINR(paidAmount)}`;
    document.getElementById("remainingValue").textContent = `₹${formatINR(remainingAmount)}`;
    document.getElementById("paymentProgressValue").textContent = `${paymentProgress}%`;

    if (paymentProgressBar) {
      paymentProgressBar.style.width = `${paymentProgress}%`;
    }

    if (summaryTotalAmount) summaryTotalAmount.textContent = `₹${formatINR(totalAmount)}`;
    if (summaryPaidAmount) summaryPaidAmount.textContent = `₹${formatINR(paidAmount)}`;
    if (summaryRemainingAmount) summaryRemainingAmount.textContent = `₹${formatINR(remainingAmount)}`;

    document.getElementById("orderStatusValue").textContent = order.status;
    document.getElementById("paymentStatusValue").textContent = order.paymentStatus;
    document.getElementById("paymentUtrValue").textContent = `${order.paymentMethod || "Bank"} (${order.utr || "—"})`;
    document.getElementById("invoiceNumberValue").textContent = order.invoiceNo || "—";

    renderSubmittedTransactions(order.orderId);
    setOrderActions();
    orderDetailsSection.classList.remove("hidden");
    orderDetailsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function setOrderActions() {
    if (!selectedOrder) return;

    viewInvoiceBtn.style.display = "inline-block";

    payNowBtn.style.display =
      selectedOrder.paymentStatus !== "Paid" && selectedOrder.status !== "Cancelled"
        ? "inline-block"
        : "none";

    cancelOrderBtn.style.display =
      selectedOrder.status === "Processing" ? "inline-block" : "none";
  }

  document.addEventListener("click", (event) => {
    const btn = event.target.closest(".view-order-btn");
    if (btn) {
      loadOrderDetails(btn.dataset.order);
    }
  });

  payNowBtn.addEventListener("click", () => {
    if (!selectedOrder) return;
    const utr = prompt("Enter Bank NEFT/RTGS UTR Reference Number:", `UTR${Date.now().toString().slice(-8)}`);
    if (!utr || !utr.trim()) return;

    const cleanUtr = utr.trim();
    window.ReviveStore.updateOrder(selectedOrder.orderId, {
      paymentStatus: "Paid",
      advancePaid: Number(selectedOrder.amount) || 0,
      utr: cleanUtr
    });

    renderTable();
    loadOrderDetails(selectedOrder.orderId);
    showToast(
      "UTR Submitted",
      `
      UTR Number: <b>${cleanUtr}</b><br>
      Status: <b>Awaiting Marketplace Verification</b><br>
      Order: <b>${selectedOrder.orderId}</b>
      `
    );
  });

  cancelOrderBtn.addEventListener("click", () => {
    if (!selectedOrder) return;
    if (!confirm("Cancel this order?")) return;
    window.ReviveStore.updateOrder(selectedOrder.orderId, { status: "Cancelled" });
    renderTable();
    loadOrderDetails(selectedOrder.orderId);
  });

  viewInvoiceBtn.addEventListener("click", () => {
    if (!selectedOrder) return;

    showToast(
      "Invoice Details",
      `
      Invoice No: <b>${selectedOrder.invoiceNo}</b><br>
      Order ID: <b>${selectedOrder.orderId}</b><br>
      RFQ ID: <b>${selectedOrder.rfqId}</b><br>
      Amount: <b>₹${formatINR(selectedOrder.amount)}</b><br>
      Payment Status: <b>${selectedOrder.paymentStatus}</b><br>
      Seller: <b>${selectedOrder.seller}</b>
      `
    );
  });

  uploadProofBtn.addEventListener("click", () => {
    if (!selectedOrder) {
      showToast("No Order Selected", "Please open an order before submitting a Transaction ID or proof.");
      return;
    }

    const txnId = buyerTransactionIdInput ? buyerTransactionIdInput.value.trim() : "";
    const enteredAmount = buyerPaymentAmountInput ? Number(buyerPaymentAmountInput.value) : 0;
    const hasFile = paymentProofFile && paymentProofFile.files && paymentProofFile.files.length > 0;
    const fileName = hasFile ? paymentProofFile.files[0].name : "No file attached";
    const remarks = paymentProofRemarks ? paymentProofRemarks.value.trim() : "";

    if (!txnId && !hasFile) {
      showToast("Missing Details", "Please enter a Transaction ID / UTR or select a payment proof document.");
      return;
    }

    const totalAmount = Math.max(0, Number(selectedOrder.amount) || 0);
    const currentPaid = getEffectivePaidAmount(selectedOrder);
    const additionalPaid = Number.isFinite(enteredAmount) && enteredAmount > 0 ? enteredAmount : 0;
    const newPaid = Math.min(totalAmount, currentPaid + additionalPaid);
    const newPaymentStatus = newPaid >= totalAmount && totalAmount > 0 ? "Paid" : selectedOrder.paymentStatus;

    window.ReviveStore.updateOrder(selectedOrder.orderId, {
      advancePaid: newPaid,
      paymentStatus: newPaymentStatus,
      utr: txnId || selectedOrder.utr
    });

    if (!orderTransactionsMap[selectedOrder.orderId]) {
      orderTransactionsMap[selectedOrder.orderId] = [];
    }

    orderTransactionsMap[selectedOrder.orderId].unshift({
      txnId: txnId || selectedOrder.utr || "PROOF-ONLY",
      amount: additionalPaid > 0 ? additionalPaid : newPaid,
      fileName,
      remarks
    });

    uploadedProofInfo.innerHTML = `
      Transaction ID <strong>${txnId || "—"}</strong> &amp; proof <strong>${fileName}</strong> submitted.<br>
      Awaiting verification by Marketplace Manager.
    `;

    showToast(
      "Payment Details Submitted",
      `
      Order ID: <b>${selectedOrder.orderId}</b><br>
      Transaction ID: <b>${txnId || "—"}</b><br>
      Proof File: <b>${fileName}</b><br>
      Status: <b>Pending Verification</b>
      `
    );

    if (buyerTransactionIdInput) buyerTransactionIdInput.value = "";
    if (buyerPaymentAmountInput) buyerPaymentAmountInput.value = "";
    if (paymentProofFile) paymentProofFile.value = "";
    if (paymentProofRemarks) paymentProofRemarks.value = "";

    renderTable();
    loadOrderDetails(selectedOrder.orderId);
  });

  orderSearch.addEventListener("input", renderTable);
  orderStatus.addEventListener("change", renderTable);

  document.querySelectorAll(".order-tab").forEach((tab) => {
    tab.addEventListener("click", function () {
      document.querySelectorAll(".order-tab").forEach((btn) => btn.classList.remove("active"));
      this.classList.add("active");
      activeTabStatus = this.dataset.tab;
      renderTable();
    });
  });

  const params = new URLSearchParams(window.location.search);
  const targetOrderId = params.get("orderId");

  renderTable();
  if (targetOrderId) {
    loadOrderDetails(targetOrderId);
  }
})();


