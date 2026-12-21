# CraveDash Backend — Django REST Framework + MySQL 8+ + Channels

Centralized multi-vendor backend serving all four panels (**Customer**, **Restaurant Partner**, **Delivery Partner**, **Super Admin**) over versioned REST APIs (`/api/v1/`) and authenticated WebSockets (`/ws/`).

## Tech Stack

- **Framework:** Python 3.11+, Django 5.1, Django REST Framework
- **Database:** MySQL 8+ (`food_delivery_db`, `mysqlclient`)
- **Auth:** SimpleJWT (access + refresh rotation + blacklist) & custom `User` model (`CUSTOMER`, `RESTAURANT`, `DELIVERY_PARTNER`, `ADMIN`)
- **Real-Time:** Django Channels + Daphne + ASGI (Redis channel layer in production, in-memory option for local dev)
- **Payments & Media:** Razorpay Python SDK (server-side HMAC signature & webhook verification), Cloudinary SDK
- **API Docs:** `drf-spectacular` (`/api/docs/` Swagger UI, `/api/schema/` OpenAPI 3 schema)

## Setup Instructions

1. **Create and activate virtual environment:**
   ```bash
   cd backend
   python -m venv .venv
   .\.venv\Scripts\activate      # Windows
   pip install -r requirements.txt
   ```

2. **Create MySQL 8+ database:**
   ```sql
   CREATE DATABASE food_delivery_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your MySQL credentials (`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`), `SECRET_KEY`, Razorpay keys, and Cloudinary keys.

4. **Run migrations & create superuser:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   python manage.py createsuperuser
   ```

5. **Run ASGI server (REST + WebSockets):**
   ```bash
   daphne -b 0.0.0.0 -p 8000 config.asgi:application
   ```
   Or standard dev server:
   ```bash
   python manage.py runserver
   ```

6. **Run automated tests & load tests:**
   ```bash
   python manage.py test
   pytest -v
   coverage run --source=apps,common -m pytest -v
   coverage report
   locust -f locustfile.py --host http://127.0.0.1:8000
   ```

## API & WebSocket Endpoints

- **Swagger Docs:** `GET /api/docs/`
- **OpenAPI Schema:** `GET /api/schema/`
- **REST Base:** `/api/v1/{auth,customers,restaurants,foods,cart,orders,delivery,payments,coupons,reviews,notifications,public,admin}/`
- **WebSockets:**
  - `ws://localhost:8000/ws/notifications/<role>/?token=<access_jwt>`
  - `ws://localhost:8000/ws/orders/<order_id>/track/?token=<access_jwt>`

## Frontend Integration Note

When connecting the React frontend (`frontend/`), ensure `VITE_USE_MOCK_API=false` in `frontend/.env`. Note that the backend wraps responses in `{ "success": true, "message": "...", "data": ... }` per the standardized response specification.
