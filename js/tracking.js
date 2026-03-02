/* ============================================================
   THE FUN FOOD — Order Tracking Page JS
   Real-time order status polling and progress animation
   ============================================================ */

'use strict';

const STATUS_FLOW = [
  { key: 'received',   label: 'Order Received',     icon: 'fa-clipboard-list', desc: 'Your order has been confirmed',   progress: 10  },
  { key: 'preparing',  label: 'Preparing Your Food', icon: 'fa-fire',           desc: 'Our chef is cooking your order',  progress: 35  },
  { key: 'ready',      label: 'Food is Ready',       icon: 'fa-circle-check',   desc: 'Your order is packed & ready',    progress: 60  },
  { key: 'delivering', label: 'Out for Delivery',    icon: 'fa-motorcycle',     desc: 'Your rider is on the way',        progress: 85  },
  { key: 'delivered',  label: 'Delivered!',          icon: 'fa-house',          desc: 'Enjoy your meal!',               progress: 100 },
];

let pollInterval = null;
let currentOrderId = null;

/* ─── GET ORDER ID FROM URL ──────────────────────────────────── */
function getOrderIdFromUrl() {
  const params = new URLSearchParams(location.search);
  return params.get('order') || getCurrentOrder()?.orderId || null;
}

/* ─── RENDER TRACKING ─────────────────────────────────────────── */
function renderTrackingPage(order) {
  if (!order) return;

  // Update header
  const orderIdEl = document.getElementById('tracking-order-id');
  if (orderIdEl) orderIdEl.textContent = `Order ${order.orderId}`;

  const estTime = document.getElementById('est-time');
  if (estTime) {
    const timeLabels = {
      received:   '30–40 min',
      preparing:  '20–30 min',
      ready:      '10–15 min',
      delivering: '5–10 min',
      delivered:  'Delivered!'
    };
    estTime.textContent = timeLabels[order.status] || '30–40 min';
  }

  // Render steps
  const stepsEl = document.getElementById('progress-steps');
  if (stepsEl) {
    const currentIdx = STATUS_FLOW.findIndex(s => s.key === order.status);

    stepsEl.innerHTML = STATUS_FLOW.map((step, idx) => {
      const isDone   = idx < currentIdx;
      const isActive = idx === currentIdx;
      const isLast   = idx === STATUS_FLOW.length - 1;
      const stateClass = isDone ? 'done' : isActive ? 'active' : '';

      const timeStr = isDone || isActive
        ? formatStepTime(order.createdAt, idx)
        : '';

      return `
        <div class="step ${stateClass}">
          <div class="step-left">
            <div class="step-icon">
              ${isDone
                ? '<i class="fa-solid fa-check"></i>'
                : `<i class="fa-solid ${step.icon}"></i>`}
            </div>
            ${!isLast ? `<div class="step-line"></div>` : ''}
          </div>
          <div class="step-right">
            <div class="step-title">${step.label}</div>
            <div class="step-time">${isActive ? `<strong style="color:var(--primary)">In Progress</strong>` : timeStr}</div>
            ${isActive ? `<div style="font-size:.78rem;color:var(--text-secondary);margin-top:.15rem">${step.desc}</div>` : ''}
          </div>
        </div>`;
    }).join('');
  }

  // Progress bar
  const currentStep = STATUS_FLOW.find(s => s.key === order.status);
  const progress = currentStep?.progress || 10;

  const progressFill = document.getElementById('progress-fill');
  if (progressFill) progressFill.style.width = `${progress}%`;

  const progressText = document.getElementById('progress-text');
  if (progressText) progressText.textContent = `${progress}%`;

  // Order summary
  renderOrderSummary(order);

  // If delivered, stop polling and show celebration
  if (order.status === 'delivered') {
    stopPolling();
    showDeliveredState();
  }

  // Status badge on hero
  const statusBadge = document.getElementById('status-badge');
  if (statusBadge) {
    const step = STATUS_FLOW.find(s => s.key === order.status);
    if (step) {
      statusBadge.innerHTML = `<i class="fa-solid ${step.icon}"></i> ${step.label}`;
      statusBadge.style.display = 'inline-block';
    }
  }
}

