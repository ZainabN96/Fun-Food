/* ============================================================
   THE FUN FOOD — Cart Page JS
   Display cart, quantities, checkout, order placement
   ============================================================ */

'use strict';

let selectedPayment = 'cod';
let appliedCoupon = null;

const COUPONS = {
  'FUNFOOD10': { discount: 10, type: 'percent', desc: '10% off on your order' },
  'FIRST50':   { discount: 50, type: 'flat', desc: '₹50 off on first order' },
  'FUN20':     { discount: 20, type: 'percent', max: 100, desc: '20% off, max ₹100' },
};

/* ─── RENDER CART ────────────────────────────────────────────── */
function renderCart() {
  const items = Cart.get();
  const listEl = document.getElementById('cart-items-list');
  const emptyEl = document.getElementById('cart-empty');
  const contentEl = document.getElementById('cart-content');
  const itemCount = document.getElementById('cart-item-count');

  if (!listEl) return;

  if (items.length === 0) {
    if (emptyEl) emptyEl.style.display = 'flex';
    if (contentEl) contentEl.style.display = 'none';
    return;
  }

  if (emptyEl) emptyEl.style.display = 'none';
  if (contentEl) contentEl.style.display = '';
  if (itemCount) itemCount.textContent = `${Cart.count()} items`;

  listEl.innerHTML = items.map(item => `
    <div class="cart-item" id="cart-item-${item.id}">
      <div class="cart-item-img" style="background:${getCatBg(item.category)}">
        ${item.faIcon
          ? `<i class="fa-solid ${item.faIcon}" style="font-size:1.6rem;color:${item.catColor || getCatColor(item.category)}"></i>`
          : '<i class="fa-solid fa-utensils" style="font-size:1.6rem;color:#FF4500"></i>'}
      </div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">₹${item.price} each</div>
        <button class="remove-btn" onclick="removeCartItem('${item.id}')">Remove</button>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:.4rem">
        <div class="qty-control">
          <button class="qty-btn" onclick="changeQty('${item.id}', ${item.qty - 1})">−</button>
          <span class="qty-display">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item.id}', ${item.qty + 1})">+</button>
        </div>
        <span style="font-weight:800;font-size:.95rem;color:var(--primary)">₹${item.price * item.qty}</span>
      </div>
    </div>`).join('');

  updateSummary();
}

function getCatColor(catId) {
  const colorMap = { tea:'#D97706', coffee:'#78350F', maggi:'#DC2626', bread:'#B45309', sandwich:'#16A34A', pizza:'#EF4444', rice:'#F59E0B', pasta:'#7C3AED', burger:'#FF4500' };
  return colorMap[catId] || '#FF4500';
}

function getCatBg(catId) {
  const bgMap = {
    tea: 'linear-gradient(135deg,#FEF3C7,#FDE68A)',
    coffee: 'linear-gradient(135deg,#FEF3C7,#D97706)',
    maggi: 'linear-gradient(135deg,#FEE2E2,#FECACA)',
    bread: 'linear-gradient(135deg,#FEF9C3,#FEF08A)',
    sandwich: 'linear-gradient(135deg,#DCFCE7,#BBF7D0)',
    pizza: 'linear-gradient(135deg,#FEE2E2,#FECACA)',
    rice: 'linear-gradient(135deg,#FEF3C7,#FDE68A)',
    pasta: 'linear-gradient(135deg,#EDE9FE,#DDD6FE)',
    burger: 'linear-gradient(135deg,#FEE2E2,#FECACA)',
  };
  return bgMap[catId] || 'linear-gradient(135deg,#F5F5F5,#E5E5E5)';
}

/* ─── UPDATE QUANTITY ────────────────────────────────────────── */
function changeQty(id, newQty) {
  if (newQty <= 0) {
    removeCartItem(id);
    return;
  }
  Cart.updateQty(id, newQty);
  renderCart();
}

/* ─── REMOVE ITEM ────────────────────────────────────────────── */
function removeCartItem(id) {
  const itemEl = document.getElementById(`cart-item-${id}`);
  if (itemEl) {
    itemEl.classList.add('removing');
    setTimeout(() => {
      Cart.remove(id);
      renderCart();
    }, 300);
  } else {
    Cart.remove(id);
    renderCart();
  }
}

/* ─── CLEAR CART ─────────────────────────────────────────────── */
function clearCart() {
  if (!confirm('Clear all items from cart?')) return;
  Cart.clear();
  renderCart();
}

