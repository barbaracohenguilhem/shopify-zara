import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import {
  DEFAULT_SHOPIFY_DOMAIN,
  buildShopifyCartPermalink,
  mapGraphQLShopifyProduct,
  mapPublicShopifyProduct,
  normalizeShopifyDomain,
  sanitizeHttpsUrl,
  toStorefrontVariantGid,
  validateCheckoutLines,
  type ShopifyGraphQLProductNode,
  type ShopifyPublicProduct,
} from './src/utils/shopifyMapper.ts';
import { generateShopifyLiquidThemeFiles } from './src/utils/shopifyThemeGenerator.ts';
import { createZipBuffer } from './src/utils/zipBuilder.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SHOPIFY_API_VERSION = '2025-01';
const FETCH_TIMEOUT_MS = 8000;

const STOREFRONT_PRODUCTS_QUERY = `
  query StorefrontCatalog($first: Int!) {
    shop {
      name
      primaryDomain {
        url
      }
    }
    products(first: $first, sortKey: BEST_SELLING) {
      edges {
        node {
          id
          handle
          title
          description
          productType
          tags
          createdAt
          featuredImage {
            url
            altText
          }
          images(first: 4) {
            edges {
              node {
                url
                altText
              }
            }
          }
          options {
            name
            values
          }
          variants(first: 30) {
            edges {
              node {
                id
                title
                availableForSale
                quantityAvailable
                price {
                  amount
                  currencyCode
                }
                selectedOptions {
                  name
                  value
                }
              }
            }
          }
        }
      }
    }
  }
`;

const STOREFRONT_CART_CREATE_MUTATION = `
  mutation CreateShopifyCart($lines: [CartLineInput!]!, $discountCodes: [String!]) {
    cartCreate(input: { lines: $lines, discountCodes: $discountCodes }) {
      cart {
        id
        checkoutUrl
      }
      userErrors {
        field
        message
      }
    }
  }
`;

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function getConfiguredStoreDomain(): string {
  try {
    return normalizeShopifyDomain(process.env.SHOPIFY_STORE_DOMAIN || DEFAULT_SHOPIFY_DOMAIN);
  } catch {
    return DEFAULT_SHOPIFY_DOMAIN;
  }
}

async function fetchFromStorefrontGraphQL(domain: string, token: string) {
  const endpoint = `https://${domain}/api/${SHOPIFY_API_VERSION}/graphql.json`;
  const response = await fetchWithTimeout(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': token,
    },
    body: JSON.stringify({
      query: STOREFRONT_PRODUCTS_QUERY,
      variables: { first: 40 },
    }),
  });

  if (!response.ok) {
    throw new Error(`Shopify Storefront API returned HTTP ${response.status}`);
  }

  const payload = (await response.json()) as {
    data?: {
      shop?: { name?: string; primaryDomain?: { url?: string } };
      products?: { edges?: Array<{ node: ShopifyGraphQLProductNode }> };
    };
    errors?: Array<{ message?: string }>;
  };

  if (payload.errors?.length) {
    throw new Error(payload.errors[0]?.message || 'Shopify Storefront GraphQL error');
  }

  const nodes = (payload.data?.products?.edges ?? []).map((e) => e.node);
  const products = nodes.map((node, idx) => mapGraphQLShopifyProduct(node, domain, idx));

  return {
    shopName: payload.data?.shop?.name || domain.replace('.myshopify.com', ''),
    shopUrl: sanitizeHttpsUrl(payload.data?.shop?.primaryDomain?.url) || `https://${domain}`,
    products,
  };
}

async function fetchFromPublicProductsJson(domain: string) {
  const endpoint = `https://${domain}/products.json?limit=50`;
  const response = await fetchWithTimeout(endpoint, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      'User-Agent': 'ShopifyHeadlessStorefront/1.0',
    },
    redirect: 'manual',
  });

  if (response.status >= 300 && response.status < 400) {
    const location = response.headers.get('location') || '';
    if (location.includes('/password')) {
      return { locked: true as const, products: [] };
    }
  }

  if (!response.ok) {
    return { locked: false as const, products: [] };
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return { locked: true as const, products: [] };
  }

  const payload = (await response.json()) as { products?: ShopifyPublicProduct[] };
  const rawList = Array.isArray(payload.products) ? payload.products : [];
  const products = rawList.map((item, idx) => mapPublicShopifyProduct(item, domain, idx));
  return { locked: false as const, products };
}

