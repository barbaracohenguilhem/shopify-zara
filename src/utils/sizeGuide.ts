import type { Department, Product, ProductCategory } from '../data/catalog';

export type MeasurementUnit = 'cm' | 'in';

export type SizeGuideKey = 'woman' | 'man' | 'kids' | 'objects';

export interface MeasurementRange {
  minCm: number;
  maxCm: number;
}

export interface SizeGuideRow {
  label: string;
  br?: string;
  brCode?: string;
  us?: string;
  eu?: string;
  uk?: string;
  aliases: string[];
  primary: MeasurementRange; // Bust / Chest / Height
  secondary: MeasurementRange; // Waist / Chest (kids)
  tertiary: MeasurementRange; // Hip / Waist (kids)
  fourth?: MeasurementRange; // Shoulder / Sleeve / Hip (kids)
}

export interface SizeGuideChart {
  key: SizeGuideKey;
  title: string;
  subtitle: string;
  fitScaleLabel: 'Fitted' | 'True to Size' | 'Relaxed';
  fitScaleIndex: 0 | 1 | 2;
  fitNote: string;
  showConversions: boolean;
  columns: {
    primary: string;
    secondary: string;
    tertiary: string;
    fourth?: string;
  };
  rows: SizeGuideRow[];
  howToMeasure: Array<{
    area: string;
    detail: string;
  }>;
}

const WOMAN_ROWS: SizeGuideRow[] = [
  {
    label: 'XXS / PP',
    br: 'PP (34)',
    brCode: 'PP',
    us: '0',
    eu: '32',
    uk: '4',
    aliases: ['XXS', 'PP', '34'],
    primary: { minCm: 78, maxCm: 81 },
    secondary: { minCm: 60, maxCm: 63 },
    tertiary: { minCm: 86, maxCm: 89 },
    fourth: { minCm: 36, maxCm: 37 },
  },
  {
    label: 'XS / P',
    br: 'P (36)',
    brCode: 'P',
    us: '2',
    eu: '34',
    uk: '6',
    aliases: ['XS', 'P', '36'],
    primary: { minCm: 82, maxCm: 85 },
    secondary: { minCm: 64, maxCm: 67 },
    tertiary: { minCm: 90, maxCm: 93 },
    fourth: { minCm: 37, maxCm: 38 },
  },
  {
    label: 'S / M',
    br: 'M (38)',
    brCode: 'M',
    us: '4',
    eu: '36',
    uk: '8',
    aliases: ['S', '38'],
    primary: { minCm: 86, maxCm: 89 },
    secondary: { minCm: 68, maxCm: 71 },
    tertiary: { minCm: 94, maxCm: 97 },
    fourth: { minCm: 38, maxCm: 39 },
  },
  {
    label: 'M / G',
    br: 'G (40)',
    brCode: 'G',
    us: '6',
    eu: '38',
    uk: '10',
    aliases: ['M', 'G', '40'],
    primary: { minCm: 90, maxCm: 94 },
    secondary: { minCm: 72, maxCm: 76 },
    tertiary: { minCm: 98, maxCm: 102 },
    fourth: { minCm: 39, maxCm: 40.5 },
  },
  {
    label: 'L / GG',
    br: 'GG (42)',
    brCode: 'GG',
    us: '8–10',
    eu: '40–42',
    uk: '12',
    aliases: ['L', 'GG', '42'],
    primary: { minCm: 95, maxCm: 100 },
    secondary: { minCm: 77, maxCm: 82 },
    tertiary: { minCm: 103, maxCm: 108 },
    fourth: { minCm: 41, maxCm: 42 },
  },
  {
    label: 'XL',
    br: 'XG (44)',
    brCode: 'XG',
    us: '12',
    eu: '44',
    uk: '14',
    aliases: ['XL', 'XG', '44'],
    primary: { minCm: 101, maxCm: 106 },
    secondary: { minCm: 83, maxCm: 88 },
    tertiary: { minCm: 109, maxCm: 114 },
    fourth: { minCm: 42.5, maxCm: 44 },
  },
];