/* ─── UPDATE ORDER SUMMARY ───────────────────────────────────── */
function updateSummary() {
  const subtotal = Cart.subtotal();
  const delivery = Cart.deliveryCharge();
  const couponDisc = getCouponDiscount(subtotal);
  const total = Math.max(0, subtotal - couponDisc + delivery);

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

  set('summary-subtotal', `₹${subtotal}`);
  set('summary-delivery', delivery === 0 ? 'FREE' : `₹${delivery}`);
  set('summary-coupon', couponDisc > 0 ? `−₹${couponDisc}` : '—');
  set('summary-total', `₹${total}`);

  const deliveryEl = document.getElementById('summary-delivery');
  if (deliveryEl) deliveryEl.className = delivery === 0 ? 'free' : '';

  const couponRow = document.getElementById('coupon-row');
  if (couponRow) couponRow.style.display = couponDisc > 0 ? '' : 'none';

  // Free delivery hint
  const freeDelivHint = document.getElementById('free-delivery-hint');
  if (freeDelivHint) {
    const threshold = RESTAURANT_INFO?.freeDeliveryAbove || 299;
    const remaining = threshold - subtotal;
    freeDelivHint.style.display = subtotal > 0 && subtotal < threshold ? '' : 'none';
    freeDelivHint.innerHTML = `<i class="fa-solid fa-truck"></i> Add ₹${remaining} more for free delivery!`;
  }

  // Disable order btn if cart empty
  const orderBtn = document.getElementById('place-order-btn');
  if (orderBtn) orderBtn.disabled = subtotal === 0;
}

/* ─── COUPON SYSTEM ──────────────────────────────────────────── */
function getCouponDiscount(subtotal) {
  if (!appliedCoupon) return 0;
  const c = COUPONS[appliedCoupon];
  if (!c) return 0;
  if (c.type === 'flat') return Math.min(c.discount, subtotal);
  const disc = Math.floor((subtotal * c.discount) / 100);
  return c.max ? Math.min(disc, c.max) : disc;
}

function applyCoupon() {
  const input = document.getElementById('coupon-input');
  if (!input) return;
  const code = input.value.trim().toUpperCase();

  if (!code) { Toast.show('Please enter a coupon code', 'warning'); return; }

  if (COUPONS[code]) {
    appliedCoupon = code;
    input.disabled = true;
    document.getElementById('coupon-apply-btn').textContent = 'Applied ✓';
    document.getElementById('coupon-apply-btn').style.background = 'var(--accent)';
    Toast.show(`Coupon "${code}" applied! ${COUPONS[code].desc}`, 'success');
    updateSummary();
  } else {
    Toast.show('Invalid coupon code', 'error');
    input.style.animation = 'none';
    input.offsetHeight; // reflow
    input.style.animation = 'slideIn .4s var(--ease)';
  }
}

function removeCoupon() {
  appliedCoupon = null;
  const input = document.getElementById('coupon-input');
  const btn = document.getElementById('coupon-apply-btn');
  if (input) { input.value = ''; input.disabled = false; }
  if (btn) { btn.textContent = 'Apply'; btn.style.background = ''; }
  Toast.show('Coupon removed', 'info');
  updateSummary();
}

/* ─── SELECT PAYMENT METHOD ──────────────────────────────────── */
function selectPayment(method) {
  selectedPayment = method;
  document.querySelectorAll('.payment-option').forEach(el => {
    el.classList.toggle('active', el.dataset.method === method);
  });

  const upiWrap = document.getElementById('upi-input-wrap');
  if (upiWrap) upiWrap.style.display = method === 'upi' ? '' : 'none';
}

/* ─── VALIDATE FORM ──────────────────────────────────────────── */
function validateForm() {
  const name  = document.getElementById('customer-name')?.value.trim();
  const phone = document.getElementById('customer-phone')?.value.trim();
  const addr  = document.getElementById('customer-address')?.value.trim();

  if (!name)  { Toast.show('Please enter your name', 'warning'); return false; }
  if (!phone || !/^[6-9]\d{9}$/.test(phone)) { Toast.show('Please enter a valid 10-digit phone number', 'warning'); return false; }
  if (!addr)  { Toast.show('Please enter your delivery address', 'warning'); return false; }

  if (selectedPayment === 'upi') {
    const upi = document.getElementById('upi-id')?.value.trim();
    if (!upi || !upi.includes('@')) { Toast.show('Please enter a valid UPI ID', 'warning'); return false; }
  }

  return { name, phone, addr };
}

