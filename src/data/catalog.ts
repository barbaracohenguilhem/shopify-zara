export type Department = 'all' | 'woman' | 'man' | 'kids' | 'home';

export type ProductCategory =
  | 'All'
  | 'Outerwear'
  | 'Tailoring'
  | 'Knitwear'
  | 'Dresses'
  | 'Accessories'
  | 'Objects';

export interface ColorOption {
  name: string;
  hex: string;
}

export interface SizeOption {
  label: string;
  stock: 'in_stock' | 'low_stock' | 'out_of_stock';
}

export interface StoreAvailability {
  store: string;
  status: 'Available' | 'Low Stock' | 'Few units' | 'Unavailable';
}

export interface Product {
  id: string;
  ref: string;
  name: string;
  department: Exclude<Department, 'all'>;
  category: Exclude<ProductCategory, 'All'>;
  price: number;
  tag?: 'New' | 'Limited Edition' | 'Studio';
  image: string;
  editorialImage?: string;
  imageAlt: string;
  colors: ColorOption[];
  sizes: SizeOption[];
  description: string;
  composition: string;
  care: string;
  modelInfo: string;
  storeAvailability: StoreAvailability[];
  releaseOrder: number;
  shopifyHandle?: string;
  shopifyProductUrl?: string;
  shopifyVariantMap?: Record<string, string>;
}

export interface CampaignSlide {
  id: string;
  indexLabel: string;
  department: Exclude<Department, 'all'>;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  image: string;
  imageAlt: string;
  objectPosition: string;
}

export const DEPARTMENT_CATEGORIES: Record<Department, ProductCategory[]> = {
  all: ['All', 'Outerwear', 'Tailoring', 'Knitwear', 'Dresses', 'Accessories', 'Objects'],
  woman: ['All', 'Outerwear', 'Tailoring', 'Knitwear', 'Dresses', 'Accessories'],
  man: ['All', 'Outerwear', 'Tailoring'],
  kids: ['All', 'Knitwear'],
  home: ['All', 'Objects'],
};

export const TRENDING_SEARCHES = [
  'Wool Coat',
  'Cashmere',
  'Silk Dress',
  'Leather Trench',
  'Blazer',
  'Travertine',
  'Linen',
];