const MAN_ROWS: SizeGuideRow[] = [
  {
    label: 'XS',
    br: 'PP',
    us: '34',
    eu: '44',
    uk: '34',
    aliases: ['XS', 'PP', '44'],
    primary: { minCm: 86, maxCm: 90 },
    secondary: { minCm: 72, maxCm: 76 },
    tertiary: { minCm: 88, maxCm: 92 },
    fourth: { minCm: 62, maxCm: 63 },
  },
  {
    label: 'S',
    br: 'P',
    us: '36',
    eu: '46',
    uk: '36',
    aliases: ['S', 'P', '46'],
    primary: { minCm: 91, maxCm: 96 },
    secondary: { minCm: 77, maxCm: 81 },
    tertiary: { minCm: 93, maxCm: 97 },
    fourth: { minCm: 63, maxCm: 64.5 },
  },
  {
    label: 'M',
    br: 'M',
    us: '38–40',
    eu: '48–50',
    uk: '38',
    aliases: ['M', '48', '50'],
    primary: { minCm: 97, maxCm: 102 },
    secondary: { minCm: 82, maxCm: 87 },
    tertiary: { minCm: 98, maxCm: 103 },
    fourth: { minCm: 65, maxCm: 66 },
  },
  {
    label: 'L',
    br: 'G',
    us: '42',
    eu: '52',
    uk: '42',
    aliases: ['L', 'G', '52'],
    primary: { minCm: 103, maxCm: 108 },
    secondary: { minCm: 88, maxCm: 93 },
    tertiary: { minCm: 104, maxCm: 109 },
    fourth: { minCm: 66.5, maxCm: 68 },
  },
  {
    label: 'XL',
    br: 'GG',
    us: '44',
    eu: '54',
    uk: '44',
    aliases: ['XL', 'GG', '54'],
    primary: { minCm: 109, maxCm: 115 },
    secondary: { minCm: 94, maxCm: 100 },
    tertiary: { minCm: 110, maxCm: 116 },
    fourth: { minCm: 68, maxCm: 69.5 },
  },
];

const KIDS_ROWS: SizeGuideRow[] = [
  {
    label: '4-5Y',
    eu: '110',
    aliases: ['4-5Y', '4Y', '5Y', '110'],
    primary: { minCm: 104, maxCm: 110 },
    secondary: { minCm: 56, maxCm: 58 },
    tertiary: { minCm: 53, maxCm: 55 },
    fourth: { minCm: 59, maxCm: 62 },
  },
  {
    label: '6-7Y',
    eu: '122',
    aliases: ['6-7Y', '6Y', '7Y', '122'],
    primary: { minCm: 116, maxCm: 122 },
    secondary: { minCm: 59, maxCm: 62 },
    tertiary: { minCm: 56, maxCm: 58 },
    fourth: { minCm: 63, maxCm: 66 },
  },
  {
    label: '8-9Y',
    eu: '134',
    aliases: ['8-9Y', '8Y', '9Y', '134'],
    primary: { minCm: 128, maxCm: 134 },
    secondary: { minCm: 64, maxCm: 68 },
    tertiary: { minCm: 59, maxCm: 62 },
    fourth: { minCm: 69, maxCm: 73 },
  },
  {
    label: '10-12Y',
    eu: '146–152',
    aliases: ['10-12Y', '10Y', '11Y', '12Y', '146', '152'],
    primary: { minCm: 140, maxCm: 152 },
    secondary: { minCm: 71, maxCm: 77 },
    tertiary: { minCm: 63, maxCm: 67 },
    fourth: { minCm: 76, maxCm: 83 },
  },
  {
    label: '13-14Y',
    eu: '164',
    aliases: ['13-14Y', '13Y', '14Y', '164'],
    primary: { minCm: 158, maxCm: 164 },
    secondary: { minCm: 80, maxCm: 84 },
    tertiary: { minCm: 68, maxCm: 71 },
    fourth: { minCm: 86, maxCm: 90 },
  },
];

const OBJECTS_ROWS: SizeGuideRow[] = [
  {
    label: 'Small / Compact',
    aliases: ['S', 'Small', 'Compact'],
    primary: { minCm: 18, maxCm: 24 },
    secondary: { minCm: 12, maxCm: 18 },
    tertiary: { minCm: 8, maxCm: 12 },
  },
  {
    label: 'One Size / Standard',
    aliases: ['One Size', 'OS', 'Único', 'U'],
    primary: { minCm: 28, maxCm: 38 },
    secondary: { minCm: 20, maxCm: 30 },
    tertiary: { minCm: 12, maxCm: 16 },
  },
  {
    label: 'Table Linen (6–8 Guests)',
    aliases: ['170 x 250 cm', 'L', 'Large'],
    primary: { minCm: 170, maxCm: 170 },
    secondary: { minCm: 250, maxCm: 250 },
    tertiary: { minCm: 25, maxCm: 35 },
  },
];

