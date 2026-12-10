import { useEffect, useState } from 'react';
import { Check, Lock, ShoppingCart, Trash2 } from 'lucide-react';
import { supabase } from '@/core/supabase/client';
import { useAuth } from '@/core/auth/useAuth';
import { Button } from '@/core/ui/Button';
import { Skeleton } from '@/core/ui/Skeleton';
import { Toast } from '@/core/ui/Toast';
import { addToCart, loadCart, removeFromCart } from '@/core/utils/cart';

interface CatalogTemplate {
  id: string;
  key: string;
  name: string;
  description: string | null;
  is_premium: boolean;
  price: number;
  category: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  contact: 'Contact card',
  short_bio: 'Short bio',
  full_resume: 'Resume',
};

const CATEGORY_ORDER = ['contact', 'short_bio', 'full_resume'];

function themeChip(category: string, key: string): { label: string; style: React.CSSProperties } {
  if (key.includes('onyx')) return { label: 'Onyx', style: { background: '#161616', color: '#f5f5f5' } };
  if (key.includes('champagne')) return { label: 'Champagne', style: { background: '#f3e3c3', color: '#5a4a2a' } };
  if (key.includes('slate')) return { label: 'Slate', style: { background: '#475569', color: '#f1f5f9' } };
  if (category === 'contact') return { label: 'Lime', style: { background: '#d9f99d', color: '#1a2e05' } };
  if (category === 'short_bio') return { label: 'Sky', style: { background: '#bae6fd', color: '#0c4a6e' } };
  return { label: 'Paper', style: { background: '#fdfdf8', color: '#1a1a1a' } };
}

export default function TemplateCatalog() {
  const { user } = useAuth();
  const [templates, setTemplates] = useState<CatalogTemplate[]>([]);
  const [owned, setOwned] = useState<Set<string>>(new Set());
  const [cart, setCart] = useState(loadCart);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from('templates').select('id,key,name,description,is_premium,price,category').eq('is_active', true).order('category').order('is_premium').order('name'),
      supabase.from('profile_templates').select('template_id').eq('user_id', user.id),
    ]).then(([templateRes, ownedRes]) => {
      if (templateRes.error) setError('Could not load the template catalog.');
      else setTemplates((templateRes.data ?? []) as CatalogTemplate[]);
      if (!ownedRes.error && ownedRes.data) setOwned(new Set(ownedRes.data.map((row: { template_id: string }) => row.template_id)));
      setLoading(false);
    });
  }, [user]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  }

  function handleAdd(template: CatalogTemplate) {
    if (cart.some((item) => item.templateId === template.id)) return;
    setCart(addToCart({
      templateId: template.id,
      key: template.key,
      name: template.name,
      category: template.category,
      price: Number(template.price),
    }));
    showToast(`${template.name} added to cart.`);
  }

  function handleRemove(templateId: string) {
    setCart(removeFromCart(templateId));
  }

  const grouped = CATEGORY_ORDER.map((category) => ({
    category,
    rows: templates.filter((template) => template.category === category),
  })).filter((group) => group.rows.length > 0);

  if (loading) return <div className="space-y-4 p-6"><Skeleton className="h-8 w-64" /><Skeleton className="h-72 w-full" /></div>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {toast && <div className="fixed bottom-5 left-1/2 z-30 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2"><Toast tone="success">{toast}</Toast></div>}

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-black/35">Template store</p>
          <h2 className="font-display text-2xl font-bold">Template catalog</h2>
          <p className="mt-1 text-sm text-black/50">Three free and three premium designs for every card type.</p>
        </div>
        <a href="/checkout" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-black px-4 text-sm font-semibold text-lime-300 transition hover:bg-black/85">
          <ShoppingCart size={15} /> Cart
          {cart.length > 0 && <span className="rounded-full bg-lime-300 px-2 py-0.5 text-[11px] font-bold text-black">{cart.length}</span>}
        </a>
      </div>

      {error && <div className="mb-5"><Toast tone="error">{error}</Toast></div>}

      {grouped.map((group) => (
        <section key={group.category} className="mb-10">
          <h3 className="mb-3 font-display text-lg font-bold">{CATEGORY_LABELS[group.category] ?? group.category}</h3>
          <div className="overflow-x-auto rounded-2xl border border-black/10 bg-white shadow-sm">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-black/10 bg-bq-bg text-[11px] uppercase tracking-[0.14em] text-black/45">
                  <th className="px-4 py-3 font-semibold">Theme</th>
                  <th className="px-4 py-3 font-semibold">Design</th>
                  <th className="px-4 py-3 font-semibold">Description</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {group.rows.map((template) => {
                  const chip = themeChip(template.category, template.key);
                  const isOwned = owned.has(template.id) || !template.is_premium;
                  const inCart = cart.some((item) => item.templateId === template.id);
                  return (
                    <tr key={template.id} className="border-b border-black/5 last:border-0 hover:bg-bq-bg/60">
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold" style={chip.style}>
                          {template.is_premium && <Lock size={10} />} {chip.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold">{template.name}</td>
                      <td className="max-w-[280px] px-4 py-3 text-xs text-black/50">{template.description ?? ''}</td>
                      <td className="px-4 py-3 font-semibold">
                        {template.is_premium ? `$${Number(template.price).toFixed(2)}` : <span className="text-lime-600">Free</span>}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isOwned ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-lime-600"><Check size={13} /> Yours</span>
                        ) : inCart ? (
                          <button type="button" onClick={() => handleRemove(template.id)} className="inline-flex items-center gap-1 rounded-full border border-black/15 px-3 py-1.5 text-xs font-semibold text-black/60 transition hover:border-red-400 hover:text-red-500">
                            <Trash2 size={12} /> Remove
                          </button>
                        ) : (
                          <button type="button" onClick={() => handleAdd(template)} className="rounded-full bg-black px-4 py-1.5 text-xs font-semibold text-lime-300 transition hover:bg-black/85">
                            Add to cart
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
