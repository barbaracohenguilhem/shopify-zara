import type { Department, Product, ProductCategory } from '../data/catalog';

export type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'newest';
export type DeliveryMethod = 'standard' | 'express' | 'store_pickup';
export type PaymentMethod = 'card' | 'cod';

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  ref: string;
  price: number;
  image: string;
  color: string;
  size: string;
  quantity: number;
  shopifyVariantId?: string;
}

export interface PromoCodeResult {
  valid: boolean;
  code: string;
  discountRate: number;
  message: string;
}

export interface CartTotals {
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  estimatedTax: number;
  total: number;
  freeShippingRemaining: number;
  qualifiesForFreeShipping: boolean;
}

export interface CheckoutFormValues {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
}

export type CheckoutFormErrors = Partial<Record<keyof CheckoutFormValues, string>>;

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  items: CartItem[];
  totals: CartTotals;
  shipping: CheckoutFormValues;
  status: 'Confirmed — Preparing Shipment';
}

export const FREE_SHIPPING_THRESHOLD = 150;
export const STANDARD_SHIPPING_FEE = 9.95;
export const EXPRESS_SHIPPING_FEE = 14.95;
export const TAX_RATE = 0.08;

const PROMO_CODES: Record<string, number> = {
  ZARA10: 0.1,
  WELCOME15: 0.15,
};

export function makeCartKey(productId: string, color: string, size: string): string {
  return `${productId}::${color}::${size}`;
}

export function addItemToCart(
  cart: CartItem[],
  product: Product,
  color: string,
  size: string,
): CartItem[] {
  const key = makeCartKey(product.id, color, size);
  const existing = cart.find((item) => item.key === key);
  if (existing) {
    return cart.map((item) =>
      item.key === key ? { ...item, quantity: Math.min(10, item.quantity + 1) } : item,
    );
  }
  const variantMap = product.shopifyVariantMap;
  const shopifyVariantId =
    variantMap?.[`${color}::${size}`] ??
    (variantMap ? Object.values(variantMap)[0] : undefined);

  return [
    ...cart,
    {
      key,
      productId: product.id,
      name: product.name,
      ref: product.ref,
      price: product.price,
      image: product.image,
      color,
      size,
      quantity: 1,
      shopifyVariantId,
    },
  ];
}

export function updateCartQuantity(cart: CartItem[], key: string, delta: number): CartItem[] {
  return cart
    .map((item) =>
      item.key === key ? { ...item, quantity: Math.min(10, item.quantity + delta) } : item,
    )
    .filter((item) => item.quantity > 0);
}

export function removeCartItem(cart: CartItem[], key: string): CartItem[] {
  return cart.filter((item) => item.key !== key);
}

export function getCartCount(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

export function evaluatePromoCode(rawCode: string): PromoCodeResult {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return {
      valid: false,
      code: '',
      discountRate: 0,
      message: 'Enter a promo code (try ZARA10).',
    };
  }
  const rate = PROMO_CODES[normalized];
  if (!rate) {
    return {
      valid: false,
      code: '',
      discountRate: 0,
      message: `Code "${normalized}" is not valid. Try ZARA10 or WELCOME15.`,
    };
  }
  return {
    valid: true,
    code: normalized,
    discountRate: rate,
    message: `${Math.round(rate * 100)}% promotional discount applied (${normalized}).`,
  };
}

export function calculateCartTotals(
  cart: CartItem[],
  discountRate = 0,
  deliveryMethod: DeliveryMethod = 'standard',
): CartTotals {
  const subtotal = roundCurrency(
    cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
  );
  const discountAmount = roundCurrency(subtotal * Math.max(0, Math.min(0.5, discountRate)));
  const discountedSubtotal = roundCurrency(Math.max(0, subtotal - discountAmount));
  const qualifiesForFreeShipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD;
  const freeShippingRemaining = roundCurrency(
    Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal),
  );

  let shippingCost = 0;
  if (cart.length > 0) {
    if (deliveryMethod === 'store_pickup') {
      shippingCost = 0;
    } else if (deliveryMethod === 'express') {
      shippingCost = EXPRESS_SHIPPING_FEE;
    } else {
      shippingCost = qualifiesForFreeShipping ? 0 : STANDARD_SHIPPING_FEE;
    }
  }

  const estimatedTax = roundCurrency(discountedSubtotal * TAX_RATE);
  const total = roundCurrency(discountedSubtotal + shippingCost + estimatedTax);

  return {
    subtotal,
    discountAmount,
    shippingCost,
    estimatedTax,
    total,
    freeShippingRemaining,
    qualifiesForFreeShipping,
  };
}

export function filterAndSortProducts(
  products: Product[],
  options: {
    department: Department;
    category: ProductCategory;
    searchQuery?: string;
    colorFilter?: string;
    sortBy: SortOption;
  },
): Product[] {
  const q = (options.searchQuery ?? '').trim().toLowerCase();
  const colorFilter = (options.colorFilter ?? '').trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (options.department !== 'all' && product.department !== options.department) {
      return false;
    }
    if (options.category !== 'All' && product.category !== options.category) {
      return false;
    }
    if (colorFilter) {
      const hasColor = product.colors.some((c) => c.name.toLowerCase().includes(colorFilter));
      if (!hasColor) return false;
    }
    if (q) {
      const searchable = [
        product.name,
        product.category,
        product.department,
        product.ref,
        product.description,
        ...product.colors.map((c) => c.name),
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (options.sortBy) {
    case 'price_asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'newest':
      sorted.sort((a, b) => b.releaseOrder - a.releaseOrder);
      break;
    case 'featured':
    default:
      break;
  }

  return sorted;
}

export function validateCheckoutForm(values: CheckoutFormValues): CheckoutFormErrors {
  const errors: CheckoutFormErrors = {};

  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!values.email.trim() || !emailPattern.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (values.deliveryMethod !== 'store_pickup') {
    if (!values.address.trim() || values.address.trim().length < 5) {
      errors.address = 'Please enter a street address.';
    }
    if (!values.city.trim() || values.city.trim().length < 2) {
      errors.city = 'Please enter your city.';
    }
    if (!values.postalCode.trim() || values.postalCode.trim().length < 3) {
      errors.postalCode = 'Please enter a valid postal code.';
    }
  }

  if (values.paymentMethod === 'cod' && values.phone.trim().length < 7) {
    errors.phone = 'A phone number is required for Pay on Delivery verification.';
  }

  return errors;
}

export function generateOrderNumber(timestamp = Date.now()): string {
  const suffix = String(timestamp).slice(-5);
  return `ZR-2026-${suffix}`;
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}
