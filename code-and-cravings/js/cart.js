/* ==========================================================================
   cart.js — Cart Management, Live Bill (Array.reduce), Order Placement
   Web Tech Concepts: Array.reduce(), DOM Manipulation, Form Events
   ========================================================================== */

let currentUser = null;

function renderCart() {
  const container = document.getElementById('cart-items-container');
  const placeBtn = document.getElementById('place-order-btn');
  const cart = getStore(STORAGE_KEYS.CART, []);

  // Update navbar badge
  const navBadge = document.getElementById('nav-cart-count');
  if (navBadge) {
    navBadge.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
  }

  if (cart.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding:1.5rem 0;">
        <p style="font-size:2rem;">🛒</p>
        <h3>Your cart is empty</h3>
        <p style="color:var(--text-muted); margin:0.4rem 0 1rem;">Add some delicious snacks or meals from the menu.</p>
        <a href="menu.html" class="btn btn-primary">Browse Menu</a>
      </div>
    `;
    document.getElementById('bill-subtotal').textContent = '₹0';
    document.getElementById('bill-tax').textContent = '₹0';
    document.getElementById('bill-total').textContent = '₹0';
    placeBtn.disabled = true;
    return;
  }

  placeBtn.disabled = false;

  container.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <div style="display:flex; align-items:center; gap:0.75rem;">
          <span style="font-size:1.8rem;" aria-hidden="true">${item.emoji || '🍽️'}</span>
          <div>
            <strong>${item.name}</strong>
            <div style="font-size:0.82rem; color:var(--text-muted);">₹${item.price} each</div>
          </div>
        </div>
        <div class="qty-controls">
          <button type="button" class="btn btn-outline btn-sm qty-dec" data-id="${item.id}" aria-label="Decrease quantity of ${item.name}">−</button>
          <strong style="min-width:24px; text-align:center;">${item.qty}</strong>
          <button type="button" class="btn btn-outline btn-sm qty-inc" data-id="${item.id}" aria-label="Increase quantity of ${item.name}">+</button>
          <span style="min-width:56px; text-align:right; font-weight:600;">₹${item.price * item.qty}</span>
          <button type="button" class="btn btn-danger btn-sm remove-item" data-id="${item.id}" aria-label="Remove ${item.name}">✕</button>
        </div>
      </div>
    `
    )
    .join('');

  // Calculate Totals using Array.reduce()
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  document.getElementById('bill-subtotal').textContent = `₹${subtotal}`;
  document.getElementById('bill-tax').textContent = `₹${tax}`;
  document.getElementById('bill-total').textContent = `₹${total}`;

  // Wire quantity and remove buttons
  container.querySelectorAll('.qty-inc').forEach((btn) => {
    btn.addEventListener('click', () => updateCartQty(btn.dataset.id, 1));
  });
  container.querySelectorAll('.qty-dec').forEach((btn) => {
    btn.addEventListener('click', () => updateCartQty(btn.dataset.id, -1));
  });
  container.querySelectorAll('.remove-item').forEach((btn) => {
    btn.addEventListener('click', () => removeCartItem(btn.dataset.id));
  });
}

function updateCartQty(itemId, delta) {
  let cart = getStore(STORAGE_KEYS.CART, []);
  cart = cart
    .map((item) => (item.id === itemId ? { ...item, qty: item.qty + delta } : item))
    .filter((item) => item.qty > 0);
  setStore(STORAGE_KEYS.CART, cart);
  renderCart();
}

function removeCartItem(itemId) {
  const cart = getStore(STORAGE_KEYS.CART, []).filter((item) => item.id !== itemId);
  setStore(STORAGE_KEYS.CART, cart);
  renderCart();
  showToast('Item removed from cart.');
}

function placeOrder(e) {
  e.preventDefault();
  const cart = getStore(STORAGE_KEYS.CART, []);
  if (cart.length === 0) return;

  const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
  const note = document.getElementById('order-note').value.trim();

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  const orders = getStore(STORAGE_KEYS.ORDERS, []);
  const nextNumber = 101 + orders.length;
  const orderId = `ORD-${nextNumber}`;
  const tokenNumber = `T-${nextNumber}`;

  // Estimated wait = max item prepTime + 2 mins per active order in queue
  const activeOrders = orders.filter((o) => o.status !== 'Completed').length;
  const maxPrep = cart.reduce((max, item) => Math.max(max, item.prepTime || 5), 5);
  const estimatedWait = maxPrep + activeOrders * 2;

  const newOrder = {
    id: orderId,
    token: tokenNumber,
    userId: currentUser.id,
    userName: currentUser.name,
    items: cart,
    subtotal,
    tax,
    total,
    paymentMethod,
    note,
    status: 'Placed',
    estimatedWait,
    createdAt: new Date().toLocaleString(),
    feedbackSubmitted: false
  };

  orders.unshift(newOrder);
  setStore(STORAGE_KEYS.ORDERS, orders);
  setStore(STORAGE_KEYS.CART, []);

  // Notify Canteen Admin
  pushNotification({
    targetRole: 'admin',
    message: `🆕 New Order ${orderId} (${tokenNumber}) from ${currentUser.name} – ₹${total}`
  });

  // Show Order Confirmation Screen
  document.getElementById('cart-view').style.display = 'none';
  document.getElementById('confirmation-view').style.display = 'block';
  document.getElementById('conf-token').textContent = tokenNumber;
  document.getElementById('conf-order-id').textContent = orderId;
  document.getElementById('conf-details').innerHTML = `
    <p><strong>Items:</strong> ${cart.map((i) => `${i.name} × ${i.qty}`).join(', ')}</p>
    <p><strong>Total Paid:</strong> ₹${total} (${paymentMethod})</p>
    <p><strong>Estimated Wait Time:</strong> ~${estimatedWait} mins</p>
    ${note ? `<p><strong>Note:</strong> ${note}</p>` : ''}
  `;

  // Update navbar cart count to 0
  const navBadge = document.getElementById('nav-cart-count');
  if (navBadge) navBadge.textContent = '0';
}

document.addEventListener('DOMContentLoaded', async () => {
  await seedAppData();
  currentUser = requireAuth('student');
  if (!currentUser) return;

  renderAppNavbar('cart');
  initNotifications(currentUser);
  renderCart();

  document.getElementById('checkout-form').addEventListener('submit', placeOrder);
});
