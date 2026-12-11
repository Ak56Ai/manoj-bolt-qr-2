import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useTheme } from '../../core/theme';
import { supabase } from '../../core/supabase';
import { Body, Button, Card, Screen, Title, Toast, Loader } from '../../core/ui';
import { renderDbTheme, type DbThemeData } from '../../core/ui/DbThemeViewer';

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

const CART_KEY = 'bioqr-cart-v1';

const previewData: DbThemeData = {
  templateKey: null,
  profile: {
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
  },
  socialLinks: [
    { platform: 'LinkedIn', handle: 'alexmorgan' },
    { platform: 'GitHub', handle: 'alexmorgan' },
  ],
  education: [
    { level: 'Graduation', institution: 'Design Institute', field_of_study: 'Product Design', year_of_passing: 2020, grade_or_percentage: 'A' },
  ],
  experience: [
    { company: 'Northstar Studio', role: 'Product designer', location: 'New York', start_date: '2021-01-01', is_current: true, description: 'Making complex products feel clear.', highlights: ['Led a team of 10 designers'] },
  ],
};

function ThemePreview({ template }: { template: CatalogTemplate }) {
  if (!template.theme_html) return null;
  const html = renderDbTheme(template, previewData);
  return (
    <WebView
      originWhitelist={['*']}
      source={{ html }}
      style={{ height: 220, backgroundColor: 'transparent' }}
      scrollEnabled={false}
    />
  );
}

function isWeb(): boolean {
  return typeof localStorage !== 'undefined';
}

function loadCart(): CatalogTemplate[] {
  if (!isWeb()) return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as CatalogTemplate[]) : [];
  } catch {
    return [];
  }
}

function saveCart(items: CatalogTemplate[]) {
  if (!isWeb()) return;
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function TemplatesScreen({ onBack }: { onBack: () => void }) {
  const t = useTheme();
  const [templates, setTemplates] = useState<CatalogTemplate[]>([]);
  const [cart, setCart] = useState<CatalogTemplate[]>(isWeb() ? loadCart() : []);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [templateRes, profileRes] = await Promise.all([
        supabase
          .from('templates')
          .select('id,key,name,description,is_premium,price,category,theme_html,theme_css')
          .eq('is_active', true)
          .order('category')
          .order('is_premium')
          .order('name'),
        supabase.from('profiles').select('template_id').eq('user_id', (await supabase.auth.getUser()).data.user?.id ?? '').maybeSingle(),
      ]);
      if (cancelled) return;
      if (templateRes.error) setToast('Could not load templates.');
      else setTemplates((templateRes.data ?? []) as CatalogTemplate[]);
      if (!profileRes.error && profileRes.data) setCurrentId(profileRes.data.template_id ?? null);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function useTemplate(template: CatalogTemplate) {
    if (savingId) return;
    setSavingId(template.id);
    const { data: userData } = await supabase.auth.getUser();
    const uid = userData.user?.id;
    if (!uid) {
      setSavingId(null);
      setToast('Please sign in to choose a design.');
      return;
    }
    const { error } = await supabase.from('profiles').update({ template_id: template.id }).eq('user_id', uid);
    setSavingId(null);
    if (error) {
      setToast('Could not select that design. Please try again.');
    } else {
      setCurrentId(template.id);
      setToast(`${template.name} is now your design`);
      setTimeout(() => setToast(''), 2200);
    }
  }

  function addToCart(template: CatalogTemplate) {
    if (cart.some((item) => item.id === template.id)) return;
    const next = [...cart, template];
    setCart(next);
    saveCart(next);
    setToast(`${template.name} added to cart`);
    setTimeout(() => setToast(''), 2200);
  }

  function removeFromCart(templateId: string) {
    const next = cart.filter((item) => item.id !== templateId);
    setCart(next);
    saveCart(next);
  }

  const total = cart.reduce((sum, item) => sum + Number(item.price), 0);
  const grouped = ['contact', 'short_bio', 'full_resume']
    .map((category) => ({ category, rows: templates.filter((tpl) => tpl.category === category) }))
    .filter((group) => group.rows.length > 0);

  if (loading) return <Loader />;

  return (
    <Screen>
      {toast ? <Toast message={toast} tone={toast.includes('Could not') || toast.includes('sign in') ? 'error' : 'success'} /> : null}
      <Title>Templates</Title>
      <Body>Live previews of the designs stored in your account. Pick one to use, or add premium designs to your cart.</Body>

      {grouped.map((group) => (
        <View key={group.category} style={{ marginTop: 18 }}>
          <Text style={{ color: t.colors.text, fontWeight: '700', fontSize: 16, marginBottom: 8 }}>
            {CATEGORY_LABELS[group.category] ?? group.category}
          </Text>
          {group.rows.map((template) => {
            const isOwned = !template.is_premium;
            const inCart = cart.some((item) => item.id === template.id);
            const active = template.id === currentId;
            return (
              <Card key={template.id} style={{ marginBottom: 14, overflow: 'hidden' }}>
                <ThemePreview template={template} />
                <View style={{ padding: 12, gap: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={{ color: t.colors.text, fontWeight: '800', fontSize: 15, flex: 1 }}>
                      {template.name}
                    </Text>
                    {template.is_premium ? (
                      <Text style={{ color: t.colors.text, fontWeight: '700', fontSize: 13 }}>
                        ${Number(template.price).toFixed(2)}
                      </Text>
                    ) : (
                      <Text style={{ color: t.colors.success ?? t.colors.textMuted, fontWeight: '700', fontSize: 12 }}>Free</Text>
                    )}
                  </View>
                  {template.description ? (
                    <Text style={{ color: t.colors.textMuted, fontSize: 12 }}>{template.description}</Text>
                  ) : null}
                  {active ? (
                    <Text style={{ color: t.colors.text, fontWeight: '700', fontSize: 13 }}>Selected</Text>
                  ) : isOwned ? (
                    <Button
                      label={savingId === template.id ? 'Saving…' : 'Use this design'}
                      variant="primary"
                      onPress={() => useTemplate(template)}
                    />
                  ) : inCart ? (
                    <Button label="Remove from cart" variant="ghost" onPress={() => removeFromCart(template.id)} />
                  ) : (
                    <Button label="Add to cart" variant="dark" onPress={() => addToCart(template)} />
                  )}
                </View>
              </Card>
            );
          })}
        </View>
      ))}

      {cart.length > 0 && (
        <Card style={{ marginTop: 12 }}>
          <View style={{ gap: 10 }}>
            <Text style={{ color: t.colors.text, fontWeight: '700', fontSize: 15 }}>Cart · ${total.toFixed(2)}</Text>
            <Button label={`Checkout (${cart.length} item${cart.length === 1 ? '' : 's'})`} onPress={onBack} />
            <Text style={{ color: t.colors.textMuted, fontSize: 11 }}>
              Razorpay and crypto checkout are available on the web app. Stripe is coming soon.
            </Text>
          </View>
        </Card>
      )}

      <View style={{ marginTop: 14 }}>
        <Button label="Back" variant="ghost" onPress={onBack} />
      </View>
    </Screen>
  );
}
