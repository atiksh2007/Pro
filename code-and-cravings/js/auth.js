/* ==========================================================================
   auth.js — Authentication, Registration, Validation & Role-Based Access
   Web Tech Concepts: DOM Manipulation, Events, Form Validation, Template Literals
   ========================================================================== */

/**
 * Guard protected pages. Redirects to index.html if not logged in
 * or if the user does not match the required role.
 * @param {'student'|'admin'} requiredRole
 */
function requireAuth(requiredRole) {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = 'index.html';
    return null;
  }
  if (requiredRole && user.role !== requiredRole) {
    window.location.href = user.role === 'admin' ? 'admin.html' : 'menu.html';
    return null;
  }
  return user;
}

/**
 * Render the shared navigation bar for logged-in student or admin pages.
 */
function renderAppNavbar(activePage) {
  const user = getCurrentUser();
  const navContainer = document.getElementById('app-navbar');
  if (!navContainer || !user) return;

  const cart = getStore(STORAGE_KEYS.CART, []);
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const studentLinks = `
    <li><a href="menu.html" class="${activePage === 'menu' ? 'active' : ''}">🍽️ Menu</a></li>
    <li><a href="cart.html" class="${activePage === 'cart' ? 'active' : ''}">🛒 Cart <span class="badge-count" id="nav-cart-count">${cartCount}</span></a></li>
    <li><a href="orders.html" class="${activePage === 'orders' ? 'active' : ''}">📦 Orders</a></li>
    <li><a href="feedback.html" class="${activePage === 'feedback' ? 'active' : ''}">⭐ Feedback</a></li>
  `;

  const adminLinks = `
    <li><a href="admin.html" class="${activePage === 'admin' ? 'active' : ''}">🛠️ Dashboard</a></li>
  `;

  navContainer.innerHTML = `
    <a href="${user.role === 'admin' ? 'admin.html' : 'menu.html'}" class="brand">
      <img src="assets/logo.svg" alt="Code and Cravings logo" />
      <span class="brand-title">Code &amp; Cravings</span>
    </a>
    <ul class="nav-links">
      ${user.role === 'admin' ? adminLinks : studentLinks}
      <li class="notif-wrapper">
        <button type="button" class="nav-btn" id="notif-bell-btn" aria-label="Notifications">
          🔔 <span class="badge-count" id="notif-unread-count">0</span>
        </button>
        <div class="notif-dropdown" id="notif-dropdown" role="region" aria-label="Notifications list">
          <div class="notif-header">
            <span>Notifications</span>
            <button type="button" class="btn btn-outline btn-sm" id="mark-all-read-btn">Mark read</button>
          </div>
          <ul class="notif-list" id="notif-list"></ul>
        </div>
      </li>
      <li><span style="font-size:0.82rem; color:var(--text-muted); padding:0 0.4rem;">Hi, ${user.name.split(' ')[0]}</span></li>
      <li><button type="button" class="nav-btn" id="logout-btn">Logout</button></li>
    </ul>
  `;

  document.getElementById('logout-btn').addEventListener('click', () => {
    clearSession();
    window.location.href = 'index.html';
  });
}

// Initialize Landing / Login / Register Page when on index.html
document.addEventListener('DOMContentLoaded', async () => {
  await seedAppData();

  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  if (!loginForm || !registerForm) return; // Not on index.html

  // If already logged in, redirect to appropriate dashboard
  const existingUser = getCurrentUser();
  if (existingUser) {
    window.location.href = existingUser.role === 'admin' ? 'admin.html' : 'menu.html';
    return;
  }

  // Tab switching (Login vs Register)
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');

  tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
  });

  tabRegister.addEventListener('click', () => {
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    registerForm.style.display = 'block';
    loginForm.style.display = 'none';
  });

  // Quick-fill demo credentials
  document.getElementById('fill-student').addEventListener('click', () => {
    document.getElementById('login-email').value = 'student@suas.ac.in';
    document.getElementById('login-password').value = 'student123';
  });

  document.getElementById('fill-admin').addEventListener('click', () => {
    document.getElementById('login-email').value = 'admin@suas.ac.in';
    document.getElementById('login-password').value = 'admin123';
  });

  // Login Form Validation & Submit
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim().toLowerCase();
    const password = document.getElementById('login-password').value;

    document.getElementById('login-email-err').textContent = '';
    document.getElementById('login-pass-err').textContent = '';
    document.getElementById('login-general-err').textContent = '';

    let valid = true;
    if (!email || !email.includes('@')) {
      document.getElementById('login-email-err').textContent = 'Please enter a valid email address.';
      valid = false;
    }
    if (!password || password.length < 6) {
      document.getElementById('login-pass-err').textContent = 'Password must be at least 6 characters.';
      valid = false;
    }
    if (!valid) return;

    const users = getStore(STORAGE_KEYS.USERS, []);
    const matched = users.find((u) => u.email.toLowerCase() === email && u.password === password);

    if (!matched) {
      document.getElementById('login-general-err').textContent = 'Invalid email or password. Try the demo credentials below.';
      return;
    }

    setCurrentUser({ id: matched.id, name: matched.name, email: matched.email, role: matched.role });
    window.location.href = matched.role === 'admin' ? 'admin.html' : 'menu.html';
  });

  // Register Form Validation & Submit
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim().toLowerCase();
    const password = document.getElementById('reg-password').value;
    const role = document.getElementById('reg-role').value;

    document.getElementById('reg-name-err').textContent = '';
    document.getElementById('reg-email-err').textContent = '';
    document.getElementById('reg-pass-err').textContent = '';
    document.getElementById('reg-general-err').textContent = '';

    let valid = true;
    if (name.length < 2) {
      document.getElementById('reg-name-err').textContent = 'Please enter your full name.';
      valid = false;
    }
    if (!email || !email.includes('@')) {
      document.getElementById('reg-email-err').textContent = 'Please enter a valid email address.';
      valid = false;
    }
    if (password.length < 6) {
      document.getElementById('reg-pass-err').textContent = 'Password must be at least 6 characters.';
      valid = false;
    }
    if (!valid) return;

    const users = getStore(STORAGE_KEYS.USERS, []);
    if (users.some((u) => u.email.toLowerCase() === email)) {
      document.getElementById('reg-general-err').textContent = 'An account with this email already exists.';
      return;
    }

    const newUser = {
      id: 'U' + Date.now().toString().slice(-4),
      name,
      email,
      password,
      role
    };
    users.push(newUser);
    setStore(STORAGE_KEYS.USERS, users);
    setCurrentUser({ id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role });

    window.location.href = role === 'admin' ? 'admin.html' : 'menu.html';
  });
});
