# CraveDash — Complete QA & Testing Report

**Date:** 2026-12-20  
**Scope:** Full-stack React + Vite frontend (`frontend/`) and Django REST Framework + Channels backend (`backend/`) covering Public Website, Customer Panel, Restaurant Panel, Delivery Partner Panel, and Admin Panel.

---

## 1. Project Inspection Results
- Verified modular `frontend/src/` structure (`assets`, `components/common`, `context`, `hooks`, `layouts`, `pages/{public,customer,restaurant,delivery,admin}`, `redux`, `routes`, `services`, `styles`, `tests`, `e2e`, `utils`, `validations`).
- Verified modular `backend/` structure (`config/settings/{base,development,production}`, `common/`, and 14 Django apps under `apps/`: `accounts`, `customers`, `restaurants`, `foods`, `carts`, `orders`, `deliveries`, `payments`, `coupons`, `reviews`, `notifications`, `support`, `analytics`, `settlements`).
- Identified and resolved 8 real integration, validation, security, and UI bugs during inspection and test execution (detailed in Sections 18–19).

## 2. Environment Verification
- **Node.js / npm:** `v24.19.0` / `11.17.0`. Vite production build (`vite build`) succeeded in `1.96s` (`3019` modules).
- **Python / Django:** `Python 3.11.9`, `Django 5.1.15`, `DRF 3.17.2`, `Channels 4.3.2`, `Daphne 4.2.3`, `mysqlclient 2.3.2`. `manage.py check` passed with `0` issues.
- **MySQL 8+:** Local Windows service `MySQL80` is `Running`. However, `backend/.env` still contains the placeholder `DB_PASSWORD=your_mysql_password`, resulting in `MySQLdb.OperationalError (1045, Access denied for user 'root'@'localhost')`. All 46 Django migrations and automated backend/E2E test suites were therefore executed against isolated SQLite test databases rather than the live MySQL instance.

## 3. Frontend Test Results (Vitest + React Testing Library + Playwright)
- **Unit & Component Suite (`npm test`):**
  - `src/tests/api_and_checkout.test.jsx`: **3 passed** (Axios `{ success, data }` unwrapping, `ErrorBoundary`, `CheckoutPage` rendering).
  - `src/tests/components.test.jsx`: **4 passed** (`RestaurantCard`, `FoodCard`, `DataTable` search/filter, Redux single-restaurant cart & `CartPage`).
  - `src/tests/routing_auth.test.jsx`: **5 passed** (role normalization, unauthenticated redirect, 403 Forbidden for customer on admin route, allowed customer route, login Yup validation).
  - **Total Vitest:** `12 passed, 0 failed, 0 skipped`.
- **Browser E2E & Responsive Suite (Playwright Chromium):**
  - Tested across `1920px`, `1366px`, `768px`, `430px`, and `375px` viewports: **0 horizontal overflow**, **0 console/page errors**.
  - Full-stack browser flow (register → login → dashboard → restaurant → dish → cart → coupon `E2E50` → checkout → add address → COD payment confirmation → `/admin/dashboard` blocked with `Access Forbidden`): **2 passed, 0 failed** (`21.0s`).
  - **Browser Compatibility Note:** Verified in Playwright Chromium; Microsoft Edge and Firefox runs were not executed.

## 4. Backend Test Results (Pytest + Django TestCase + Coverage)
- **Command:** `coverage run --source=apps,common -m pytest -v`
- **Result:** **16 passed, 0 failed, 0 skipped** in `41.89s`.
- **Statement Coverage:** **80%** overall (`3065` statements, `620` missed across `apps/` and `common/`).

## 5. API Test Results
- Verified `GET`, `POST`, `PATCH`, `DELETE` endpoints across `/api/v1/{auth,customers,restaurants,foods,cart,orders,delivery,payments,coupons,reviews,notifications,public,admin}/`.
- Verified `drf-spectacular` OpenAPI schema (`/api/schema/`) and Swagger UI (`/api/docs/`) return HTTP `200 OK`.
- Verified invalid inputs return standardized `{ "success": false, "message": "...", "errors": ... }` responses with `400`/`401`/`403`/`404` status codes.

## 6. Database Test Results
- Verified all 46 migrations apply cleanly in sequence without dependency cycles (`OK` on isolated SQLite test DB).
- Verified `transaction.atomic()` rollback protection, `select_for_update()` row locking on delivery assignment acceptance and order status transitions, unique constraints (`email`, `order_number`, `idempotency_key`, `gateway_reference`), and historical `unit_price` snapshots on `OrderItem`.
- **Gap:** Execution directly against MySQL 8+ (`food_delivery_db`) remains pending until `DB_PASSWORD` is configured in `backend/.env`.

