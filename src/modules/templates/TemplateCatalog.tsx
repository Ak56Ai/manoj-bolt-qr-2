import { useEffect, useState } from 'react';
import { Check, Lock, ShoppingCart, Trash2 } from 'lucide-react';
import { supabase } from '@/core/supabase/client';
import { useAuth } from '@/core/auth/useAuth';
import { renderDbTheme } from '@/core/utils/dbTheme';
import type { DbThemeProfile, DbThemeLink, DbThemeEducation, DbThemeExperience } from '@/core/utils/dbTheme';
import { Skeleton } from '@/core/ui/Skeleton';
import { Toast } from '@/core/ui/Toast';
import { addToCart, loadCart, removeFromCart, type CartItem } from '@/core/utils/cart';

interface CatalogTemplate {
  id: string;
  key: string;
  name: string;
  description: string | null;
  is_premium: boolean;
  price: number;
  category: string;
  theme_html: string | null;
  theme_css: string | null;
}

const CATEGORY_LABELS: Record<string, string> = {
  contact: 'Contact card',
  short_bio: 'Short bio',
  full_resume: 'Resume',
};

const CATEGORY_ORDER = ['contact', 'short_bio', 'full_resume'];

const previewProfile: DbThemeProfile = {
  full_name: 'Alex Morgan',
  father_name: 'Robert Morgan',
  headline: 'Product designer · New York',
  about: 'I make useful things feel simple.',
  business_name: 'Independent creator',
  website: 'alexmorgan.design',
  city: 'New York',
  country: 'USA',
  address: '12 Crosby Street',
  pin_code: '10012',
  phone: '+1 212 555 0148',
  email: 'alex@example.com',
  date_of_birth: '1994-06-15',
};
const previewSocialLinks: DbThemeLink[] = [
  { platform: 'LinkedIn', handle: 'alexmorgan' },
  { platform: 'GitHub', handle: 'alexmorgan' },
];
const previewEducation: DbThemeEducation[] = [
  { level: 'Graduation', institution: 'Design Institute', field_of_study: 'Product Design', year_of_passing: 2020, grade_or_percentage: 'A' },
];
const previewExperience: DbThemeExperience[] = [
  { company: 'Northstar Studio', role: 'Product designer', location: 'New York', start_date: '2021-01-01', is_current: true, description: 'Making complex products feel clear.', highlights: ['Led a team of 10 designers', 'Shipped 3 flagship features'] },
];

function ThemePreview({ template }: { template: CatalogTemplate }) {
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    if (!template.theme_html) return;
    setHtml(
      renderDbTheme(template, {
        profile: previewProfile,
        socialLinks: previewSocialLinks,
        education: previewEducation,
        experience: previewExperience,
      }),
    );
  }, [template]);

  if (!html) return <div className="h-64 bg-bq-bg" />;
  return (
    <iframe
      title={`${template.name} preview`}
      srcDoc={`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>${html}</body></html>`}
      sandbox=""
      className="pointer-events-none h-64 w-[200%] origin-top-left scale-50 border-0"
    />
  );
}

