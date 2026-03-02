/* ============================================================
   THE FUN FOOD — Menu Page JS
   Renders menu, handles categories, search, add to cart
   ============================================================ */

'use strict';

let activeCategory = 'all';
let searchQuery = '';

/* ─── RENDER CATEGORY TABS ───────────────────────────────────── */
function renderCategoryTabs() {
  const wrap = document.getElementById('cat-tabs');
  if (!wrap) return;

  const allTab = `
    <button class="cat-tab active" data-cat="all" onclick="filterCategory('all', this)">
      <i class="fa-solid fa-utensils"></i> All
    </button>`;

  const catTabs = Object.values(MENU_DATA).map(cat => `
    <button class="cat-tab" data-cat="${cat.id}" onclick="filterCategory('${cat.id}', this)">
      <i class="fa-solid ${cat.icon}"></i> ${cat.name}
    </button>`).join('');

  wrap.innerHTML = allTab + catTabs;
}

/* ─── FILTER BY CATEGORY ─────────────────────────────────────── */
function filterCategory(catId, btn) {
  activeCategory = catId;

  // Update active tab
  document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');

  renderMenu();

  // Scroll to top of menu
  setTimeout(() => {
    const menuEl = document.getElementById('menu-content');
    if (menuEl) menuEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

/* ─── SEARCH ─────────────────────────────────────────────────── */
function handleSearch(query) {
  searchQuery = query.toLowerCase().trim();
  renderMenu();
}

/* ─── RENDER MENU ────────────────────────────────────────────── */
function renderMenu() {
  const container = document.getElementById('menu-content');
  if (!container) return;

  // Show skeleton first
  container.innerHTML = `<div class="menu-section"><div class="menu-grid">${generateSkeletonCards(8)}</div></div>`;

  setTimeout(() => {
    let html = '';
    let hasResults = false;

    const categories = activeCategory === 'all'
      ? Object.values(MENU_DATA)
      : Object.values(MENU_DATA).filter(c => c.id === activeCategory);

    categories.forEach(cat => {
      let items = cat.items;

      // Apply search filter
      if (searchQuery) {
        items = items.filter(item =>
          item.name.toLowerCase().includes(searchQuery) ||
          item.desc.toLowerCase().includes(searchQuery)
        );
      }

      if (items.length === 0) return;
      hasResults = true;

      const itemsWithCat = items.map(item => ({
        ...item,
        catBg: cat.bg,
        catColor: cat.color,
        catIcon: cat.icon,
        category: cat.id,
        categoryName: cat.name
      }));

      html += `
        <div class="menu-section animate-on-scroll" id="section-${cat.id}">
          <div class="menu-section-title">
            <i class="fa-solid ${cat.icon}"></i> ${cat.name}
          </div>
          <div class="menu-grid">
            ${itemsWithCat.map(item => generateFoodCard(item)).join('')}
          </div>
        </div>`;
    });

    if (!hasResults) {
      html = `
        <div style="text-align:center;padding:4rem 1rem">
          <div style="font-size:4rem;margin-bottom:1rem"><i class="fa-solid fa-magnifying-glass"></i></div>
          <h3 style="margin-bottom:.5rem">No items found</h3>
          <p style="color:var(--text-secondary)">Try searching for something else</p>
          <button class="btn btn-outline" style="margin-top:1rem" onclick="clearSearch()">Clear Search</button>
        </div>`;
    }

    container.innerHTML = html;
    AnimateOnScroll.init();
  }, 300);
}

function clearSearch() {
  const input = document.getElementById('search-input');
  if (input) { input.value = ''; handleSearch(''); }
}

/* ─── ITEM DETAIL MODAL ──────────────────────────────────────── */
function showItemDetail(itemId) {
  const item = ALL_ITEMS.find(i => i.id === itemId);
  if (!item) return;

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'item-modal';
  modal.innerHTML = `
    <div class="modal-card" style="max-width:420px;text-align:left;padding:0;overflow:hidden">
      <div style="background:${item.catBg};height:180px;display:flex;align-items:center;justify-content:center;position:relative">
        <div style="font-size:6rem;color:${item.catColor || '#FF4500'}"><i class="fa-solid ${item.faIcon || 'fa-utensils'}"></i></div>
        <button onclick="closeItemModal()" style="position:absolute;top:.75rem;right:.75rem;
          background:rgba(255,255,255,.8);border:none;width:32px;height:32px;border-radius:50%;
          cursor:pointer;font-size:1rem;display:flex;align-items:center;justify-content:center"><i class="fa-solid fa-xmark"></i></button>
        <div class="food-veg-badge ${item.veg ? 'veg' : 'nonveg'}" style="position:absolute;top:.75rem;left:.75rem"></div>
        ${item.popular ? '<span class="popular-tag" style="position:absolute;bottom:.75rem;left:.75rem"><i class="fa-solid fa-fire"></i> Popular</span>' : ''}
      </div>
      <div style="padding:1.25rem">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:.5rem">
          <h3 style="font-size:1.2rem">${item.name}</h3>
          <span style="color:var(--primary);font-weight:800;font-size:1.3rem">₹${item.price}</span>
        </div>
        <p style="color:var(--text-secondary);font-size:.9rem;margin-bottom:.75rem">${item.desc}</p>
        <div style="display:flex;align-items:center;gap:.5rem;margin-bottom:1.25rem;font-size:.85rem;color:var(--text-secondary)">
          <span class="star" style="color:#F59E0B">★</span>
          <strong>${item.rating}</strong>
          <span>(${item.votes} ratings)</span>
          <span style="margin:0 .25rem">•</span>
          <span>${item.categoryName}</span>
        </div>
        <button class="btn btn-primary" style="width:100%" onclick="addToCartFromCard('${item.id}', this);setTimeout(closeItemModal,1500)">
          Add to Cart — ₹${item.price}
        </button>
      </div>
    </div>`;

  document.body.appendChild(modal);
  document.body.style.overflow = 'hidden';

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeItemModal();
  });
}

function closeItemModal() {
  const modal = document.getElementById('item-modal');
  if (modal) { modal.remove(); document.body.style.overflow = ''; }
}

/* ─── INIT ───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  renderCategoryTabs();
  renderMenu();

  // Search input
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => handleSearch(e.target.value), 300);
    });

    // Clear button
    const clearBtn = document.getElementById('search-clear');
    if (clearBtn) {
      searchInput.addEventListener('input', (e) => {
        clearBtn.style.display = e.target.value ? 'flex' : 'none';
      });
      clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        clearBtn.style.display = 'none';
        handleSearch('');
        searchInput.focus();
      });
    }
  }

  // Hash navigation (e.g., menu.html#burger)
  if (location.hash) {
    const catId = location.hash.slice(1);
    const tab = document.querySelector(`[data-cat="${catId}"]`);
    if (tab) setTimeout(() => filterCategory(catId, tab), 500);
  }
});