## 7. Authentication Test Results
- Verified customer, restaurant partner, and delivery partner registration, duplicate email rejection (`400`), duplicate phone rejection (`400`), valid/invalid login (`200`/`401`), JWT issuance/refresh, and password hash non-exposure.

## 8. Role Permission Test Results
- Verified customer blocked from `/api/v1/admin/dashboard/` (`403`) and `/admin/dashboard` UI (`Access Forbidden`).
- Verified unauthenticated requests blocked from protected backend APIs (`401`) and frontend routes (redirect to login).
- Verified restaurant-to-restaurant, customer-to-customer, and partner-to-partner object-level isolation (`403`/`404`).

## 9. Customer Panel Results
- Verified registration, login, address creation (`pincode` validated), restaurant/food browsing, single-restaurant cart rule, coupon validation, backend-recalculated checkout totals, COD order confirmation, cancellation policy (`PENDING` allowed, `PREPARING`/`READY` blocked), and delivered-order review eligibility + duplicate prevention.

## 10. Restaurant Panel Results
- Verified registration, pending approval status, admin approval workflow, controlled order transitions (`PENDING → CONFIRMED → PREPARING → READY_FOR_PICKUP`), rejection of invalid transitions (`PENDING → READY_FOR_PICKUP` returns `400`), and order rejection (`REJECTED`) preventing subsequent kitchen updates.

## 11. Delivery Panel Results
- Verified partner registration, verification gating, `OFFERED → ACCEPTED → PICKED_UP → OUT_FOR_DELIVERY → COMPLETED`, atomic concurrency lock preventing two riders accepting the same order, rejection triggering auto-reassignment to another eligible online partner, and OTP verification (`000000` rejected with `400`, valid OTP completes delivery).

## 12. Admin Panel Results
- Verified customer/restaurant/delivery partner listing & approval endpoints, coupon creation, and `/api/v1/admin/dashboard/` reflecting real completed order count and revenue.

## 13. Payment Test Results
- Verified Razorpay HMAC-SHA256 signature validation (`verify_razorpay_payment`) rejects forged signatures (`400`) and marks valid signatures `SUCCESS`.
- Verified Razorpay webhook HMAC verification rejects invalid `X-Razorpay-Signature` and deduplicates repeated webhook events via `gateway_reference` (`PaymentTransaction` count stays `1`).
- **Gap:** Live Razorpay test-mode gateway checkout popup (`RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`) requires sandbox API keys in `.env`.

## 14. WebSocket Test Results
- Verified via `channels.testing.WebsocketCommunicator` (`tests/test_qa_websockets.py`):
  - Unauthenticated `/ws/notifications/customer/` rejected (`4001`).
  - Customer JWT connecting to `/ws/notifications/admin/` rejected (`4003`).
  - Customer 2 connecting to Customer 1's `/ws/orders/<id>/track/` rejected (`4003`).
  - Customer 1 connects cleanly to own `/ws/notifications/customer/` and `/ws/orders/<id>/track/`.

## 15. Security Test Results (OWASP Checks)
- Verified ORM parameterization safely handles SQL injection strings in search (`/?search=' OR 1=1 --` returns `200`).
- Verified IDOR protection across orders, addresses, food items, and delivery assignments.
- Verified `validate_image_file` rejects unsafe extensions (`.exe`).
- Verified no passwords or secret keys appear in API responses or frontend source.
- Verified DRF `AnonRateThrottle` (`60/minute`) returns `429 Too Many Requests` under single-IP bursts.

## 16. Performance & Load Test Results (Locust)
Executed against local single-process Daphne ASGI server + isolated SQLite test DB (`locustfile.py` hitting `/restaurants/`, `/foods/`, `/foods/search/`, `/foods/categories/`, `/coupons/active/`):
- **Default Throttle Check (`60/minute`):** Confirmed active `429` throttling under burst load.
- **Latency & Throughput Run (throttle raised to `10000/minute` in isolated test settings):**
  - **10 concurrent users:** `100` requests | `0` failures (`0.0%`) | Avg `67.7 ms` | P95 `420 ms` | `18.71` RPS
  - **50 concurrent users:** `297` requests | `0` failures (`0.0%`) | Avg `322.7 ms` | P95 `560 ms` | `56.03` RPS
  - **100 concurrent users:** `320` requests | `0` failures (`0.0%`) | Avg `872.9 ms` | P95 `1400 ms` | `61.93` RPS