export function cmToInches(cm: number): number {
  return Math.round((cm / 2.54) * 10) / 10;
}

export function inchesToCm(inches: number): number {
  return Math.round(inches * 2.54 * 10) / 10;
}

export function formatMeasurementRange(range: MeasurementRange, unit: MeasurementUnit): string {
  if (unit === 'cm') {
    return range.minCm === range.maxCm
      ? `${range.minCm}`
      : `${range.minCm}–${range.maxCm}`;
  }
  const minIn = cmToInches(range.minCm);
  const maxIn = cmToInches(range.maxCm);
  return minIn === maxIn ? `${minIn.toFixed(1)}` : `${minIn.toFixed(1)}–${maxIn.toFixed(1)}`;
}

export function inferFitProfile(
  product: Pick<Product, 'name' | 'description' | 'category'>,
): { label: 'Fitted' | 'True to Size' | 'Relaxed'; index: 0 | 1 | 2; note: string } {
  const haystack = `${product.name} ${product.description}`.toLowerCase();
  if (/oversized|relaxed|wide-leg|boxy|fluid/.test(haystack)) {
    return {
      label: 'Relaxed',
      index: 2,
      note: 'Designed with an architectural relaxed drape. Take your usual size for the intended silhouette, or size down for a closer line.',
    };
  }
  if (/fitted|body|slim|sculpted|bias-cut|biqu[ií]ni|macac[aã]o/.test(haystack)) {
    return {
      label: 'Fitted',
      index: 0,
      note: 'Cut close to the body for a sculpted silhouette. If you are between sizes, we recommend sizing up for ease of movement.',
    };
  }
  return {
    label: 'True to Size',
    index: 1,
    note: 'Tailored to standard studio measurements. Choose your regular size for a balanced, clean fit.',
  };
}

export function resolveSizeGuideKey(
  department: Exclude<Department, 'all'>,
  category: Exclude<ProductCategory, 'All'>,
): SizeGuideKey {
  if (department === 'home' || category === 'Objects' || category === 'Accessories') {
    return 'objects';
  }
  if (department === 'man') return 'man';
  if (department === 'kids') return 'kids';
  return 'woman';
}

export function getSizeGuideForProduct(
  product: Pick<Product, 'department' | 'category' | 'name' | 'description'>,
): SizeGuideChart {
  const key = resolveSizeGuideKey(product.department, product.category);
  const fit = inferFitProfile(product);

  if (key === 'man') {
    return {
      key,
      title: 'Menswear Size Guide',
      subtitle: 'Body measurements and international tailoring conversions.',
      fitScaleLabel: fit.label,
      fitScaleIndex: fit.index,
      fitNote: fit.note,
      showConversions: true,
      columns: {
        primary: 'Chest',
        secondary: 'Waist',
        tertiary: 'Hip',
        fourth: 'Sleeve',
      },
      rows: MAN_ROWS,
      howToMeasure: [
        {
          area: 'Chest',
          detail: 'Measure horizontally around the fullest part of your chest under the arms, keeping the tape level.',
        },
        {
          area: 'Waist',
          detail: 'Measure around your natural waistline above the hip bone without pulling the tape tight.',
        },
        {
          area: 'Sleeve',
          detail: 'Measure from the edge of the shoulder down the outside of a slightly bent arm to the wrist bone.',
        },
      ],
    };
  }

  if (key === 'kids') {
    return {
      key,
      title: 'Kids Size Guide',
      subtitle: 'Use height as the primary reference for the most accurate comfort fit.',
      fitScaleLabel: fit.label,
      fitScaleIndex: fit.index,
      fitNote: fit.note,
      showConversions: false,
      columns: {
        primary: 'Height',
        secondary: 'Chest',
        tertiary: 'Waist',
        fourth: 'Hip',
      },
      rows: KIDS_ROWS,
      howToMeasure: [
        {
          area: 'Height',
          detail: 'Measure barefoot standing straight against a wall from the top of the head to the floor.',
        },
        {
          area: 'Chest',
          detail: 'Measure around the fullest part of the chest with arms relaxed at the sides.',
        },
        {
          area: 'Waist & Hip',
          detail: 'Measure comfortably around the natural waist and the widest part of the hips.',
        },
      ],
    };
  }

  if (key === 'objects') {
    return {
      key,
      title: 'Dimensions & Proportions',
      subtitle: 'Reference scale for accessories, vessels, and home textiles.',
      fitScaleLabel: 'True to Size',
      fitScaleIndex: 1,
      fitNote: 'Exact piece dimensions are listed on the product card under specifications. Allow ±1 cm variance on hand-finished pieces.',
      showConversions: false,
      columns: {
        primary: 'Width',
        secondary: 'Height / Length',
        tertiary: 'Depth / Drop',
      },
      rows: OBJECTS_ROWS,
      howToMeasure: [
        {
          area: 'Accessories & Bags',
          detail: 'Measured flat across the widest base width, vertical body height (excluding handle drop), and gusset depth.',
        },
        {
          area: 'Table Linens',
          detail: 'Add 50–60 cm to both table width and length to allow an architectural 25–30 cm overhang on each side.',
        },
        {
          area: 'Hand-Thrown Objects',
          detail: 'Each stoneware piece is wheel-thrown individually; subtle variations in rim diameter are part of the craft.',
        },
      ],
    };
  }

  return {
    key: 'woman',
    title: 'Womenswear Size Guide',
    subtitle: 'Body measurements with BR, US, EU, and UK international equivalents.',
    fitScaleLabel: fit.label,
    fitScaleIndex: fit.index,
    fitNote: fit.note,
    showConversions: true,
    columns: {
      primary: 'Bust',
      secondary: 'Waist',
      tertiary: 'Hip',
      fourth: 'Shoulder',
    },
    rows: WOMAN_ROWS,
    howToMeasure: [
      {
        area: 'Bust',
        detail: 'Measure horizontally across the fullest part of your bust while standing relaxed with arms at your sides.',
      },
      {
        area: 'Waist',
        detail: 'Measure around the narrowest part of your natural torso, just above the navel.',
      },
      {
        area: 'Hip',
        detail: 'Stand with feet together and measure around the fullest part of your hips and seat.',
      },
    ],
  };
}

