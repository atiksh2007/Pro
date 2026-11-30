/* ==========================================================================
   orders.js — Live Order Stepper & Order History
   Web Tech Concepts: Array.filter(), Array.map(), Progress Stepper UI
   ========================================================================== */

const STATUS_STEPS = ['Placed', 'Preparing', 'Ready', 'Completed'];

function buildStepperHTML(currentStatus) {
  const currentIndex = STATUS_STEPS.indexOf(currentStatus);
  return `
    <div class="stepper" role="list" aria-label="Order progress">
      ${STATUS_STEPS.map((step, idx) => {
        let cls = 'step';
        if (idx < currentIndex) cls += ' done';
        else if (idx === currentIndex) cls += ' current';
        return `<div class="${cls}" role="listitem">${idx < currentIndex ? '✓ ' : ''}${step}</div>`;
      }).join('')}
    </div>
  `;
}

function renderOrders(user) {
  const activeContainer = document.getElementById('active-orders-list');
  const historyContainer = document.getElementById('history-orders-list');

  const allOrders = getStore(STORAGE_KEYS.ORDERS, []);
  const myOrders = allOrders.filter((o) => o.userId === user.id);

  const active = myOrders.filter((o) => o.status !== 'Completed');
  const completed = myOrders.filter((o) => o.status === 'Completed');

  if (active.length === 0) {
    activeContainer.innerHTML = `
      <div class="card">
        <p style="color:var(--text-muted);">No active orders right now. <a href="menu.html">Order something tasty →</a></p>
      </div>
    `;
  } else {
    activeContainer.innerHTML = active
      .map(
        (order) => `
        <article class="card order-card">
          <div class="order-head">
            <div>
              <strong>Token: ${order.token}</strong>
              <span style="color:var(--text-muted); font-size:0.85rem; margin-left:0.5rem;">(${order.id})</span>
            </div>
            <span class="tag tag-veg">⏱️ Est. Wait: ~${order.estimatedWait} mins</span>
          </div>
          ${buildStepperHTML(order.status)}
          <p style="font-size:0.9rem;"><strong>Items:</strong> ${order.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</p>
          <div style="display:flex; justify-content:space-between; font-size:0.85rem; color:var(--text-muted); margin-top:0.4rem;">
            <span>Payment: ${order.paymentMethod}</span>
            <strong style="color:var(--text-brown);">Total: ₹${order.total}</strong>
          </div>
        </article>
      `
      )
      .join('');
  }

  if (completed.length === 0) {
    historyContainer.innerHTML = `
      <div class="card">
        <p style="color:var(--text-muted);">No completed orders yet.</p>
      </div>
    `;
  } else {
    historyContainer.innerHTML = completed
      .map(
        (order) => `
        <article class="card order-card">
          <div class="order-head">
            <div>
              <strong>${order.id}</strong> (Token ${order.token})
              <div style="font-size:0.8rem; color:var(--text-muted);">${order.createdAt}</div>
            </div>
            <span class="tag tag-veg">✓ Completed</span>
          </div>
          <p style="font-size:0.9rem; margin:0.6rem 0;">
            ${order.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}
          </p>
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <strong>Total: ₹${order.total}</strong>
            ${
              order.feedbackSubmitted
                ? `<span style="font-size:0.84rem; color:var(--success); font-weight:600;">⭐ Feedback Submitted</span>`
                : `<a href="feedback.html?orderId=${order.id}" class="btn btn-outline btn-sm">Give Feedback ⭐</a>`
            }
          </div>
        </article>
      `
      )
      .join('');
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  await seedAppData();
  const user = requireAuth('student');
  if (!user) return;

  renderAppNavbar('orders');
  renderOrders(user);

  // Re-render automatically if Admin updates order status in another tab
  initNotifications(user, (event) => {
    if (event.key === STORAGE_KEYS.ORDERS) {
      renderOrders(user);
    }
  });
});
