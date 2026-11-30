/* ==========================================================================
   admin.js — Staff Dashboard: Order Queue, Menu/Category CRUD, Feedback & Reports
   Web Tech Concepts: Array map/filter/reduce, Dynamic Tables, CSS Bar Charts
   ========================================================================== */

const NEXT_STATUS = {
  Placed: 'Preparing',
  Preparing: 'Ready',
  Ready: 'Completed'
};

/* ---------- 1. ORDER QUEUE ---------- */
function renderAdminOrders() {
  const container = document.getElementById('admin-orders-list');
  const orders = getStore(STORAGE_KEYS.ORDERS, []);

  if (orders.length === 0) {
    container.innerHTML = '<div class="card"><p style="color:var(--text-muted);">No orders placed yet.</p></div>';
    return;
  }

  container.innerHTML = orders
    .map((order) => {
      const next = NEXT_STATUS[order.status];
      return `
        <article class="card" style="margin-bottom:1rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <div>
              <strong>${order.token}</strong> (${order.id}) — <span>${order.userName}</span>
              <div style="font-size:0.8rem; color:var(--text-muted);">${order.createdAt} • ${order.paymentMethod}</div>
            </div>
            <div style="display:flex; align-items:center; gap:0.5rem;">
              <span class="tag ${order.status === 'Completed' ? 'tag-veg' : 'tag-cat'}">${order.status}</span>
              ${
                next
                  ? `<button type="button" class="btn btn-primary btn-sm advance-order-btn" data-id="${order.id}">Mark ${next} →</button>`
                  : ''
              }
            </div>
          </div>
          <p style="font-size:0.9rem; margin-top:0.6rem;">
            <strong>Items:</strong> ${order.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}
            &nbsp;|&nbsp; <strong>Total: ₹${order.total}</strong>
          </p>
          ${order.note ? `<p style="font-size:0.82rem; color:var(--text-muted);">📝 Note: ${order.note}</p>` : ''}
        </article>
      `;
    })
    .join('');

  container.querySelectorAll('.advance-order-btn').forEach((btn) => {
    btn.addEventListener('click', () => advanceOrderStatus(btn.dataset.id));
  });
}

function advanceOrderStatus(orderId) {
  const orders = getStore(STORAGE_KEYS.ORDERS, []);
  let updatedOrder = null;

  const nextOrders = orders.map((o) => {
    if (o.id === orderId && NEXT_STATUS[o.status]) {
      updatedOrder = { ...o, status: NEXT_STATUS[o.status] };
      return updatedOrder;
    }
    return o;
  });

  setStore(STORAGE_KEYS.ORDERS, nextOrders);
  if (updatedOrder) {
    pushNotification({
      targetRole: 'student',
      targetUserId: updatedOrder.userId,
      message: `🍽️ Order ${updatedOrder.id} (${updatedOrder.token}) is now "${updatedOrder.status}"!`
    });
    showToast(`Order ${updatedOrder.id} marked as ${updatedOrder.status}`);
  }
  renderAdminOrders();
  renderReports();
}

/* ---------- 2. MENU & CATEGORIES CRUD ---------- */
function renderCategoriesAdmin() {
  const categories = getStore(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
  const select = document.getElementById('item-category');
  const list = document.getElementById('admin-cat-list');

  select.innerHTML = categories.map((c) => `<option value="${c}">${c}</option>`).join('');
  list.innerHTML = categories
    .map(
      (c) => `
      <li style="display:flex; justify-content:space-between; align-items:center; padding:0.45rem 0.65rem; background:var(--bg-cream); border-radius:var(--radius-sm);">
        <span>${c}</span>
        <button type="button" class="btn btn-danger btn-sm del-cat-btn" data-cat="${c}">Delete</button>
      </li>
    `
    )
    .join('');

  list.querySelectorAll('.del-cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const updated = getStore(STORAGE_KEYS.CATEGORIES, []).filter((c) => c !== btn.dataset.cat);
      setStore(STORAGE_KEYS.CATEGORIES, updated);
      renderCategoriesAdmin();
      showToast(`Category "${btn.dataset.cat}" removed.`);
    });
  });
}

