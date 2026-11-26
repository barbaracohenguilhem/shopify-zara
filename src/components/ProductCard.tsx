import { useState } from 'react';
import { Bookmark, Plus, X } from 'lucide-react';
import type { Product } from '../data/catalog';
import { formatCurrency } from '../utils/storeLogic';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  isFavorite: boolean;
  onSelectProduct: (product: Product) => void;
  onToggleFavorite: (productId: string) => void;
  onQuickAdd: (product: Product, color: string, size: string) => void;
}

export function ProductCard({
  product,
  isFavorite,
  onSelectProduct,
  onToggleFavorite,
  onQuickAdd,
}: ProductCardProps) {
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const activeColor = product.colors[selectedColorIndex] ?? product.colors[0];

  const handleSizePick = (sizeLabel: string) => {
    onQuickAdd(product, activeColor.name, sizeLabel);
    setQuickAddOpen(false);
  };

  return (
    <article
      data-testid={`product-card-${product.id}`}
      className="group flex flex-col bg-white transition-transform duration-200 hover:-translate-y-0.5"
    >
      {/* Portrait 3:4 Studio Frame */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F5F4F2]">
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          aria-label={`View ${product.name}`}
          className="block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-neutral-950"
        >
          <SafeImage
            src={product.image}
            alt={product.imageAlt}
            fallbackTitle={product.name}
            className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        </button>

        {/* Subtle Favorite Bookmark Button */}
        <button
          type="button"
          onClick={() => onToggleFavorite(product.id)}
          aria-label={isFavorite ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`}
          aria-pressed={isFavorite}
          className="absolute top-3 right-3 w-9 h-9 inline-flex items-center justify-center bg-white/90 text-neutral-950 hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-neutral-950"
        >
          <Bookmark
            className={`w-4 h-4 stroke-[1.5] ${isFavorite ? 'fill-neutral-950' : ''}`}
            aria-hidden="true"
          />
        </button>

        {/* Zara Signature Inline Quick-Add Trigger & Size Overlay */}
        {!quickAddOpen ? (
          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            aria-label={`Quick add ${product.name}`}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 w-9 h-9 inline-flex items-center justify-center bg-white/95 text-neutral-950 border border-neutral-200 opacity-95 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 hover:bg-neutral-950 hover:text-white hover:border-neutral-950 transition-all duration-150"
          >
            <Plus className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
          </button>
        ) : (
          <div className="absolute inset-x-0 bottom-0 bg-white/96 backdrop-blur-sm border-t border-neutral-200 p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-medium text-neutral-700">
                Select size · {activeColor.name}
              </span>
              <button
                type="button"
                onClick={() => setQuickAddOpen(false)}
                aria-label={`Close quick add for ${product.name}`}
                className="w-6 h-6 inline-flex items-center justify-center text-neutral-600 hover:text-neutral-950"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {product.sizes.map((size) => {
                const disabled = size.stock === 'out_of_stock';
                return (
                  <button
                    key={size.label}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleSizePick(size.label)}
                    className={`py-1.5 text-xs border transition-colors whitespace-nowrap ${
                      disabled
                        ? 'border-neutral-200 text-neutral-300 line-through cursor-not-allowed'
                        : 'border-neutral-300 text-neutral-950 hover:bg-neutral-950 hover:text-white hover:border-neutral-950'
                    }`}
                  >
                    {size.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Uniform Clean Metadata Block (Zero Pill Clutter) */}
      <div className="pt-3 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
          <div className="flex items-center gap-1.5 truncate">
            <span className="capitalize">{product.department}</span>
            <span aria-hidden="true">·</span>
            <span>{product.category}</span>
            {product.tag && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-neutral-800">{product.tag}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0" role="group" aria-label={`Colors for ${product.name}`}>
            {product.colors.map((color, idx) => (
              <button
                key={color.name}
                type="button"
                onClick={() => setSelectedColorIndex(idx)}
                aria-label={`Select color ${color.name}`}
                aria-pressed={idx === selectedColorIndex}
                title={color.name}
                className={`w-3 h-3 border transition-transform ${
                  idx === selectedColorIndex
                    ? 'border-neutral-950 scale-110'
                    : 'border-neutral-300 hover:border-neutral-600'
                }`}
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-[15px] font-medium text-neutral-950 leading-snug truncate">
            <button
              type="button"
              onClick={() => onSelectProduct(product)}
              className="text-left hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-neutral-950"
            >
              {product.name}
            </button>
          </h3>
          <span className="text-sm text-neutral-900 tabular-nums shrink-0">
            {formatCurrency(product.price)}
          </span>
        </div>
      </div>
    </article>
  );
}
