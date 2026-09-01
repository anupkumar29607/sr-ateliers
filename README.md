# SR Ateliers — Production E-commerce Foundation

SR Ateliers is a React/Vite storefront backed by Express, Prisma and PostgreSQL.

## Included
- Responsive storefront with 107 catalog products
- Search, category filters and sorting
- Product detail pages with size selection
- Cart and wishlist
- Customer signup/login with real backend password verification
- Role-protected admin login and catalog/order dashboard
- PostgreSQL users/products/orders schema
- Server-side order total calculation and transactional stock decrement
- WhatsApp checkout/order confirmation flow
- Environment-variable based deployment configuration

## Authentication
Authentication is handled by the backend. Passwords are hashed with bcrypt and are never stored as plaintext. The frontend stores only the short-lived JWT session token and public user profile.

Admin access is available at `/admin/login` and is enforced by the backend `ADMIN` role.

## Local development
```bash
npm install
cp backend/.env.example backend/.env
# edit backend/.env
npm run db:push
npm run db:seed
npm run dev
```

Frontend: http://localhost:5173  
Backend health: http://localhost:5000/api/health  
Admin login: http://localhost:5173/admin/login

## Production
Deploy `frontend` to Vercel and `backend` to Render (or another Node host), with PostgreSQL as the database. Set `VITE_API_URL` on the frontend and the backend environment variables described in `docs/DEPLOYMENT.md`.

## Catalog note
The supplied product PDF contains product imagery but does not provide reliable structured names, prices, stock, SKUs or size charts for every item. The current 107-product metadata is therefore provisional and must be confirmed before launch.