async function startServer() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 3000;

  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/shopify/catalog', async (_req, res) => {
    const storeDomain = getConfiguredStoreDomain();
    const storefrontToken = (process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN || '').trim();
    let graphqlError = '';

    if (storefrontToken) {
      try {
        const result = await fetchFromStorefrontGraphQL(storeDomain, storefrontToken);
        if (result.products.length > 0) {
          return res.json({
            connected: true,
            source: 'shopify_storefront_api',
            storeDomain,
            shopName: result.shopName,
            shopUrl: result.shopUrl,
            products: result.products,
          });
        }
      } catch (err) {
        graphqlError = err instanceof Error ? err.message : 'Unable to reach Shopify Storefront API';
      }
    }

    try {
      const publicFeed = await fetchFromPublicProductsJson(storeDomain);
      if (publicFeed.products.length > 0) {
        return res.json({
          connected: true,
          source: 'shopify_public_json',
          storeDomain,
          shopName: storeDomain.replace('.myshopify.com', ''),
          shopUrl: `https://${storeDomain}`,
          products: publicFeed.products,
        });
      }

      return res.json({
        connected: false,
        source: 'fallback',
        storeDomain,
        shopName: storeDomain.replace('.myshopify.com', ''),
        shopUrl: `https://${storeDomain}`,
        reason:
          graphqlError ||
          (publicFeed.locked
            ? 'Storefront is password-protected. Add a valid SHOPIFY_STOREFRONT_ACCESS_TOKEN in Secrets to sync live products.'
            : 'No published products found yet.'),
        products: [],
      });
    } catch {
      return res.json({
        connected: false,
        source: 'fallback',
        storeDomain,
        shopName: storeDomain.replace('.myshopify.com', ''),
        shopUrl: `https://${storeDomain}`,
        reason: graphqlError || 'Unable to sync Shopify catalog right now.',
        products: [],
      });
    }
  });

  app.post('/api/shopify/checkout', async (req, res) => {
    const storeDomain = getConfiguredStoreDomain();
    const storefrontToken = (process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN || '').trim();
    const body = req.body as { items?: unknown; promoCode?: unknown };

    const validation = validateCheckoutLines(body?.items);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const promoCode = typeof body?.promoCode === 'string' ? body.promoCode.trim() : '';

    if (storefrontToken) {
      try {
        const endpoint = `https://${storeDomain}/api/${SHOPIFY_API_VERSION}/graphql.json`;
        const gqlLines = validation.lines
          .map((line) => ({
            merchandiseId: toStorefrontVariantGid(line.variantId),
            quantity: line.quantity,
          }))
          .filter((l): l is { merchandiseId: string; quantity: number } => Boolean(l.merchandiseId));

        const discountCodes =
          promoCode && /^[a-zA-Z0-9_-]{2,32}$/.test(promoCode) ? [promoCode] : [];

        const response = await fetchWithTimeout(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Shopify-Storefront-Access-Token': storefrontToken,
          },
          body: JSON.stringify({
            query: STOREFRONT_CART_CREATE_MUTATION,
            variables: { lines: gqlLines, discountCodes },
          }),
        });

        if (response.ok) {
          const payload = (await response.json()) as {
            data?: {
              cartCreate?: {
                cart?: { checkoutUrl?: string };
                userErrors?: Array<{ message?: string }>;
              };
            };
          };
          const checkoutUrl = sanitizeHttpsUrl(payload.data?.cartCreate?.cart?.checkoutUrl);
          if (checkoutUrl) {
            return res.json({
              mode: 'storefront_api',
              checkoutUrl,
              storeDomain,
            });
          }
        }
      } catch {
        // Fall through to official Shopify cart permalink below
      }
    }

    const permalink = buildShopifyCartPermalink(storeDomain, validation.lines, promoCode);
    return res.json({
      mode: 'cart_permalink',
      checkoutUrl: permalink,
      storeDomain,
    });
  });

  app.get('/api/shopify-theme/files', (_req, res) => {
    const storeDomain = getConfiguredStoreDomain();
    const files = generateShopifyLiquidThemeFiles();
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.json({
      storeDomain,
      fileCount: files.length,
      files,
    });
  });

  app.get('/api/shopify-theme/download', async (_req, res) => {
    try {
      const files = generateShopifyLiquidThemeFiles();
      const zipBuffer = await createZipBuffer(
        files.map((file) => ({ path: file.path, content: file.content })),
      );
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="bdibody-editorial-shopify-theme.zip"',
      );
      res.setHeader('Content-Length', String(zipBuffer.length));
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.send(zipBuffer);
    } catch {
      return res.status(500).json({ error: 'Unable to build Shopify theme archive.' });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        return res.sendFile(indexPath);
      }
      return res.status(404).send('Build output not found.');
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
