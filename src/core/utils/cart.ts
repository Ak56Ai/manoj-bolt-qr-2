export interface CartItem {
  templateId: string;
  key: string;
  name: string;
  category: string;
  price: number;
}

const CART_KEY = 'bioqr-cart-v1';

export function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persist(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function addToCart(item: CartItem): CartItem[] {
  const items = loadCart();
  if (items.some((existing) => existing.templateId === item.templateId)) return items;
  const next = [...items, item];
  persist(next);
  return next;
}

export function removeFromCart(templateId: string): CartItem[] {
  const next = loadCart().filter((item) => item.templateId !== templateId);
  persist(next);
  return next;
}

export function clearCart(): void {
  localStorage.removeItem(CART_KEY);
}
