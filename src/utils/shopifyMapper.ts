import type { ColorOption, Department, Product, ProductCategory, SizeOption } from '../data/catalog';

export const DEFAULT_SHOPIFY_DOMAIN = 'b-dibody.myshopify.com';

const MYSHOPIFY_DOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.myshopify\.com$/i;
const NUMERIC_ID_RE = /^\d{1,25}$/;
const GID_VARIANT_RE = /^gid:\/\/shopify\/ProductVariant\/(\d{1,25})$/;

export interface ShopifyCheckoutLineInput {
  variantId: string;
  quantity: number;
}

export interface ShopifyPublicVariant {
  id: number | string;
  title?: string;
  option1?: string | null;
  option2?: string | null;
  option3?: string | null;
  price?: string | number;
  available?: boolean;
}

export interface ShopifyPublicProduct {
  id: number | string;
  handle: string;
  title: string;
  body_html?: string | null;
  product_type?: string | null;
  tags?: string[] | string;
  created_at?: string;
  images?: Array<{ src?: string; alt?: string | null }>;
  options?: Array<{ name?: string; values?: string[] }>;
  variants?: ShopifyPublicVariant[];
}

export interface ShopifyGraphQLProductNode {
  id: string;
  handle: string;
  title: string;
  description?: string | null;
  productType?: string | null;
  tags?: string[];
  createdAt?: string;
  featuredImage?: { url?: string; altText?: string | null } | null;
  images?: { edges?: Array<{ node: { url?: string; altText?: string | null } }> };
  options?: Array<{ name: string; values: string[] }>;
  variants?: {
    edges?: Array<{
      node: {
        id: string;
        title?: string;
        availableForSale?: boolean;
        quantityAvailable?: number | null;
        price?: { amount?: string; currencyCode?: string };
        selectedOptions?: Array<{ name: string; value: string }>;
      };
    }>;
  };
}

