# CraveDash — Food Delivery Platform Frontend

A complete, multi-vendor React.js + Vite + Tailwind CSS frontend for a Swiggy/Zomato-style food delivery platform featuring **four independent role-based panels** (Customer, Restaurant Partner, Delivery Partner, and Super Admin) plus a public website.

## Tech Stack

- **Framework:** React 19 + Vite (JavaScript)
- **Styling:** Tailwind CSS v4
- **Routing:** React Router DOM v7 (with `ProtectedRoute` and `RoleBasedRoute`)
- **State Management:** Redux Toolkit + React Redux + React Context (`SocketContext`)
- **Forms & Validation:** React Hook Form + Yup
- **HTTP & Real-Time:** Axios (JWT Bearer + refresh token interceptor) & WebSockets (Django Channels)
- **Charts & UI:** Recharts, Lucide React, React Hot Toast

## Project Structure

```text
frontend/
├── index.html
├── package.json
├── vite.config.js
├── .env.example
└── src/
    ├── assets/
    ├── components/common/      # Reusable UI kit (Cards, DataTable, Modals, Header, Footer, Sidebar, Navbar)
    ├── context/                # SocketContext for Django Channels WebSockets
    ├── hooks/                  # useAuth, useDebounce
    ├── layouts/                # PublicLayout, CustomerLayout, RestaurantLayout, DeliveryLayout, AdminLayout
    ├── pages/
    │   ├── public/             # Home, About, Contact, Restaurants, Details, Auth, Policies, Errors
    │   ├── customer/           # Dashboard, Menu, Cart, Checkout, Payment, Orders, Live Tracking, Profile
    │   ├── restaurant/         # Register, Dashboard, Profile, Foods CRUD, Categories, Orders, Earnings
    │   ├── delivery/           # Register, Dashboard, Available, Assigned, Delivery Flow, OTP, Map, Earnings
    │   └── admin/              # Dashboard, Customers, Restaurants, Delivery, Orders, Finance, Settings
    ├── redux/                  # store.js + authSlice, cartSlice, locationSlice, notificationSlice
    ├── routes/                 # AppRoutes.jsx, ProtectedRoute.jsx, RoleBasedRoute.jsx
    ├── services/               # Axios API services + isolated mock/ fallback for standalone UI testing
    ├── styles/                 # Tailwind CSS v4 configuration
    ├── utils/                  # constants, formatters, tokenStorage
    └── validations/            # Yup schemas
```

## Setup & Running Locally

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Key variables:
   - `VITE_API_BASE_URL=http://localhost:8000/api/v1`
   - `VITE_WS_BASE_URL=ws://localhost:8000/ws`
   - `VITE_USE_MOCK_API=false` (set to `true` only if testing the UI standalone without a running Django backend)
   - `VITE_RAZORPAY_KEY_ID=...`
   - `VITE_GOOGLE_MAPS_API_KEY=...`

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

5. **Run automated tests:**
   ```bash
   npm test          # Vitest + React Testing Library unit/component suite
   npm run test:e2e  # Playwright browser E2E & responsive suite (requires backend + frontend running)
   ```

## Role Login Routes

- **Customer:** `/login` → redirects to `/customer/dashboard`
- **Restaurant Partner:** `/restaurant/login` → redirects to `/restaurant/dashboard`
- **Delivery Partner:** `/delivery/login` → redirects to `/delivery/dashboard`
- **Admin:** `/admin/login` → redirects to `/admin/dashboard`

## Completed vs Pending Backend Wiring

- **Completed in Frontend:**
  - All Public pages, Customer Panel (18 views), Restaurant Panel (15 views), Delivery Partner Panel (14 views), and Admin Panel (22 views)
  - JWT access + refresh token flow, RBAC route guards, and error pages (`/unauthorized`, `/forbidden`, `404`)
  - Reusable DataTables, Cart + Coupon UI, 8-stage Live Order Tracking UI, Recharts analytics dashboards, Form validations, and Responsive layouts
- **Requires Running Django Backend (`/api/v1/` & `/ws/`):**
  - Live MySQL persistence across all endpoints
  - Server-side price/tax/coupon validation at `/orders/checkout/`
  - Razorpay server order creation + cryptographic signature verification (`/payments/razorpay/*`)
  - Live WebSocket order status and GPS location broadcasts via Django Channels