export const CAMPAIGN_SLIDES: CampaignSlide[] = [
  {
    id: 'slide-woman',
    indexLabel: '01 / 03',
    department: 'woman',
    kicker: 'Woman · Autumn Winter Campaign',
    title: 'Architectural Tailoring',
    subtitle: 'Sculpted wool coats, fluid silk silhouettes, and tactile winter minimalism.',
    ctaLabel: 'Explore Woman',
    image: '/src/assets/images/hero_woman_campaign_1795650422962.jpg',
    imageAlt: 'Woman wearing an oversized black double-breasted wool maxi coat in a sunlit travertine gallery',
    objectPosition: 'object-[50%_15%]',
  },
  {
    id: 'slide-man',
    indexLabel: '02 / 03',
    department: 'man',
    kicker: 'Man · Studio Editorial',
    title: 'Monochrome Proportion',
    subtitle: 'Double-faced overcoats, relaxed wool suiting, and understated urban structure.',
    ctaLabel: 'Explore Man',
    image: '/src/assets/images/hero_man_campaign_1795650424294.jpg',
    imageAlt: 'Man wearing a structured charcoal wool overcoat in a minimalist concrete atrium',
    objectPosition: 'object-[50%_18%]',
  },
  {
    id: 'slide-home',
    indexLabel: '03 / 03',
    department: 'home',
    kicker: 'Home · Raw Material Objects',
    title: 'Quiet Tactile Living',
    subtitle: 'Hand-thrown stoneware vessels, travertine plinths, and washed Belgian flax.',
    ctaLabel: 'Explore Home',
    image: '/src/assets/images/hero_home_campaign_1795650425053.jpg',
    imageAlt: 'Sunlit minimalist gallery interior with travertine table and natural linen',
    objectPosition: 'object-center',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'zw-wool-maxi-coat',
    ref: 'REF. 4369/241',
    name: 'Double-Breasted Wool Maxi Coat',
    department: 'woman',
    category: 'Outerwear',
    price: 229,
    tag: 'Studio',
    image: '/src/assets/images/prod_wool_coat_1795650425048.jpg',
    editorialImage: '/src/assets/images/hero_woman_campaign_1795650422962.jpg',
    imageAlt: 'Tailored double-breasted black wool maxi coat with wide peak lapels',
    colors: [
      { name: 'Black', hex: '#141414' },
      { name: 'Charcoal', hex: '#3D3D3D' },
    ],
    sizes: [
      { label: 'XS', stock: 'in_stock' },
      { label: 'S', stock: 'in_stock' },
      { label: 'M', stock: 'in_stock' },
      { label: 'L', stock: 'low_stock' },
      { label: 'XL', stock: 'out_of_stock' },
    ],
    description: 'Long structured wool-blend coat with architectural peak lapels, welt front pockets, and tonal horn buttons.',
    composition: '78% Recycled Wool, 22% Polyamide. Lining: 100% Viscose.',
    care: 'Dry clean only. Do not bleach. Iron at max 110°C.',
    modelInfo: 'Height: 179 cm / 5\'10" · Wearing size S',
    storeAvailability: [
      { store: 'SoHo Broadway Flagship', status: 'Available' },
      { store: 'Fifth Avenue Atelier', status: 'Low Stock' },
    ],
    releaseOrder: 12,
  },
  {
    id: 'zw-cashmere-turtleneck',
    ref: 'REF. 2893/115',
    name: 'Ribbed Cashmere Turtleneck Sweater',
    department: 'woman',
    category: 'Knitwear',
    price: 169,
    tag: 'New',
    image: '/src/assets/images/prod_cashmere_knit_1795650427347.jpg',
    imageAlt: 'Oversized ivory ribbed cashmere turtleneck sweater paired with ecru wool trousers',
    colors: [
      { name: 'Ivory', hex: '#F3EFE6' },
      { name: 'Oatmeal', hex: '#D7CDBF' },
      { name: 'Anthracite', hex: '#2F3032' },
    ],
    sizes: [
      { label: 'XS', stock: 'in_stock' },
      { label: 'S', stock: 'in_stock' },
      { label: 'M', stock: 'in_stock' },
      { label: 'L', stock: 'in_stock' },
    ],
    description: 'Relaxed silhouette knitted from GCS-certified grade-A cashmere with deep architectural ribbing.',
    composition: '100% GCS-Certified Cashmere.',
    care: 'Hand wash cold with neutral soap. Dry flat.',
    modelInfo: 'Height: 177 cm / 5\'9" · Wearing size S',
    storeAvailability: [
      { store: 'SoHo Broadway Flagship', status: 'Available' },
      { store: 'Fifth Avenue Atelier', status: 'Available' },
    ],
    releaseOrder: 11,
  },
  {
    id: 'zw-silk-satin-dress',
    ref: 'REF. 8122/044',
    name: 'Bias-Cut Silk Satin Midi Dress',
    department: 'woman',
    category: 'Dresses',
    price: 129,
    tag: 'Limited Edition',
    image: '/src/assets/images/prod_satin_dress_1795650427994.jpg',
    imageAlt: 'Obsidian black bias-cut silk satin midi slip dress with minimalist straps',
    colors: [
      { name: 'Obsidian Black', hex: '#121212' },
      { name: 'Champagne', hex: '#E6DCC8' },
    ],
    sizes: [
      { label: 'XS', stock: 'in_stock' },
      { label: 'S', stock: 'in_stock' },
      { label: 'M', stock: 'low_stock' },
      { label: 'L', stock: 'in_stock' },
    ],
    description: 'Fluid bias-cut midi dress in heavyweight mulberry silk satin with fine rouleau straps.',
    composition: '100% Mulberry Silk.',
    care: 'Dry clean only.',
    modelInfo: 'Height: 180 cm / 5\'11" · Wearing size S',
    storeAvailability: [
      { store: 'SoHo Broadway Flagship', status: 'Low Stock' },
    ],
    releaseOrder: 10,
  },
  {
    id: 'zw-leather-trench',
    ref: 'REF. 5479/801',
    name: 'Belted Oversized Leather Trench',
    department: 'woman',
    category: 'Outerwear',
    price: 349,
    tag: 'Studio',
    image: '/src/assets/images/prod_leather_trench_1795650429143.jpg',
    imageAlt: 'Espresso brown belted oversized supple leather trench coat with structured collar',
    colors: [
      { name: 'Espresso', hex: '#4B362A' },
      { name: 'Black', hex: '#141414' },
    ],
    sizes: [
      { label: 'XS', stock: 'low_stock' },
      { label: 'S', stock: 'in_stock' },
      { label: 'M', stock: 'in_stock' },
      { label: 'L', stock: 'in_stock' },
    ],
    description: 'Supple full-grain lambskin trench coat featuring raglan sleeves, storm flap, and self-tie waist belt.',
    composition: '100% Lambskin Leather. Lining: 100% Viscose.',
    care: 'Specialist leather cleaning only.',
    modelInfo: 'Height: 178 cm / 5\'10" · Wearing size S',
    storeAvailability: [
      { store: 'SoHo Broadway Flagship', status: 'Available' },
    ],
    releaseOrder: 9,
  },
  {
    id: 'zm-double-breasted-blazer',
    ref: 'REF. 1564/410',
    name: 'Relaxed Double-Breasted Wool Blazer',
    department: 'man',
    category: 'Tailoring',
    price: 189,
    tag: 'New',
    image: '/src/assets/images/prod_man_blazer_1795650430864.jpg',
    imageAlt: 'Relaxed charcoal wool double-breasted suit blazer styled with wide pleated trousers',
    colors: [
      { name: 'Charcoal', hex: '#424242' },
      { name: 'Midnight', hex: '#1C222D' },
    ],
    sizes: [
      { label: 'S', stock: 'in_stock' },
      { label: 'M', stock: 'in_stock' },
      { label: 'L', stock: 'in_stock' },
      { label: 'XL', stock: 'in_stock' },
    ],
    description: 'Unstructured double-breasted blazer tailored in Italian virgin wool with natural drape.',
    composition: '100% Virgin Wool.',
    care: 'Dry clean only.',
    modelInfo: 'Height: 188 cm / 6\'2" · Wearing size L',
    storeAvailability: [
      { store: 'SoHo Broadway Flagship', status: 'Available' },
    ],
    releaseOrder: 8,
  },
  {
    id: 'zm-cropped-wool-bomber',
    ref: 'REF. 3918/300',
    name: 'Cropped Technical Wool Bomber',
    department: 'man',
    category: 'Outerwear',
    price: 149,
    tag: 'New',
    image: '/src/assets/images/prod_man_bomber_1795650431642.jpg',
    imageAlt: 'Matte black cropped wool-blend minimalist bomber jacket with hidden zip placket',
    colors: [
      { name: 'Matte Black', hex: '#181818' },
      { name: 'Slate', hex: '#555A60' },
    ],
    sizes: [
      { label: 'S', stock: 'in_stock' },
      { label: 'M', stock: 'in_stock' },
      { label: 'L', stock: 'in_stock' },
      { label: 'XL', stock: 'low_stock' },
    ],
    description: 'Boxy cropped bomber jacket crafted from water-repellent technical wool with concealed zip closure.',
    composition: '65% Wool, 35% Technical Polyamide.',
    care: 'Dry clean only.',
    modelInfo: 'Height: 187 cm / 6\'1" · Wearing size L',
    storeAvailability: [
      { store: 'SoHo Broadway Flagship', status: 'Available' },
    ],
    releaseOrder: 7,
  },
  {
    id: 'zw-calfskin-buckle-tote',
    ref: 'REF. 6041/910',
    name: 'Architectural Calfskin Buckle Tote',
    department: 'woman',
    category: 'Accessories',
    price: 199,
    tag: 'Limited Edition',
    image: '/src/assets/images/prod_sculptural_bag_1795650432398.jpg',
    imageAlt: 'Structured black calfskin leather tote bag with matte silver buckle on travertine plinth',
    colors: [
      { name: 'Black', hex: '#141414' },
      { name: 'Espresso', hex: '#4B362A' },
    ],
    sizes: [{ label: 'One Size', stock: 'in_stock' }],
    description: 'Sculpted smooth calfskin tote with architectural gusset sides and brushed palladium buckle.',
    composition: '100% Calfskin Leather. Cotton canvas interior.',
    care: 'Wipe with dry soft cloth.',
    modelInfo: '38 x 30 x 14 cm',
    storeAvailability: [
      { store: 'SoHo Broadway Flagship', status: 'Available' },
    ],
    releaseOrder: 6,
  },
  {
    id: 'zk-merino-cable-cardigan-set',
    ref: 'REF. 7204/512',
    name: 'Merino Knit Cardigan & Corduroy Set',
    department: 'kids',
    category: 'Knitwear',
    price: 79,
    tag: 'New',
    image: '/src/assets/images/prod_kids_knit_1795650433056.jpg',
    imageAlt: 'Oatmeal chunky merino wool knit cardigan with wooden buttons and ecru corduroy trousers',
    colors: [
      { name: 'Oatmeal', hex: '#D8CEBF' },
      { name: 'Ecru', hex: '#EFECE4' },
    ],
    sizes: [
      { label: '4-5Y', stock: 'in_stock' },
      { label: '6-7Y', stock: 'in_stock' },
      { label: '8-9Y', stock: 'in_stock' },
      { label: '10-12Y', stock: 'low_stock' },
    ],
    description: 'Soft extra-fine merino cardigan paired with organic cotton corduroy relaxed trousers.',
    composition: 'Cardigan: 100% Merino Wool. Trousers: 100% Organic Cotton.',
    care: 'Gentle cold machine wash.',
    modelInfo: 'Relaxed comfort fit',
    storeAvailability: [
      { store: 'SoHo Broadway Flagship', status: 'Available' },
    ],
    releaseOrder: 5,
  },
  {
    id: 'zh-travertine-vessel',
    ref: 'REF. 9103/046',
    name: 'Hand-Thrown Travertine Ceramic Vessel',
    department: 'home',
    category: 'Objects',
    price: 89,
    tag: 'Studio',
    image: '/src/assets/images/prod_home_vase_1795650434657.jpg',
    imageAlt: 'Hand-thrown matte sand travertine ceramic vessel vase with organic rim on plaster plinth',
    colors: [
      { name: 'Raw Sand', hex: '#D4C7B4' },
      { name: 'Chalk', hex: '#F2F0EC' },
    ],
    sizes: [{ label: 'One Size', stock: 'in_stock' }],
    description: 'Wheel-thrown unglazed stoneware vessel finished with raw mineral sand texture.',
    composition: '100% High-Fire Stoneware.',
    care: 'Wipe with damp cloth.',
    modelInfo: 'Height: 32 cm · Diameter: 21 cm',
    storeAvailability: [
      { store: 'Zara Home SoHo', status: 'Available' },
    ],
    releaseOrder: 4,
  },
  {
    id: 'zm-studio-wool-overcoat',
    ref: 'REF. 2019/770',
    name: 'Studio Double-Faced Wool Overcoat',
    department: 'man',
    category: 'Outerwear',
    price: 279,
    tag: 'Studio',
    image: '/src/assets/images/hero_man_campaign_1795650424294.jpg',
    imageAlt: 'Structured long charcoal wool overcoat styled over black turtleneck and wide trousers',
    colors: [
      { name: 'Charcoal Marl', hex: '#3F4144' },
      { name: 'Black', hex: '#141414' },
    ],
    sizes: [
      { label: 'S', stock: 'in_stock' },
      { label: 'M', stock: 'in_stock' },
      { label: 'L', stock: 'in_stock' },
      { label: 'XL', stock: 'in_stock' },
    ],
    description: 'Full-length hand-finished double-faced wool overcoat with dropped shoulder line.',
    composition: '85% Recycled Wool, 15% Cashmere.',
    care: 'Dry clean only.',
    modelInfo: 'Height: 189 cm / 6\'2" · Wearing size L',
    storeAvailability: [
      { store: 'SoHo Broadway Flagship', status: 'Available' },
    ],
    releaseOrder: 3,
  },
  {
    id: 'zh-belgian-linen-tablecloth',
    ref: 'REF. 9442/021',
    name: 'Washed Belgian Linen Tablecloth',
    department: 'home',
    category: 'Objects',
    price: 119,
    tag: 'New',
    image: '/src/assets/images/hero_home_campaign_1795650425053.jpg',
    imageAlt: 'Draped raw washed Belgian linen tablecloth over travertine dining table',
    colors: [
      { name: 'Raw Flax', hex: '#CFC5B4' },
      { name: 'Alabaster', hex: '#F6F4EF' },
    ],
    sizes: [{ label: '170 x 250 cm', stock: 'in_stock' }],
    description: 'Heavyweight 210 gsm European flax linen tablecloth stone-washed for soft natural drape.',
    composition: '100% Traceable European Flax Linen.',
    care: 'Machine wash warm at 40°C.',
    modelInfo: 'Seats 6 to 8 guests',
    storeAvailability: [
      { store: 'Zara Home SoHo', status: 'Available' },
    ],
    releaseOrder: 2,
  },
  {
    id: 'zw-pleated-wool-trousers',
    ref: 'REF. 3088/112',
    name: 'Wide-Leg Pleated Wool Trousers',
    department: 'woman',
    category: 'Tailoring',
    price: 109,
    tag: 'New',
    image: '/src/assets/images/prod_cashmere_knit_1795650427347.jpg',
    imageAlt: 'High-waisted ecru wide-leg pleated wool trousers with pressed front creases',
    colors: [
      { name: 'Ecru', hex: '#EFEBE1' },
      { name: 'Black', hex: '#141414' },
      { name: 'Espresso', hex: '#4B362A' },
    ],
    sizes: [
      { label: 'XS', stock: 'in_stock' },
      { label: 'S', stock: 'in_stock' },
      { label: 'M', stock: 'in_stock' },
      { label: 'L', stock: 'in_stock' },
    ],
    description: 'High-waisted tailored trousers with double front pleats and clean architectural full-length leg.',
    composition: '100% Responsible Wool.',
    care: 'Dry clean only.',
    modelInfo: 'Height: 178 cm / 5\'10" · Wearing size S',
    storeAvailability: [
      { store: 'SoHo Broadway Flagship', status: 'Available' },
    ],
    releaseOrder: 1,
  },
];
