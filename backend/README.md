# DineFlow Backend

Node.js, Express 5 and MongoDB API for a single-restaurant ordering and management system. Uses ES modules.

## Setup
1. Install Node.js 20 or newer and MongoDB.
2. From this folder, run npm install.
3. Copy .env.example to .env and fill in MONGO_URI, JWT_SECRET, and email credentials.
4. If this database already contains records created by the earlier backend schema, back up the database and run npm run migrate-legacy-data once. It converts string category IDs and legacy availability values. If the database is new/empty, skip this step.
5. Run npm run dev.

The API starts only after MongoDB connects. Health check: GET /api/health.

## First admin account
1. Register a normal account with POST /api/auth/signup.
2. Set ADMIN_EMAIL to that account's email in .env.
3. Run npm run promote-admin.
4. Log in after email verification. Public admin signup is intentionally disabled.

## Authentication
Send Authorization: Bearer TOKEN for protected endpoints. New accounts must verify their email before login. Verification OTPs and password reset links expire in 10 minutes. Logging out increments the account token version and invalidates existing access tokens.

Roles:
- user: menu, profile, cart, own orders and reservations.
- staff: manage orders and reservations.
- admin: staff permissions plus users, roles, restaurant profile, categories, foods and dashboard.

## API reference
All routes below are prefixed with /api.

### Auth
| Method | Endpoint | Access |
| --- | --- | --- |
| POST | /auth/signup | Public |
| POST | /auth/login | Public |
| POST | /auth/verify-email | Public; sends OTP |
| POST | /auth/resend-verification | Public; resends OTP |
| POST | /auth/verify-otp | Public |
| POST | /auth/forgot-password | Public |
| POST | /auth/reset-password or /auth/reset-password/:token | Public |
| GET | /auth/me | Logged-in user |
| POST | /auth/logout | Logged-in user |

### Users
| Method | Endpoint | Access |
| --- | --- | --- |
| GET / PUT | /users/profile | Logged-in user |
| GET | /users | Admin |
| GET / PUT / DELETE | /users/:id | Admin (DELETE deactivates the account) |
| PATCH | /users/:id/role | Admin |

### Restaurant
| Method | Endpoint | Access |
| --- | --- | --- |
| GET | /restaurant | Public |
| POST / PUT | /restaurant | Admin |

### Categories and foods
| Method | Endpoint | Access |
| --- | --- | --- |
| GET | /categories and /categories/:id | Public (active only) |
| GET | /categories/admin/all | Admin (includes inactive) |
| POST / PUT / DELETE | /categories and /categories/:id | Admin |
| GET | /foods, /foods/search?q=..., /foods/category/:id, /foods/:id | Public (available only) |
| GET | /foods/admin/all | Admin (includes unavailable items) |
| POST / PUT / DELETE | /foods and /foods/:id | Admin (DELETE archives the food item) |

Food listing supports page, limit, category, featured=true and q. Page size is capped at 100.

### Cart
| Method | Endpoint | Access |
| --- | --- | --- |
| GET / DELETE | /cart | Logged-in user |
| POST | /cart with foodId and quantity | Logged-in user |
| PUT / DELETE | /cart/:itemId | Logged-in user |

PUT body includes quantity. Cart totals use current food prices from MongoDB.

### Orders
| Method | Endpoint | Access |
| --- | --- | --- |
| POST | /orders | Logged-in user |
| GET | /orders/my-orders | Logged-in user |
| GET | /orders/:id | Owner, staff or admin |
| GET | /orders | Staff or admin |
| PUT | /orders/:id/cancel | Owner, staff or admin |
| PUT | /orders/:id/status | Staff or admin |
| PUT | /orders/:id/payment | Admin |

Checkout body fields: fulfillmentMethod (delivery or pickup), deliveryAddress (required for delivery), contactPhone, customerNote and paymentMethod (cash_on_delivery or cash_at_restaurant). The backend reads prices from MongoDB, snapshots item names/prices and calculates totals server-side. No online payment gateway is configured.

Order status flow: pending to confirmed to preparing to ready to delivered. Pending and confirmed orders may be cancelled. Cancelled and delivered orders are terminal.

### Reservations
| Method | Endpoint | Access |
| --- | --- | --- |
| POST | /reservations | Logged-in user |
| GET | /reservations/my-reservations | Logged-in user |
| GET | /reservations/:id | Owner, staff or admin |
| GET | /reservations | Staff or admin |
| PUT | /reservations/:id/cancel | Owner, staff or admin |
| PUT | /reservations/:id/status | Staff or admin |

Reservation body fields: customerName, phone, guests, reservationDate (YYYY-MM-DD), reservationTime (24-hour HH:mm) and specialRequests. Reservations are limited to the next 90 days. A configurable per-slot reservation cap is applied using MAX_RESERVATIONS_PER_SLOT (default 10), and duplicate active reservations by one account are blocked.

### Dashboard
Admin only:
- GET /dashboard/stats
- GET /dashboard/recent-orders?limit=10
- GET /dashboard/top-foods?limit=5
- GET /dashboard/sales?days=7

Revenue includes paid, non-cancelled orders only.

## Tests
Run npm test. The Node test suite covers shared domain helpers and order/reservation validation helpers. A disposable MongoDB and test email account are required for live integration checks; unit tests do not send email.
