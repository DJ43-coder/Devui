(() => {
  "use strict";

  const STORAGE_KEY = "revive_buyer_portal_v1";

  const defaultProducts = [
    {
      id: 1,
      partNo: "AC0011",
      name: "Compressor B",
      category: "HVAC",
      seller: "ABC Components",
      city: "Mumbai",
      status: "Available",
      grade: "Grade A",
      tag: "High-Ticket Part",
      tagClass: "badge-peach",
      price: 12500,
      quantity: 14,
      image: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=600&q=80",
      description: "Hermetic rotary HVAC compressor unit pressure-tested and certified for commercial cooling."
    },
    {
      id: 2,
      partNo: "T00022",
      name: "PCB Board V2",
      category: "Electronics",
      seller: "ABC Components",
      city: "Delhi",
      status: "Available",
      grade: "Grade A",
      tag: "High-Ticket Part",
      tagClass: "badge-yellow",
      price: 8500,
      quantity: 22,
      image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80",
      description: "Main inverter PCB control unit V2, bench-tested for relay and sensor accuracy."
    },
    {
      id: 3,
      partNo: "WM0033",
      name: "Motor Assembly",
      category: "Washing Machine",
      seller: "Turbo Tech",
      city: "Bengaluru",
      status: "Available",
      grade: "Grade A",
      tag: "Big Spare Part",
      tagClass: "badge-peach",
      price: 6800,
      quantity: 19,
      image: "https://images.unsplash.com/photo-1537462715879-360eeb61a0ad?auto=format&fit=crop&w=600&q=80",
      description: "Direct-drive BLDC washing machine motor assembly tested under full load."
    },
    {
      id: 4,
      partNo: "ABC-12345",
      name: "Used V6 Engine",
      category: "Engine",
      seller: "Turbo Tech",
      city: "Pune",
      status: "Available",
      grade: "Grade A",
      tag: "High-Ticket",
      tagClass: "badge-yellow",
      price: 149200,
      quantity: 4,
      image: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=600&q=80",
      description: "Tested OEM V6 engine assembly harvested and certified under Grade A quality inspection."
    },
    {
      id: 5,
      partNo: "REF-30112",
      name: "Refrigerator Thermostat Sensor",
      category: "Refrigerator",
      seller: "ABC Components",
      city: "Chennai",
      status: "Available",
      grade: "Grade B",
      tag: "Available",
      tagClass: "badge-peach",
      price: 2400,
      quantity: 35,
      image: "https://images.unsplash.com/photo-1555664424-778a1e5e1b48?auto=format&fit=crop&w=600&q=80",
      description: "Digital NTC temperature control sensor probe for multi-door refrigerators."
    },
    {
      id: 6,
      partNo: "HV-44003",
      name: "HVAC Blower Motor",
      category: "HVAC",
      seller: "Turbo Tech",
      city: "Hyderabad",
      status: "Low Stock",
      grade: "Grade A",
      tag: "Low Stock",
      tagClass: "badge-red",
      price: 18500,
      quantity: 2,
      image: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=600&q=80",
      description: "Variable-speed blower motor assembly with verified electrical readings."
    }
  ];

  const defaultState = {
    buyerName: "Kunal Electronics",
    rfqCart: [
      { partNo: "AC0011", name: "Compressor B", city: "Mumbai", seller: "ABC Components", price: 12500, qty: 1 },
      { partNo: "T00022", name: "PCB Board V2", city: "Delhi", seller: "ABC Components", price: 8500, qty: 1 },
      { partNo: "WM0033", name: "Motor Assembly", city: "Bengaluru", seller: "Turbo Tech", price: 6800, qty: 1 }
    ],
    rfqs: [
      {
        id: "RFQ1001",
        productsCount: 2,
        seller: "ABC Components",
        estimated: 185000,
        target: 177000,
        status: "Approved",
        remarks: "Approved for bulk dispatch to Kunal Electronics.",
        parts: [
          { partNo: "AC0011", name: "Compressor B", city: "Mumbai" },
          { partNo: "T00022", name: "PCB Board V2", city: "Delhi" }
        ]
      },
      {
        id: "RFQ1002",
        productsCount: 1,
        seller: "Turbo Tech",
        estimated: 82000,
        target: 75000,
        status: "Counter Offer Received",
        remarks: "Seller confirmed ₹75,000 for immediate PO.",
        parts: [{ partNo: "WM0033", name: "Motor Assembly", city: "Bengaluru" }]
      },
      {
        id: "RFQ1003",
        productsCount: 2,
        seller: "ABC Components",
        estimated: 24000,
        target: 18000,
        status: "Rejected",
        remarks: "Target price below certified spare floor.",
        parts: [{ partNo: "REF-30112", name: "Refrigerator Thermostat Sensor", city: "Chennai" }]
      }
    ],
    orders: [
      {
        orderId: "ORD1001",
        rfqId: "RFQ1001",
        buyer: "Kunal Electronics",
        seller: "ABC Components",
        amount: 177000,
        status: "Shipped",
        paymentStatus: "Paid",
        paymentMethod: "NEFT / RTGS",
        utr: "UTR89451209",
        invoiceNo: "INV-2026-1001"
      },
      {
        orderId: "ORD1002",
        rfqId: "RFQ1002",
        buyer: "Kunal Electronics",
        seller: "Turbo Tech",
        amount: 75000,
        status: "Processing",
        paymentStatus: "Pending",
        paymentMethod: "Proforma Invoice",
        utr: "Awaiting UTR",
        invoiceNo: "PI-2026-1002"
      }
    ]
  };

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState));
        return JSON.parse(JSON.stringify(defaultState));
      }
      return JSON.parse(raw);
    } catch (e) {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  function saveStore(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  window.ReviveStore = {
    getProducts() {
      return defaultProducts;
    },
    getRfqCart() {
      return loadStore().rfqCart;
    },
    addToRfqCart(product) {
      const state = loadStore();
      const existing = state.rfqCart.find((item) => item.partNo === product.partNo);
      if (existing) {
        if (existing.qty >= product.quantity) {
          return { ok: false, message: `Max available stock (${product.quantity}) reached.` };
        }
        existing.qty += 1;
      } else {
        state.rfqCart.push({
          partNo: product.partNo,
          name: product.name,
          city: product.city,
          seller: product.seller,
          price: product.price,
          qty: 1
        });
      }
      saveStore(state);
      return { ok: true };
    },
    removeFromRfqCart(partNo) {
      const state = loadStore();
      state.rfqCart = state.rfqCart.filter((item) => item.partNo !== partNo);
      saveStore(state);
    },
    clearRfqCart() {
      const state = loadStore();
      state.rfqCart = [];
      saveStore(state);
    },
    getRfqs() {
      return loadStore().rfqs;
    },
    createRfq({ estimated, target, remarks, parts }) {
      const state = loadStore();
      const nextNum = 1001 + state.rfqs.length;
      const newRfq = {
        id: `RFQ${nextNum}`,
        productsCount: parts.length,
        seller: parts[0]?.seller || "ABC Components",
        estimated,
        target,
        status: "Pending",
        remarks,
        parts
      };
      state.rfqs.unshift(newRfq);
      saveStore(state);
      return newRfq;
    },
    getOrders() {
      return loadStore().orders;
    },
    convertRfqToOrder(rfqId) {
      const state = loadStore();
      const rfq = state.rfqs.find((r) => r.id === rfqId);
      if (!rfq) return null;

      const existingOrder = state.orders.find((o) => o.rfqId === rfqId);
      if (existingOrder) return existingOrder;

      rfq.status = "Approved";
      const nextOrderNum = 1001 + state.orders.length;
      const newOrder = {
        orderId: `ORD${nextOrderNum}`,
        rfqId: rfq.id,
        buyer: state.buyerName,
        seller: rfq.seller || "ABC Components",
        amount: rfq.target,
        status: "Processing",
        paymentStatus: "Pending",
        paymentMethod: "Proforma Invoice",
        utr: "Awaiting UTR",
        invoiceNo: `PI-2026-${nextOrderNum}`
      };
      state.orders.unshift(newOrder);
      saveStore(state);
      return newOrder;
    },
    updateOrder(orderId, patch) {
      const state = loadStore();
      const order = state.orders.find((o) => o.orderId === orderId);
      if (!order) return;
      Object.assign(order, patch);
      saveStore(state);
    }
  };
})();

