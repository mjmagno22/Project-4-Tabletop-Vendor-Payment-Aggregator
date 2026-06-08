# Tabletop Vendor Payment Aggregator

A Next.js 16 app for market vendors to display a digital menu, let customers build a cart, and pay with a single Stellar QR code.

**Hackathon:** StellarX Philippines — Track 2: Financial Inclusion & Everyday Payments

## Stack

- **Next.js 16** (App Router) + **TypeScript** + **Tailwind v4**
- **qrcode** package (canvas-based QR rendering)
- **@stellar/freighter-api** — optional wallet connection

## Key commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server at `http://localhost:3000` |
| `npx next dev -p 3003` | Dev server on port 3003 |
| `npm run build` | Production build |
| `npm run start` | Serve production build |

## Project structure

```
src/
├── lib/
│   └── sep7.ts           # SEP-7 URI builder & validation
├── components/
│   └── QrDisplay.tsx     # QR code display + copy/share/download
└── app/
    ├── globals.css       # Tailwind + design tokens
    ├── layout.tsx
    └── page.tsx          # Main page (menu grid, cart drawer, vendor setup)
```

## Design

Uses the same design system as sibling projects:
- Deep teal (#0E7490) primary, amber (#D97706) accent
- Poppins headings, Open Sans body
- Flat design with micro-interactions
- Mobile-first responsive layout
