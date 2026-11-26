import { useEffect, useState } from 'react';
import { Bookmark, ChevronDown, MapPin, Ruler, X } from 'lucide-react';
import type { Product } from '../data/catalog';
import { formatCurrency } from '../utils/storeLogic';
import { SafeImage } from './SafeImage';

interface ProductDetailModalProps {
  product: Product | null;
  isFavorite: boolean;
  onClose: () => void;
  onAddToBag: (product: Product, color: string, size: string) => void;
  onToggleFavorite: (productId: string) => void;
}

export function ProductDetailModal({
  product,
  isFavorite,
  onClose,
  onAddToBag,
  onToggleFavorite,
}: ProductDetailModalProps) {
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [sizeError, setSizeError] = useState<string>('');
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [showSizeGuide, setShowSizeGuide] = useState<boolean>(false);
  const [showCare, setShowCare] = useState<boolean>(false);
  const [showStores, setShowStores] = useState<boolean>(false);

  useEffect(() => {
    if (!product) return;
    setSelectedColor(product.colors[0]?.name ?? '');
    setSelectedSize(product.sizes.length === 1 ? product.sizes[0].label : '');
    setSizeError('');
    setActiveImageIndex(0);
    setShowSizeGuide(false);
    setShowCare(false);
    setShowStores(false);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const images = [product.image, ...(product.editorialImage ? [product.editorialImage] : [])];
  const currentImage = images[activeImageIndex] ?? product.image;

  const handleAdd = () => {
    if (!selectedSize) {
      setSizeError('Please select a size before adding to your shopping bag.');
      return;
    }
    setSizeError('');
    onAddToBag(product, selectedColor || product.colors[0].name, selectedSize);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-0 md:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[1160px] max-h-full md:max-h-[92vh] bg-white overflow-y-auto border border-neutral-200 grid grid-cols-1 lg:grid-cols-12">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="fixed md:absolute top-4 right-4 z-10 w-10 h-10 inline-flex items-center justify-center bg-white/95 border border-neutral-200 text-neutral-950 hover:bg-neutral-950 hover:text-white transition-colors"
        >
          <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
        </button>

        {/* Left: Product Visual Gallery */}
        <div className="lg:col-span-7 bg-[#F5F4F2] flex flex-col">
          <div className="relative aspect-[3/4] lg:aspect-auto lg:flex-1 lg:min-h-[600px] w-full overflow-hidden">
            <SafeImage
              src={currentImage}
              alt={product.imageAlt}
              loading="eager"
              fallbackTitle={product.name}
              className="w-full h-full object-cover object-top"
            />
          </div>
          {images.length > 1 && (
            <div className="flex items-center gap-2 p-4 bg-white border-t border-neutral-200">
              {images.map((img, idx) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={idx === 0 ? 'Studio lookbook view' : 'Editorial campaign view'}
                  aria-pressed={activeImageIndex === idx}
                  className={`w-16 h-20 overflow-hidden border transition-colors ${
                    activeImageIndex === idx ? 'border-neutral-950' : 'border-neutral-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    className="w-full h-full object-cover object-top"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-5 p-6 md:p-10 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
              <div className="flex items-center gap-2">
                <span className="capitalize">{product.department}</span>
                <span aria-hidden="true">·</span>
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{product.ref}</span>
              </div>
              {product.shopifyProductUrl && (
                <a
                  href={product.shopifyProductUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neutral-700 underline underline-offset-4 hover:text-neutral-950 whitespace-nowrap"
                >
                  View in Store
                </a>
              )}
            </div>

            <h2
              id="pdp-title"
              className="mt-3 text-2xl md:text-3xl font-normal tracking-[-0.02em] text-neutral-950 leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {product.name}
            </h2>

            <p className="mt-3 text-lg font-medium text-neutral-950 tabular-nums">
              {formatCurrency(product.price)}
            </p>

            <p className="mt-4 text-sm text-neutral-600 leading-relaxed">{product.description}</p>
            <p className="mt-2 text-xs text-neutral-500">{product.modelInfo}</p>

            {/* Color Selector */}
            <div className="mt-6 pt-6 border-t border-neutral-200">
              <div className="flex items-center justify-between text-xs mb-3">
                <span className="text-neutral-500">Color</span>
                <span className="font-medium text-neutral-950">{selectedColor}</span>
              </div>
              <div className="flex items-center gap-2.5">
                {product.colors.map((color) => {
                  const active = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color.name)}
                      aria-label={`Color ${color.name}`}
                      aria-pressed={active}
                      className={`w-7 h-7 p-0.5 border transition-colors ${
                        active ? 'border-neutral-950' : 'border-neutral-300 hover:border-neutral-600'
                      }`}
                    >
                      <span
                        className="block w-full h-full"
                        style={{ backgroundColor: color.hex }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div className="mt-6 pt-6 border-t border-neutral-200">
              <div className="flex items-center justify-between text-xs mb-3">
                <span className="text-neutral-500">Select Size</span>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-neutral-700 underline underline-offset-4 hover:text-neutral-950"
                >
                  <Ruler className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                  <span>Size Guide</span>
                </button>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {product.sizes.map((size) => {
                  const isOut = size.stock === 'out_of_stock';
                  const isSelected = selectedSize === size.label;
                  return (
                    <button
                      key={size.label}
                      type="button"
                      disabled={isOut}
                      onClick={() => {
                        setSelectedSize(size.label);
                        setSizeError('');
                      }}
                      aria-pressed={isSelected}
                      className={`py-2.5 px-2 text-xs border transition-colors whitespace-nowrap ${
                        isOut
                          ? 'border-neutral-200 text-neutral-300 line-through cursor-not-allowed'
                          : isSelected
                            ? 'border-neutral-950 bg-neutral-950 text-white font-medium'
                            : 'border-neutral-300 text-neutral-950 hover:border-neutral-950'
                      }`}
                    >
                      {size.label}
                    </button>
                  );
                })}
              </div>

              {selectedSize &&
                product.sizes.find((s) => s.label === selectedSize)?.stock === 'low_stock' && (
                  <p className="mt-2 text-xs text-amber-800">
                    Few items left in size {selectedSize}.
                  </p>
                )}

              {sizeError && (
                <p role="alert" className="mt-2 text-xs text-red-700 font-medium">
                  {sizeError}
                </p>
              )}

              {showSizeGuide && (
                <div className="mt-4 p-4 border border-neutral-200 bg-neutral-50 text-xs text-neutral-700">
                  <p className="font-medium text-neutral-950 mb-2">Garment Measurements (cm)</p>
                  <div className="grid grid-cols-4 gap-y-1.5 tabular-nums">
                    <span className="text-neutral-500">Size</span>
                    <span className="text-neutral-500">Chest</span>
                    <span className="text-neutral-500">Waist</span>
                    <span className="text-neutral-500">Hip</span>
                    <span>XS</span><span>82</span><span>64</span><span>90</span>
                    <span>S</span><span>86</span><span>68</span><span>94</span>
                    <span>M</span><span>90</span><span>72</span><span>98</span>
                    <span>L</span><span>96</span><span>78</span><span>104</span>
                  </div>
                </div>
              )}
            </div>

            {/* Primary Purchase CTA + Save */}
            <div className="mt-6 flex items-stretch gap-3">
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 py-3.5 px-6 text-xs font-medium tracking-[0.06em] bg-neutral-950 text-white hover:bg-neutral-800 transition-colors whitespace-nowrap"
              >
                Add to Bag
              </button>
              <button
                type="button"
                onClick={() => onToggleFavorite(product.id)}
                aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
                aria-pressed={isFavorite}
                className="w-12 inline-flex items-center justify-center border border-neutral-300 text-neutral-950 hover:border-neutral-950 transition-colors shrink-0"
              >
                <Bookmark
                  className={`w-4 h-4 stroke-[1.5] ${isFavorite ? 'fill-neutral-950' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* Composition & Store Availability Disclosures */}
            <div className="mt-6 divide-y divide-neutral-200 border-t border-b border-neutral-200">
              <div>
                <button
                  type="button"
                  onClick={() => setShowCare((prev) => !prev)}
                  aria-expanded={showCare}
                  className="w-full py-3.5 flex items-center justify-between text-xs font-medium text-neutral-950 hover:text-neutral-600"
                >
                  <span>Composition & Care</span>
                  <ChevronDown
                    className={`w-4 h-4 stroke-[1.5] transition-transform ${showCare ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {showCare && (
                  <div className="pb-4 text-xs text-neutral-600 space-y-2 leading-relaxed">
                    <p>{product.composition}</p>
                    <p>{product.care}</p>
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowStores((prev) => !prev)}
                  aria-expanded={showStores}
                  className="w-full py-3.5 flex items-center justify-between text-xs font-medium text-neutral-950 hover:text-neutral-600"
                >
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                    <span>Check In-Store Availability</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 stroke-[1.5] transition-transform ${showStores ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {showStores && (
                  <ul className="pb-4 space-y-2 text-xs">
                    {product.storeAvailability.map((entry) => (
                      <li key={entry.store} className="flex items-center justify-between gap-2">
                        <span className="text-neutral-700">{entry.store}</span>
                        <span
                          className={
                            entry.status === 'Unavailable'
                              ? 'text-neutral-400'
                              : entry.status === 'Few units'
                                ? 'text-amber-800'
                                : 'text-neutral-950 font-medium'
                          }
                        >
                          {entry.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <p className="mt-6 text-xs text-neutral-500">
            Free standard shipping on orders over $150. Complimentary 30-day returns in store or online.
          </p>
        </div>
      </div>
    </div>
  );
}
