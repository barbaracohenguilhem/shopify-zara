import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShopifyCartPermalink,
  extractNumericVariantId,
  mapGraphQLShopifyProduct,
  mapPublicShopifyProduct,
  normalizeShopifyDomain,
  sanitizeHttpsUrl,
  stripHtmlToText,
  validateCheckoutLines,
} from './shopifyMapper';

test('normalizeShopifyDomain allows valid myshopify domains and blocks invalid hosts', () => {
  assert.equal(normalizeShopifyDomain(''), 'b-dibody.myshopify.com');
  assert.equal(normalizeShopifyDomain('https://B-DIBODY.myshopify.com/admin'), 'b-dibody.myshopify.com');
  assert.throws(() => normalizeShopifyDomain('http://127.0.0.1:8080'));
  assert.throws(() => normalizeShopifyDomain('evil.com'));
  assert.throws(() => normalizeShopifyDomain('169.254.169.254'));
});

test('stripHtmlToText removes scripts and tags safely', () => {
  const dirty = '<p>Sculpted <strong>bodysuit</strong><script>alert(1)</script> &amp; soft jersey.</p>';
  assert.equal(stripHtmlToText(dirty), 'Sculpted bodysuit & soft jersey.');
});

test('sanitizeHttpsUrl permits only https URLs', () => {
  assert.equal(sanitizeHttpsUrl('https://cdn.shopify.com/img.jpg'), 'https://cdn.shopify.com/img.jpg');
  assert.equal(sanitizeHttpsUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeHttpsUrl('http://cdn.shopify.com/img.jpg'), null);
});

test('validateCheckoutLines and buildShopifyCartPermalink validate variant IDs and quantities', () => {
  const valid = validateCheckoutLines([
    { variantId: 'gid://shopify/ProductVariant/44123456789012', quantity: 2 },
    { variantId: '44987654321098', quantity: 1 },
  ]);
  assert.equal(valid.valid, true);
  if (valid.valid) {
    const url = buildShopifyCartPermalink('b-dibody.myshopify.com', valid.lines, 'ZARA10');
    assert.equal(
      url,
      'https://b-dibody.myshopify.com/cart/44123456789012:2,44987654321098:1?discount=ZARA10',
    );
  }

  assert.equal(validateCheckoutLines([]).valid, false);
  assert.equal(validateCheckoutLines([{ variantId: '../admin', quantity: 1 }]).valid, false);
  assert.equal(validateCheckoutLines([{ variantId: '12345', quantity: 0 }]).valid, false);
  assert.equal(extractNumericVariantId('gid://shopify/ProductVariant/999'), '999');
});

test('mapPublicShopifyProduct and mapGraphQLShopifyProduct map variants and variant IDs cleanly', () => {
  const mappedPublic = mapPublicShopifyProduct(
    {
      id: 90123456,
      handle: 'sculpt-bodysuit',
      title: 'Sculpting Seamless Bodysuit',
      body_html: '<p>Second-skin compression fabric.</p>',
      product_type: 'Bodysuit',
      tags: ['studio', 'new'],
      images: [{ src: 'https://cdn.shopify.com/s/files/bodysuit.jpg', alt: 'Sculpting Bodysuit' }],
      options: [
        { name: 'Color', values: ['Espresso', 'Black'] },
        { name: 'Size', values: ['S', 'M'] },
      ],
      variants: [
        { id: 111111, option1: 'Espresso', option2: 'S', price: '78.00', available: true },
        { id: 222222, option1: 'Black', option2: 'M', price: '78.00', available: true },
      ],
    },
    'b-dibody.myshopify.com',
    0,
  );

  assert.equal(mappedPublic.price, 78);
  assert.equal(mappedPublic.shopifyVariantMap?.['Espresso::S'], '111111');
  assert.equal(mappedPublic.shopifyVariantMap?.['Black::M'], '222222');
  assert.equal(mappedPublic.shopifyProductUrl, 'https://b-dibody.myshopify.com/products/sculpt-bodysuit');

  const mappedGql = mapGraphQLShopifyProduct(
    {
      id: 'gid://shopify/Product/7777777',
      handle: 'rib-tank',
      title: 'Essential Rib Knit Top',
      description: 'Soft organic cotton rib.',
      productType: 'Knitwear',
      tags: ['Limited'],
      featuredImage: { url: 'https://cdn.shopify.com/s/files/tank.jpg', altText: 'Rib Tank' },
      variants: {
        edges: [
          {
            node: {
              id: 'gid://shopify/ProductVariant/555555',
              availableForSale: true,
              quantityAvailable: 2,
              price: { amount: '54.00', currencyCode: 'USD' },
              selectedOptions: [
                { name: 'Color', value: 'Ivory' },
                { name: 'Size', value: 'M' },
              ],
            },
          },
        ],
      },
    },
    'b-dibody.myshopify.com',
    1,
  );

  assert.equal(mappedGql.category, 'Knitwear');
  assert.equal(mappedGql.sizes[0].stock, 'low_stock');
  assert.equal(mappedGql.shopifyVariantMap?.['Ivory::M'], '555555');

  const mappedPortuguese = mapPublicShopifyProduct(
    {
      id: 15467921703225,
      handle: 'macacao-ibiza',
      title: 'Macacão Ibiza',
      body_html: '<p>Macacão em tecido fluido.</p>',
      options: [
        { name: 'Cor', values: ['Preto', 'Dourado'] },
        { name: 'Tamanho', values: ['PP', 'P'] },
      ],
      variants: [
        { id: 7001, option1: 'Preto', option2: 'PP', price: '525.00', available: true },
        { id: 7002, option1: 'Dourado', option2: 'P', price: '525.00', available: false },
      ],
    },
    'b-dibody.myshopify.com',
    0,
  );
  assert.equal(mappedPortuguese.colors[0].name, 'Preto');
  assert.equal(mappedPortuguese.colors[0].hex, '#141414');
  assert.equal(mappedPortuguese.colors[1].name, 'Dourado');
  assert.equal(mappedPortuguese.sizes[0].label, 'PP');
  assert.equal(mappedPortuguese.shopifyVariantMap?.['Preto::PP'], '7001');
});
