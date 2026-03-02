/* ============================================================
   THE FUN FOOD — Admin Dashboard JS
   Order management, stats, real-time polling
   ============================================================ */

'use strict';

let adminPollInterval = null;
let currentFilter = 'all';
let allOrders = [];
let lastOrderCount = 0;
let notificationSound = null;

const STATUS_OPTIONS = ['received', 'preparing', 'ready', 'delivering', 'delivered', 'cancelled'];
const STATUS_LABELS = {
  received:   'Received',
  preparing:  'Preparing',
  ready:      'Ready',
  delivering: 'Out for Delivery',
  delivered:  'Delivered',
  cancelled:  'Cancelled'
};
const STATUS_ICONS = {
  received:   'fa-clipboard-list',
  preparing:  'fa-fire',
  ready:      'fa-circle-check',
  delivering: 'fa-motorcycle',
  delivered:  'fa-house',
  cancelled:  'fa-xmark'
};

/* ─── CHECK ADMIN AUTH ───────────────────────────────────────── */
function checkAdminAuth() {
  const session = sessionStorage.getItem('funfood_admin');
  if (!session) {
    window.location.href = './login.html';
    return false;
  }
  return true;
}

/* ─── FETCH STATS ─────────────────────────────────────────────── */
async function fetchStats() {
  try {
    const data = await apiCall('../api/stats.php');
    if (!data.stats) return;

    const { todayOrders, todayRevenue, pendingOrders, deliveredToday } = data.stats;

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('stat-today-orders',  todayOrders   || 0);
    set('stat-today-revenue', `₹${todayRevenue || 0}`);
    set('stat-pending',       pendingOrders || 0);
    set('stat-delivered',     deliveredToday|| 0);
  } catch { /* silent */ }
}

/* ─── FETCH ORDERS ───────────────────────────────────────────── */
async function fetchOrders() {
  try {
    const data = await apiCall('../api/get_orders.php');
    if (!data.orders) return;

    const newOrders = data.orders;

    // Check for new orders notification
    if (lastOrderCount > 0 && newOrders.length > lastOrderCount) {
      const newCount = newOrders.length - lastOrderCount;
      showNewOrderNotification(newCount);
    }
    lastOrderCount = newOrders.length;
    allOrders = newOrders;

    renderOrders();
    fetchStats();
  } catch (err) {
    console.error('Failed to fetch orders:', err);
  }
}

/* ─── NEW ORDER NOTIFICATION ─────────────────────────────────── */
function showNewOrderNotification(count) {
  // Remove existing
  const existing = document.querySelector('.new-order-notification');
  if (existing) existing.remove();

  const notif = document.createElement('div');
  notif.className = 'new-order-notification';
  notif.innerHTML = `<i class="fa-solid fa-bell"></i> ${count} new order${count > 1 ? 's' : ''} received!`;
  document.body.appendChild(notif);

  // Browser notification
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('The Fun Food', {
      body: `${count} new order${count > 1 ? 's' : ''} received!`,
      icon: '../images/logo.png'
    });
  }

  notif.addEventListener('click', () => {
    notif.remove();
    filterOrders('received');
  });

  setTimeout(() => notif.remove(), 6000);

  // Update tab title
  document.title = `(${count} new) Fun Food Admin`;
  setTimeout(() => { document.title = 'Fun Food — Admin Dashboard'; }, 5000);
}

