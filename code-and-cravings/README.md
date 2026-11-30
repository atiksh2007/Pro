# Code & Cravings – Canteen Food Application

A responsive, zero-backend **Web Technology** project built for the campus canteen at **Symbiosis University of Applied Sciences (SUAS), Indore**.

> **Tagline:** *Good Food. Smart Ordering. Happy Students!*

---

## Team Members
- **Anushka Gautam**
- **Alefiya Badshah**
- **Sanchi Sachan**
- **Gracy Singh**

---

## How to Run (No Server or Build Step Required)

### Option 1: Double-Click (Simplest)
1. Open the `code-and-cravings/` folder.
2. Double-click `index.html` to open it in your default browser (Chrome, Firefox, or Edge).

### Option 2: VS Code Live Server (Recommended for Multi-Tab Notifications)
1. Open the `code-and-cravings/` folder in **VS Code**.
2. Install the **Live Server** extension (`ritwickdey.LiveServer`).
3. Right-click `index.html` -> **Open with Live Server**.
4. Open a second browser tab with the same `http://127.0.0.1:5500` URL to test live Admin-to-Student `storage` event notifications!

---

## Demo Login Credentials
| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `student@suas.ac.in` | `student123` |
| **Canteen Staff / Admin** | `admin@suas.ac.in` | `admin123` |

*(You can also register a new Student or Admin account from the Register tab.)*

---

## Folder Structure
```text
code-and-cravings/
├── index.html          # Landing page, Login/Register, About team
├── menu.html           # Daily & Weekly menu with category, search & veg filter
├── cart.html           # Cart, bill summary, payment demo & order confirmation
├── orders.html         # Live 4-step order tracker & order history
├── feedback.html       # Star rating & review form for completed orders
├── admin.html          # Staff dashboard: orders, menu/category CRUD, feedback, reports
├── css/
│   ├── style.css       # Design system (cream/sage/brown), Flexbox/Grid, responsive
│   └── admin.css       # Admin dashboard & pure CSS bar chart styles
├── js/
│   ├── storage.js      # localStorage & JSON wrapper helpers
│   ├── data.js         # Seed data (users, categories, menu) + fetch('assets/menu.json')
│   ├── auth.js         # Login/register validation, role guard, shared navbar
│   ├── menu.js         # Menu rendering, filtering, searching & add-to-cart
│   ├── cart.js         # Quantity controls, reduce() billing & token generation
│   ├── orders.js       # Progress stepper & order history
│   ├── feedback.js     # Star rating & validated feedback submission
│   ├── notifications.js# Bell badge, dropdown & live 'storage' event listener
│   └── admin.js        # Order queue, menu/category CRUD, feedback & CSS reports
├── assets/
│   ├── logo.svg        # Custom SVG bowl & leaf logo
│   └── menu.json       # Seed menu JSON file
└── README.md
```

---

## Known Limitation (Browser Storage)
- **No Backend / Database:** All data (users, menu updates, cart, orders, feedback, and notifications) is stored locally in your browser's **`localStorage`**.
- **Impact:** Data persists across page reloads in the same browser, but is not shared across different devices/computers. Clearing browser site data resets the app back to its default seeded menu and demo accounts.