export function findMatchingProductSize(
  row: SizeGuideRow,
  productSizes: Array<{ label: string; stock: 'in_stock' | 'low_stock' | 'out_of_stock' }>,
): { label: string; stock: 'in_stock' | 'low_stock' | 'out_of_stock' } | null {
  const isBrazilianSizing = productSizes.some((s) =>
    /^(PP|P|G|GG|XG)$/i.test(s.label.trim()),
  );

  if (isBrazilianSizing && row.brCode) {
    const targetBr = row.brCode.toUpperCase();
    const match = productSizes.find((s) => s.label.trim().toUpperCase() === targetBr);
    return match ?? null;
  }

  const normalizedAliases = new Set(row.aliases.map((a) => a.trim().toUpperCase()));
  normalizedAliases.add(row.label.trim().toUpperCase());

  for (const size of productSizes) {
    const clean = size.label.trim().toUpperCase();
    if (normalizedAliases.has(clean)) {
      return size;
    }
  }
  return null;
}

export function recommendSizeFromMeasurements(
  chart: SizeGuideChart,
  inputs: { primary?: number; secondary?: number; tertiary?: number },
  unit: MeasurementUnit,
): SizeGuideRow | null {
  if (chart.key === 'objects') return null;

  const toCm = (val?: number) => {
    if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) return null;
    return unit === 'in' ? inchesToCm(val) : val;
  };

  const p = toCm(inputs.primary);
  const s = toCm(inputs.secondary);
  const t = toCm(inputs.tertiary);

  if (p === null && s === null && t === null) return null;

  let bestRow: SizeGuideRow | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const row of chart.rows) {
    let score = 0;
    const addPenalty = (val: number | null, range: MeasurementRange) => {
      if (val === null) return;
      if (val < range.minCm) {
        score += (range.minCm - val) * 1.1;
      } else if (val > range.maxCm) {
        // Penalize being too tight slightly more than being slightly roomy
        score += (val - range.maxCm) * 1.4;
      } else {
        const mid = (range.minCm + range.maxCm) / 2;
        score += Math.abs(val - mid) * 0.1;
      }
    };

    addPenalty(p, row.primary);
    addPenalty(s, row.secondary);
    addPenalty(t, row.tertiary);

    if (score < bestScore) {
      bestScore = score;
      bestRow = row;
    }
  }

  return bestRow;
}
