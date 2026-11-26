import { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { TRENDING_SEARCHES, type Product } from '../data/catalog';
import { filterAndSortProducts, formatCurrency } from '../utils/storeLogic';
import { SafeImage } from './SafeImage';

interface SearchOverlayProps {
  isOpen: boolean;
  query: string;
  products: Product[];
  onChangeQuery: (q: string) => void;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function SearchOverlay({
  isOpen,
  query,
  products,
  onChangeQuery,
  onClose,
  onSelectProduct,
}: SearchOverlayProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const results = filterAndSortProducts(products, {
    department: 'all',
    category: 'All',
    searchQuery: query,
    sortBy: 'featured',
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search catalog"
      className="fixed inset-0 z-50 bg-white overflow-y-auto"
    >
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6">
        {/* Top bar */}
        <div className="flex items-center justify-between pb-6 border-b border-neutral-200">
          <span className="zara-wordmark text-2xl text-neutral-950">ZARA</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="w-10 h-10 inline-flex items-center justify-center border border-neutral-200 text-neutral-950 hover:bg-neutral-950 hover:text-white transition-colors"
          >
            <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
          </button>
        </div>

        {/* Zara Oversized Search Input */}
        <div className="mt-8 md:mt-12 max-w-3xl">
          <label htmlFor="zara-search-input" className="block text-xs text-neutral-500 mb-2">
            Search the collection
          </label>
          <div className="relative flex items-center border-b-2 border-neutral-950 pb-3">
            <Search className="w-5 h-5 text-neutral-500 mr-3 shrink-0 stroke-[1.5]" aria-hidden="true" />
            <input
              ref={inputRef}
              id="zara-search-input"
              type="search"
              value={query}
              onChange={(e) => onChangeQuery(e.target.value)}
              placeholder="What are you looking for?"
              className="w-full text-xl md:text-3xl font-light text-neutral-950 placeholder:text-neutral-400 focus:outline-none bg-transparent"
            />
            {query && (
              <button
                type="button"
                onClick={() => onChangeQuery('')}
                className="text-xs text-neutral-500 hover:text-neutral-950 ml-3 whitespace-nowrap"
              >
                Clear
              </button>
            )}
          </div>

          {/* Trending Terms */}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            <span className="text-neutral-400">Trending:</span>
            {TRENDING_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => onChangeQuery(term)}
                className="text-neutral-700 hover:text-neutral-950 underline-offset-4 hover:underline transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {/* Live Search Results */}
        <div className="mt-10">
          <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
            <p className="text-xs text-neutral-600 tabular-nums" data-testid="search-results-count">
              {query.trim()
                ? `${results.length} ${results.length === 1 ? 'result' : 'results'} for "${query.trim()}"`
                : `Featured pieces (${results.length})`}
            </p>
          </div>

          {results.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-base font-medium text-neutral-950">
                No pieces found for "{query.trim()}".
              </p>
              <p className="mt-1 text-sm text-neutral-500">
                Try searching by material or garment type such as Wool, Cashmere, Leather, or Blazer.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {results.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectProduct(product);
                  }}
                  className="group text-left flex flex-col focus-visible:outline-2 focus-visible:outline-neutral-950"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden bg-[#F5F4F2]">
                    <SafeImage
                      src={product.image}
                      alt={product.imageAlt}
                      fallbackTitle={product.name}
                      className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <span className="mt-2.5 text-xs text-neutral-500 capitalize">
                    {product.department} · {product.category}
                  </span>
                  <span className="mt-0.5 text-sm font-medium text-neutral-950 group-hover:underline underline-offset-4">
                    {product.name}
                  </span>
                  <span className="mt-0.5 text-xs text-neutral-700 tabular-nums">
                    {formatCurrency(product.price)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
