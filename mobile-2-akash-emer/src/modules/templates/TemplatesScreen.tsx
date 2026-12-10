import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View, ScrollView } from 'react-native';
import { useTheme } from '../../core/theme';
import { supabase } from '../../core/supabase';
import { Body, Button, Card, Screen, Title, Toast, Loader } from '../../core/ui';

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

const CART_KEY = 'bioqr-cart-v1';

function loadCart(): CatalogTemplate[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as CatalogTemplate[]) : [];
  } catch {
    return [];
  }
}

function saveCart(items: CatalogTemplate[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

function isWeb(): boolean {
  return typeof localStorage !== 'undefined';
}

export function TemplatesScreen({ onBack }: { onBack: () => void }) {
  const t = useTheme();
  const [templates, setTemplates] = useState<CatalogTemplate[]>([]);
  const [cart, setCart] = useState<CatalogTemplate[]>(isWeb() ? loadCart() : []);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  useEffect(() => {
    supabase
      .from('templates')
      .select('id,key,name,description,is_premium,price,category')
      .eq('is_active', true)
      .order('category')
      .order('is_premium')
      .order('name')
      .then(({ data, error }) => {
        if (error) setToast('Could not load templates.');
        else setTemplates((data ?? []) as CatalogTemplate[]);
        setLoading(false);
      });
  }, []);

  function addToCart(template: CatalogTemplate) {
    if (cart.some((item) => item.id === template.id)) return;
    const next = [...cart, template];
    setCart(next);
    if (isWeb()) saveCart(next);
    setToast(`${template.name} added to cart`);
    setTimeout(() => setToast(''), 2200);
  }

  function removeFromCart(templateId: string) {
    const next = cart.filter((item) => item.id !== templateId);
    setCart(next);
    if (isWeb()) saveCart(next);
  }

  const total = cart.reduce((sum, item) => sum + Number(item.price), 0);
  const grouped = ['contact', 'short_bio', 'full_resume']
    .map((category) => ({ category, rows: templates.filter((tpl) => tpl.category === category) }))
    .filter((group) => group.rows.length > 0);

  if (loading) return <Loader />;

  return (
    <Screen>
      {toast ? <Toast message={toast} tone="success" /> : null}
      <Title>Template catalog</Title>
      <Body>Three free and three premium designs for every card type.</Body>

      {grouped.map((group) => (
        <View key={group.category} style={{ marginTop: 18 }}>
          <Text style={{ color: t.colors.text, fontWeight: '700', fontSize: 16, marginBottom: 8 }}>
            {CATEGORY_LABELS[group.category] ?? group.category}
          </Text>
          {group.rows.map((template) => {
            const inCart = cart.some((item) => item.id === template.id);
            return (
              <Card key={template.id} style={{ marginBottom: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: t.colors.text, fontWeight: '700', fontSize: 15 }}>
                      {template.name}{template.is_premium ? ' · Premium' : ''}
                    </Text>
                    <Text style={{ color: t.colors.textMuted, fontSize: 12, marginTop: 2 }}>{template.description}</Text>
                    <Text style={{ color: t.colors.text, fontWeight: '700', fontSize: 13, marginTop: 4 }}>
                      {template.is_premium ? `$${Number(template.price).toFixed(2)}` : 'Free'}
                    </Text>
                  </View>
                  {!template.is_premium ? (
                    <Text style={{ color: t.colors.textMuted, fontSize: 12, fontWeight: '700' }}>Yours</Text>
                  ) : inCart ? (
                    <Pressable accessibilityRole="button" onPress={() => removeFromCart(template.id)}
                      style={{ borderRadius: 999, borderWidth: 1, borderColor: t.colors.border, paddingHorizontal: 12, paddingVertical: 7 }}>
                      <Text style={{ color: t.colors.text, fontSize: 12, fontWeight: '700' }}>Remove</Text>
                    </Pressable>
                  ) : (
                    <Pressable accessibilityRole="button" onPress={() => addToCart(template)}
                      style={{ borderRadius: 999, backgroundColor: t.isDark ? '#c9f03d' : '#0d0d0d', paddingHorizontal: 14, paddingVertical: 7 }}>
                      <Text style={{ color: t.isDark ? '#0d0d0d' : '#c9f03d', fontSize: 12, fontWeight: '700' }}>Add</Text>
                    </Pressable>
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

export function CartSummaryInline() {
  const [items, setItems] = useState<CatalogTemplate[]>(isWeb() ? loadCart() : []);
  if (items.length === 0) return null;
  return (
    <ScrollView horizontal>
      {items.map((item) => (
        <Text key={item.id}>{item.name}</Text>
      ))}
    </ScrollView>
  );
}

export { saveCart, CART_KEY };
export const CartInput = TextInput;
