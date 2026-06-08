'use client';

import { useState, useMemo, useCallback, useId, useRef } from 'react';
import { buildSep7Uri } from '@/lib/sep7';
import QrDisplay from '@/components/QrDisplay';

interface MenuItem {
  id: string;
  name: string;
  price: number;
}

interface CartItem {
  menuItem: MenuItem;
  qty: number;
}

const USDC_ISSUER = 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN';

const DEFAULT_ITEMS: Array<{ name: string; price: number }> = [
  { name: 'Pancit Canton', price: 35 },
  { name: 'Lumpiang Shanghai', price: 25 },
  { name: 'Rice Meal', price: 45 },
  { name: 'Burger Steak', price: 55 },
  { name: 'Iced Coffee', price: 30 },
  { name: 'Water Bottle', price: 15 },
];

export default function Home() {
  const idPrefix = useId();
  const nextId = useRef(3);
  const [showSetup, setShowSetup] = useState(false);
  const [vendorAddress, setVendorAddress] = useState('');
  const [asset, setAsset] = useState<'XLM' | 'USDC'>('XLM');
  const [qrMode, setQrMode] = useState<'simple' | 'full'>('simple');
  const [menuItems, setMenuItems] = useState<MenuItem[]>(
    DEFAULT_ITEMS.map((item, i) => ({ id: `${idPrefix}-default-${i}`, ...item }))
  );
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [showQr, setShowQr] = useState(false);

  // New item form
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');

  const addItemToMenu = useCallback(() => {
    const trimmed = newName.trim();
    if (!trimmed || !newPrice) return;
    const price = Number(newPrice);
    if (isNaN(price) || price <= 0) return;
    const n = nextId.current++;
    setMenuItems(prev => [...prev, { id: `${idPrefix}-item-${n}`, name: trimmed, price }]);
    setNewName('');
    setNewPrice('');
  }, [newName, newPrice, idPrefix]);

  const removeMenuItem = useCallback((id: string) => {
    setMenuItems(prev => prev.filter(m => m.id !== id));
    setCart(prev => prev.filter(c => c.menuItem.id !== id));
  }, []);

  const addToCart = useCallback((item: MenuItem) => {
    setCart(prev => {
      const exists = prev.find(c => c.menuItem.id === item.id);
      if (exists) return prev.map(c => c.menuItem.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { menuItem: item, qty: 1 }];
    });
  }, []);

  const updateQty = useCallback((itemId: string, delta: number) => {
    setCart(prev => prev.map(c => {
      if (c.menuItem.id !== itemId) return c;
      const next = c.qty + delta;
      return next <= 0 ? null : { ...c, qty: next };
    }).filter(Boolean) as CartItem[]);
  }, []);

  const clearCart = useCallback(() => { setCart([]); setShowQr(false); }, []);

  const totalQty = useMemo(() => cart.reduce((s, c) => s + c.qty, 0), [cart]);
  const totalAmount = useMemo(() => cart.reduce((s, c) => s + c.menuItem.price * c.qty, 0), [cart]);

  const qrUri = useMemo(() => {
    if (!vendorAddress || totalAmount <= 0) return '';
    if (qrMode === 'simple') return vendorAddress;
    return buildSep7Uri({
      destination: vendorAddress,
      amount: totalAmount.toFixed(2).replace(/\.?0+$/, ''),
      assetCode: asset,
      assetIssuer: asset === 'USDC' ? USDC_ISSUER : undefined,
      msg: `Tabletop order: ${totalQty} items`,
    });
  }, [vendorAddress, totalAmount, asset, qrMode, totalQty]);

  const itemCount = useCallback((id: string) => {
    const found = cart.find(c => c.menuItem.id === id);
    return found ? found.qty : 0;
  }, [cart]);

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Header */}
      <header className="border-b border-[var(--color-border)] bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-primary)] text-white">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
              </svg>
            </div>
            <div>
              <span className="font-sans text-lg font-semibold text-[var(--foreground)]">Tabletop Pay</span>
              <span className="ml-2 rounded-full bg-[var(--color-muted)] px-2.5 py-0.5 font-body text-[11px] font-medium text-[var(--color-muted-fg)]">Menu &#x2022; Cart &#x2022; QR</span>
            </div>
          </div>
          <button onClick={() => setShowSetup(s => !s)} className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 font-body text-xs font-medium text-[var(--color-muted-fg)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] active:scale-[0.95]">
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            Setup
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pb-24">

        {/* ═══ SETUP PANEL ═══ */}
        {showSetup && (
          <section className="mb-6 mt-4 rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-sans text-base font-semibold text-[var(--foreground)]">Vendor Setup</h2>

            {/* Address + Asset */}
            <div className="mb-4 space-y-3">
              <div>
                <label htmlFor="vaddr" className="mb-1 block font-body text-xs font-medium text-[var(--color-muted-fg)]">Your Stellar Address</label>
                <input id="vaddr" type="text" value={vendorAddress} onChange={(e) => setVendorAddress(e.target.value)} placeholder="G..." className="block w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2.5 font-mono text-xs text-[var(--foreground)] placeholder:text-[var(--color-muted-fg)] transition hover:border-[var(--color-primary)] focus:border-[var(--color-primary)] focus:shadow-[0_0_0_2px_rgba(14,116,144,0.15)] focus:outline-none" />
              </div>
              <div className="flex gap-2">
                <select value={asset} onChange={(e) => setAsset(e.target.value as 'XLM' | 'USDC')} className="block w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2.5 font-body text-xs font-medium text-[var(--foreground)] transition hover:border-[var(--color-primary)] focus:border-[var(--color-primary)] focus:outline-none">
                  <option value="XLM">XLM</option>
                  <option value="USDC">USDC</option>
                </select>
                <div className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-3 py-2.5">
                  <span className="font-body text-[10px] text-[var(--color-muted-fg)]">Addr QR</span>
                  <button onClick={() => setQrMode(qrMode === 'simple' ? 'full' : 'simple')}
                    className={`relative inline-flex h-4 w-8 cursor-pointer items-center rounded-full transition-colors ${qrMode === 'full' ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border)]'}`}
                    role="switch" aria-checked={qrMode === 'full' ? 'true' : 'false'} aria-label="Toggle QR mode">
                    <span className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-sm transition-transform ${qrMode === 'full' ? 'translate-x-[18px]' : 'translate-x-[2px]'}`} />
                  </button>
                  <span className="font-body text-[10px] text-[var(--color-muted-fg)]">Full QR</span>
                </div>
              </div>
            </div>

            {/* Add menu item form */}
            <div className="mb-4 border-t border-[var(--color-border)] pt-4">
              <h3 className="mb-2 font-sans text-sm font-semibold text-[var(--foreground)]">Menu Items</h3>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label htmlFor="newName" className="sr-only">Item name</label>
                  <input id="newName" type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Item name" className="block w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2.5 font-body text-xs text-[var(--foreground)] placeholder:text-[var(--color-muted-fg)] transition hover:border-[var(--color-primary)] focus:border-[var(--color-primary)] focus:shadow-[0_0_0_2px_rgba(14,116,144,0.15)] focus:outline-none" />
                </div>
                <div className="w-24">
                  <label htmlFor="newPrice" className="sr-only">Price</label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-body text-xs text-[var(--color-muted-fg)]">₱</span>
                    <input id="newPrice" type="text" inputMode="decimal" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="0" className="block w-full rounded-lg border border-[var(--color-border)] bg-white pl-6 pr-3 py-2.5 font-body text-xs text-[var(--foreground)] placeholder:text-[var(--color-muted-fg)] text-right transition hover:border-[var(--color-primary)] focus:border-[var(--color-primary)] focus:shadow-[0_0_0_2px_rgba(14,116,144,0.15)] focus:outline-none" />
                  </div>
                </div>
                <button onClick={addItemToMenu} aria-label="Add item to menu" className="flex cursor-pointer items-center justify-center rounded-lg bg-[var(--color-primary)] px-3 font-body text-xs font-medium text-white transition hover:bg-[var(--color-primary-dark)] active:scale-[0.95]">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                </button>
              </div>
            </div>

            {/* Item list */}
            <div className="space-y-1.5">
              {menuItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] px-3 py-2">
                  <div>
                    <p className="font-body text-xs font-medium text-[var(--foreground)]">{item.name}</p>
                    <p className="font-body text-xs text-[var(--color-muted-fg)]">₱{item.price.toFixed(2)}</p>
                  </div>
                  <button onClick={() => removeMenuItem(item.id)} aria-label={`Remove ${item.name}`} className="flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-body text-xs text-red-500 transition hover:bg-red-50 hover:text-red-700 active:scale-[0.95]">
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ═══ HERO ═══ */}
        {!showSetup && (
          <section className="mb-6 mt-6 text-center">
            <h1 className="font-sans text-2xl font-bold leading-tight text-[var(--foreground)] sm:text-3xl">
              What would you like?
            </h1>
            <p className="mx-auto mt-2 max-w-lg font-body text-sm leading-relaxed text-[var(--color-muted-fg)]">
              Browse the menu, add items to your cart, and pay with Stellar.
            </p>
          </section>
        )}

        {/* ═══ MENU GRID ═══ */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {menuItems.map((item) => {
            const qty = itemCount(item.id);
            return (
              <div key={item.id} className="flex flex-col rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm transition hover:border-[var(--color-primary)] hover:shadow-md">
                <div className="mb-1 flex items-start justify-between">
                  <h3 className="font-sans text-sm font-semibold text-[var(--foreground)] leading-tight">{item.name}</h3>
                </div>
                <p className="mb-3 font-sans text-lg font-bold text-[var(--color-primary)]">₱{item.price.toFixed(2)}</p>
                {qty > 0 ? (
                  <div className="mt-auto flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)]">
                    <button onClick={() => updateQty(item.id, -1)} aria-label={`Remove one ${item.name}`} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-l-lg text-[var(--color-muted-fg)] transition hover:bg-[var(--color-primary)] hover:text-white active:scale-[0.9]">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
                    </button>
                    <span className="font-sans text-sm font-semibold text-[var(--foreground)]">{qty}</span>
                    <button onClick={() => addToCart(item)} aria-label={`Add one ${item.name}`} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-r-lg text-[var(--color-muted-fg)] transition hover:bg-[var(--color-primary)] hover:text-white active:scale-[0.9]">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    </button>
                  </div>
                ) : (
                  <button onClick={() => addToCart(item)} className="mt-auto flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-3 py-2 font-body text-xs font-medium text-white transition hover:bg-[var(--color-primary-dark)] active:scale-[0.97]">
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    Add
                  </button>
                )}
              </div>
            );
          })}
          {/* Empty state */}
          {menuItems.length === 0 && (
            <div className="col-span-full flex flex-col items-center py-16 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-muted)]">
                <svg className="h-6 w-6 text-[var(--color-muted-fg)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              </div>
              <p className="font-body text-sm text-[var(--color-muted-fg)]">No menu items yet.</p>
              <p className="font-body text-xs text-[var(--color-muted-fg)]">Tap the gear icon to add items.</p>
            </div>
          )}
        </div>
      </main>

      {/* ═══ FLOATING CART BAR ═══ */}
      {totalQty > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-border)] bg-white/95 backdrop-blur-md px-4 py-3 shadow-lg">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
            <button onClick={() => setShowCart(true)} className="flex cursor-pointer items-center gap-3 transition active:scale-[0.98]">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-primary)] text-white">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" /></svg>
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--color-secondary)] px-1 font-sans text-[9px] font-bold text-white">{totalQty}</span>
              </div>
              <div className="text-left">
                <p className="font-body text-xs text-[var(--color-muted-fg)]">{totalQty} item{totalQty !== 1 ? 's' : ''} in cart</p>
                <p className="font-sans text-base font-bold text-[var(--foreground)]">₱{totalAmount.toFixed(2)}</p>
              </div>
            </button>
            <button onClick={() => { setShowCart(true); }} className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 font-body text-sm font-medium text-white transition hover:bg-[var(--color-primary-dark)] active:scale-[0.97]">
              View Cart
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      )}

      {/* ═══ CART DRAWER ═══ */}
      {showCart && (
        <div className="fixed inset-0 z-50" onClick={() => { setShowCart(false); setShowQr(false); }}>
          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute bottom-0 left-0 right-0 max-h-[80vh] overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-sans text-lg font-bold text-[var(--foreground)]">Your Cart</h2>
              <div className="flex gap-2">
                {cart.length > 0 && (
                  <button onClick={clearCart} className="flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1.5 font-body text-xs font-medium text-red-500 transition hover:bg-red-50 active:scale-[0.95]">
                    Clear
                  </button>
                )}
                <button onClick={() => { setShowCart(false); setShowQr(false); }} className="flex cursor-pointer items-center justify-center rounded-md px-2.5 py-1.5 font-body text-xs font-medium text-[var(--color-muted-fg)] transition hover:bg-[var(--color-muted)] active:scale-[0.95]">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            </div>

            {cart.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-body text-sm text-[var(--color-muted-fg)]">Your cart is empty.</p>
                <p className="font-body text-xs text-[var(--color-muted-fg)]">Add items from the menu.</p>
              </div>
            ) : (
              <>
                <div className="mb-4 space-y-2">
                  {cart.map((c) => (
                    <div key={c.menuItem.id} className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] px-4 py-3">
                      <div className="flex-1">
                        <p className="font-body text-sm font-medium text-[var(--foreground)]">{c.menuItem.name}</p>
                        <p className="font-body text-xs text-[var(--color-muted-fg)]">₱{c.menuItem.price.toFixed(2)} each</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center rounded-lg border border-[var(--color-border)] bg-white">
                          <button onClick={() => updateQty(c.menuItem.id, -1)} aria-label={`Decrease ${c.menuItem.name}`} className="flex h-8 w-8 cursor-pointer items-center justify-center text-[var(--color-muted-fg)] transition hover:bg-[var(--color-primary)] hover:text-white active:scale-[0.9] rounded-l-lg">
                            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
                          </button>
                          <span className="min-w-[28px] text-center font-sans text-sm font-semibold text-[var(--foreground)]">{c.qty}</span>
                          <button onClick={() => addToCart(c.menuItem)} aria-label={`Increase ${c.menuItem.name}`} className="flex h-8 w-8 cursor-pointer items-center justify-center text-[var(--color-muted-fg)] transition hover:bg-[var(--color-primary)] hover:text-white active:scale-[0.9] rounded-r-lg">
                            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                          </button>
                        </div>
                        <p className="w-16 text-right font-sans text-sm font-bold text-[var(--foreground)]">₱{(c.qty * c.menuItem.price).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Total + Pay */}
                <div className="border-t border-[var(--color-border)] pt-4">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-sans text-base font-semibold text-[var(--foreground)]">Total</span>
                    <span className="font-sans text-xl font-bold text-[var(--color-primary)]">₱{totalAmount.toFixed(2)}</span>
                  </div>

                  {!vendorAddress ? (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-center">
                      <p className="font-body text-xs text-amber-700">Vendor needs to set a Stellar address in Setup first.</p>
                    </div>
                  ) : (
                    <>
                      {!showQr ? (
                        <button onClick={() => setShowQr(true)} className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-6 py-3.5 font-body text-sm font-semibold text-white transition hover:bg-[var(--color-primary-dark)] active:scale-[0.97]">
                          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" /></svg>
                          Pay with Stellar
                        </button>
                      ) : (
                        <div className="flex flex-col items-center gap-3">
                          <QrDisplay uri={qrUri} label={`Pay ₱${totalAmount.toFixed(2)}`} showUri={qrMode === 'full'} />
                          <button onClick={() => { setShowQr(false); setShowCart(false); clearCart(); }} className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-white px-5 py-2.5 font-body text-xs font-medium text-[var(--color-muted-fg)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] active:scale-[0.97]">
                            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                            New Order
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-[var(--color-border)] bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6">
          <p className="font-body text-xs text-[var(--color-muted-fg)]">Powered by <a href="https://stellar.org" target="_blank" rel="noopener noreferrer" className="font-medium text-[var(--color-primary)] underline decoration-[var(--color-primary)]/30 underline-offset-2 transition hover:decoration-[var(--color-primary)]">Stellar</a> · <a href="https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0007.md" target="_blank" rel="noopener noreferrer" className="font-medium text-[var(--color-primary)] underline decoration-[var(--color-primary)]/30 underline-offset-2 transition hover:decoration-[var(--color-primary)]">SEP-7</a></p>
          <p className="font-body text-xs text-[var(--color-muted-fg)]">Built for StellarX PH @ PUP QC</p>
        </div>
      </footer>
    </div>
  );
}