function renderAdminMenuTable() {
  const tbody = document.getElementById('admin-menu-tbody');
  const menu = getStore(STORAGE_KEYS.MENU, []);

  tbody.innerHTML = menu
    .map(
      (item) => `
      <tr>
        <td>${item.emoji || '🍽️'} <strong>${item.name}</strong></td>
        <td>${item.category}</td>
        <td>₹${item.price}</td>
        <td>${item.isDaily ? 'Daily' : item.weeklyDay}</td>
        <td>
          <span class="tag ${item.available ? 'tag-veg' : 'tag-out'}">
            ${item.available ? 'In Stock' : 'Out of Stock'}
          </span>
        </td>
        <td style="display:flex; gap:0.35rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm toggle-stock-btn" data-id="${item.id}">
            ${item.available ? 'Mark Out' : 'Mark In'}
          </button>
          <button type="button" class="btn btn-outline btn-sm edit-item-btn" data-id="${item.id}">Edit</button>
          <button type="button" class="btn btn-danger btn-sm del-item-btn" data-id="${item.id}">Delete</button>
        </td>
      </tr>
    `
    )
    .join('');

  tbody.querySelectorAll('.toggle-stock-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const updated = getStore(STORAGE_KEYS.MENU, []).map((m) =>
        m.id === btn.dataset.id ? { ...m, available: !m.available } : m
      );
      setStore(STORAGE_KEYS.MENU, updated);
      renderAdminMenuTable();
      showToast('Availability updated!');
    });
  });

  tbody.querySelectorAll('.edit-item-btn').forEach((btn) => {
    btn.addEventListener('click', () => loadItemIntoForm(btn.dataset.id));
  });

  tbody.querySelectorAll('.del-item-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const updated = getStore(STORAGE_KEYS.MENU, []).filter((m) => m.id !== btn.dataset.id);
      setStore(STORAGE_KEYS.MENU, updated);
      renderAdminMenuTable();
      showToast('Dish deleted.');
    });
  });
}

function loadItemIntoForm(id) {
  const item = getStore(STORAGE_KEYS.MENU, []).find((m) => m.id === id);
  if (!item) return;

  document.getElementById('menu-form-title').textContent = `Edit Dish: ${item.name}`;
  document.getElementById('edit-item-id').value = item.id;
  document.getElementById('item-name').value = item.name;
  document.getElementById('item-category').value = item.category;
  document.getElementById('item-price').value = item.price;
  document.getElementById('item-prep').value = item.prepTime;
  document.getElementById('item-emoji').value = item.emoji || '🍽️';
  document.getElementById('item-schedule').value = item.isDaily ? 'Daily' : item.weeklyDay;
  document.getElementById('item-veg').checked = item.veg;
  document.getElementById('item-desc').value = item.description;
  document.getElementById('cancel-edit-btn').style.display = 'inline-flex';
}

function resetMenuForm() {
  document.getElementById('menu-form-title').textContent = 'Add New Menu Item';
  document.getElementById('edit-item-id').value = '';
  document.getElementById('admin-menu-form').reset();
  document.getElementById('cancel-edit-btn').style.display = 'none';
}

/* ---------- 3. FEEDBACK VIEWER ---------- */
function renderAdminFeedback() {
  const container = document.getElementById('admin-feedback-list');
  const list = getStore(STORAGE_KEYS.FEEDBACK, []);

  if (list.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted);">No student feedback submitted yet.</p>';
    return;
  }

  container.innerHTML = list
    .map(
      (fb) => `
      <div style="padding:0.85rem; background:var(--bg-cream); border-radius:var(--radius-sm); border:1px solid var(--border-light);">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.4rem;">
          <strong>${fb.userName} • ${fb.orderId}</strong>
          <span style="color:#E09F3E; font-size:1rem;">${'★'.repeat(fb.rating)}${'☆'.repeat(5 - fb.rating)}</span>
        </div>
        <p style="font-size:0.9rem; margin-top:0.35rem;">${fb.comment}</p>
        <small style="color:var(--text-muted);">${fb.createdAt}</small>
      </div>
    `
    )
    .join('');
}