export default function TemplateCatalog() {
  const { user } = useAuth();
  const [templates, setTemplates] = useState<CatalogTemplate[]>([]);
  const [owned, setOwned] = useState<Set<string>>(new Set());
  const [currentTemplateId, setCurrentTemplateId] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>(loadCart);
  const [saving, setSaving] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase
        .from('templates')
        .select('id,key,name,description,is_premium,price,category,theme_html,theme_css')
        .eq('is_active', true)
        .order('category')
        .order('is_premium')
        .order('name'),
      supabase.from('profile_templates').select('template_id').eq('user_id', user.id),
      supabase.from('profiles').select('template_id').eq('user_id', user.id).maybeSingle(),
    ]).then(([templateRes, ownedRes, profileRes]) => {
      if (templateRes.error) setError('Could not load the template catalog.');
      else setTemplates((templateRes.data ?? []) as CatalogTemplate[]);
      if (!ownedRes.error && ownedRes.data) setOwned(new Set(ownedRes.data.map((row: { template_id: string }) => row.template_id)));
      if (!profileRes.error) setCurrentTemplateId(profileRes.data?.template_id ?? null);
      setLoading(false);
    });
  }, [user]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  }

  async function handleUse(template: CatalogTemplate) {
    if (!user || saving) return;
    setSaving(template.id);
    setError('');
    const { error: saveError } = await supabase.from('profiles').update({ template_id: template.id }).eq('user_id', user.id);
    setSaving(null);
    if (saveError) setError('Could not select that template. Please try again.');
    else {
      setCurrentTemplateId(template.id);
      showToast(`${template.name} is now your template.`);
    }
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
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-black/35">Make it yours</p>
          <h2 className="font-display text-2xl font-bold">Templates</h2>
          <p className="mt-1 text-sm text-black/50">Live previews from your saved theme designs. Pick one to use, or add premium designs to your cart.</p>
        </div>
        <a href="/checkout" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-black px-4 text-sm font-semibold text-lime-300 transition hover:bg-black/85">
          <ShoppingCart size={15} /> Cart
          {cart.length > 0 && <span className="rounded-full bg-lime-300 px-2 py-0.5 text-[11px] font-bold text-black">{cart.length}</span>}
        </a>
      </div>

      {error && <div className="mb-5"><Toast tone="error">{error}</Toast></div>}

      {grouped.map((group) => (
        <section key={group.category} className="mb-12">
          <h3 className="mb-4 font-display text-lg font-bold">{CATEGORY_LABELS[group.category] ?? group.category}</h3>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {group.rows.map((template) => {
              const isOwned = owned.has(template.id) || !template.is_premium;
              const inCart = cart.some((item) => item.templateId === template.id);
              const active = template.id === currentTemplateId;
              return (
                <article key={template.id} className={`overflow-hidden rounded-3xl border-2 bg-white transition-all ${active ? 'border-black shadow-[5px_5px_0_0_#c9f03d]' : 'border-black/10 hover:-translate-y-1 hover:border-black/25 hover:shadow-lg'}`}>
                  <div className="h-64 overflow-hidden border-b border-black/5 bg-bq-bg">
                    <ThemePreview template={template} />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-2">
                      <h4 className="font-display text-lg font-bold">{template.name}</h4>
                      {template.is_premium && !isOwned && (
                        <span className="ml-auto flex items-center gap-1 rounded-full bg-black px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-lime-300">
                          <Lock size={10} /> ${Number(template.price).toFixed(2)}
                        </span>
                      )}
                      {isOwned && !template.is_premium && (
                        <span className="ml-auto rounded-full bg-lime-200 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-black/70">Free</span>
                      )}
                    </div>
                    <p className="mt-1 min-h-8 text-xs leading-relaxed text-black/45">{template.description ?? ''}</p>
                  </div>
                  <div className="px-4 pb-4">
                    {isOwned ? (
                      active ? (
                        <div className="flex items-center gap-1 text-sm font-semibold"><Check size={15} /> Selected</div>
                      ) : (
                        <button type="button" onClick={() => handleUse(template)} disabled={saving === template.id} className="w-full rounded-full bg-black py-2.5 text-sm font-semibold text-lime-300 transition hover:bg-black/85 disabled:opacity-60">
                          {saving === template.id ? 'Saving…' : 'Use this template'}
                        </button>
                      )
                    ) : inCart ? (
                      <button type="button" onClick={() => handleRemove(template.id)} className="inline-flex w-full items-center justify-center gap-1 rounded-full border border-black/15 py-2.5 text-sm font-semibold text-black/60 transition hover:border-red-400 hover:text-red-500">
                        <Trash2 size={13} /> Remove from cart
                      </button>
                    ) : (
                      <button type="button" onClick={() => handleAdd(template)} className="w-full rounded-full bg-black py-2.5 text-sm font-semibold text-lime-300 transition hover:bg-black/85">
                        Add to cart · ${Number(template.price).toFixed(2)}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
