# 🍔 The Fun Food — Complete Restaurant Website

> **Fast • Fresh • Fun** — A modern, animated, mobile-first food ordering website

---

## 📁 Folder Structure

```
Fun Food/
├── index.html              ← Home Page (Hero, Categories, Featured)
├── menu.html               ← Full Menu with Search & Filters
├── cart.html               ← Cart, Checkout, Payment
├── tracking.html           ← Real-time Order Tracking
├── contact.html            ← Contact Form, Map, Social Links
│
├── admin/
│   ├── login.html          ← Admin Login Page
│   └── dashboard.html      ← Owner Dashboard
│
├── css/
│   └── style.css           ← All Styles (Mobile-First, Dark Mode)
│
├── js/
│   ├── app.js              ← Cart, Toast, Dark Mode, Utilities
│   ├── menu-data.js        ← All Menu Items & Prices
│   ├── menu.js             ← Menu Page Logic
│   ├── cart.js             ← Cart Page Logic
│   ├── tracking.js         ← Order Tracking Logic
│   └── admin.js            ← Admin Dashboard Logic
│
├── api/
│   ├── config.php          ← PHP Config & Helper Functions
│   ├── place_order.php     ← POST: Create New Order
│   ├── get_order.php       ← GET: Fetch Single Order
│   ├── get_orders.php      ← GET: Fetch All Orders (Admin)
│   ├── update_order.php    ← POST: Update Order Status (Admin)
│   ├── stats.php           ← GET: Dashboard Statistics
│   └── admin_login.php     ← POST: Admin Authentication
│
├── data/
│   └── orders.json         ← Order Storage (auto-created)
│
└── images/
    ├── logo.png            ← Your Logo (replace this)
    └── food/               ← Food images (optional)
```

---

## 🚀 Local Setup (XAMPP)

### Prerequisites
- XAMPP installed (Apache + PHP)
- Your files are already in `htdocs/Fun Food/`

### Steps

1. **Start XAMPP**
   - Open XAMPP Control Panel
   - Start **Apache** module
   - (No MySQL needed — uses JSON file storage)

2. **Open the website**
   ```
   http://localhost/Fun%20Food/
   ```
   or
   ```
   http://localhost/Fun Food/
   ```

3. **Admin Panel**
   ```
   http://localhost/Fun Food/admin/login.html
   ```
   - Username: `admin`
   - Password: `funfood@123`

4. **Ensure write permissions** for `data/` folder (usually automatic on XAMPP)

---

## 🌟 Features

### Customer Features
- 📱 Mobile-first responsive design
- 🌙 Dark mode toggle
- 🔍 Menu search with live filtering
- 🛒 Animated cart with real-time updates
- 💳 COD + UPI payment options
- 📦 Order tracking with animated progress
- 🎉 Order confirmation animation + confetti
- 🍃 Toast notifications
- 💫 Skeleton loading effects
- 🎟️ Coupon code system (FUNFOOD10, FIRST50, FUN20)

### Owner Features
- 🔐 Protected admin login
- 📊 Real-time dashboard (auto-refresh every 10s)
- 📋 View all orders with status
- ✅ Update order status with dropdown
- 💰 Today's revenue & order stats
- 🔔 New order notifications (browser + visual)
- 🔄 Live order polling

---

## 🎨 Color Theme

| Color | Hex | Usage |
|-------|-----|-------|
| Primary Red-Orange | `#FF4500` | Buttons, CTAs, accents |
| Dark Charcoal | `#2C1810` | Footer, admin panel |
| Fresh Green | `#22C55E` | Success, veg badge |
| Cream White | `#FFF8F0` | Background, cards |

---

## 📋 Menu Categories & Sample Prices

| Category | Items | Price Range |
|----------|-------|-------------|
| ☕ Tea | 5 items | ₹20–₹30 |
| ☕ Hot Coffee | 6 items | ₹50–₹110 |
| 🍜 Maggi | 5 items | ₹40–₹70 |
| 🥖 Garlic Bread | 4 items | ₹80–₹150 |
| 🥪 Sandwich | 5 items | ₹70–₹140 |
| 🍕 Pizza | 6 items | ₹150–₹350 |
| 🍚 Fried Rice | 5 items | ₹100–₹180 |
| 🍝 Pasta | 5 items | ₹120–₹190 |
| 🍔 Burger | 7 items | ₹100–₹250 |

