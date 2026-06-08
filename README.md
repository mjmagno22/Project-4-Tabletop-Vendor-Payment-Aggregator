# Tabletop Vendor Payment Aggregator
A digital menu and checkout tool for market vendors — customers browse items, add to cart, and pay with a single Stellar SEP-7 QR code.

**Track:** Financial Inclusion & Everyday Payments (Track 2)

---

## The Problem

**Market vendors lack digital payment options.** Street vendors, sari-sari store owners, and market stall operators run on cash — but customers increasingly carry smartphones, not wallets. Individual item pricing with manual change calculation slows down transactions, and without a digital record, both vendor and customer lose tracking of purchases.

**Philippines relevance:** In public markets and talipapas across the Philippines, vendors display handwritten price lists. Customers add items mentally and hope the total is right. A simple digital menu with a running cart total and one-tap QR payment solves this — no terminal, no bank account, no internet cafe needed. Just a phone and a Stellar wallet.

## How It Works

1. **Vendor sets up** — configures their Stellar address and adds menu items with prices
2. **Customer browses** — sees the digital menu with all items and prices clearly displayed
3. **Adds to cart** — taps items to add, adjusts quantities with +/- buttons
4. **Reviews and pays** — opens the cart, sees the running total, and taps "Pay with Stellar"
5. **Scans QR** — a single QR code covers the entire order, sent directly to the vendor's wallet

## How Stellar Is Used

| Primitive | Usage |
|-----------|-------|
| **SEP-7 URI** | `web+stellar:pay?destination=G...&amount=...&msg=Tabletop%20order` encodes the full cart total in one scannable QR |
| **Stellar accounts (G...)** | Vendor's Stellar address as payment destination |
| **Asset issuers** | Native XLM and USDC (Circle Mainnet issuer) with proper issuer validation |
| **5-second settlement** | Payments clear in seconds at sub-cent fees — faster than counting change |

No Soroban contracts needed — SEP-7 URIs are pure URL construction.

## Network Details

| Network | USDC Issuer |
|---------|-------------|
| **Mainnet** | `GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN` (Circle) |
| **Testnet** | `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5` |

## Features

- **Digital menu** — vendors add items with prices, displayed in a clean grid layout
- **Cart system** — customers tap to add, adjust quantities with +/- steppers
- **Running total** — floating cart bar shows item count and total at all times
- **Cart drawer** — slides up from bottom with full item list, quantities, and line totals
- **Single QR payment** — one QR code for the entire order total
- **Simple/Full QR toggle** — Address QR for reliable scanning, Full QR for SEP-7 URI
- **XLM or USDC** — choose asset with correct issuer
- **Quantity controls** — increment/decrement items from the menu grid or cart
- **New order flow** — clear cart and start fresh after payment

## Tech Stack

- [Next.js 16](https://nextjs.org) (App Router) + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [qrcode](https://www.npmjs.com/package/qrcode) — canvas-based QR rendering

## Getting Started

### Prerequisites

- **Node.js 18+** (recommended: Node.js 20+)
- **npm** (comes with Node.js)
- A modern web browser

### Install & Run

```bash
# Clone the repository
git clone https://github.com/mjmagno22/Project-4-Tabletop-Vendor-Payment-Aggregator.git
cd Project-4-Tabletop-Vendor-Payment-Aggregator

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm run start
```

### Run on a Different Port

```bash
npx next dev -p 3003
```

## Usage

### For Vendors

1. **Tap the gear icon** (top-right) to open Setup
2. **Enter your Stellar address** — this is where payments go
3. **Choose XLM or USDC**
4. **Add menu items** — enter item name and price, tap +
5. **Remove/edit items** as needed from the setup list
6. **Close setup** — your menu is live for customers

### For Customers

1. **Browse the menu** — items are displayed with prices
2. **Tap Add** on any item — quantities appear with +/- buttons
3. **Tap the floating cart bar** at the bottom to view your cart
4. **Adjust quantities** in the cart drawer if needed
5. **Tap "Pay with Stellar"** to generate the payment QR
6. **Scan the QR** with Freighter mobile to pay

### QR Mode

- **Address QR** (default) — raw G... address, most reliable for Freighter mobile scanning
- **Full QR** — SEP-7 URI with total amount pre-filled, auto-fills in compatible wallets

## Project Structure

```
src/
├── lib/
│   └── sep7.ts               # SEP-7 URI builder & validation
├── components/
│   └── QrDisplay.tsx         # QR code display + copy/share/download
└── app/
    ├── globals.css           # Tailwind v4 + design tokens
    ├── layout.tsx            # Root layout
    └── page.tsx              # Main page (Menu + Cart + Setup)
```

## Team

- **Mark Jason R. Magno** — [mjmagno22](https://github.com/mjmagno22) (solo entry)

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
