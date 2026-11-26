import {
  DEPARTMENT_CATEGORIES,
  type Department,
  type Product,
  type ProductCategory,
} from '../data/catalog';
import type { SortOption } from '../utils/storeLogic';
import { ProductCard } from './ProductCard';

interface CatalogSectionProps {
  department: Department;
  category: ProductCategory;
  sortBy: SortOption;
  colorFilter: string;
  gridColumns: 2 | 3 | 4;
  products: Product[];
  favoriteIds: string[];
  onSelectCategory: (cat: ProductCategory) => void;
  onChangeSort: (sort: SortOption) => void;
  onChangeColorFilter: (color: string) => void;
  onChangeGridColumns: (cols: 2 | 3 | 4) => void;
  onResetFilters: () => void;
  onSelectProduct: (product: Product) => void;
  onToggleFavorite: (productId: string) => void;
  onQuickAdd: (product: Product, color: string, size: string) => void;
}

const DEPARTMENT_TITLES: Record<Department, { title: string; subtitle: string }> = {
  all: {
    title: 'New Collection',
    subtitle: 'Curated architectural essentials across Woman, Man, Kids, and Home.',
  },
  woman: {
    title: 'Woman',
    subtitle: 'Sculpted outerwear, grade-A cashmere knitwear, and fluid evening tailoring.',
  },
  man: {
    title: 'Man',
    subtitle: 'Double-faced wool coats, relaxed tailoring, and understated urban silhouettes.',
  },
  kids: {
    title: 'Kids',
    subtitle: 'Natural merino knits and organic cotton textures built for comfort.',
  },
  home: {
    title: 'Home',
    subtitle: 'Hand-thrown stoneware vessels and washed Belgian flax linens.',
  },
};

const COLOR_FILTERS = [
  { label: 'All Colors', value: '' },
  { label: 'Black', value: 'black' },
  { label: 'Ivory / Ecru', value: 'ivory' },
  { label: 'Charcoal', value: 'charcoal' },
  { label: 'Espresso', value: 'espresso' },
  { label: 'Sand / Oatmeal', value: 'oatmeal' },
];

export function CatalogSection({
  department,
  category,
  sortBy,
  colorFilter,
  gridColumns,
  products,
  favoriteIds,
  onSelectCategory,
  onChangeSort,
  onChangeColorFilter,
  onChangeGridColumns,
  onResetFilters,
  onSelectProduct,
  onToggleFavorite,
  onQuickAdd,
}: CatalogSectionProps) {
  const categories = DEPARTMENT_CATEGORIES[department];
  const heading = DEPARTMENT_TITLES[department];

  const gridClass =
    gridColumns === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : gridColumns === 4
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  const hasActiveFilters = category !== 'All' || colorFilter !== '' || sortBy !== 'featured';

  return (
    <section
      id="catalog"
      aria-label="Product catalog"
      className="max-w-[1440px] mx-auto px-4 md:px-8 py-12 md:py-16"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <h2
            className="text-3xl md:text-4xl font-normal tracking-[-0.02em] text-neutral-950"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {heading.title}
          </h2>
          <p className="mt-1.5 text-sm text-neutral-600 max-w-xl">{heading.subtitle}</p>
        </div>
        <p className="text-xs text-neutral-500 tabular-nums" data-testid="catalog-count">
          {products.length} {products.length === 1 ? 'item' : 'items'}
        </p>
      </div>

      {/* Filter, Sort & Zara Grid Density Toolbar */}
      <div className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-neutral-100">
        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Filter by category"
          className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0"
        >
          {categories.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat)}
                className={`px-3 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0 border focus-visible:outline-2 focus-visible:outline-neutral-950 ${
                  active
                    ? 'bg-neutral-950 text-white border-neutral-950 font-medium'
                    : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-950 hover:text-neutral-950'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Right Controls: Color, Sort, View Density */}
        <div className="flex flex-wrap items-center gap-3 md:gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="color-filter-select" className="text-xs text-neutral-500 whitespace-nowrap">
              Color
            </label>
            <select
              id="color-filter-select"
              value={colorFilter}
              onChange={(e) => onChangeColorFilter(e.target.value)}
              className="h-9 px-2.5 text-xs bg-white border border-neutral-300 text-neutral-950 focus:outline-none focus:border-neutral-950"
            >
              {COLOR_FILTERS.map((opt) => (
                <option key={opt.label} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs text-neutral-500 whitespace-nowrap">
              Sort
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => onChangeSort(e.target.value as SortOption)}
              className="h-9 px-2.5 text-xs bg-white border border-neutral-300 text-neutral-950 focus:outline-none focus:border-neutral-950"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          {/* Zara Signature View Density Selector (Desktop) */}
          <div className="hidden lg:flex items-center gap-1.5 pl-2 border-l border-neutral-200">
            <span className="text-xs text-neutral-500 mr-1">View</span>
            {([2, 3, 4] as const).map((cols) => (
              <button
                key={cols}
                type="button"
                onClick={() => onChangeGridColumns(cols)}
                aria-label={`Show ${cols} columns`}
                aria-pressed={gridColumns === cols}
                className={`w-8 h-8 text-xs tabular-nums border transition-colors ${
                  gridColumns === cols
                    ? 'border-neutral-950 bg-neutral-950 text-white font-medium'
                    : 'border-neutral-200 text-neutral-600 hover:border-neutral-950 hover:text-neutral-950'
                }`}
              >
                {cols}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs text-neutral-700 underline underline-offset-4 hover:text-neutral-950 whitespace-nowrap"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Product Grid or Clean Empty State */}
      {products.length === 0 ? (
        <div className="py-20 text-center border-b border-neutral-200">
          <p className="text-base font-medium text-neutral-950">
            No items match your current selection.
          </p>
          <p className="mt-1 text-sm text-neutral-500">
            Clear active color or category filters to view the full collection.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-6 px-6 py-2.5 text-xs font-medium bg-neutral-950 text-white hover:bg-neutral-800 transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className={`mt-8 grid ${gridClass} gap-x-6 gap-y-12`}>
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isFavorite={favoriteIds.includes(product.id)}
              onSelectProduct={onSelectProduct}
              onToggleFavorite={onToggleFavorite}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      )}
    </section>
  );
}