---

## 💡 Customization Guide

### 1. Update Restaurant Info
Edit `js/menu-data.js` → `RESTAURANT_INFO` object:
```javascript
const RESTAURANT_INFO = {
  name: 'The Fun Food',
  address: 'Your actual address',
  phone: 'Your phone number',
  upiId: 'yourupi@bank',
  // ...
};
```

### 2. Add Your Logo
Replace `images/logo.png` with your burger-on-scooter logo.
Recommended size: 80×80px PNG with transparent background.

### 3. Update Menu Prices
Edit `js/menu-data.js` → each category's `items` array.
Change `price`, `name`, `desc` as needed.

### 4. Add Real Food Photos
In `js/app.js`, update `generateFoodCard()` to use `<img>` tags:
```javascript
// Replace the emoji div with:
`<img src="./images/food/${item.id}.jpg" alt="${item.name}" style="width:100%;height:100%;object-fit:cover">`
```

### 5. Change Admin Password
Edit `api/config.php`:
```php
define('ADMIN_USERNAME', 'your_username');
define('ADMIN_PASSWORD', 'your_secure_password');
```

### 6. Update Google Maps
Edit `contact.html` → replace the iframe `src` with your Google Maps embed URL.

---

## 🌐 Hosting Guide

### Option 1: Vercel (Frontend Only)
Since Vercel doesn't support PHP, you'd need to migrate the backend to:
- **Vercel Serverless Functions** (Node.js)
- Or use a separate PHP host for the API

### Option 2: Render.com (Full Stack PHP)
1. Push code to GitHub
2. Create new **Web Service** on Render
3. Set build command: `echo done`
4. Set start command: `php -S 0.0.0.0:$PORT -t .`
5. Add environment variable: `PORT=8080`

### Option 3: InfinityFree / 000webhost (Free PHP Hosting)
1. Create account at infinityfree.net
2. Upload files via File Manager or FTP
3. Website works as-is!

### Option 4: cPanel Shared Hosting
1. Upload files to `public_html/funfood/`
2. Ensure PHP 7.4+ is available
3. Set `data/` folder permissions to 755

---

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/place_order.php` | Create new order |
| GET | `/api/get_order.php?id=FFAB1234` | Get single order |
| GET | `/api/get_orders.php` | Get all orders (admin) |
| POST | `/api/update_order.php` | Update order status |
| GET | `/api/stats.php` | Get dashboard stats |
| POST | `/api/admin_login.php` | Admin authentication |

---

## 🎯 Order Flow

```
Customer browses menu
        ↓
Adds items to cart (localStorage)
        ↓
Fills delivery details + selects payment
        ↓
Clicks "Place Order"
        ↓
POST /api/place_order.php
        ↓
Order saved to data/orders.json
        ↓
Order ID generated (e.g. FFAB1234)
        ↓
Confirmation modal + confetti animation
        ↓
Redirect to tracking page
        ↓
GET /api/get_order.php?id=FFAB1234 (every 8 seconds)
        ↓
Admin updates status in dashboard
        ↓
Customer sees live status update
```

---

## 🛡️ Security Notes

1. **Change default admin password** before going live
2. The `data/orders.json` file should not be publicly accessible — add to `.htaccess`:
   ```apache
   <FilesMatch "\.json$">
       Require all denied
   </FilesMatch>
   ```
3. For production, use a proper database (MySQL/PostgreSQL)
4. Add rate limiting to the order API
5. Validate and sanitize all inputs (already done in PHP)

---

## 📞 Support

Built with ❤️ for The Fun Food Restaurant.

**Tech Stack:** HTML5 • CSS3 • Vanilla JavaScript • PHP 7.4+

---

*Fast • Fresh • Fun — The Fun Food*
