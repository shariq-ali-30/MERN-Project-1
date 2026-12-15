# DineFlow — Restaurant Ordering & Management

DineFlow is a single-restaurant MERN project with a Next.js customer website and an admin workspace.

## Project structure

- backend/ — Express 5, MongoDB/Mongoose, JWT authentication, role authorization, email OTP/password reset, food and category management, cart, orders, reservations and dashboard APIs.
- frontend/ — Next.js App Router, React, Tailwind CSS 4 and responsive light-theme storefront/admin experience.

## Run locally

### 1. Start the backend

From the backend directory, install dependencies, copy .env.example to .env, and configure MONGO_URI and JWT_SECRET. Email credentials are required for OTP and password-reset delivery.

If the database contains old food records from the original schema, back it up and run npm run migrate-legacy-data once.

Then run npm run dev. The API listens on port 5000 by default.

### 2. Start the frontend

In a second terminal, open the frontend directory, run npm install, copy .env.example to .env.local, and run npm run dev.

Open http://localhost:5173. The frontend defaults to http://localhost:5000/api. The backend example CORS setting already allows the frontend origin.

### 3. Create the first Admin

1. Sign up through the website.
2. Verify the email using the OTP sent to your inbox.
3. In backend/.env, set ADMIN_EMAIL to that account's email.
4. Run npm run promote-admin from the backend directory.
5. Sign in again and open /admin.

## Customer experience

Home, menu browsing/search, food details, table reservations, cart, checkout, account profile, order history and reservation history are included. Signup, email verification, login and password-reset pages are included.

## Admin workspace

The admin workspace includes dashboard statistics, food CRUD/archive, category CRUD/visibility, order status/payment, reservation management, user roles/deactivation and restaurant profile settings.

## Verification

In the frontend directory run npm run lint and npm run build. In the backend directory run npm test.

Checkout supports cash on delivery and cash at the restaurant. No online payment gateway or file-upload service is configured; menu item images are supplied as public image URLs.