function formatStepTime(createdAt, stepIdx) {
  if (!createdAt) return '';
  try {
    const base = new Date(createdAt);
    const offsets = [0, 5, 15, 25, 35];
    const d = new Date(base.getTime() + offsets[stepIdx] * 60000);
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch { return ''; }
}

/* ─── RENDER ORDER SUMMARY ───────────────────────────────────── */
function renderOrderSummary(order) {
  const summaryEl = document.getElementById('tracking-summary');
  if (!summaryEl || !order.items) return;

  summaryEl.innerHTML = `
    <div style="border-top:1px solid var(--border);padding-top:1rem;margin-top:.5rem">
      <div style="font-weight:700;font-size:.9rem;margin-bottom:.75rem"><i class="fa-solid fa-box-open"></i> Order Items</div>
      ${order.items.map(item => `
        <div class="tracking-item">
          <span>${item.faIcon ? `<i class="fa-solid ${item.faIcon}" style="color:${item.catColor||'#FF4500'}"></i>` : '<i class="fa-solid fa-utensils"></i>'} ${item.name} × ${item.qty}</span>
          <span style="font-weight:700">₹${item.price * item.qty}</span>
        </div>`).join('')}
      <div class="tracking-item" style="border-top:1px dashed var(--border);margin-top:.5rem;padding-top:.5rem">
        <span>Delivery Charge</span>
        <span>${order.deliveryCharge === 0 ? '<span style="color:var(--accent);font-weight:700">FREE</span>' : `₹${order.deliveryCharge}`}</span>
      </div>
      ${order.discount > 0 ? `
        <div class="tracking-item">
          <span>Discount</span>
          <span style="color:var(--accent);font-weight:700">−₹${order.discount}</span>
        </div>` : ''}
      <div class="tracking-item" style="border-top:2px solid var(--border);margin-top:.5rem;padding-top:.5rem;font-weight:800;font-size:1rem">
        <span>Total Paid</span>
        <span style="color:var(--primary)">₹${order.total}</span>
      </div>
      <div style="margin-top:.75rem;font-size:.8rem;color:var(--text-secondary)">
        <span>Payment: ${order.payment === 'cod' ? '<i class="fa-solid fa-money-bill-wave"></i> Cash on Delivery' : '<i class="fa-brands fa-google-pay"></i> UPI'}</span>
        <span style="margin:0 .5rem">•</span>
        <span><i class="fa-solid fa-phone"></i> ${order.customer?.phone || ''}</span>
      </div>
    </div>`;
}

/* ─── DELIVERED STATE ────────────────────────────────────────── */
function showDeliveredState() {
  const hero = document.querySelector('.tracking-hero');
  if (hero) {
    hero.style.background = 'linear-gradient(135deg, #22C55E, #16A34A)';
  }
  Toast.show('Your order has been delivered! Enjoy your meal!', 'success', 5000);
}

/* ─── POLL ORDER STATUS ──────────────────────────────────────── */
async function fetchOrderStatus() {
  if (!currentOrderId) return;
  // Skip API call if this order was previously confirmed absent on the server
  if (localStorage.getItem(`funfood_nf_${currentOrderId}`)) return;
  try {
    const data = await apiCall(`./api/get_order.php?id=${currentOrderId}`);
    if (data.order) {
      // Update saved order
      const savedOrder = getCurrentOrder() || {};
      saveCurrentOrder({ ...savedOrder, ...data.order });
      renderTrackingPage(data.order);
    }
  } catch (err) {
    if (err.status === 404) {
      // Remember that this order isn't on the server so we don't keep requesting it
      localStorage.setItem(`funfood_nf_${currentOrderId}`, '1');
      stopPolling();
      // Fall back to localStorage if we have data for this order
      const localOrder = getCurrentOrder();
      if (localOrder && localOrder.orderId === currentOrderId) {
        renderTrackingPage(localOrder);
      } else {
        showOrderNotFound();
      }
    }
    // Other errors (network, etc.): silent fail — retry next poll
  }
}

function startPolling() {
  fetchOrderStatus();
  pollInterval = setInterval(fetchOrderStatus, 8000); // poll every 8 seconds
}

function stopPolling() {
  if (pollInterval) { clearInterval(pollInterval); pollInterval = null; }
}

/* ─── HANDLE ORDER NOT FOUND ─────────────────────────────────── */
function showOrderNotFound() {
  const container = document.getElementById('tracking-container');
  if (!container) return;
  container.innerHTML = `
    <div style="text-align:center;padding:4rem 1rem">
      <div style="font-size:4rem;margin-bottom:1rem"><i class="fa-solid fa-magnifying-glass"></i></div>
      <h3 style="margin-bottom:.5rem">Order Not Found</h3>
      <p style="color:var(--text-secondary);margin-bottom:1.5rem">
        We couldn't find order details. Please check your order ID.
      </p>
      <a href="./index.html" class="btn btn-primary">Go Home</a>
    </div>`;
}

/* ─── ORDER ID INPUT ─────────────────────────────────────────── */
function lookupOrder() {
  const input = document.getElementById('order-lookup-input');
  if (!input) return;
  const id = input.value.trim().toUpperCase();
  if (!id) { Toast.show('Please enter an order ID', 'warning'); return; }
  window.location.href = `./tracking.html?order=${id}`;
}

/* ─── INIT ───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  currentOrderId = getOrderIdFromUrl();

  if (!currentOrderId) {
    showOrderNotFound();
    return;
  }

  // Pre-render from localStorage if we already have data for this order
  const cachedOrder = getCurrentOrder();
  const knownMissing = !!localStorage.getItem(`funfood_nf_${currentOrderId}`);

  if (cachedOrder && cachedOrder.orderId === currentOrderId) {
    renderTrackingPage(cachedOrder);
  } else if (!knownMissing) {
    // Show loading skeleton while waiting for API
    const stepsEl = document.getElementById('progress-steps');
    if (stepsEl) {
      stepsEl.innerHTML = STATUS_FLOW.map(() => `
        <div class="step" style="margin-bottom:1rem">
          <div class="step-left"><div class="skeleton" style="width:44px;height:44px;border-radius:50%"></div></div>
          <div class="step-right" style="flex:1">
            <div class="skeleton" style="height:14px;width:60%;margin-bottom:.4rem"></div>
            <div class="skeleton" style="height:11px;width:40%"></div>
          </div>
        </div>`).join('');
    }
  } else {
    showOrderNotFound();
    return;
  }

  // Don't poll if the order was previously confirmed absent on the server
  if (knownMissing) return;

  startPolling();

  // Lookup form
  const lookupBtn = document.getElementById('lookup-btn');
  if (lookupBtn) lookupBtn.addEventListener('click', lookupOrder);

  const lookupInput = document.getElementById('order-lookup-input');
  if (lookupInput) {
    lookupInput.addEventListener('keydown', e => { if (e.key === 'Enter') lookupOrder(); });
    lookupInput.value = currentOrderId;
  }

  // Cleanup on page leave
  window.addEventListener('beforeunload', stopPolling);
});
