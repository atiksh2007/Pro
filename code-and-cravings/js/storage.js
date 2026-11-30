/* ==========================================================================
   storage.js — Browser localStorage & JSON Helper Module
   Web Tech Concepts: localStorage API, JSON.parse / JSON.stringify, Modular JS
   ========================================================================== */

const STORAGE_KEYS = {
  USERS: 'cc_users',
  SESSION: 'cc_session',
  MENU: 'cc_menu',
  CATEGORIES: 'cc_categories',
  CART: 'cc_cart',
  ORDERS: 'cc_orders',
  FEEDBACK: 'cc_feedback',
  NOTIFICATIONS: 'cc_notifications'
};

/**
 * Read and parse a JSON value from localStorage.
 * @param {string} key - One of STORAGE_KEYS
 * @param {*} fallback - Default value if key does not exist
 */
function getStore(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.error('Storage read error:', err);
    return fallback;
  }
}

/**
 * Serialize and save a JS value to localStorage as JSON.
 * @param {string} key - One of STORAGE_KEYS
 * @param {*} value - Data to store
 */
function setStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Storage write error:', err);
  }
}

/**
 * Get currently logged-in user object or null.
 */
function getCurrentUser() {
  return getStore(STORAGE_KEYS.SESSION, null);
}

/**
 * Save currently logged-in user session.
 */
function setCurrentUser(user) {
  setStore(STORAGE_KEYS.SESSION, user);
}

/**
 * Clear current user session (Logout).
 */
function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}

/**
 * Show a temporary toast message at the bottom-right of the screen.
 */
function showToast(message) {
  let toast = document.getElementById('app-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}
