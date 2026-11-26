import { useEffect, useState, type FormEvent } from 'react';
import { Check, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { Product } from '../data/catalog';
import {
  FREE_SHIPPING_THRESHOLD,
  calculateCartTotals,
  evaluatePromoCode,
  formatCurrency,
  generateOrderNumber,
  validateCheckoutForm,
  type CartItem,
  type CheckoutFormErrors,
  type CheckoutFormValues,
  type OrderRecord,
} from '../utils/storeLogic';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  cart: CartItem[];
  favorites: Product[];
  orders: OrderRecord[];
  storeDomain: string;
  shopUrl: string;
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onSelectProduct: (product: Product) => void;
  onToggleFavorite: (productId: string) => void;
  onCompleteOrder: (order: OrderRecord) => void;
}

type DrawerTab = 'bag' | 'favorites' | 'orders';
type BagStep = 'items' | 'checkout' | 'confirmed';

const INITIAL_CHECKOUT: CheckoutFormValues = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  deliveryMethod: 'standard',
  paymentMethod: 'card',
};

export function CartDrawer({
  isOpen,
  cart,
  favorites,
  orders,
  storeDomain,
  shopUrl,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onSelectProduct,
  onToggleFavorite,
  onCompleteOrder,
}: CartDrawerProps) {
  const [activeTab, setActiveTab] = useState<DrawerTab>('bag');
  const [bagStep, setBagStep] = useState<BagStep>('items');
  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ valid: boolean; text: string } | null>(null);
  const [appliedDiscountRate, setAppliedDiscountRate] = useState(0);
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [checkoutForm, setCheckoutForm] = useState<CheckoutFormValues>(INITIAL_CHECKOUT);
  const [formErrors, setFormErrors] = useState<CheckoutFormErrors>({});
  const [latestOrder, setLatestOrder] = useState<OrderRecord | null>(null);
  const [shopifyCheckoutUrl, setShopifyCheckoutUrl] = useState<string | null>(null);
  const [isPreparingShopifyCheckout, setIsPreparingShopifyCheckout] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totals = calculateCartTotals(cart, appliedDiscountRate, checkoutForm.deliveryMethod);
  const progressPercent = Math.min(100, Math.round((totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleApplyPromo = (e: FormEvent) => {
    e.preventDefault();
    const res = evaluatePromoCode(promoInput);
    setPromoFeedback({ valid: res.valid, text: res.message });
    if (res.valid) {
      setAppliedDiscountRate(res.discountRate);
      setAppliedPromoCode(res.code);
    } else {
      setAppliedDiscountRate(0);
      setAppliedPromoCode('');
    }
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errors = validateCheckoutForm(checkoutForm);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const order: OrderRecord = {
      orderNumber: generateOrderNumber(),
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      items: [...cart],
      totals,
      shipping: { ...checkoutForm },
      status: 'Confirmed — Preparing Shipment',
    };

    setLatestOrder(order);
    onCompleteOrder(order);
    setBagStep('confirmed');
    setCheckoutForm(INITIAL_CHECKOUT);
    setFormErrors({});
    setPromoInput('');
    setPromoFeedback(null);
    setAppliedDiscountRate(0);
    setAppliedPromoCode('');
  };

  const switchTab = (tab: DrawerTab) => {
    setActiveTab(tab);
    if (tab === 'bag' && bagStep === 'confirmed') {
      setBagStep('items');
    }
  };

  const handleProceedToCheckout = async () => {
    setBagStep('checkout');
    setShopifyCheckoutUrl(null);

    const shopifyLines = cart
      .filter((item) => Boolean(item.shopifyVariantId))
      .map((item) => ({
        variantId: item.shopifyVariantId!,
        quantity: item.quantity,
      }));

    if (shopifyLines.length === 0) return;

    setIsPreparingShopifyCheckout(true);
    try {
      const response = await fetch('/api/shopify/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: shopifyLines,
          promoCode: appliedPromoCode || undefined,
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as { checkoutUrl?: string };
        if (data.checkoutUrl && data.checkoutUrl.startsWith('https://')) {
          setShopifyCheckoutUrl(data.checkoutUrl);
        }
      }
    } catch {
      // Keep local checkout form available as fallback
    } finally {
      setIsPreparingShopifyCheckout(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Saved Items"
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[480px] h-full bg-white flex flex-col border-l border-neutral-200">
        {/* Drawer Header + Tabs */}
        <div className="px-6 pt-5 pb-4 border-b border-neutral-200 flex items-center justify-between">
          <div role="tablist" aria-label="Bag views" className="flex items-center gap-6">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'bag'}
              onClick={() => switchTab('bag')}
              className={`pb-1 text-xs font-medium tracking-[0.04em] border-b transition-colors whitespace-nowrap tabular-nums ${
                activeTab === 'bag'
                  ? 'border-neutral-950 text-neutral-950'
                  : 'border-transparent text-neutral-500 hover:text-neutral-950'
              }`}
            >
              Bag ({cart.reduce((s, i) => s + i.quantity, 0)})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'favorites'}
              onClick={() => switchTab('favorites')}
              className={`pb-1 text-xs font-medium tracking-[0.04em] border-b transition-colors whitespace-nowrap tabular-nums ${
                activeTab === 'favorites'
                  ? 'border-neutral-950 text-neutral-950'
                  : 'border-transparent text-neutral-500 hover:text-neutral-950'
              }`}
            >
              Favorites ({favorites.length})
            </button>
            {orders.length > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'orders'}
                onClick={() => switchTab('orders')}
                className={`pb-1 text-xs font-medium tracking-[0.04em] border-b transition-colors whitespace-nowrap tabular-nums ${
                  activeTab === 'orders'
                    ? 'border-neutral-950 text-neutral-950'
                    : 'border-transparent text-neutral-500 hover:text-neutral-950'
                }`}
              >
                Orders ({orders.length})
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 inline-flex items-center justify-center text-neutral-700 hover:text-neutral-950"
          >
            <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
          </button>
        </div>

        {/* TAB 1: SHOPPING BAG / CHECKOUT / CONFIRMATION */}
        {activeTab === 'bag' && (
          <div className="flex-1 overflow-y-auto flex flex-col">
            {bagStep === 'confirmed' && latestOrder ? (
              <div className="p-6 md:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 bg-neutral-950 text-white inline-flex items-center justify-center mb-5">
                    <Check className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
                  </div>
                  <p className="text-xs text-neutral-500 tabular-nums">
                    Order #{latestOrder.orderNumber} · {latestOrder.createdAt}
                  </p>
                  <h2
                    className="mt-2 text-2xl font-normal text-neutral-950"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Order Confirmed
                  </h2>
                  <p className="mt-2 text-sm text-neutral-600">
                    {latestOrder.status}. A confirmation email has been sent to{' '}
                    <span className="text-neutral-950 font-medium">{latestOrder.shipping.email}</span>.
                  </p>

                  <div className="mt-6 pt-6 border-t border-neutral-200 space-y-3">
                    {latestOrder.items.map((item) => (
                      <div key={item.key} className="flex items-center justify-between text-xs gap-3">
                        <span className="text-neutral-800 truncate">
                          {item.quantity} × {item.name} ({item.size}, {item.color})
                        </span>
                        <span className="text-neutral-950 tabular-nums shrink-0">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 pt-4 border-t border-neutral-200 space-y-1.5 text-xs">
                    <div className="flex justify-between text-neutral-600">
                      <span>Delivery</span>
                      <span className="capitalize">
                        {latestOrder.shipping.deliveryMethod.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex justify-between text-neutral-600">
                      <span>Payment</span>
                      <span>
                        {latestOrder.shipping.paymentMethod === 'cod'
                          ? 'Pay on Delivery'
                          : 'Credit / Debit Card'}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm font-medium text-neutral-950 pt-2 border-t border-neutral-100 tabular-nums">
                      <span>Total Paid</span>
                      <span>{formatCurrency(latestOrder.totals.total)}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setBagStep('items');
                    onClose();
                  }}
                  className="mt-8 w-full py-3.5 text-xs font-medium tracking-[0.06em] bg-neutral-950 text-white hover:bg-neutral-800 transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            ) : cart.length === 0 ? (
              <div className="flex-1 p-8 flex flex-col items-center justify-center text-center">
                <ShoppingBag className="w-8 h-8 text-neutral-300 stroke-[1.25] mb-4" aria-hidden="true" />
                <p className="text-sm font-medium text-neutral-950">Your shopping bag is empty</p>
                <p className="mt-1 text-xs text-neutral-500 max-w-xs leading-relaxed">
                  Explore the Autumn Winter collection and select a size to add pieces to your bag.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 px-6 py-2.5 text-xs font-medium bg-neutral-950 text-white hover:bg-neutral-800 transition-colors"
                >
                  Explore Collection
                </button>
              </div>
            ) : bagStep === 'checkout' ? (
              <form onSubmit={handleCheckoutSubmit} noValidate className="p-6 flex-1 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h2
                      className="text-xl font-normal text-neutral-950"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Checkout
                    </h2>
                    <button
                      type="button"
                      onClick={() => setBagStep('items')}
                      className="text-xs text-neutral-600 underline underline-offset-4 hover:text-neutral-950"
                    >
                      Back to Bag
                    </button>
                  </div>

                  {/* Direct Shopify Checkout Banner when synced variants are in bag */}
                  {isPreparingShopifyCheckout && (
                    <div className="p-4 border border-neutral-200 bg-neutral-50 text-xs text-neutral-700">
                      Preparing secure Shopify checkout for {storeDomain}...
                    </div>
                  )}
                  {!isPreparingShopifyCheckout && shopifyCheckoutUrl && (
                    <div className="p-4 border border-neutral-950 bg-neutral-50 space-y-3">
                      <p className="text-xs text-neutral-800 leading-relaxed">
                        Your bag is synced with <span className="font-medium text-neutral-950">{storeDomain}</span>. Complete payment securely via Shopify Checkout.
                      </p>
                      <a
                        href={shopifyCheckoutUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full text-center py-3 text-xs font-medium tracking-[0.06em] bg-neutral-950 text-white hover:bg-neutral-800 transition-colors"
                      >
                        Pay on {storeDomain.replace('.myshopify.com', '')} Shopify Checkout
                      </a>
                    </div>
                  )}
                  {!isPreparingShopifyCheckout && !shopifyCheckoutUrl && (
                    <div className="p-3.5 border border-neutral-200 bg-neutral-50 flex items-center justify-between gap-3 text-xs">
                      <span className="text-neutral-600">
                        Storefront linked to <span className="text-neutral-950 font-medium">{storeDomain}</span>
                      </span>
                      <a
                        href={shopUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-neutral-950 underline underline-offset-4 whitespace-nowrap shrink-0"
                      >
                        Visit Store
                      </a>
                    </div>
                  )}

                  {/* Delivery Method */}
                  <fieldset className="space-y-2">
                    <legend className="text-xs font-medium text-neutral-950 mb-2">Delivery Method</legend>
                    {(
                      [
                        {
                          id: 'standard',
                          label: 'Standard Shipping (3–5 days)',
                          price: totals.qualifiesForFreeShipping ? 'Free' : '$9.95',
                        },
                        { id: 'express', label: 'Express Courier (1–2 days)', price: '$14.95' },
                        { id: 'store_pickup', label: 'In-Store Pickup (ZARA Flagship)', price: 'Free' },
                      ] as const
                    ).map((opt) => (
                      <label
                        key={opt.id}
                        className={`flex items-center justify-between p-3 border text-xs cursor-pointer transition-colors ${
                          checkoutForm.deliveryMethod === opt.id
                            ? 'border-neutral-950 bg-neutral-50'
                            : 'border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type="radio"
                            name="deliveryMethod"
                            value={opt.id}
                            checked={checkoutForm.deliveryMethod === opt.id}
                            onChange={() =>
                              setCheckoutForm((prev) => ({ ...prev, deliveryMethod: opt.id }))
                            }
                            className="accent-neutral-950"
                          />
                          <span className="text-neutral-900">{opt.label}</span>
                        </span>
                        <span className="tabular-nums text-neutral-700">{opt.price}</span>
                      </label>
                    ))}
                  </fieldset>

                  {/* Customer & Address Fields */}
                  <div className="space-y-3.5">
                    <div>
                      <label htmlFor="checkout-name" className="block text-xs text-neutral-600 mb-1">
                        Full Name *
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        value={checkoutForm.fullName}
                        onChange={(e) =>
                          setCheckoutForm((prev) => ({ ...prev, fullName: e.target.value }))
                        }
                        className="w-full h-10 px-3 text-sm border border-neutral-300 focus:outline-none focus:border-neutral-950"
                        placeholder="Elena Vance"
                      />
                      {formErrors.fullName && (
                        <p role="alert" className="mt-1 text-xs text-red-700">
                          {formErrors.fullName}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="checkout-email" className="block text-xs text-neutral-600 mb-1">
                          Email Address *
                        </label>
                        <input
                          id="checkout-email"
                          type="email"
                          value={checkoutForm.email}
                          onChange={(e) =>
                            setCheckoutForm((prev) => ({ ...prev, email: e.target.value }))
                          }
                          className="w-full h-10 px-3 text-sm border border-neutral-300 focus:outline-none focus:border-neutral-950"
                          placeholder="elena@example.com"
                        />
                        {formErrors.email && (
                          <p role="alert" className="mt-1 text-xs text-red-700">
                            {formErrors.email}
                          </p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="checkout-phone" className="block text-xs text-neutral-600 mb-1">
                          Phone {checkoutForm.paymentMethod === 'cod' ? '*' : '(Optional)'}
                        </label>
                        <input
                          id="checkout-phone"
                          type="tel"
                          value={checkoutForm.phone}
                          onChange={(e) =>
                            setCheckoutForm((prev) => ({ ...prev, phone: e.target.value }))
                          }
                          className="w-full h-10 px-3 text-sm border border-neutral-300 focus:outline-none focus:border-neutral-950"
                          placeholder="+1 212 555 0140"
                        />
                        {formErrors.phone && (
                          <p role="alert" className="mt-1 text-xs text-red-700">
                            {formErrors.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    {checkoutForm.deliveryMethod !== 'store_pickup' && (
                      <>
                        <div>
                          <label htmlFor="checkout-address" className="block text-xs text-neutral-600 mb-1">
                            Street Address *
                          </label>
                          <input
                            id="checkout-address"
                            type="text"
                            value={checkoutForm.address}
                            onChange={(e) =>
                              setCheckoutForm((prev) => ({ ...prev, address: e.target.value }))
                            }
                            className="w-full h-10 px-3 text-sm border border-neutral-300 focus:outline-none focus:border-neutral-950"
                            placeholder="500 Fifth Avenue, Apt 12B"
                          />
                          {formErrors.address && (
                            <p role="alert" className="mt-1 text-xs text-red-700">
                              {formErrors.address}
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label htmlFor="checkout-city" className="block text-xs text-neutral-600 mb-1">
                              City *
                            </label>
                            <input
                              id="checkout-city"
                              type="text"
                              value={checkoutForm.city}
                              onChange={(e) =>
                                setCheckoutForm((prev) => ({ ...prev, city: e.target.value }))
                              }
                              className="w-full h-10 px-3 text-sm border border-neutral-300 focus:outline-none focus:border-neutral-950"
                              placeholder="New York"
                            />
                            {formErrors.city && (
                              <p role="alert" className="mt-1 text-xs text-red-700">
                                {formErrors.city}
                              </p>
                            )}
                          </div>
                          <div>
                            <label htmlFor="checkout-postal" className="block text-xs text-neutral-600 mb-1">
                              Postal Code *
                            </label>
                            <input
                              id="checkout-postal"
                              type="text"
                              value={checkoutForm.postalCode}
                              onChange={(e) =>
                                setCheckoutForm((prev) => ({ ...prev, postalCode: e.target.value }))
                              }
                              className="w-full h-10 px-3 text-sm border border-neutral-300 focus:outline-none focus:border-neutral-950"
                              placeholder="10110"
                            />
                            {formErrors.postalCode && (
                              <p role="alert" className="mt-1 text-xs text-red-700">
                                {formErrors.postalCode}
                              </p>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Payment Method */}
                  <fieldset className="space-y-2">
                    <legend className="text-xs font-medium text-neutral-950 mb-2">Payment Method</legend>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: 'card', label: 'Card Payment' },
                          { id: 'cod', label: 'Pay on Delivery' },
                        ] as const
                      ).map((pay) => (
                        <label
                          key={pay.id}
                          className={`flex items-center gap-2 p-3 border text-xs cursor-pointer ${
                            checkoutForm.paymentMethod === pay.id
                              ? 'border-neutral-950 bg-neutral-50 font-medium'
                              : 'border-neutral-200 hover:border-neutral-400'
                          }`}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={pay.id}
                            checked={checkoutForm.paymentMethod === pay.id}
                            onChange={() =>
                              setCheckoutForm((prev) => ({ ...prev, paymentMethod: pay.id }))
                            }
                            className="accent-neutral-950"
                          />
                          <span>{pay.label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>

                {/* Order Summary & Submit */}
                <div className="pt-4 border-t border-neutral-200 space-y-2 text-xs">
                  <div className="flex justify-between text-neutral-600 tabular-nums">
                    <span>Subtotal</span>
                    <span>{formatCurrency(totals.subtotal)}</span>
                  </div>
                  {totals.discountAmount > 0 && (
                    <div className="flex justify-between text-neutral-900 tabular-nums">
                      <span>Promo ({appliedPromoCode})</span>
                      <span>−{formatCurrency(totals.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-neutral-600 tabular-nums">
                    <span>Shipping</span>
                    <span>{totals.shippingCost === 0 ? 'Free' : formatCurrency(totals.shippingCost)}</span>
                  </div>
                  <div className="flex justify-between text-neutral-600 tabular-nums">
                    <span>Estimated Tax</span>
                    <span>{formatCurrency(totals.estimatedTax)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-medium text-neutral-950 pt-2 border-t border-neutral-200 tabular-nums">
                    <span>Total</span>
                    <span>{formatCurrency(totals.total)}</span>
                  </div>

                  <button
                    type="submit"
                    className="mt-4 w-full py-3.5 text-xs font-medium tracking-[0.06em] bg-neutral-950 text-white hover:bg-neutral-800 transition-colors"
                  >
                    Place Order · {formatCurrency(totals.total)}
                  </button>
                </div>
              </form>
            ) : (
              /* BAG ITEMS VIEW */
              <>
                {/* Free Shipping Threshold Bar */}
                <div className="px-6 py-3.5 bg-neutral-50 border-b border-neutral-200">
                  <p className="text-xs text-neutral-700 tabular-nums">
                    {totals.qualifiesForFreeShipping
                      ? 'Your order qualifies for complimentary standard shipping.'
                      : `Add ${formatCurrency(totals.freeShippingRemaining)} more for complimentary standard shipping.`}
                  </p>
                  <div className="mt-2 h-1 w-full bg-neutral-200 overflow-hidden">
                    <div
                      className="h-full bg-neutral-950 transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Itemized List */}
                <ul className="flex-1 divide-y divide-neutral-200 px-6">
                  {cart.map((item) => (
                    <li key={item.key} className="py-5 flex gap-4">
                      <div className="w-20 h-28 bg-[#F5F4F2] shrink-0 overflow-hidden">
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          fallbackTitle={item.name}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-medium text-neutral-950 leading-snug">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Remove ${item.name} size ${item.size}`}
                              className="p-1 text-neutral-400 hover:text-neutral-950 transition-colors shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                            </button>
                          </div>
                          <p className="mt-1 text-xs text-neutral-500">
                            {item.color} · Size {item.size}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-neutral-300">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, -1)}
                              aria-label={`Decrease quantity for ${item.name}`}
                              className="w-8 h-8 inline-flex items-center justify-center text-neutral-700 hover:bg-neutral-100"
                            >
                              <Minus className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <span
                              data-testid={`qty-${item.productId}`}
                              className="w-8 text-center text-xs tabular-nums text-neutral-950"
                            >
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, 1)}
                              aria-label={`Increase quantity for ${item.name}`}
                              className="w-8 h-8 inline-flex items-center justify-center text-neutral-700 hover:bg-neutral-100"
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                          <span className="text-sm font-medium text-neutral-950 tabular-nums">
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Promo Code + Summary Footer */}
                <div className="px-6 py-5 border-t border-neutral-200 bg-white space-y-4">
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <label htmlFor="promo-code-input" className="sr-only">
                      Promo code
                    </label>
                    <input
                      id="promo-code-input"
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Promo code (try ZARA10)"
                      className="flex-1 h-9 px-3 text-xs border border-neutral-300 focus:outline-none focus:border-neutral-950"
                    />
                    <button
                      type="submit"
                      className="px-4 h-9 text-xs font-medium border border-neutral-950 text-neutral-950 hover:bg-neutral-950 hover:text-white transition-colors whitespace-nowrap"
                    >
                      Apply
                    </button>
                  </form>
                  {promoFeedback && (
                    <p
                      role="status"
                      className={`text-xs ${promoFeedback.valid ? 'text-neutral-900 font-medium' : 'text-red-700'}`}
                    >
                      {promoFeedback.text}
                    </p>
                  )}

                  <div className="space-y-1.5 text-xs pt-2 border-t border-neutral-100">
                    <div className="flex justify-between text-neutral-600 tabular-nums">
                      <span>Subtotal</span>
                      <span data-testid="bag-subtotal">{formatCurrency(totals.subtotal)}</span>
                    </div>
                    {totals.discountAmount > 0 && (
                      <div className="flex justify-between text-neutral-950 tabular-nums">
                        <span>Discount ({appliedPromoCode})</span>
                        <span>−{formatCurrency(totals.discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-neutral-600 tabular-nums">
                      <span>Standard Shipping</span>
                      <span>
                        {totals.shippingCost === 0 ? 'Free' : formatCurrency(totals.shippingCost)}
                      </span>
                    </div>
                    <div className="flex justify-between text-neutral-600 tabular-nums">
                      <span>Estimated Tax (8%)</span>
                      <span>{formatCurrency(totals.estimatedTax)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-medium text-neutral-950 pt-2 border-t border-neutral-200 tabular-nums">
                      <span>Estimated Total</span>
                      <span data-testid="bag-total">{formatCurrency(totals.total)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleProceedToCheckout}
                    className="w-full py-3.5 text-xs font-medium tracking-[0.06em] bg-neutral-950 text-white hover:bg-neutral-800 transition-colors"
                  >
                    Continue to Checkout
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 2: FAVORITES */}
        {activeTab === 'favorites' && (
          <div className="flex-1 overflow-y-auto p-6">
            {favorites.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <p className="text-sm font-medium text-neutral-950">No saved items yet</p>
                <p className="mt-1 text-xs text-neutral-500 max-w-xs">
                  Bookmark pieces while browsing to curate your personal seasonal edit.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-neutral-200">
                {favorites.map((product) => (
                  <li key={product.id} className="py-4 flex gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProduct(product);
                      }}
                      className="w-20 h-28 bg-[#F5F4F2] shrink-0 overflow-hidden"
                    >
                      <SafeImage
                        src={product.image}
                        alt={product.imageAlt}
                        fallbackTitle={product.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </button>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <p className="text-xs text-neutral-500 capitalize">
                          {product.department} · {product.category}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProduct(product);
                          }}
                          className="mt-0.5 text-left text-sm font-medium text-neutral-950 hover:underline underline-offset-4"
                        >
                          {product.name}
                        </button>
                        <p className="mt-1 text-xs text-neutral-700 tabular-nums">
                          {formatCurrency(product.price)}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProduct(product);
                          }}
                          className="underline underline-offset-4 text-neutral-950 font-medium"
                        >
                          Select Size
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(product.id)}
                          className="text-neutral-500 hover:text-neutral-950"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* TAB 3: ORDER HISTORY */}
        {activeTab === 'orders' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {orders.map((order) => (
              <div key={order.orderNumber} className="p-4 border border-neutral-200 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-neutral-950 tabular-nums">
                    Order #{order.orderNumber}
                  </span>
                  <span className="text-neutral-500">{order.createdAt}</span>
                </div>
                <p className="text-neutral-700">{order.status}</p>
                <div className="pt-2 border-t border-neutral-100 space-y-1">
                  {order.items.map((item) => (
                    <div key={item.key} className="flex justify-between text-neutral-600 tabular-nums">
                      <span className="truncate pr-2">
                        {item.quantity} × {item.name} ({item.size})
                      </span>
                      <span className="shrink-0">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-neutral-100 flex justify-between font-medium text-neutral-950 tabular-nums">
                  <span>Total</span>
                  <span>{formatCurrency(order.totals.total)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