- Added `select_related('owner')` and `prefetch_related('cuisines')` to `PublicRestaurantListView` and `select_related('restaurant', 'category')` to `PublicFoodListView` / `PublicFoodDetailView`.

## 17. End-to-End Workflow Results
- **Scenario 1 (Successful Order + Commission/Settlement + Review + Admin Metrics):** Passed.
- **Scenario 2 (Restaurant Rejection):** Passed.
- **Scenario 3 (Payment Failure / Webhook Security & Idempotency):** Passed.
- **Scenario 4 (Delivery Partner Rejection → Auto Reassignment):** Passed.
- **Scenario 5 (Customer Cancellation Policy):** Passed.
- **Scenario 6 (Checkout Retry Idempotency):** Passed.

## 18. Bugs Discovered & 19. Bugs Fixed
| # | Severity | Module | Root Cause & Fix | Retest Status |
|---|----------|--------|------------------|---------------|
| 1 | **CRITICAL** | `frontend/src/services/api.js` | Axios did not unwrap `{ success, message, data }` envelope or refresh token payload; added response unwrapping interceptor. | Fixed & Verified (Vitest + Playwright) |
| 2 | **CRITICAL** | `frontend/src/utils/constants.js`, `storage.js`, `authSlice.js` | Backend uppercase roles (`CUSTOMER`, `DELIVERY_PARTNER`) failed frontend `RoleBasedRoute` lowercase checks; added `normalizeRole()`. | Fixed & Verified (Vitest + Playwright) |
| 3 | **HIGH** | `frontend` constants, `OrderDetailsPage.jsx`, `ManageOrdersPage.jsx` | Frontend checked `ORDER_PLACED`/`RESTAURANT_ACCEPTED` while backend returned `PENDING`/`CONFIRMED`; unified support for both. | Fixed & Verified |
| 4 | **HIGH** | `backend/common/validators.py`, `accounts/restaurants/deliveries/customers` serializers | Missing duplicate phone registration check and 6-digit pincode validation; added shared validators. | Fixed & Verified (Pytest) |
| 5 | **HIGH** | `backend/apps/notifications/consumers.py` | `RoleNotificationConsumer` did not reject connections whose URL `<role>` mismatched `user.role`; enforced `4003` close. | Fixed & Verified (Pytest WS) |
| 6 | **HIGH** | `backend/apps/foods/views.py` | `PublicFoodDetailView` exposed dishes from unapproved restaurants; restricted to approved+active unless owner/admin. | Fixed & Verified (Pytest) |
| 7 | **HIGH** | `backend/apps/deliveries/views.py` | `DeliveryStepActionView` returned `400` instead of `404` on another partner's assignment ID; added `get_object_or_404`. | Fixed & Verified (Pytest) |
| 8 | **MEDIUM** | `frontend/src/App.jsx`, `HomePage.jsx`, `CustomerDashboardPage.jsx` | Missing React `ErrorBoundary` and empty `cat.image` (`src=""`) console warnings; added `ErrorBoundary` and fallback image URLs. | Fixed & Verified (Vitest + Playwright) |

## 20. Remaining Known Issues / Pre-Release Gates
1. **MySQL 8+ Live Verification Pending:** `backend/.env` requires the real `DB_PASSWORD` and creation of `food_delivery_db` before running `manage.py migrate` and verifying against MySQL 8+.
2. **Razorpay Sandbox Keys Pending:** `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` are currently empty in `.env`; live Razorpay checkout popup was not executed.
3. **Browser Coverage:** Playwright tests executed on Chromium; Firefox and Microsoft Edge were not run.
4. **Environment Note:** `backend/.env` contains a user-added `STRIPE_PAYYMENT` line that is unused by the Razorpay payment service; clean or rotate before deployment.

## 21. Final Test Summary
- **Backend Automated Tests (Pytest):** `16` total | `16` passed | `0` failed | `0` skipped | `80%` statement coverage
- **Frontend Unit/Component Tests (Vitest):** `12` total | `12` passed | `0` failed | `0` skipped
- **Browser E2E Tests (Playwright Chromium):** `2` total | `2` passed | `0` failed
- **Bugs Fixed:** `2` Critical, `5` High, `1` Medium, `0` Low (`8` total fixed & retested)
- **Production Readiness Gate:** **NOT YET READY FOR PRODUCTION** until MySQL 8+ `food_delivery_db` migration/testing, Razorpay test-mode keys, and multi-browser verification are completed.
