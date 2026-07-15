# Local Marketplace Platform (Phase 1)

A modern, responsive **MERN (MongoDB, Express, React, Node) Stack** Local Marketplace Platform built as part of the Samaaroh Technologies Internship Round 2 Assignment. 

The application facilitates local commerce by enabling customers to browse nearby stores, vendors to manage products/stores, and administrators to approve vendor accounts and moderate listings.

---

## 🌟 Key Features

### 👤 Customer Features
- **Interactive Dashboard**: Search products/stores, browse available stores, and filter items by category.
- **Cart & Checkout**: Real-time cart operations (add/update quantities/clear items) and seamless COD checkout.
- **History & Profile**: Access past order logs, track delivery status, and edit personal coordinates.
- **Wishlist (Bonus)**: Save items for later with persistent browser storage.

### 🏪 Vendor Features
- **Store Setup**: Build a customized seller page containing descriptions, categories, contact numbers, and physical coordinates.
- **Inventory CRUD**: Create, read, update, and delete products. Includes product validations (price, stock quantity), return policies, and image upload.
- **Image Upload (Bonus)**: Upload product images with in-browser Base64 preview (simulated Cloudinary fallback).
- **Order Tracker**: Receive live orders containing store items. Accept, reject, or transition states (pending -> accepted/rejected -> processing -> shipped -> delivered).

### 🛡️ Admin Features
- **Insights Dashboard**: Visual statistics summarizing total customers, vendors, stores, products, orders, and total platform sales.
- **Analytics Charts (Bonus)**: Real-time visual graphs of revenue ratios and delivery statuses.
- **Vendor Registrations**: View pending applications; approve or reject merchant registration forms.
- **Store Control**: Enable or suspend vendor store listings globally.
- **Product Moderation**: Inspect inventory listings and purge inappropriate listings.
- **Order Audits**: Monitor platform-wide transactions and read full billing receipts.

---

## 📂 Project Directory Structure

```
local-marketplace/
├── client/
│   ├── components/      # Shared components (Sidebar, Navbar, Toast context)
│   ├── pages/           # Portals (Dashboard, Cart, Orders, Profile, Admin stats)
│   ├── layouts/         # Layout wraps and route guard namespaces
│   ├── services/        # API Axios clients scoped by role
│   ├── hooks/           # useAuth and useTheme custom hooks
│   ├── utils/           # formatCurrency, formatDate, password check helpers
│   ├── App.jsx          # Route paths mapping
│   ├── index.css        # Tailwind and customized branding assets
│   ├── main.jsx         # Client mount point
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── server/
│   ├── controllers/     # Express logic endpoints handlers
│   ├── models/          # Mongoose Schemas & Database repository adapters
│   ├── routes/          # Scoped routers (Auth, Customer, Vendor, Admin)
│   ├── middleware/      # JWT auth, role validation, body sanitizers
│   ├── config/          # Database config & Fallback DB state
│   ├── server.js        # Express application entry point
│   └── .env.example     # Environment blueprint
└── README.md
```

---

## 🛠️ Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- [MongoDB](https://www.mongodb.com/) (Optional: The server implements a transparent **JSON Database fallback** if MongoDB is unavailable, meaning it runs instantly without database setup!)

### 1. Backend Server Configuration
1. Navigate to the server folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Initialize the `.env` file from the example:
   ```bash
   copy .env.example .env
   ```
4. Start the backend:
   ```bash
   npm run dev
   ```
   *Note: If no MongoDB is running locally, the server logs a warning and automatically switches to JSON Fallback Mode (saving files under `server/data/fallback_db.json`).*

### 2. Frontend React Configuration
1. Open a new terminal window and navigate to the client folder:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Launch the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:3000`.

---

## 🔑 Test Credentials (Pre-seeded Accounts)

We have pre-seeded active accounts in the fallback database (and standard db setup) so you can test all roles immediately:

| Role | Email | Password | Status / Access |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@samaaroh.com` | `admin123` | Control Panel, Moderation |
| **Vendor (Approved)** | `vendor@samaaroh.com` | `vendor123` | Active store, listed items |
| **Customer** | `customer@samaaroh.com` | `customer123` | Search, place orders |

---

## 📡 API Endpoints List

### 🔑 Authentication (`/api/auth`)
- `POST /api/auth/register` - Registers a customer or a vendor (pending approval).
- `POST /api/auth/login` - Authenticates credentials, returns JWT tokens.
- `GET /api/auth/profile` - Gets active account coordinates (Protected).
- `PUT /api/auth/profile` - Updates profile details and resets password (Protected).

### 🛒 Customer (`/api/customer`)
- `GET /api/customer/stores` - Fetches active merchant stores (Protected).
- `GET /api/customer/products` - Browses products with search, pagination, category filter (Protected).
- `GET /api/customer/products/:id` - Fetches single product details (Protected).
- `GET /api/customer/cart` - Fetches cart contents (Protected, Customer only).
- `POST /api/customer/cart` - Adds/updates product quantity in cart (Protected, Customer only).
- `DELETE /api/customer/cart/:productId` - Removes product from cart (Protected, Customer only).
- `POST /api/customer/cart/clear` - Clears cart (Protected, Customer only).
- `POST /api/customer/checkout` - Places Cash on Delivery (COD) order (Protected, Customer only).
- `GET /api/customer/orders` - Fetches past order logs (Protected, Customer only).

### 🏪 Vendor (`/api/vendor`)
- `GET /api/vendor/store` - View store details (Protected, Vendor only).
- `POST /api/vendor/store` - Setup vendor store details (Protected, Vendor only).
- `PUT /api/vendor/store` - Modify store profile coordinates (Protected, Vendor only).
- `GET /api/vendor/products` - List products in vendor catalog (Protected, Vendor only).
- `POST /api/vendor/products` - Insert new item into store inventory (Protected, Vendor only).
- `PUT /api/vendor/products/:id` - Edit product specifications (Protected, Vendor only).
- `DELETE /api/vendor/products/:id` - Remove item from listing (Protected, Vendor only).
- `GET /api/vendor/orders` - List orders containing store items (Protected, Vendor only).
- `PUT /api/vendor/orders/:id` - Change order shipment status (Protected, Vendor only).

### 🛡️ Admin (`/api/admin`)
- `GET /api/admin/dashboard` - Fetches metric counts and sales graphs data (Protected, Admin only).
- `GET /api/admin/vendors` - List platform merchant accounts (Protected, Admin only).
- `PUT /api/admin/vendors/:id/approve` - Approve/Reject merchant accounts (Protected, Admin only).
- `GET /api/admin/stores` - Audit global store listings (Protected, Admin only).
- `PUT /api/admin/stores/:id/toggle` - Suspend/Restore merchant stores (Protected, Admin only).
- `GET /api/admin/products` - List all products in system (Protected, Admin only).
- `DELETE /api/admin/products/:id` - Erase inappropriate items from platform (Protected, Admin only).
- `GET /api/admin/orders` - Audit platform transaction histories (Protected, Admin only).
- `GET /api/admin/orders/:id` - Read order billing details (Protected, Admin only).

---

## 📈 Future Scope
- **Live Location Tracking**: Integrate Google Maps API to measure actual distances between customer address and local stores.
- **Online Payment Gateways**: Incorporate Stripe or Razorpay APIs to support digital card/wallet checkouts.
- **Multi-Vendor Splits**: Automate payout allocations split among different vendors on a single order checkout.
- **Push Notifications**: Live Socket.io chat and order updates for merchants and customers.