/* ─── PLACE ORDER ────────────────────────────────────────────── */
async function placeOrder() {
  const formData = validateForm();
  if (!formData) return;
  if (Cart.count() === 0) { Toast.show('Your cart is empty!', 'warning'); return; }

  const btn = document.getElementById('place-order-btn');
  if (btn) {
    btn.disabled = true;
    btn.classList.add('loading');
    btn.innerHTML = '<i class="fa-solid fa-rotate fa-spin"></i> Placing Order...';
  }

  const subtotal  = Cart.subtotal();
  const couponDisc = getCouponDiscount(subtotal);
  const delivery  = Cart.deliveryCharge();
  const total     = Math.max(0, subtotal - couponDisc + delivery);

  const orderPayload = {
    customer: {
      name: formData.name,
      phone: formData.phone,
      address: formData.addr,
      notes: document.getElementById('order-notes')?.value.trim() || ''
    },
    items: Cart.get(),
    payment: selectedPayment,
    coupon: appliedCoupon || '',
    subtotal,
    discount: couponDisc,
    deliveryCharge: delivery,
    total
  };

  try {
    const response = await apiCall('./api/place_order.php', {
      method: 'POST',
      body: JSON.stringify(orderPayload)
    });

    // Save order for tracking
    saveCurrentOrder({ ...response, ...orderPayload });

    // Clear cart
    Cart.clear();

    // Show confirmation modal
    showOrderConfirmation(response.orderId, total);

  } catch (err) {
    Toast.show('Failed to place order. Please try again.', 'error');
    if (btn) {
      btn.disabled = false;
      btn.classList.remove('loading');
      btn.innerHTML = '<i class="fa-solid fa-bag-shopping"></i> Place Order';
    }
  }
}

/* ─── ORDER CONFIRMATION MODAL ───────────────────────────────── */
function showOrderConfirmation(orderId, total) {
  const modal = document.getElementById('order-modal');
  if (!modal) return;

  document.getElementById('modal-order-id').textContent = orderId;
  document.getElementById('modal-order-total').textContent = `₹${total}`;
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  // Confetti
  launchConfetti();

  // Auto-redirect after 5 seconds
  let countdown = 5;
  const countdownEl = document.getElementById('modal-countdown');
  const interval = setInterval(() => {
    countdown--;
    if (countdownEl) countdownEl.textContent = countdown;
    if (countdown <= 0) {
      clearInterval(interval);
      window.location.href = `./tracking.html?order=${orderId}`;
    }
  }, 1000);
}

function closeModal() {
  const modal = document.getElementById('order-modal');
  if (modal) { modal.classList.add('hidden'); document.body.style.overflow = ''; }
}

function goToTracking() {
  const order = getCurrentOrder();
  if (order?.orderId) {
    window.location.href = `./tracking.html?order=${order.orderId}`;
  }
}

/* ─── CONFETTI ───────────────────────────────────────────────── */
function launchConfetti() {
  const confettiColors = ['#FF4500','#FF6B35','#22C55E','#3B82F6','#F59E0B','#EC4899','#8B5CF6'];
  const confettiShapes = ['★', '●', '◆', '▲', '❤', '✦', '◉'];
  for (let i = 0; i < 20; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      const color = confettiColors[Math.floor(Math.random() * confettiColors.length)];
      el.style.cssText = `
        position:fixed;
        left:${Math.random() * 100}vw;
        top:-2rem;
        font-size:${1.5 + Math.random() * 2}rem;
        color:${color};
        z-index:99999;
        pointer-events:none;
        animation:fall ${2 + Math.random() * 2}s ease-in forwards;
      `;
      el.textContent = confettiShapes[Math.floor(Math.random() * confettiShapes.length)];

      // Add fall animation
      const style = document.createElement('style');
      style.textContent = `@keyframes fall{to{transform:translateY(110vh) rotate(${(Math.random() - .5) * 720}deg);opacity:0}}`;
      document.head.appendChild(style);

      document.body.appendChild(el);
      setTimeout(() => { el.remove(); style.remove(); }, 4500);
    }, i * 100);
  }
}

/* ─── INIT ───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  renderCart();

  // Payment option selection
  document.querySelectorAll('.payment-option').forEach(el => {
    el.addEventListener('click', () => selectPayment(el.dataset.method));
  });

  // Default UPI field hidden
  const upiWrap = document.getElementById('upi-input-wrap');
  if (upiWrap) upiWrap.style.display = 'none';

  // Coupon apply
  const couponApply = document.getElementById('coupon-apply-btn');
  if (couponApply) couponApply.addEventListener('click', applyCoupon);

  const couponInput = document.getElementById('coupon-input');
  if (couponInput) {
    couponInput.addEventListener('keydown', e => { if (e.key === 'Enter') applyCoupon(); });
  }

  // Place order
  const orderBtn = document.getElementById('place-order-btn');
  if (orderBtn) orderBtn.addEventListener('click', placeOrder);

  // Close modal
  const modalClose = document.getElementById('modal-close-btn');
  if (modalClose) modalClose.addEventListener('click', closeModal);

  const trackBtn = document.getElementById('modal-track-btn');
  if (trackBtn) trackBtn.addEventListener('click', goToTracking);
});
