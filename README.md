# DigiVault

A production-ready SaaS application for selling and delivering digital products instantly and securely.

![DigiVault](https://img.shields.io/badge/DigiVault-Instant%20Digital%20Delivery-10B981?style=for-the-badge)

## Features

- **High-Conversion Storefront** — Hero section, trust badges, testimonial slider, dynamic product catalog
- **Role-Based Auth** — Sign up, login, reset password with Admin/Customer role separation
- **Admin Dashboard** — Revenue metrics, sales analytics, recent orders, product CRUD management
- **WarriorPlus Integration** — IPN webhook endpoint, setup instructions, webhook simulator
- **Customer Vault** — Unified download library for Stripe + WarriorPlus purchases
- **Responsive Design** — Mobile-first with sidebar drawers and stacked grids

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite 6
- **Styling**: Tailwind CSS v4
- **Routing**: React Router v7
- **Icons**: Lucide React
- **State**: React Context + localStorage

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:5173/`

## Demo Credentials

| Role     | Email                  | Password   |
|----------|------------------------|------------|
| Admin    | admin@digivault.com    | Admin123!  |
| Customer | demo@customer.com      | Demo123!   |

## Project Structure

```
src/
├── components/       # Shared UI (Logo, Navbar, Toast, Guards)
├── contexts/         # Auth, Product, Order, Toast providers
├── lib/              # Data store (localStorage CRUD + seed data)
├── pages/
│   ├── admin/        # Dashboard, Products, Orders, Webhooks
│   ├── auth/         # Login, Signup, Reset Password
│   ├── customer/     # Library, Orders, Profile
│   └── landing/      # Hero, Trust Grid, Testimonials, Catalog
├── types/            # TypeScript interfaces
├── App.tsx           # Route configuration
└── main.tsx          # Entry point with providers
```

## License

MIT
