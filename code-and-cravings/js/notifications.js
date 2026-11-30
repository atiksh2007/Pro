/* ==========================================================================
   notifications.js — Real-time Multi-Tab Notifications via localStorage
   Web Tech Concepts: Web Storage Event ('storage'), DOM Updates, Array filter/map
   ========================================================================== */

/**
 * Push a new notification for either 'student' (specific userId) or 'admin'.
 */
function pushNotification({ targetRole, targetUserId = null, message }) {
  const list = getStore(STORAGE_KEYS.NOTIFICATIONS, []);
  list.unshift({
    id: 'N' + Date.now() + Math.floor(Math.random() * 100),
    targetRole,
    targetUserId,
    message,
    read: false,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });
  // Keep latest 30 notifications
  setStore(STORAGE_KEYS.NOTIFICATIONS, list.slice(0, 30));
}

/**
 * Return notifications relevant to the current logged-in user.
 */
function getUserNotifications(user) {
  const all = getStore(STORAGE_KEYS.NOTIFICATIONS, []);
  return all.filter((n) => {
    if (user.role === 'admin') return n.targetRole === 'admin';
    return n.targetRole === 'student' && (!n.targetUserId || n.targetUserId === user.id);
  });
}

/**
 * Render notification badge and dropdown list.
 */
function renderNotifications(user) {
  const countEl = document.getElementById('notif-unread-count');
  const listEl = document.getElementById('notif-list');
  if (!countEl || !listEl || !user) return;

  const mine = getUserNotifications(user);
  const unread = mine.filter((n) => !n.read).length;
  countEl.textContent = unread;
  countEl.style.display = unread > 0 ? 'inline-block' : 'none';

  if (mine.length === 0) {
    listEl.innerHTML = '<li class="notif-item">No notifications yet.</li>';
    return;
  }

  listEl.innerHTML = mine
    .map(
      (n) => `
      <li class="notif-item ${n.read ? '' : 'unread'}">
        <div>${n.message}</div>
        <small style="color:var(--text-muted);">${n.time}</small>
      </li>
    `
    )
    .join('');
}

/**
 * Initialize bell click, mark-all-read, and cross-tab 'storage' listener.
 * @param {Function} [onStorageChange] - Optional callback when another tab updates data
 */
function initNotifications(user, onStorageChange) {
  renderNotifications(user);

  const bellBtn = document.getElementById('notif-bell-btn');
  const dropdown = document.getElementById('notif-dropdown');
  const markReadBtn = document.getElementById('mark-all-read-btn');

  if (bellBtn && dropdown) {
    bellBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown.classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target) && e.target !== bellBtn) {
        dropdown.classList.remove('open');
      }
    });
  }

  if (markReadBtn) {
    markReadBtn.addEventListener('click', () => {
      const all = getStore(STORAGE_KEYS.NOTIFICATIONS, []);
      const updated = all.map((n) => {
        const isMine =
          user.role === 'admin'
            ? n.targetRole === 'admin'
            : n.targetRole === 'student' && (!n.targetUserId || n.targetUserId === user.id);
        return isMine ? { ...n, read: true } : n;
      });
      setStore(STORAGE_KEYS.NOTIFICATIONS, updated);
      renderNotifications(user);
    });
  }

  // Live updates across browser tabs (e.g. Admin updates order -> Student tab updates)
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEYS.NOTIFICATIONS) {
      renderNotifications(user);
      showToast('🔔 New update received!');
    }
    if (typeof onStorageChange === 'function') {
      onStorageChange(event);
    }
  });
}
