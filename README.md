# NexusBoard v2 — Dashboard Builder with Auth
## Complete Setup Guide

---
# Demo Video
[Watch Demo](https://drive.google.com/file/d/1pVeF5LuK1wN-urXrZzIlAvliw3DYLLYX/view?usp=sharing)

---

## 📁 Project Structure

```
nexusboard/
├── backend/                          ← Spring Boot (Java 17)
│   ├── pom.xml
│   └── src/main/java/com/dashboard/
│       ├── NexusBoardApplication.java
│       ├── config/SecurityConfig.java
│       ├── controller/
│       │   ├── AuthController.java
│       │   ├── OrderController.java
│       │   └── DashboardController.java
│       ├── dto/AuthDTO.java
│       ├── model/  User, Order, Widget, DashboardLayout
│       ├── repository/  (4 repositories)
│       ├── security/  JwtUtil, JwtAuthFilter
│       └── service/  AuthService, OrderService, DashboardService
├── frontend/
│   ├── auth.html           ← Login / Register page
│   ├── index.html          ← Main dashboard app
│   ├── css/
│   │   ├── auth.css        ← Auth page styles
│   │   ├── main.css        ← Global theme + layout
│   │   ├── sidebar.css     ← Left nav styles
│   │   └── components.css  ← Modals + toasts
│   └── js/
│       ├── auth.js         ← Login/Register logic
│       ├── app.js          ← Nav, admin, analytics, init
│       ├── services/api.js ← All JWT API calls
│       ├── components/     charts, modal, table, toast
│       └── pages/          orders, dashboard, configure
└── database/
    └── schema.sql          ← Tables + seed data + admin user
```

---

## ✅ Prerequisites

| Tool       | Version | Download |
|-----------|---------|---------|
| Java JDK  | 17+     | https://adoptium.net |
| Maven     | 3.8+    | https://maven.apache.org |
| MySQL     | 8.0+    | https://dev.mysql.com |
| VS Code   | Latest  | https://code.visualstudio.com |

**VS Code Extensions:**
- Spring Boot Extension Pack
- Live Server
- MySQL (by cweijan)

---

## 🗄️ Step 1 — Database Setup

```bash
mysql -u root -p < database/schema.sql
```

Or run manually in MySQL Workbench:
```sql
source /path/to/nexusboard/database/schema.sql;
```

This creates:
- `nexusboard_db` database
- 4 tables: `users`, `customer_orders`, `dashboard_layouts`, `widgets`
- Default admin account + 10 sample orders

---

## ⚙️ Step 2 — Configure Backend

Edit `backend/src/main/resources/application.properties`:

```properties
spring.datasource.username=root       # ← Your MySQL username
spring.datasource.password=root       # ← Your MySQL password
```

---

## 🚀 Step 3 — Run Backend

```bash
cd backend
mvn spring-boot:run
```

✅ API running at: **http://localhost:8080**

Test:
```bash
curl http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@nexus.com","password":"Admin@123"}'
```

---

## 🌐 Step 4 — Run Frontend

In VS Code, right-click `frontend/index.html` → **Open with Live Server**

Or:
```bash
cd frontend
python -m http.server 5500
# Open: http://localhost:5500/auth.html
```

---

## 🔐 User Roles & Permissions

| Feature                   | Admin | User |
|--------------------------|-------|------|
| View dashboard            | ✅    | ✅   |
| Place new orders          | ✅    | ✅   |
| View own orders           | ✅    | ✅   |
| View ALL orders           | ✅    | ❌   |
| Edit / delete orders      | ✅    | ❌   |
| Confirm / update status   | ✅    | ❌   |
| Configure dashboard       | ✅    | ❌   |
| Add / remove widgets      | ✅    | ❌   |
| Admin panel               | ✅    | ❌   |
| User management           | ✅    | ❌   |
| Analytics page            | ✅    | ❌   |

---

## 👤 Default Accounts

| Role  | Email             | Password  |
|-------|-------------------|-----------|
| Admin | admin@nexus.com   | Admin@123 |
| User  | Register via form | (custom)  |

---

## 📡 API Reference

### Auth (Public)
| Method | Endpoint             | Description        |
|--------|----------------------|--------------------|
| POST   | /api/auth/register   | Register new user  |
| POST   | /api/auth/login      | Login, get JWT     |

### Auth (Admin only)
| Method | Endpoint                    | Description         |
|--------|-----------------------------|---------------------|
| GET    | /api/auth/users             | List all users      |
| PUT    | /api/auth/users/{id}/promote| Make user admin     |
| PUT    | /api/auth/users/{id}/demote | Remove admin role   |
| PUT    | /api/auth/users/{id}/toggle | Enable/disable user |
| DELETE | /api/auth/users/{id}        | Delete user         |

### Orders
| Method | Endpoint                    | Description         | Auth |
|--------|-----------------------------|---------------------|------|
| GET    | /api/orders                 | List orders         | Any  |
| POST   | /api/orders                 | Create order        | Any  |
| PUT    | /api/orders/{id}            | Update order        | Admin|
| PATCH  | /api/orders/{id}/status     | Update status only  | Admin|
| DELETE | /api/orders/{id}            | Delete order        | Admin|
| GET    | /api/orders/analytics/by-product | Revenue by product | Admin|
| GET    | /api/orders/analytics/by-status  | Count by status    | Admin|
| GET    | /api/orders/analytics/by-creator | Count by creator   | Admin|

### Dashboard (Admin only)
| Method | Endpoint              | Description     |
|--------|-----------------------|-----------------|
| POST   | /api/dashboard/layout | Save layout     |
| GET    | /api/dashboard/layout | Get layout      |
| GET    | /api/widgets          | List widgets    |
| POST   | /api/widgets          | Create widget   |
| PUT    | /api/widgets/{id}     | Update widget   |
| DELETE | /api/widgets/{id}     | Delete widget   |

---

## 🎨 Features

### Auth Page (`auth.html`)
- Animated orb background + particle canvas
- Tabbed Login / Register form
- JWT stored in localStorage
- Auto-redirect if already logged in
- Dark / Light theme toggle

### Dashboard (User + Admin)
- Live KPI cards: Total Orders, Revenue, Pending, Completed
- Date filter: All / Today / 7 / 30 / 90 Days
- Custom widget grid (admin-configured)
- Widget types: KPI, Bar, Line, Pie, Area, Table

### Orders Page
- **Users:** See own orders only + place new orders
- **Admins:** See ALL orders, edit, delete, change status
- Pagination, search, sort, status filter
- One-click status update modal (admin)

### Configure Dashboard (Admin only)
- Drag widgets from palette onto GridStack canvas
- Configure each widget: metric, chart type, color, columns
- Save layout to MySQL

### Admin Panel (Admin only)
- All orders table with status update + edit + delete
- User management: promote/demote, enable/disable, delete
- Live stats: total orders, users, widgets, API status

### Analytics (Admin only)
- Revenue by Product (Bar Chart)
- Orders by Status (Pie Chart)
- Orders by Creator (Bar Chart)

---

## ⚠️ Troubleshooting

**401 Unauthorized:** Token expired — re-login at auth.html

**CORS Error:** Ensure backend is running on port 8080

**DB Connection Refused:** Check MySQL is running, verify credentials

**Password for default admin:**
The BCrypt hash in schema.sql decodes to `Admin@123`
If it doesn't work, register a new account and promote via DB:
```sql
UPDATE users SET role='ROLE_ADMIN' WHERE email='your@email.com';
```
