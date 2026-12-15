# DineFlow Frontend

A light, editorial-style restaurant website and management workspace built with Next.js App Router, React and Tailwind CSS 4. It connects to the Express API in ../backend.

## Run locally

1. Start MongoDB and the backend using the instructions in ../backend/README.md.
2. From this folder, install dependencies with npm install.
3. Copy .env.example to .env.local. The default API URL is http://localhost:5000/api.
4. Run npm run dev and open http://localhost:5173.

The dev server uses port 5173 to match the backend example's CLIENT_URL CORS setting. For a different frontend origin, add it to the comma-separated CLIENT_URL value in the backend .env.

## Main customer routes

- / — Restaurant homepage and menu highlights
- /menu and /menu/[id] — Menu, categories, search and item details
- /reserve — Authenticated table reservation
- /cart and /checkout — Cart management and cash/pickup checkout
- /signup, /verify-email, /login, /forgot-password, /reset-password/[token]
- /account, /account/orders, /account/reservations

## Admin workspace

Sign in with an admin account created using the backend's one-time promote-admin command. Then open /admin.

The workspace uses the protected backend APIs for dashboard statistics/sales, food CRUD and archiving, category CRUD and visibility, order progress/payment status, reservation confirmation/completion/cancellation, customer/staff roles and account deactivation, and the restaurant profile.

## Design and integration notes

- Responsive layouts for mobile, tablet and desktop; accessible labels, focus states, custom scrollbar, loading/error/empty states.
- Light palette with warm paper, olive, sage and muted clay tones; no gradients or glow effects.
- Images use Unsplash URLs as replaceable demo imagery. Replace them with each client's real food, staff and venue photographs before launch.
- Menu item images are supplied as public image URLs in the admin form; upload/storage integration can be added when a media provider is chosen.
- JWT is stored in browser local storage for this learning/demo project. For production, consider moving to secure httpOnly cookies plus CSRF protection and a stricter session strategy.
- No online payment integration is included; checkout uses the backend's cash-on-delivery or cash-at-restaurant methods.
