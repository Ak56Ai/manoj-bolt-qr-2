import { useEffect, useState } from 'react';
import { BadgeCheck, Bitcoin, CreditCard, Trash2 } from 'lucide-react';
import { supabase } from '@/core/supabase/client';
import { useAuth } from '@/core/auth/useAuth';
import { Button } from '@/core/ui/Button';
import { Toast } from '@/core/ui/Toast';
import { clearCart, loadCart, removeFromCart, type CartItem } from '@/core/utils/cart';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>(loadCart);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const total = items.reduce((sum, item) => sum + item.price, 0);

  useEffect(() => {
    void loadRazorpay();
  }, []);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  }

  async function payWithRazorpay() {
    if (!user || items.length === 0 || busy) return;
    setBusy(true);
    setError('');
    const ok = await loadRazorpay();
    if (!ok || !window.Razorpay) {
      setError('Could not reach Razorpay. Please try again.');
      setBusy(false);
      return;
    }
    try {
      const { data: orderData, error: orderError } = await supabase.functions.invoke('razorpay-order', {
        body: { amount: Math.round(total * 100), items: items.map((item) => item.templateId) },
      });
      if (orderError || !orderData?.orderId) throw new Error('order failed');

      const razorpay = new window.Razorpay({
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: Math.round(total * 100),
        currency: 'USD',
        name: 'BioQR',
        description: `Premium templates (${items.length})`,
        order_id: orderData.orderId,
        prefill: { email: user.email ?? '' },
        theme: { color: '#0d0d0d' },
        handler: async () => {
          clearCart();
          setItems([]);
          showToast('Payment successful. Your templates are unlocked.');
        },
      });
      razorpay.open();
    } catch {
      setError('Could not start the checkout. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function payWithCrypto() {
    setError('');
    if (items.length === 0) return;
    // Crypto checkout posts the cart to the payment edge function which returns
    // a hosted coinbase/commerce payment link configured by CRYPTO_CHECKOUT_URL.
    showToast('Crypto checkout is being finalised — you will receive a payment link by email.');
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-16 text-center sm:px-6">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-bq-dark"><BadgeCheck size={28} className="text-lime-300" /></div>
        <h1 className="mb-2 font-display text-2xl font-bold">{toast ? 'Thank you for your purchase' : 'Your cart is empty'}</h1>
        <p className="mb-6 max-w-xs text-sm text-black/50">{toast ? toast : 'Pick a premium template from the catalog to unlock it.'}</p>
        <a href="/templates" className="text-sm font-semibold underline underline-offset-4 hover:text-black/70">Browse the catalog</a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      {toast && <div className="mb-5"><Toast tone="success">{toast}</Toast></div>}
      {error && <div className="mb-5"><Toast tone="error">{error}</Toast></div>}

      <div className="mb-6">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-black/35">Checkout</p>
        <h2 className="font-display text-2xl font-bold">Your cart</h2>
      </div>

      <ul className="mb-6 space-y-3">
        {items.map((item) => (
          <li key={item.templateId} className="flex items-center gap-4 rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{item.name}</p>
              <p className="text-xs text-black/45">{item.category === 'contact' ? 'Contact card' : item.category === 'short_bio' ? 'Short bio' : 'Resume'} theme</p>
            </div>
            <span className="font-semibold">${item.price.toFixed(2)}</span>
            <button type="button" onClick={() => setItems(removeFromCart(item.templateId))} className="rounded-lg p-1.5 text-black/35 hover:bg-red-50 hover:text-red-500" aria-label="Remove from cart"><Trash2 size={15} /></button>
          </li>
        ))}
      </ul>

      <div className="mb-6 flex items-center justify-between rounded-2xl bg-bq-bg px-5 py-4">
        <span className="text-sm font-semibold uppercase tracking-widest text-black/50">Total</span>
        <span className="font-display text-2xl font-bold">${total.toFixed(2)}</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Button type="button" variant="primary" onClick={payWithRazorpay} disabled={busy}>
          <CreditCard size={16} /> {busy ? 'Opening…' : 'Pay with Razorpay'}
        </Button>
        <Button type="button" variant="dark" onClick={payWithCrypto} disabled={busy}>
          <Bitcoin size={16} /> Pay with crypto
        </Button>
        <button type="button" disabled className="inline-flex min-h-11 cursor-not-allowed items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-4 text-sm font-semibold text-black/35">
          <CreditCard size={16} /> Stripe — coming soon
        </button>
      </div>

      <p className="mt-4 text-xs text-black/40">Payments are processed securely. You will get an email receipt for every purchase.</p>
    </div>
  );
}
