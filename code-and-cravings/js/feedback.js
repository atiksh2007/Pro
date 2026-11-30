/* ==========================================================================
   feedback.js — Star Rating & Validated Feedback per Completed Order
   Web Tech Concepts: Form Validation, URLSearchParams, localStorage Persistence
   ========================================================================== */

let selectedRating = 0;

function updateStarUI() {
  document.querySelectorAll('.star-btn').forEach((btn) => {
    const val = Number(btn.dataset.val);
    btn.classList.toggle('active', val <= selectedRating);
  });
}

function populateCompletedOrders(user) {
  const select = document.getElementById('fb-order');
  const submitBtn = document.getElementById('fb-submit-btn');
  const orders = getStore(STORAGE_KEYS.ORDERS, []);
  const eligible = orders.filter(
    (o) => o.userId === user.id && o.status === 'Completed' && !o.feedbackSubmitted
  );

  if (eligible.length === 0) {
    select.innerHTML = '<option value="">No completed orders pending feedback</option>';
    submitBtn.disabled = true;
    return;
  }

  submitBtn.disabled = false;
  const params = new URLSearchParams(window.location.search);
  const preselectId = params.get('orderId');

  select.innerHTML = eligible
    .map(
      (o) => `
      <option value="${o.id}" ${o.id === preselectId ? 'selected' : ''}>
        ${o.id} (Token ${o.token}) – ₹${o.total}
      </option>
    `
    )
    .join('');
}

function renderMyFeedback(user) {
  const list = document.getElementById('my-feedback-list');
  const mine = getStore(STORAGE_KEYS.FEEDBACK, []).filter((f) => f.userId === user.id);

  if (mine.length === 0) {
    list.innerHTML = '<p style="color:var(--text-muted); font-size:0.9rem;">You have not submitted any reviews yet.</p>';
    return;
  }

  list.innerHTML = mine
    .map(
      (fb) => `
      <div style="padding:0.75rem; background:var(--bg-cream); border-radius:var(--radius-sm); border:1px solid var(--border-light);">
        <div style="display:flex; justify-content:space-between; font-size:0.85rem;">
          <strong>${fb.orderId}</strong>
          <span style="color:#E09F3E;">${'★'.repeat(fb.rating)}${'☆'.repeat(5 - fb.rating)}</span>
        </div>
        <p style="font-size:0.88rem; margin-top:0.35rem;">${fb.comment}</p>
        <small style="color:var(--text-muted);">${fb.createdAt}</small>
      </div>
    `
    )
    .join('');
}

document.addEventListener('DOMContentLoaded', async () => {
  await seedAppData();
  const user = requireAuth('student');
  if (!user) return;

  renderAppNavbar('feedback');
  initNotifications(user, (event) => {
    if (event.key === STORAGE_KEYS.ORDERS) populateCompletedOrders(user);
  });

  populateCompletedOrders(user);
  renderMyFeedback(user);

  document.querySelectorAll('.star-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedRating = Number(btn.dataset.val);
      updateStarUI();
      document.getElementById('fb-rating-err').textContent = '';
    });
  });

  document.getElementById('feedback-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const orderId = document.getElementById('fb-order').value;
    const comment = document.getElementById('fb-comment').value.trim();

    document.getElementById('fb-order-err').textContent = '';
    document.getElementById('fb-rating-err').textContent = '';
    document.getElementById('fb-comment-err').textContent = '';

    let valid = true;
    if (!orderId) {
      document.getElementById('fb-order-err').textContent = 'Please select a completed order.';
      valid = false;
    }
    if (selectedRating < 1 || selectedRating > 5) {
      document.getElementById('fb-rating-err').textContent = 'Please select a star rating (1–5).';
      valid = false;
    }
    if (comment.length < 5) {
      document.getElementById('fb-comment-err').textContent = 'Please write at least 5 characters.';
      valid = false;
    }
    if (!valid) return;

    const feedbackList = getStore(STORAGE_KEYS.FEEDBACK, []);
    feedbackList.unshift({
      id: 'FB' + Date.now(),
      orderId,
      userId: user.id,
      userName: user.name,
      rating: selectedRating,
      comment,
      createdAt: new Date().toLocaleString()
    });
    setStore(STORAGE_KEYS.FEEDBACK, feedbackList);

    // Mark order as feedbackSubmitted
    const orders = getStore(STORAGE_KEYS.ORDERS, []).map((o) =>
      o.id === orderId ? { ...o, feedbackSubmitted: true } : o
    );
    setStore(STORAGE_KEYS.ORDERS, orders);

    // Notify Admin
    pushNotification({
      targetRole: 'admin',
      message: `⭐ New ${selectedRating}-star feedback from ${user.name} on ${orderId}`
    });

    selectedRating = 0;
    updateStarUI();
    document.getElementById('fb-comment').value = '';
    populateCompletedOrders(user);
    renderMyFeedback(user);
    showToast('Thank you for your feedback!');
  });
});