/* ---------- 4. REPORTS & CSS BAR CHART ---------- */
function renderReports() {
  const orders = getStore(STORAGE_KEYS.ORDERS, []);
  const feedback = getStore(STORAGE_KEYS.FEEDBACK, []);

  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter((o) => o.status !== 'Completed').length;
  const avgRating =
    feedback.length > 0
      ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1)
      : 'N/A';

  document.getElementById('report-kpis').innerHTML = `
    <div class="card kpi-card"><div class="kpi-value">${totalOrders}</div><div class="kpi-label">Total Orders</div></div>
    <div class="card kpi-card"><div class="kpi-value">₹${totalRevenue}</div><div class="kpi-label">Total Revenue</div></div>
    <div class="card kpi-card"><div class="kpi-value">${pendingOrders}</div><div class="kpi-label">Active Queue</div></div>
    <div class="card kpi-card"><div class="kpi-value">${avgRating} ★</div><div class="kpi-label">Avg Rating</div></div>
  `;

  // Aggregate item quantities using reduce()
  const counts = {};
  orders.forEach((o) => {
    o.items.forEach((item) => {
      counts[item.name] = (counts[item.name] || 0) + item.qty;
    });
  });

  const sorted = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const chart = document.getElementById('top-items-chart');
  if (sorted.length === 0) {
    chart.innerHTML = '<p style="color:var(--text-muted);">Place some orders to see top-selling items.</p>';
    return;
  }

  const maxQty = sorted[0][1];
  chart.innerHTML = sorted
    .map(
      ([name, qty]) => `
      <div class="bar-row">
        <span>${name}</span>
        <div class="bar-track">
          <div class="bar-fill" style="width:${Math.round((qty / maxQty) * 100)}%;"></div>
        </div>
        <strong>${qty}</strong>
      </div>
    `
    )
    .join('');
}

/* ---------- INIT ---------- */
document.addEventListener('DOMContentLoaded', async () => {
  await seedAppData();
  const user = requireAuth('admin');
  if (!user) return;

  renderAppNavbar('admin');
  initNotifications(user, (event) => {
    if (event.key === STORAGE_KEYS.ORDERS) {
      renderAdminOrders();
      renderReports();
    }
    if (event.key === STORAGE_KEYS.FEEDBACK) {
      renderAdminFeedback();
      renderReports();
    }
  });

  // Tab switching
  document.querySelectorAll('.admin-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab-btn').forEach((b) => (b.className = 'btn btn-outline btn-sm admin-tab-btn'));
      btn.className = 'btn btn-primary btn-sm admin-tab-btn';
      document.querySelectorAll('.admin-panel').forEach((p) => p.classList.remove('active'));
      document.getElementById(btn.dataset.target).classList.add('active');
    });
  });

  renderAdminOrders();
  renderCategoriesAdmin();
  renderAdminMenuTable();
  renderAdminFeedback();
  renderReports();

  // Save / Edit Dish Form
  document.getElementById('admin-menu-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const editId = document.getElementById('edit-item-id').value;
    const schedule = document.getElementById('item-schedule').value;

    const dish = {
      id: editId || 'M' + Date.now().toString().slice(-4),
      name: document.getElementById('item-name').value.trim(),
      category: document.getElementById('item-category').value,
      price: Number(document.getElementById('item-price').value),
      prepTime: Number(document.getElementById('item-prep').value),
      emoji: document.getElementById('item-emoji').value.trim() || '🍽️',
      isDaily: schedule === 'Daily',
      weeklyDay: schedule,
      veg: document.getElementById('item-veg').checked,
      available: true,
      description: document.getElementById('item-desc').value.trim()
    };

    let menu = getStore(STORAGE_KEYS.MENU, []);
    if (editId) {
      menu = menu.map((m) => (m.id === editId ? { ...dish, available: m.available } : m));
      showToast('Dish updated!');
    } else {
      menu.push(dish);
      showToast('New dish added to menu!');
    }
    setStore(STORAGE_KEYS.MENU, menu);
    resetMenuForm();
    renderAdminMenuTable();
  });

  document.getElementById('cancel-edit-btn').addEventListener('click', resetMenuForm);

  // Add Category Form
  document.getElementById('category-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const newCat = document.getElementById('new-cat-name').value.trim();
    if (!newCat) return;
    const cats = getStore(STORAGE_KEYS.CATEGORIES, []);
    if (!cats.includes(newCat)) {
      cats.push(newCat);
      setStore(STORAGE_KEYS.CATEGORIES, cats);
      renderCategoriesAdmin();
      showToast(`Category "${newCat}" added!`);
    }
    document.getElementById('new-cat-name').value = '';
  });
});
