/* ==========================================================================
   menu.js — Daily/Weekly Menu, Category Filter, Search & Add to Cart
   Web Tech Concepts: Array filter/map/reduce, DOM Events, Template Literals
   ========================================================================== */

let activeSchedule = 'daily'; // 'daily' | 'weekly'
let activeCategory = 'All';
let searchQuery = '';
let vegOnly = false;

function updateNavbarCartBadge() {
  const badge = document.getElementById('nav-cart-count');
  if (!badge) return;
  const cart = getStore(STORAGE_KEYS.CART, []);
  badge.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
}

function addToCart(itemId) {
  const menu = getStore(STORAGE_KEYS.MENU, []);
  const item = menu.find((m) => m.id === itemId);
  if (!item || !item.available) return;

  const cart = getStore(STORAGE_KEYS.CART, []);
  const existing = cart.find((c) => c.id === itemId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: item.id,
      name: item.name,
      price: item.price,
      veg: item.veg,
      prepTime: item.prepTime,
      emoji: item.emoji,
      qty: 1
    });
  }
  setStore(STORAGE_KEYS.CART, cart);
  updateNavbarCartBadge();
  showToast(`Added "${item.name}" to cart!`);
}

function renderCategoryPills() {
  const container = document.getElementById('category-pills');
  const categories = ['All', ...getStore(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES)];

  container.innerHTML = categories
    .map(
      (cat) => `
      <button type="button"
        class="pill-btn ${activeCategory === cat ? 'active' : ''}"
        data-category="${cat}">
        ${cat}
      </button>
    `
    )
    .join('');

  container.querySelectorAll('.pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category;
      renderCategoryPills();
      renderMenuGrid();
    });
  });
}

function renderMenuGrid() {
  const grid = document.getElementById('menu-grid');
  const menu = getStore(STORAGE_KEYS.MENU, []);

  // Filter using Array.filter()
  const filtered = menu.filter((item) => {
    const matchesSchedule = activeSchedule === 'daily' ? item.isDaily : !item.isDaily;
    const matchesCat = activeCategory === 'All' || item.category === activeCategory;
    const matchesVeg = !vegOnly || item.veg;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q || item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
    return matchesSchedule && matchesCat && matchesVeg && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="card" style="grid-column: 1 / -1; text-align:center;">
        <p style="color:var(--text-muted);">No dishes match your filter. Try clearing search or switching tabs.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map(
      (item) => `
      <article class="card menu-card">
        <div>
          <div class="menu-card-top">
            <span class="menu-emoji" aria-hidden="true">${item.emoji || '🍽️'}</span>
            <div style="display:flex; gap:0.35rem; flex-wrap:wrap; justify-content:flex-end;">
              <span class="tag ${item.veg ? 'tag-veg' : 'tag-nonveg'}">${item.veg ? '🟢 Veg' : '🔴 Non-Veg'}</span>
              <span class="tag tag-cat">${item.category}</span>
            </div>
          </div>
          <h3 style="margin-top:0.5rem;">${item.name}</h3>
          <p style="font-size:0.84rem; color:var(--text-muted); margin:0.3rem 0 0.6rem;">${item.description}</p>
          ${
            !item.isDaily
              ? `<p style="font-size:0.78rem; color:var(--primary-sage-dark); font-weight:600;">📅 Weekly Special: ${item.weeklyDay}</p>`
              : ''
          }
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border-light); padding-top:0.75rem;">
          <div>
            <span class="menu-price">₹${item.price}</span>
            <div style="font-size:0.75rem; color:var(--text-muted);">⏱️ ~${item.prepTime} mins</div>
          </div>
          ${
            item.available
              ? `<button type="button" class="btn btn-primary btn-sm add-cart-btn" data-id="${item.id}">+ Add to Cart</button>`
              : `<span class="tag tag-out">Out of Stock</span>`
          }
        </div>
      </article>
    `
    )
    .join('');

  grid.querySelectorAll('.add-cart-btn').forEach((btn) => {
    btn.addEventListener('click', () => addToCart(btn.dataset.id));
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  await seedAppData();
  const user = requireAuth('student');
  if (!user) return;

  renderAppNavbar('menu');
  initNotifications(user, (event) => {
    if (event.key === STORAGE_KEYS.MENU) renderMenuGrid();
  });

  renderCategoryPills();
  renderMenuGrid();

  const tabDaily = document.getElementById('tab-daily');
  const tabWeekly = document.getElementById('tab-weekly');

  tabDaily.addEventListener('click', () => {
    activeSchedule = 'daily';
    tabDaily.className = 'btn btn-primary btn-sm';
    tabWeekly.className = 'btn btn-outline btn-sm';
    renderMenuGrid();
  });

  tabWeekly.addEventListener('click', () => {
    activeSchedule = 'weekly';
    tabWeekly.className = 'btn btn-primary btn-sm';
    tabDaily.className = 'btn btn-outline btn-sm';
    renderMenuGrid();
  });

  document.getElementById('menu-search').addEventListener('input', (e) => {
    searchQuery = e.target.value.trim();
    renderMenuGrid();
  });

  document.getElementById('veg-only-toggle').addEventListener('change', (e) => {
    vegOnly = e.target.checked;
    renderMenuGrid();
  });
});