/* ─── RENDER ORDERS ──────────────────────────────────────────── */
function renderOrders() {
  const container = document.getElementById('orders-list');
  if (!container) return;

  let filtered = allOrders;
  if (currentFilter !== 'all') {
    filtered = allOrders.filter(o => o.status === currentFilter);
  }

  // Sort newest first
  filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:3rem 1rem;color:#7A6860">
        <div style="font-size:3rem;margin-bottom:.75rem"><i class="fa-solid fa-inbox"></i></div>
        <p style="font-weight:700">${currentFilter === 'all' ? 'No orders yet' : `No ${currentFilter} orders`}</p>
      </div>`;
    return;
  }

  container.innerHTML = filtered.map(order => `
    <div class="order-card" id="order-${order.orderId}">
      <div class="order-card-header">
        <span class="order-id-label">#${order.orderId}</span>
        <span class="order-time">${formatTime(order.createdAt)}</span>
      </div>
      <div class="order-customer">
        <i class="fa-solid fa-user"></i> ${order.customer?.name || 'N/A'} &nbsp;|&nbsp; <i class="fa-solid fa-phone"></i> ${order.customer?.phone || 'N/A'}
      </div>
      <div style="font-size:.78rem;color:#7A6860;margin-bottom:.4rem">
        <i class="fa-solid fa-location-dot"></i> ${(order.customer?.address || '').substring(0, 60)}${order.customer?.address?.length > 60 ? '…' : ''}
      </div>
      <div class="order-items-preview">
        <i class="fa-solid fa-cart-shopping"></i> ${(order.items || []).map(i => `${i.name} ×${i.qty}`).join(', ').substring(0, 80)}
      </div>
      <div class="order-card-footer">
        <div>
          <div class="order-total">₹${order.total}</div>
          <div style="font-size:.75rem;color:#7A6860;margin-top:.15rem">${order.payment === 'cod' ? '<i class="fa-solid fa-money-bill-wave"></i> COD' : '<i class="fa-brands fa-google-pay"></i> UPI'}</div>
        </div>
        <div style="display:flex;align-items:center;gap:.5rem;flex-wrap:wrap">
          <select class="status-select" data-order="${order.orderId}" onchange="updateOrderStatus('${order.orderId}', this.value)">
            ${STATUS_OPTIONS.map(s => `<option value="${s}" ${s === order.status ? 'selected' : ''}>${STATUS_LABELS[s]}</option>`).join('')}
          </select>
          <span class="status-badge ${order.status}"><i class="fa-solid ${STATUS_ICONS[order.status] || 'fa-circle'}"></i> ${STATUS_LABELS[order.status] || order.status}</span>
        </div>
      </div>
      ${order.customer?.notes ? `<div style="font-size:.78rem;color:#B09A90;margin-top:.5rem;padding-top:.5rem;border-top:1px solid #3A2820"><i class="fa-solid fa-note-sticky"></i> Note: ${order.customer.notes}</div>` : ''}
    </div>`).join('');
}

/* ─── FILTER ORDERS ──────────────────────────────────────────── */
function filterOrders(status) {
  currentFilter = status;
  document.querySelectorAll('.filter-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.filter === status);
  });
  renderOrders();
}

/* ─── UPDATE ORDER STATUS ────────────────────────────────────── */
async function updateOrderStatus(orderId, newStatus) {
  try {
    await apiCall('../api/update_order.php', {
      method: 'POST',
      body: JSON.stringify({ orderId, status: newStatus })
    });

    // Update local data
    const order = allOrders.find(o => o.orderId === orderId);
    if (order) order.status = newStatus;

    const badge = document.querySelector(`#order-${orderId} .status-badge`);
    if (badge) {
      badge.className = `status-badge ${newStatus}`;
      badge.innerHTML = `<i class="fa-solid ${STATUS_ICONS[newStatus] || 'fa-circle'}"></i> ${STATUS_LABELS[newStatus] || newStatus}`;
    }

    Toast.show(`Order ${orderId} updated to "${STATUS_LABELS[newStatus]}"`, 'success');
    fetchStats();
  } catch {
    Toast.show('Failed to update order status', 'error');
    fetchOrders(); // Refresh to reset UI
  }
}

/* ─── FORMAT TIME ────────────────────────────────────────────── */
function formatTime(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - d) / 60000); // minutes ago
    if (diff < 1) return 'Just now';
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff/60)}h ago`;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  } catch { return ''; }
}

/* ─── ADMIN LOGIN ────────────────────────────────────────────── */
function handleAdminLogin(e) {
  e.preventDefault();
  const username = document.getElementById('admin-username')?.value.trim();
  const password = document.getElementById('admin-password')?.value;
  const errorEl  = document.getElementById('login-error');
  const btn       = document.getElementById('login-btn');

  if (!username || !password) {
    if (errorEl) { errorEl.textContent = 'Please enter username and password'; errorEl.style.display = ''; }
    return;
  }

  if (btn) { btn.disabled = true; btn.textContent = 'Logging in...'; }

  fetch('../api/admin_login.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) {
      sessionStorage.setItem('funfood_admin', 'true');
      sessionStorage.setItem('funfood_admin_user', username);
      window.location.href = './dashboard.html';
    } else {
      if (errorEl) { errorEl.textContent = data.message || 'Invalid credentials'; errorEl.style.display = ''; }
      if (btn) { btn.disabled = false; btn.textContent = 'Login →'; }
    }
  })
  .catch(() => {
    if (errorEl) { errorEl.textContent = 'Connection error. Make sure XAMPP is running.'; errorEl.style.display = ''; }
    if (btn) { btn.disabled = false; btn.textContent = 'Login →'; }
  });
}

/* ─── LOGOUT ─────────────────────────────────────────────────── */
function adminLogout() {
  sessionStorage.removeItem('funfood_admin');
  sessionStorage.removeItem('funfood_admin_user');
  window.location.href = './login.html';
}

/* ─── REQUEST NOTIFICATION PERMISSION ───────────────────────── */
function requestNotificationPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

/* ─── INIT ───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop();

  // Login page
  if (page === 'login.html') {
    const form = document.getElementById('admin-login-form');
    if (form) form.addEventListener('submit', handleAdminLogin);
    return;
  }

  // Dashboard page
  if (!checkAdminAuth()) return;

  // Show admin username
  const userEl = document.getElementById('admin-username-display');
  if (userEl) userEl.textContent = sessionStorage.getItem('funfood_admin_user') || 'Admin';

  // Filter tabs
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => filterOrders(tab.dataset.filter));
  });

  // Logout
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', adminLogout);

  // Dark toggle
  document.querySelectorAll('.dark-toggle').forEach(btn => {
    btn.addEventListener('click', () => DarkMode.toggle());
  });

  // Request notifications
  requestNotificationPermission();

  // Initial fetch
  fetchOrders();

  // Start polling every 10 seconds
  adminPollInterval = setInterval(fetchOrders, 10000);

  window.addEventListener('beforeunload', () => {
    if (adminPollInterval) clearInterval(adminPollInterval);
  });
});
