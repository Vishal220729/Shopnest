# SHOPNEST — Multi-Vendor E-Commerce & Food Ordering Platform

A full-stack, responsive, database-driven platform combining an **E-Commerce Store** and **Online Restaurant Food Ordering** built with **React (Vite + Tailwind CSS + Axios)**, **Django 5 REST Framework (JWT)**, and **MySQL / MariaDB**.

## Key Features
- **3 User Roles:** `Customer`, `Administrator`, and `Restaurant Manager` (strict backend permission checks)
- **JWT Authentication:** Access + Refresh tokens via `djangorestframework-simplejwt` with automatic Axios token refresh interceptor
- **Unified Storefront + 42 Real Restaurants:** Preserves all **42 restaurants** across Chennai, Madurai, Coimbatore, Bengaluru, Erode, Villupuram, Thoothukudi, Salem, Trichy, Tirunelveli, Karaikudi, Thanjavur, Kumbakonam & Nagercoil with **171 dishes** and **real local storefront photos**
- **Separated Cart & Orders:** Cart groups **Shop Products** separately from each **Restaurant**, creating **separate MySQL orders** per restaurant inside a database transaction (`idempotency_key` prevents duplicates)
- **Offline Payments Only:** Cash on Delivery, Pay Later & Pay at Pickup (zero online payment gateway)
- **Full Admin Dashboard (`/admin`) & Django Admin:** KPI overview, Low Stock Alerts, Order Status Summary, Recent Registrations, Contact Messages, User Activation/Roles, and Add/Edit/Delete CRUD with **Image File Upload** (`JPG/PNG/WEBP`, max 5 MB)
- **Restaurant Manager Portal (`/manager`):** Manage assigned restaurant settings, opening hours, menu items, and incoming restaurant orders

## Demo Credentials
| Role | Username / Email | Password | Portal |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin` / `admin@shopnest.local` | `Admin@123` | `/admin` & Django Admin |
| **Restaurant Manager** | `manager` / `manager@shopnest.local` | `Manager@123` | `/manager` (`Dindigul Thalappakatti`) |
| **Customer** | `vishal` / `vishal@shopnest.local` | `Demo@123` | Storefront, Cart, Checkout, Orders, Profile |

## Live URLs
- **Frontend:** http://localhost:5173
- **Admin Dashboard (React):** http://localhost:5173/admin
- **Restaurant Manager Portal:** http://localhost:5173/manager
- **Django Admin:** http://127.0.0.1:8000/admin/
- **API Health:** http://127.0.0.1:8000/api/health/

## Local Setup

### 1. MySQL Database
Start MySQL / MariaDB (e.g. XAMPP) on port `3306` and create database:
```sql
CREATE DATABASE popcart_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend (Django)
```powershell
cd backend
.\venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py seed
python manage.py seed_tn_restaurants
python manage.py seed_tn_more
python manage.py seed_tn_cities
python manage.py update_shop_images
python manage.py runserver 127.0.0.1:8000
```

### 3. Frontend (React + Vite)
```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

## Key API Endpoints
- **Auth:** `POST /api/auth/register/`, `POST /api/auth/login/`, `POST /api/auth/token/refresh/`, `GET|PATCH /api/auth/me/`, `POST /api/auth/change-password/`
- **Addresses:** `GET|POST /api/addresses/`, `PATCH|DELETE /api/addresses/<id>/`
- **Catalog:** `GET /api/home/`, `GET /api/categories/`, `GET /api/products/?paginate=true&category=&min_price=&max_price=&sort=&search=&page=`, `GET /api/products/<id>/`
- **Restaurants:** `GET /api/restaurants/?city=&cuisine=&search=`, `GET /api/restaurants/<id>/?veg=&search=`, `GET /api/menu-items/`
- **Cart & Orders:** `GET|POST|DELETE /api/cart/`, `PATCH|DELETE /api/cart/<id>/`, `GET|POST /api/orders/`, `POST /api/orders/<id>/cancel/`
- **Engagement:** `POST /api/newsletter/`, `POST /api/contact/`
- **Manager:** `GET|PATCH /api/manager/restaurant/`, `GET|POST /api/manager/menu-items/`, `PATCH|DELETE /api/manager/menu-items/<id>/`, `GET /api/manager/orders/`, `PATCH /api/manager/orders/<id>/status/`
- **Admin:** `GET /api/admin/stats/`, `GET /api/admin/users/`, `PATCH /api/admin/users/<id>/`, `GET /api/admin/messages/`, plus ViewSets for `categories`, `products`, `restaurants`, `menu-items`, `orders`

## Note on Folder Layout
The project preserves the existing working `backend/store/` app and database (`popcart_db`) so all 42 restaurants, 171 dishes, 13 products, and uploaded user data remain intact without destructive migrations.
