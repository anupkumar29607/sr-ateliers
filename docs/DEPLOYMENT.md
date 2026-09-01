# SR Ateliers deployment checklist

## What is now production-ready
- Customer signup/login validates credentials against PostgreSQL with bcrypt password hashes.
- Admin login is role-protected on the backend.
- JWT authentication is used for API requests; invalid/expired sessions are cleared automatically.
- Public API has Helmet security headers, CORS allowlisting and rate limiting.
- Orders are created on the backend, and prices are read from the database instead of trusted from the browser.
- Stock is checked and decremented transactionally when an order is created.
- Checkout generates a WhatsApp confirmation link containing the order ID, customer details, items and server-calculated total.
- Razorpay has been removed from the active checkout flow.

## 1. PostgreSQL
Create a production PostgreSQL database (Neon, Supabase, Render PostgreSQL, Railway, etc.).

Set:
```env
DATABASE_URL="postgresql://..."
```

Then run once from the project root:
```bash
npm run db:push
npm run db:seed
```

## 2. Admin account
Set these backend environment variables before seeding:
```env
ADMIN_EMAIL="sratliers@gmail.com"
ADMIN_PASSWORD="use-a-unique-12+-character-password"
```

The seed script creates/updates this account as `ADMIN` and hashes the password with bcrypt. Never commit the real password.

## 3. WhatsApp checkout
Set the store WhatsApp number in international format without `+` or spaces:
```env
WHATSAPP_NUMBER="919905844794"
```

The customer is sent to WhatsApp after the order is created. The current flow intentionally does **not** mark an order as paid automatically: payment confirmation must happen through the payment method the store agrees to use in WhatsApp. If the business later provides a UPI ID or payment-link provider, that can be added to the WhatsApp message safely.

## 4. Backend on Render
Use the included `render.yaml` or create a Node web service with:
- Root directory: `backend`
- Build command: `npm install && npx prisma generate`
- Start command: `npm start`

Set:
```env
DATABASE_URL=...
JWT_SECRET=long-random-secret-at-least-32-characters
FRONTEND_URL=https://YOUR-VERCEL-DOMAIN
WHATSAPP_NUMBER=919905844794
ADMIN_EMAIL=sratliers@gmail.com
ADMIN_PASSWORD=your-real-admin-password
NODE_ENV=production
```

Run database push/seed against the production database once before accepting orders.

## 5. Frontend on Vercel
Deploy the `frontend` directory.

Set:
```env
VITE_API_URL=https://YOUR-RENDER-API-DOMAIN
```

Build command:
```bash
npm run build
```

The included `frontend/vercel.json` keeps React Router routes working on refresh.

## 6. Local test
From the project root:
```bash
npm install
cp backend/.env.example backend/.env
# edit backend/.env
npm run db:push
npm run db:seed
npm run dev
```

Open:
- Store: http://localhost:5173
- Customer login: http://localhost:5173/login
- Admin login: http://localhost:5173/admin/login
- API health: http://localhost:5000/api/health

## 7. Final launch QA
1. Register customer A with password A.
2. Log out.
3. Try customer A email with password B — it must fail.
4. Log in with password A — it must succeed.
5. Log out and confirm protected account/checkout pages redirect to login.
6. Log in through `/admin/login` using the production admin credentials.
7. Confirm a normal customer cannot open `/admin`.
8. Add a product to cart and confirm server-calculated totals.
9. Place a WhatsApp order and confirm the order appears in the admin dashboard.
10. Confirm stock decreases exactly once.
11. Confirm a second order cannot buy more stock than is available.
12. Test the production domain on mobile and desktop.

## Important before public launch
- Replace all provisional product names, descriptions, prices, stock and size data with confirmed business data.
- Confirm the business owns/has permission to use every product image/design.
- Add real Privacy Policy, Terms, Shipping, Returns and Refund pages.
- Add a real business support email/phone.
- Use a strong unique admin password.
- Keep database backups enabled.
- Do not expose `DATABASE_URL`, `JWT_SECRET` or admin password in frontend variables.
