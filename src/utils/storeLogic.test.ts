import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/catalog';
import {
  addItemToCart,
  calculateCartTotals,
  evaluatePromoCode,
  filterAndSortProducts,
  getCartCount,
  removeCartItem,
  updateCartQuantity,
  validateCheckoutForm,
  type CheckoutFormValues,
} from './storeLogic';

test('filterAndSortProducts filters by department, category, query, and sorts by price', () => {
  const womanOuterwear = filterAndSortProducts(PRODUCTS, {
    department: 'woman',
    category: 'Outerwear',
    sortBy: 'price_asc',
  });
  assert.equal(womanOuterwear.length, 2);
  assert.ok(womanOuterwear[0].price <= womanOuterwear[1].price);

  const searchCoat = filterAndSortProducts(PRODUCTS, {
    department: 'all',
    category: 'All',
    searchQuery: 'coat',
    sortBy: 'featured',
  });
  assert.ok(searchCoat.length >= 2);
  assert.ok(searchCoat.every((p) => `${p.name} ${p.description}`.toLowerCase().includes('coat')));
});

test('cart operations add, merge duplicates, update quantities, and remove items', () => {
  const coat = PRODUCTS[0];
  let cart = addItemToCart([], coat, 'Black', 'M');
  assert.equal(getCartCount(cart), 1);

  cart = addItemToCart(cart, coat, 'Black', 'M');
  assert.equal(cart.length, 1);
  assert.equal(getCartCount(cart), 2);

  cart = addItemToCart(cart, coat, 'Black', 'S');
  assert.equal(cart.length, 2);
  assert.equal(getCartCount(cart), 3);

  cart = updateCartQuantity(cart, cart[0].key, -1);
  assert.equal(getCartCount(cart), 2);

  cart = removeCartItem(cart, cart[1].key);
  assert.equal(cart.length, 1);
  assert.equal(getCartCount(cart), 1);
});

test('calculateCartTotals handles free shipping threshold, promo discounts, and delivery methods', () => {
  const kidsSet = PRODUCTS.find((p) => p.id === 'zk-merino-cable-cardigan-set')!;
  const cart = addItemToCart([], kidsSet, 'Oatmeal', '6-7Y'); // $79

  const standardUnderThreshold = calculateCartTotals(cart, 0, 'standard');
  assert.equal(standardUnderThreshold.subtotal, 79);
  assert.equal(standardUnderThreshold.shippingCost, 9.95);
  assert.equal(standardUnderThreshold.qualifiesForFreeShipping, false);
  assert.equal(standardUnderThreshold.freeShippingRemaining, 71);

  const twoSets = updateCartQuantity(cart, cart[0].key, 1); // $158
  const freeShipping = calculateCartTotals(twoSets, 0, 'standard');
  assert.equal(freeShipping.qualifiesForFreeShipping, true);
  assert.equal(freeShipping.shippingCost, 0);

  const promo = evaluatePromoCode('zara10');
  assert.equal(promo.valid, true);
  assert.equal(promo.discountRate, 0.1);

  const discounted = calculateCartTotals(twoSets, promo.discountRate, 'express');
  assert.equal(discounted.discountAmount, 15.8);
  assert.equal(discounted.shippingCost, 14.95);
});

test('validateCheckoutForm rejects empty required fields and validates COD phone', () => {
  const emptyForm: CheckoutFormValues = {
    fullName: '',
    email: 'invalid-email',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    deliveryMethod: 'standard',
    paymentMethod: 'cod',
  };
  const errors = validateCheckoutForm(emptyForm);
  assert.ok(errors.fullName);
  assert.ok(errors.email);
  assert.ok(errors.address);
  assert.ok(errors.city);
  assert.ok(errors.postalCode);
  assert.ok(errors.phone);

  const validPickup: CheckoutFormValues = {
    fullName: 'Clara Vega',
    email: 'clara@example.com',
    phone: '+1 212 555 0199',
    address: '',
    city: '',
    postalCode: '',
    deliveryMethod: 'store_pickup',
    paymentMethod: 'card',
  };
  const pickupErrors = validateCheckoutForm(validPickup);
  assert.equal(Object.keys(pickupErrors).length, 0);
});