export function normalizeShopifyDomain(rawDomain?: string | null): string {
  const cleaned = (rawDomain ?? '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '');

  if (!cleaned) {
    return DEFAULT_SHOPIFY_DOMAIN;
  }
  if (!MYSHOPIFY_DOMAIN_RE.test(cleaned)) {
    throw new Error('Invalid Shopify store domain format. Expected "<store>.myshopify.com".');
  }
  return cleaned;
}

export function stripHtmlToText(input?: string | null): string {
  if (!input) return '';
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeHttpsUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function extractNumericVariantId(rawId: string): string | null {
  const trimmed = rawId.trim();
  if (NUMERIC_ID_RE.test(trimmed)) return trimmed;
  const match = GID_VARIANT_RE.exec(trimmed);
  return match ? match[1] : null;
}

export function toStorefrontVariantGid(rawId: string): string | null {
  const numeric = extractNumericVariantId(rawId);
  return numeric ? `gid://shopify/ProductVariant/${numeric}` : null;
}

export function validateCheckoutLines(
  rawLines: unknown,
): { valid: true; lines: ShopifyCheckoutLineInput[] } | { valid: false; error: string } {
  if (!Array.isArray(rawLines) || rawLines.length === 0) {
    return { valid: false, error: 'Checkout requires at least one line item.' };
  }
  if (rawLines.length > 50) {
    return { valid: false, error: 'Too many line items in a single checkout.' };
  }

  const normalized: ShopifyCheckoutLineInput[] = [];
  for (const entry of rawLines) {
    if (!entry || typeof entry !== 'object') {
      return { valid: false, error: 'Invalid line item format.' };
    }
    const candidate = entry as { variantId?: unknown; quantity?: unknown };
    if (typeof candidate.variantId !== 'string') {
      return { valid: false, error: 'Each line item requires a valid variantId string.' };
    }
    const numericId = extractNumericVariantId(candidate.variantId);
    if (!numericId) {
      return { valid: false, error: 'Invalid Shopify variant identifier.' };
    }
    const qty = Number(candidate.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
      return { valid: false, error: 'Quantity must be a whole number between 1 and 20.' };
    }
    normalized.push({ variantId: numericId, quantity: qty });
  }

  return { valid: true, lines: normalized };
}

export function buildShopifyCartPermalink(
  storeDomain: string,
  lines: ShopifyCheckoutLineInput[],
  promoCode?: string,
): string {
  const safeDomain = normalizeShopifyDomain(storeDomain);
  const pathSegment = lines
    .map((line) => `${extractNumericVariantId(line.variantId)}:${line.quantity}`)
    .join(',');
  const url = new URL(`https://${safeDomain}/cart/${pathSegment}`);
  const safePromo = (promoCode ?? '').trim();
  if (safePromo && /^[a-zA-Z0-9_-]{2,32}$/.test(safePromo)) {
    url.searchParams.set('discount', safePromo);
  }
  return url.toString();
}

const COLOR_HEX_MAP: Record<string, string> = {
  black: '#141414',
  preto: '#141414',
  preta: '#141414',
  noir: '#141414',
  obsidian: '#0F0F10',
  white: '#F7F7F5',
  branco: '#F7F7F5',
  branca: '#F7F7F5',
  'off white': '#F3EFE7',
  ivory: '#EDE7DC',
  marfim: '#EDE7DC',
  cream: '#EDE7DC',
  creme: '#EDE7DC',
  ecru: '#EAE5DA',
  beige: '#D5C7B2',
  bege: '#D5C7B2',
  sand: '#CFC4B2',
  areia: '#CFC4B2',
  nude: '#D6B8A3',
  taupe: '#9C8D7E',
  brown: '#4A3428',
  marrom: '#4A3428',
  espresso: '#372821',
  chocolate: '#3F2B21',
  mocha: '#6F5243',
  camel: '#B58B61',
  caramelo: '#A66D3F',
  terracota: '#A8553A',
  gold: '#C5A25D',
  dourado: '#C5A25D',
  dourada: '#C5A25D',
  silver: '#B8BDC2',
  prata: '#B8BDC2',
  grey: '#6B6D70',
  gray: '#6B6D70',
  cinza: '#7A7D82',
  grafite: '#393B3E',
  charcoal: '#393B3E',
  slate: '#50565D',
  navy: '#1B2436',
  marinho: '#1B2436',
  turquesa: '#1F8A9C',
  blue: '#2E496E',
  azul: '#2E5B88',
  red: '#7A1F24',
  vermelho: '#9E2329',
  burgundy: '#541A22',
  vinho: '#5A1B24',
  bordo: '#5A1B24',
  coral: '#D46A56',
  laranja: '#C86428',
  amarelo: '#D9B44A',
  pink: '#D8A7B1',
  rosa: '#D28A9B',
  fucsia: '#A82664',
  roxo: '#5A3B76',
  lilas: '#B59EC9',
  green: '#2E4739',
  verde: '#2E5A44',
  olive: '#565D43',
  oliva: '#565D43',
  menta: '#8FB9A8',
  sage: '#8F9C8A',
};

function guessColorHex(colorName: string): string {
  const lower = colorName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  for (const [key, hex] of Object.entries(COLOR_HEX_MAP)) {
    if (lower.includes(key)) return hex;
  }
  return '#262626';
}

function inferDepartment(text: string): Exclude<Department, 'all'> {
  const lower = text.toLowerCase();
  if (/\b(man|men|mens|menswear|homme|masculino)\b/.test(lower)) return 'man';
  if (/\b(kid|kids|child|children|baby|junior|infantil)\b/.test(lower)) return 'kids';
  if (/\b(home|candle|vase|linen|ceramic|living|decor|table|towel|casa)\b/.test(lower)) return 'home';
  return 'woman';
}

function inferCategory(text: string): Exclude<ProductCategory, 'All'> {
  const lower = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (/\b(coat|jacket|trench|bomber|parka|outerwear|puffer|casaco|jaqueta|quimono|kimono|colete)\b/.test(lower))
    return 'Outerwear';
  if (/\b(knit|sweater|cardigan|cashmere|jumper|turtleneck|pullover|trico|tricot|malha)\b/.test(lower))
    return 'Knitwear';
  if (/\b(blazer|trouser|pant|suit|tailor|shirt|skirt|legging|short|calca|saia|camisa|alfaiataria)\b/.test(lower))
    return 'Tailoring';
  if (/\b(bag|tote|shoe|boot|belt|scarf|hat|accessor|jewel|sunglass|bolsa|cinto|chapeu|sandalia|bota|acessorio)\b/.test(lower))
    return 'Accessories';
  if (/\b(vase|linen|ceramic|candle|object|home|decor|towel|vela|vaso)\b/.test(lower))
    return 'Objects';
  if (/\b(dress|gown|slip|bodysuit|jumpsuit|romper|set|vestido|macacao|macaquinho|conjunto|body|biquini|maio|top|blusa|cropped)\b/.test(lower))
    return 'Dresses';
  return 'Dresses';
}

export function mapPublicShopifyProduct(
  raw: ShopifyPublicProduct,
  storeDomain: string,
  index: number,
): Product {
  const safeDomain = normalizeShopifyDomain(storeDomain);
  const tagsList = Array.isArray(raw.tags)
    ? raw.tags
    : typeof raw.tags === 'string'
      ? raw.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

  const taxonomyText = `${raw.title} ${raw.product_type ?? ''} ${tagsList.join(' ')}`;
  const department = inferDepartment(taxonomyText);
  const category = inferCategory(taxonomyText);

  const imageUrls = (raw.images ?? [])
    .map((img) => sanitizeHttpsUrl(img.src))
    .filter((u): u is string => Boolean(u));

  const primaryImage = imageUrls[0] ?? '';
  const editorialImage = imageUrls[1];

  const options = raw.options ?? [];
  const colorOptIdx = options.findIndex((o) => /^(color|colour|cor|cores|shade|tone)/i.test((o.name ?? '').trim()));
  const sizeOptIdx = options.findIndex((o) => /^(size|tamanho|tam|length|dimension)/i.test((o.name ?? '').trim()));

  const variants = raw.variants ?? [];
  const colorNames = new Set<string>();
  const sizeMap = new Map<string, SizeOption['stock']>();
  const shopifyVariantMap: Record<string, string> = {};

  for (const v of variants) {
    const optValues = [v.option1, v.option2, v.option3];
    const colorName =
      colorOptIdx >= 0 && optValues[colorOptIdx]
        ? String(optValues[colorOptIdx])
        : 'Default';
    const sizeLabel =
      sizeOptIdx >= 0 && optValues[sizeOptIdx]
        ? String(optValues[sizeOptIdx])
        : v.title && v.title !== 'Default Title'
          ? v.title
          : 'One Size';

    colorNames.add(colorName);
    const available = v.available !== false;
    const prevStock = sizeMap.get(sizeLabel);
    sizeMap.set(sizeLabel, available ? 'in_stock' : prevStock ?? 'out_of_stock');

    const numericId = extractNumericVariantId(String(v.id));
    if (numericId) {
      shopifyVariantMap[`${colorName}::${sizeLabel}`] = numericId;
    }
  }

  const colors: ColorOption[] =
    colorNames.size > 0
      ? Array.from(colorNames).map((name) => ({ name, hex: guessColorHex(name) }))
      : [{ name: 'Default', hex: '#141414' }];

  const sizes: SizeOption[] =
    sizeMap.size > 0
      ? Array.from(sizeMap.entries()).map(([label, stock]) => ({ label, stock }))
      : [{ label: 'One Size', stock: 'in_stock' }];

  const parsedPrice = Number(variants[0]?.price ?? 0);
  const price = Number.isFinite(parsedPrice) && parsedPrice > 0 ? parsedPrice : 0;
  const description =
    stripHtmlToText(raw.body_html) ||
    `Authentic piece from ${safeDomain.replace('.myshopify.com', '')} online storefront.`;

  const tag: Product['tag'] = tagsList.some((t) => /limited/i.test(t))
    ? 'Limited Edition'
    : tagsList.some((t) => /studio/i.test(t))
      ? 'Studio'
      : 'New';

  return {
    id: `shopify-${raw.id}`,
    ref: `REF. ${String(raw.id).slice(-7)}`,
    name: raw.title.trim(),
    department,
    category,
    price,
    tag,
    image: primaryImage,
    editorialImage,
    imageAlt: raw.images?.[0]?.alt?.trim() || raw.title.trim(),
    colors,
    sizes,
    description,
    composition: raw.product_type ? `Category: ${raw.product_type}` : 'See garment care label.',
    care: 'Follow garment care instructions provided upon delivery.',
    modelInfo: `Synced live from ${safeDomain}`,
    storeAvailability: [
      { store: `${safeDomain} Online Store`, status: sizes.some((s) => s.stock !== 'out_of_stock') ? 'Available' : 'Unavailable' },
    ],
    releaseOrder: Math.max(1, 1000 - index),
    shopifyHandle: raw.handle,
    shopifyProductUrl: `https://${safeDomain}/products/${encodeURIComponent(raw.handle)}`,
    shopifyVariantMap,
  };
}

export function mapGraphQLShopifyProduct(
  node: ShopifyGraphQLProductNode,
  storeDomain: string,
  index: number,
): Product {
  const safeDomain = normalizeShopifyDomain(storeDomain);
  const tagsList = node.tags ?? [];
  const taxonomyText = `${node.title} ${node.productType ?? ''} ${tagsList.join(' ')}`;
  const department = inferDepartment(taxonomyText);
  const category = inferCategory(taxonomyText);

  const imageUrls = [
    sanitizeHttpsUrl(node.featuredImage?.url),
    ...(node.images?.edges ?? []).map((e) => sanitizeHttpsUrl(e.node.url)),
  ].filter((u, idx, arr): u is string => Boolean(u) && arr.indexOf(u) === idx);

  const variantNodes = (node.variants?.edges ?? []).map((e) => e.node);
  const colorNames = new Set<string>();
  const sizeMap = new Map<string, SizeOption['stock']>();
  const shopifyVariantMap: Record<string, string> = {};

  for (const v of variantNodes) {
    const selected = v.selectedOptions ?? [];
    const colorOpt = selected.find((o) => /^(color|colour|cor|cores|shade|tone)/i.test(o.name.trim()));
    const sizeOpt = selected.find((o) => /^(size|tamanho|tam|length|dimension)/i.test(o.name.trim()));

    const colorName = colorOpt?.value ?? 'Default';
    const sizeLabel =
      sizeOpt?.value ?? (v.title && v.title !== 'Default Title' ? v.title : 'One Size');

    colorNames.add(colorName);

    let stock: SizeOption['stock'] = 'in_stock';
    if (v.availableForSale === false) {
      stock = 'out_of_stock';
    } else if (typeof v.quantityAvailable === 'number' && v.quantityAvailable > 0 && v.quantityAvailable <= 3) {
      stock = 'low_stock';
    }

    const prev = sizeMap.get(sizeLabel);
    if (!prev || prev === 'out_of_stock') {
      sizeMap.set(sizeLabel, stock);
    }

    const numericId = extractNumericVariantId(v.id);
    if (numericId) {
      shopifyVariantMap[`${colorName}::${sizeLabel}`] = numericId;
    }
  }

  const colors: ColorOption[] =
    colorNames.size > 0
      ? Array.from(colorNames).map((name) => ({ name, hex: guessColorHex(name) }))
      : [{ name: 'Default', hex: '#141414' }];

  const sizes: SizeOption[] =
    sizeMap.size > 0
      ? Array.from(sizeMap.entries()).map(([label, stock]) => ({ label, stock }))
      : [{ label: 'One Size', stock: 'in_stock' }];

  const parsedPrice = Number(variantNodes[0]?.price?.amount ?? 0);
  const price = Number.isFinite(parsedPrice) && parsedPrice > 0 ? parsedPrice : 0;

  return {
    id: `shopify-${node.handle}`,
    ref: `REF. ${node.id.slice(-7)}`,
    name: node.title.trim(),
    department,
    category,
    price,
    tag: tagsList.some((t) => /limited/i.test(t)) ? 'Limited Edition' : 'New',
    image: imageUrls[0] ?? '',
    editorialImage: imageUrls[1],
    imageAlt: node.featuredImage?.altText?.trim() || node.title.trim(),
    colors,
    sizes,
    description:
      stripHtmlToText(node.description) ||
      `Synced directly from ${safeDomain.replace('.myshopify.com', '')} Shopify storefront.`,
    composition: node.productType ? `Category: ${node.productType}` : 'See garment care label.',
    care: 'Follow garment care instructions provided upon delivery.',
    modelInfo: `Synced live from ${safeDomain}`,
    storeAvailability: [
      {
        store: `${safeDomain} Online Store`,
        status: sizes.some((s) => s.stock !== 'out_of_stock') ? 'Available' : 'Unavailable',
      },
    ],
    releaseOrder: Math.max(1, 1000 - index),
    shopifyHandle: node.handle,
    shopifyProductUrl: `https://${safeDomain}/products/${encodeURIComponent(node.handle)}`,
    shopifyVariantMap,
  };
}
