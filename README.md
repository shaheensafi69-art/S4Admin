# S4 HEL London Atelier — Master Executive Admin Console

This repository contains the standalone, high-security Executive Operations and Admin Management Console for **S4 HEL Eyelash Growth Serum (London Atelier)**.

## Executive Features

- **Executive Analytics & KPI Dashboard**: Real-time Gross Revenue, Dispatched Orders, Pending Dispatches, Live Inventory Valuation, and Active Client Inquiries.
- **Order Registry & Immediate Dispatch Automation**: Comprehensive order table with client contact info, shipping addresses, quantity, and payment verification.
- **One-Click Dispatch & Client Tracking**: Automatic Royal Mail / DPD / DHL tracking code generation, custom dispatch notes, and instant customer notifications.
- **Interactive Courier Tracking Modal**: Pre-formatted notifications with tracking links ready to send to clients via email or SMS.
- **Inventory & Batch Allocation Control**: Real-time stock decrement, cold-seal safety reserves, reorder thresholds, and Obsidian UV glass bottle batch tracking (`BATCH #04-CH`).
- **Dynamic Pricing & Volume Discount Tiers**: Configure single-unit and bundle pricing (1 Bottle £49, 2 Bottles £85, 3 Bottles VIP Atelier Vault £119) dynamically in Supabase.
- **Courier Shipping Rules Engine**: Configure UK Expedited Tracked 24 (£4.95 or free over £80) and London Atelier Hand Delivery (£12.00).
- **Voucher & Promotional Codes**: Create percentage or fixed discounts, expiry dates, and minimum spend rules.
- **Client Clinical Inquiry Desk**: View, prioritize, and respond to incoming bespoke customer inquiries and consultation requests.
- **Executive Security & Authentication**: Gated by executive session passkeys and environment variables.

---

## Technical Stack

- **Framework**: [Next.js 16 (Turbopack, App Router)](https://nextjs.org/)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, Claymorphism / Neumorphism / Glassmorphism Luxury Theme
- **Icons**: Lucide React
- **Database & Sync**: [Supabase](https://supabase.com/) PostgreSQL with real-time REST fallback

---

## Environment Setup

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://vynfmgqswubwprkicmme.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Admin Security Key
ADMIN_PASSKEY=S4London2025!Master
ADMIN_ACCESS_TOKEN=s4-london-atelier-master-2025-secure-token
```

---

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) to access the Admin Console.

---

## Production Deployment

This project can be deployed seamlessly to **Vercel**, **Hostinger**, or **Cloudflare Pages**:

1. Import this repository (`shaheensafi69-art/S4Admin`) into Vercel or your hosting provider.
2. Add the environment variables from above.
3. Build command: `npm run build`
4. Output directory: Default (`.next`)
