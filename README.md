# RAVAGE — MMA eCommerce Platform

> Premium MMA clothing brand built with Next.js 14, MongoDB, Stripe & Tailwind CSS.

---

## Tech Stack

| Layer        | Technology                        |
|--------------|-----------------------------------|
| Framework    | Next.js 14 (App Router)           |
| Styling      | Tailwind CSS                      |
| Database     | MongoDB + Mongoose                |
| Auth         | NextAuth v4 (Credentials + Google)|
| Payments     | Stripe                            |
| Images       | Cloudinary                        |
| Email        | Resend                            |
| State        | Zustand (cart + wishlist)         |
| Language     | JavaScript (no TypeScript)        |

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
```bash
cp .env.local.example .env.local
# Fill in all values in .env.local
```

### 3. Seed the database (creates admin + sample products)
```bash
node lib/seed.js
```
**Admin credentials:** `admin@ravage.com` / `admin123`

### 4. Run development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

---

## Environment Variables

```env
# Database
MONGODB_URI=mongodb+srv://...

# NextAuth
NEXTAUTH_SECRET=your_secret_key
NEXTAUTH_URL=http://localhost:3000

# Google OAuth (optional)
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Cloudinary
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

# Email (Resend)
RESEND_API_KEY=re_...
EMAIL_FROM=orders@ravage.com
```

---

## Stripe Webhook Setup (Local Development)

```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Forward webhooks to your local server
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copy the webhook signing secret shown and put it in `STRIPE_WEBHOOK_SECRET`.

**Test card:** `4242 4242 4242 4242` — any future expiry, any CVC.

---

## Project Structure

```
ravage/
├── app/
│   ├── (auth)/login, register       # Auth pages
│   ├── (shop)/                      # Public shop pages
│   │   ├── page.js                  # Homepage
│   │   ├── products/                # Listing + detail
│   │   ├── cart/
│   │   └── checkout/
│   ├── dashboard/                   # User account
│   ├── admin/                       # Admin panel (role-protected)
│   └── api/                         # All API routes
├── components/
│   ├── layout/  Navbar, Footer, SearchBar
│   ├── shop/    ProductCard, CartDrawer, SizeSelector, ReviewCard
│   ├── admin/   ProductForm
│   └── ui/      Button, SkeletonCard
├── lib/         db, auth, stripe, cloudinary, email, seed
├── models/      User, Product, Order
├── store/       cartStore, wishlistStore (Zustand)
└── hooks/       useProducts, useCart
```

---

## Key Routes

| Route                      | Description                  |
|----------------------------|------------------------------|
| `/`                        | Homepage                     |
| `/products`                | Product listing + filters    |
| `/products/[slug]`         | Product detail               |
| `/checkout`                | Checkout (auth required)     |
| `/dashboard`               | Order history                |
| `/dashboard/profile`       | Profile management           |
| `/dashboard/wishlist`      | Saved items                  |
| `/admin`                   | Admin dashboard (admin only) |
| `/admin/products`          | Product management           |
| `/admin/products/new`      | Create product               |
| `/admin/orders`            | Order management             |
| `/api/products`            | Products API                 |
| `/api/orders`              | Orders API                   |
| `/api/payments/create-intent` | Stripe payment intent     |
| `/api/webhooks/stripe`     | Stripe webhook handler       |

---

## Making Someone an Admin

Connect to MongoDB and run:
```js
db.users.updateOne(
  { email: "user@example.com" },
  { $set: { role: "admin" } }
)
```

---

## Deployment (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set env vars in Vercel dashboard, then:
vercel --prod
```

> ⚠️ Set your Stripe webhook URL to `https://yourdomain.com/api/webhooks/stripe` in the Stripe dashboard.

---

## Design System

- **Primary font:** Bebas Neue (display/headings)
- **Secondary font:** Barlow Condensed (labels, buttons, UI)
- **Body font:** Inter
- **Primary color:** `#dc2626` (Tailwind `red-600`)
- **Background:** `#09090b` (near-black)
- **Surface:** `#18181b` (zinc-900)

---

## License

MIT — Built for RAVAGE MMA. Fight hard, ship faster.
