/* ============================================================
   THE FUN FOOD — Core App JS
   Cart, Toast Notifications, Dark Mode, Utilities
   ============================================================ */

'use strict';

/* ─── CART MANAGER ───────────────────────────────────────────── */
const Cart = {
  STORAGE_KEY: 'funfood_cart',

  get() {
    try { return JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || []; }
    catch { return []; }
  },

  save(items) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
    this.updateUI();
  },

  add(item) {
    const items = this.get();
    const existing = items.find(i => i.id === item.id);
    if (existing) {
      existing.qty += 1;
    } else {
      items.push({ ...item, qty: 1 });
    }
    this.save(items);
    Toast.show(`${item.name} added to cart`, 'cart');
  },

  remove(id) {
    const items = this.get().filter(i => i.id !== id);
    this.save(items);
  },

  updateQty(id, qty) {
    const items = this.get();
    const item = items.find(i => i.id === id);
    if (item) {
      if (qty <= 0) return this.remove(id);
      item.qty = qty;
      this.save(items);
    }
  },

  clear() {
    this.save([]);
  },

  count() {
    return this.get().reduce((sum, i) => sum + i.qty, 0);
  },

  subtotal() {
    return this.get().reduce((sum, i) => sum + i.price * i.qty, 0);
  },

  deliveryCharge() {
    const sub = this.subtotal();
    if (sub === 0) return 0;
    return sub >= (RESTAURANT_INFO?.freeDeliveryAbove || 299) ? 0 : (RESTAURANT_INFO?.deliveryCharge || 30);
  },

  total() {
    return this.subtotal() + this.deliveryCharge();
  },

  updateUI() {
    const count = this.count();
    // Navbar cart counts
    document.querySelectorAll('.cart-count, .cart-dot, .nav-cart-count').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? '' : 'none';
    });
    // Cart badge visibility
    document.querySelectorAll('.cart-badge').forEach(el => {
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }
};

