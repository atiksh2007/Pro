/* ==========================================================================
   data.js — Seed Data & Initializer (Users, Categories, Menu)
   Web Tech Concepts: Arrays & Objects, fetch() with offline file:// fallback
   ========================================================================== */

const SEED_CATEGORIES = ['Breakfast', 'Meals', 'Snacks', 'Beverages', 'Desserts'];

const SEED_USERS = [
  {
    id: 'U101',
    name: 'Anushka Gautam',
    email: 'student@suas.ac.in',
    password: 'student123',
    role: 'student'
  },
  {
    id: 'U001',
    name: 'Canteen Manager',
    email: 'admin@suas.ac.in',
    password: 'admin123',
    role: 'admin'
  }
];

const SEED_MENU = [
  {
    id: 'M101',
    name: 'Indori Poha & Jalebi',
    category: 'Breakfast',
    price: 35,
    veg: true,
    available: true,
    isDaily: true,
    weeklyDay: 'Daily',
    prepTime: 5,
    emoji: '🥣',
    description: 'Fluffy steamed poha topped with sev, onions, and crispy hot jalebi.'
  },
  {
    id: 'M102',
    name: 'Masala Cheese Toast',
    category: 'Breakfast',
    price: 45,
    veg: true,
    available: true,
    isDaily: true,
    weeklyDay: 'Daily',
    prepTime: 7,
    emoji: '🥪',
    description: 'Crispy grilled bread stuffed with spiced veggies and melted cheese.'
  },
  {
    id: 'M103',
    name: 'Egg Bhurji Pav',
    category: 'Breakfast',
    price: 55,
    veg: false,
    available: true,
    isDaily: false,
    weeklyDay: 'Monday',
    prepTime: 8,
    emoji: '🍳',
    description: 'Spiced scrambled eggs served with two buttered toasted pavs.'
  },
  {
    id: 'M104',
    name: 'Student Special Thali',
    category: 'Meals',
    price: 90,
    veg: true,
    available: true,
    isDaily: true,
    weeklyDay: 'Daily',
    prepTime: 12,
    emoji: '🍛',
    description: 'Dal tadka, paneer sabzi, 3 rotis, jeera rice, salad, and pickle.'
  },
  {
    id: 'M105',
    name: 'Veg Hakka Noodles',
    category: 'Meals',
    price: 75,
    veg: true,
    available: true,
    isDaily: false,
    weeklyDay: 'Tuesday',
    prepTime: 10,
    emoji: '🍜',
    description: 'Wok-tossed noodles with crunchy bell peppers, cabbage, and soy sauce.'
  },
  {
    id: 'M106',
    name: 'Chicken Biryani Bowl',
    category: 'Meals',
    price: 120,
    veg: false,
    available: true,
    isDaily: false,
    weeklyDay: 'Wednesday',
    prepTime: 15,
    emoji: '🍗',
    description: 'Fragrant basmati rice cooked with spiced chicken and served with raita.'
  },
  {
    id: 'M107',
    name: 'Crispy Samosa (2 pcs)',
    category: 'Snacks',
    price: 25,
    veg: true,
    available: true,
    isDaily: true,
    weeklyDay: 'Daily',
    prepTime: 4,
    emoji: '🥟',
    description: 'Golden fried pastry filled with spiced potatoes, served with mint chutney.'
  },
  {
    id: 'M108',
    name: 'Peri-Peri Fries',
    category: 'Snacks',
    price: 60,
    veg: true,
    available: true,
    isDaily: true,
    weeklyDay: 'Daily',
    prepTime: 6,
    emoji: '🍟',
    description: 'Crunchy French fries dusted with zesty peri-peri seasoning.'
  },
  {
    id: 'M109',
    name: 'Cold Coffee',
    category: 'Beverages',
    price: 50,
    veg: true,
    available: true,
    isDaily: true,
    weeklyDay: 'Daily',
    prepTime: 5,
    emoji: '🧋',
    description: 'Chilled creamy blended coffee topped with chocolate drizzle.'
  },
  {
    id: 'M110',
    name: 'Adrak Masala Chai',
    category: 'Beverages',
    price: 15,
    veg: true,
    available: true,
    isDaily: true,
    weeklyDay: 'Daily',
    prepTime: 3,
    emoji: '☕',
    description: 'Hot ginger-cardamom tea brewed fresh for coding breaks.'
  },
  {
    id: 'M111',
    name: 'Choco Lava Brownie',
    category: 'Desserts',
    price: 55,
    veg: true,
    available: true,
    isDaily: false,
    weeklyDay: 'Thursday',
    prepTime: 5,
    emoji: '🍫',
    description: 'Warm fudge brownie with a gooey dark chocolate center.'
  },
  {
    id: 'M112',
    name: 'Gulab Jamun (2 pcs)',
    category: 'Desserts',
    price: 35,
    veg: true,
    available: false,
    isDaily: false,
    weeklyDay: 'Friday',
    prepTime: 3,
    emoji: '🍮',
    description: 'Soft milk-solid dumplings soaked in warm rose-cardamom syrup.'
  }
];

/**
 * Seeds localStorage once on first visit.
 * Uses fetch('assets/menu.json') when running on Live Server,
 * and falls back to SEED_MENU when opened directly via file://.
 */
async function seedAppData() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    setStore(STORAGE_KEYS.USERS, SEED_USERS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
    setStore(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
  }
  if (!localStorage.getItem(STORAGE_KEYS.MENU)) {
    let menuData = SEED_MENU;
    try {
      const response = await fetch('assets/menu.json');
      if (response.ok) {
        menuData = await response.json();
      }
    } catch (_) {
      // Fallback to SEED_MENU when opened directly with double-click (file://)
    }
    setStore(STORAGE_KEYS.MENU, menuData);
  }
  if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
    setStore(STORAGE_KEYS.ORDERS, []);
  }
  if (!localStorage.getItem(STORAGE_KEYS.FEEDBACK)) {
    setStore(STORAGE_KEYS.FEEDBACK, []);
  }
  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    setStore(STORAGE_KEYS.NOTIFICATIONS, []);
  }
}
