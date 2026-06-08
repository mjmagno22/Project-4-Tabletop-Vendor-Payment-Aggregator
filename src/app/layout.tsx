import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tabletop Vendor Payment Aggregator",
  description: "Digital menu for market vendors — customers browse items, add to cart, and pay with a single Stellar QR code.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