/* ─── TOAST NOTIFICATIONS ────────────────────────────────────── */
const Toast = {
  container: null,
  queue: [],
  maxVisible: 3,

  init() {
    this.container = document.getElementById('toast-container');
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },

  show(msg, type = 'success', duration = 3000) {
    if (!this.container) this.init();

    const icons = {
      success: '<i class="fa-solid fa-circle-check"></i>',
      error:   '<i class="fa-solid fa-circle-xmark"></i>',
      warning: '<i class="fa-solid fa-triangle-exclamation"></i>',
      info:    '<i class="fa-solid fa-circle-info"></i>',
      cart:    '<i class="fa-solid fa-cart-shopping"></i>'
    };
    const icon = icons[type] || icons.success;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${msg}</span>`;

    // Limit visible toasts
    const existing = this.container.querySelectorAll('.toast');
    if (existing.length >= this.maxVisible) existing[0].remove();

    this.container.appendChild(toast);

    const removeToast = () => {
      toast.classList.add('exit');
      setTimeout(() => toast.remove(), 350);
    };

    const timer = setTimeout(removeToast, duration);
    toast.addEventListener('click', () => { clearTimeout(timer); removeToast(); });
  }
};

/* ─── DARK MODE ──────────────────────────────────────────────── */
const DarkMode = {
  STORAGE_KEY: 'funfood_theme',

  init() {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    const prefDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = saved ? saved === 'dark' : prefDark;
    this.apply(isDark);
  },

  toggle() {
    const isDark = document.documentElement.getAttribute('data-theme') !== 'dark';
    this.apply(isDark);
    localStorage.setItem(this.STORAGE_KEY, isDark ? 'dark' : 'light');
  },

  apply(isDark) {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    document.querySelectorAll('.dark-toggle').forEach(btn => {
      btn.innerHTML = isDark
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';
      btn.title = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    });
  }
};

/* ─── NAVBAR ─────────────────────────────────────────────────── */
const Navbar = {
  init() {
    const nav   = document.querySelector('.navbar');
    const toggle = document.querySelector('.menu-toggle');
    const drawer = document.querySelector('.nav-drawer');

    // Scroll effect
    window.addEventListener('scroll', () => {
      if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
    }, { passive: true });

    // Mobile menu
    if (toggle && drawer) {
      toggle.addEventListener('click', () => {
        const open = drawer.classList.toggle('open');
        document.body.style.overflow = open ? 'hidden' : '';
        const icon = toggle.querySelector('i');
        if (icon) icon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
      });

      // Close on link click
      drawer.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
          drawer.classList.remove('open');
          document.body.style.overflow = '';
          const icon = toggle.querySelector('i');
          if (icon) icon.className = 'fa-solid fa-bars';
        });
      });
    }

    // Dark mode toggle
    document.querySelectorAll('.dark-toggle').forEach(btn => {
      btn.addEventListener('click', () => DarkMode.toggle());
    });

    // Active nav link
    const page = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a, .nav-drawer a').forEach(a => {
      const href = a.getAttribute('href') || '';
      if (href.includes(page) || (page === 'index.html' && href === './' ) || (page === '' && href === './')) {
        a.classList.add('active');
      }
    });

    Cart.updateUI();
  }
};

/* ─── INTERSECTION OBSERVER (Scroll Animations) ─────────────── */
const AnimateOnScroll = {
  init() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.animation = `slideUp .5s var(--ease) both`;
          entry.target.style.opacity = '1';
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.animate-on-scroll').forEach(el => {
      el.style.opacity = '0';
      observer.observe(el);
    });
  }
};

/* ─── COUNTER ANIMATION ──────────────────────────────────────── */
function animateCounter(el, target, suffix = '', duration = 1500) {
  const start = 0;
  const startTime = performance.now();
  const update = (currentTime) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);
    el.textContent = current.toLocaleString('en-IN') + suffix;
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

/* ─── FORMAT CURRENCY ────────────────────────────────────────── */
function formatCurrency(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

/* ─── STAR RATING HTML ───────────────────────────────────────── */
function starRating(rating) {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return '★'.repeat(full) + (half ? '⯨' : '') + '☆'.repeat(empty);
}

/* ─── GENERATE FOOD CARD HTML ────────────────────────────────── */
function generateFoodCard(item, showAddBtn = true) {
  const iconStyle = `color:${item.catColor || '#FF4500'}`;
  return `
  <div class="food-card" data-id="${item.id}">
    <div class="food-img-wrap" style="background:${item.catBg || 'linear-gradient(135deg,#FFF,#F5F5F5)'}">
      <div class="food-emoji-img">
        <i class="fa-solid ${item.faIcon || 'fa-utensils'}" style="${iconStyle}"></i>
      </div>
      <div class="food-veg-badge ${item.veg ? 'veg' : 'nonveg'}"></div>
      ${item.popular ? '<span class="popular-tag"><i class="fa-solid fa-fire"></i> Popular</span>' : ''}
    </div>
    <div class="food-body">
      <div class="food-name" title="${item.name}">${item.name}</div>
      <div class="food-desc">${item.desc}</div>
      <div class="food-footer">
        <div>
          <div class="food-price">₹${item.price}</div>
          <div class="food-rating">
            <i class="fa-solid fa-star star"></i> ${item.rating}
            <span style="color:var(--text-muted)">(${item.votes})</span>
          </div>
        </div>
        ${showAddBtn ? `<button class="add-btn" onclick="addToCartFromCard('${item.id}', this)" aria-label="Add ${item.name} to cart"><i class="fa-solid fa-plus"></i></button>` : ''}
      </div>
    </div>
  </div>`;
}

/* ─── ADD TO CART FROM CARD ──────────────────────────────────── */
function addToCartFromCard(itemId, btn) {
  const item = ALL_ITEMS.find(i => i.id === itemId);
  if (!item) return;

  // Visual feedback on button
  btn.classList.add('added');
  btn.innerHTML = '<i class="fa-solid fa-check"></i>';
  btn.disabled = true;

  // Ripple effect
  const ripple = document.createElement('span');
  ripple.style.cssText = `
    position:absolute;width:60px;height:60px;
    background:rgba(255,255,255,.4);border-radius:50%;
    top:50%;left:50%;transform:translate(-50%,-50%) scale(0);
    animation:ripple .6s ease-out forwards;pointer-events:none;
  `;
  btn.style.position = 'relative';
  btn.style.overflow = 'hidden';
  btn.appendChild(ripple);

  Cart.add({ id: item.id, name: item.name, price: item.price, faIcon: item.faIcon, category: item.category, catColor: item.catColor });

  setTimeout(() => {
    btn.classList.remove('added');
    btn.innerHTML = '<i class="fa-solid fa-plus"></i>';
    btn.disabled = false;
    ripple.remove();
  }, 1200);
}

/* ─── SKELETON LOADER ─────────────────────────────────────────── */
function generateSkeletonCards(count = 4) {
  return Array(count).fill(null).map(() => `
    <div class="food-card">
      <div class="skeleton" style="height:140px;border-radius:var(--r-lg) var(--r-lg) 0 0"></div>
      <div class="food-body">
        <div class="skeleton" style="height:14px;width:80%;margin-bottom:.5rem"></div>
        <div class="skeleton" style="height:11px;width:95%;margin-bottom:.75rem"></div>
        <div class="skeleton" style="height:11px;width:60%"></div>
      </div>
    </div>`).join('');
}

/* ─── ORDER UTILS ────────────────────────────────────────────── */
function saveCurrentOrder(orderData) {
  localStorage.setItem('funfood_current_order', JSON.stringify(orderData));
}

function getCurrentOrder() {
  try { return JSON.parse(localStorage.getItem('funfood_current_order')); }
  catch { return null; }
}

/* ─── SMOOTH SCROLL POLYFILL ─────────────────────────────────── */
function smoothScrollTo(target) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ─── RIPPLE EFFECT ON BUTTONS ───────────────────────────────── */
function addRippleEffect() {
  document.querySelectorAll('.btn, .btn-primary, .btn-outline').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const ripple = document.createElement('span');
      ripple.style.cssText = `
        position:absolute;width:120px;height:120px;
        background:rgba(255,255,255,.25);border-radius:50%;
        left:${x - 60}px;top:${y - 60}px;
        transform:scale(0);animation:ripple .6s ease-out forwards;
        pointer-events:none;
      `;
      this.style.position = 'relative';
      this.style.overflow = 'hidden';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });
}

/* ─── API HELPER ─────────────────────────────────────────────── */
async function apiCall(url, options = {}) {
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data.message || 'Request failed');
      err.status = res.status;
      throw err;
    }
    return data;
  } catch (err) {
    // Only log unexpected errors (network failures, parse errors)
    // HTTP errors (4xx/5xx) have .status set and are handled by callers
    if (!err.status) console.error('API Error:', err);
    throw err;
  }
}

/* ─── INITIALISE ON DOM READY ────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  DarkMode.init();
  Navbar.init();
  Toast.init();
  AnimateOnScroll.init();
  addRippleEffect();
});
