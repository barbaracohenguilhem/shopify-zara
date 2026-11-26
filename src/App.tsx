import { useEffect, useMemo, useState } from 'react';
import { Download, X } from 'lucide-react';
import {
  PRODUCTS,
  type Department,
  type Product,
  type ProductCategory,
} from './data/catalog';
import {
  addItemToCart,
  filterAndSortProducts,
  getCartCount,
  removeCartItem,
  updateCartQuantity,
  type CartItem,
  type OrderRecord,
  type SortOption,
} from './utils/storeLogic';
import { Header } from './components/Header';
import { HeroCarousel } from './components/HeroCarousel';
import { CatalogSection } from './components/CatalogSection';
import { EditorialStory } from './components/EditorialStory';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SearchOverlay } from './components/SearchOverlay';
import { CartDrawer } from './components/CartDrawer';
import { DepartmentDrawer } from './components/DepartmentDrawer';
import { LiquidThemeModal } from './components/LiquidThemeModal';

const STORAGE_CART_KEY = 'zara_store_cart_v1';
const STORAGE_FAVS_KEY = 'zara_store_favs_v1';
const STORAGE_ORDERS_KEY = 'zara_store_orders_v1';

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeDepartment, setActiveDepartment] = useState<Department>('all');
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [colorFilter, setColorFilter] = useState<string>('');
  const [gridColumns, setGridColumns] = useState<2 | 3 | 4>(3);
  const [heroSlideIndex, setHeroSlideIndex] = useState<number>(0);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState<boolean>(false);
  const [isThemeBarDismissed, setIsThemeBarDismissed] = useState<boolean>(false);

  const [catalogProducts, setCatalogProducts] = useState<Product[]>(PRODUCTS);
  const [storeDomain, setStoreDomain] = useState<string>('b-dibody.myshopify.com');
  const [shopUrl, setShopUrl] = useState<string>('https://b-dibody.myshopify.com');

  const [cart, setCart] = useState<CartItem[]>(() => loadStoredJson<CartItem[]>(STORAGE_CART_KEY, []));
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    loadStoredJson<string[]>(STORAGE_FAVS_KEY, []),
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadStoredJson<OrderRecord[]>(STORAGE_ORDERS_KEY, []),
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/shopify/catalog')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            connected?: boolean;
            storeDomain?: string;
            shopUrl?: string;
            products?: Product[];
          } | null,
        ) => {
          if (!active || !data) return;
          if (data.storeDomain) setStoreDomain(data.storeDomain);
          if (data.shopUrl && data.shopUrl.startsWith('https://')) setShopUrl(data.shopUrl);
          if (data.connected && Array.isArray(data.products) && data.products.length > 0) {
            setCatalogProducts(data.products);
          }
        },
      )
      .catch(() => {
        // Keep curated storefront catalog active if offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_FAVS_KEY, JSON.stringify(favoriteIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(catalogProducts, {
        department: activeDepartment,
        category: activeCategory,
        colorFilter,
        sortBy,
      }),
    [catalogProducts, activeDepartment, activeCategory, colorFilter, sortBy],
  );

  const favoriteProducts = useMemo(
    () => catalogProducts.filter((p) => favoriteIds.includes(p.id)),
    [catalogProducts, favoriteIds],
  );

  const cartCount = useMemo(() => getCartCount(cart), [cart]);

  const handleSelectDepartment = (dept: Department, category: ProductCategory = 'All') => {
    setActiveDepartment(dept);
    setActiveCategory(category);
    setColorFilter('');
    if (dept !== 'all') {
      requestAnimationFrame(() => {
        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
      });
    }
  };

  const handleAddToBag = (product: Product, color: string, size: string) => {
    setCart((prev) => addItemToCart(prev, product, color, size));
    setSelectedProduct(null);
    setIsCartOpen(true);
    setToastMessage(`Added ${product.name} (${size}) to Shopping Bag`);
  };

  const handleQuickAdd = (product: Product, color: string, size: string) => {
    setCart((prev) => addItemToCart(prev, product, color, size));
    setToastMessage(`Added ${product.name} (${size}) to Shopping Bag`);
  };

  const handleToggleFavorite = (productId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
  };

  const handleCompleteOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  const handleResetFilters = () => {
    setActiveCategory('All');
    setColorFilter('');
    setSortBy('featured');
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white text-neutral-950">
      {!isThemeBarDismissed && (
        <div className="bg-neutral-950 text-white border-b border-neutral-800">
          <div className="max-w-[1440px] mx-auto px-4 md:px-8 h-9 flex items-center justify-between gap-3 text-xs">
            <p className="truncate text-neutral-200">
              Shopify Online Store 2.0 Liquid theme ready for{' '}
              <span className="text-white font-medium">{storeDomain}</span>
            </p>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsThemeModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-white underline underline-offset-4 hover:text-neutral-300 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>Get Shopify Theme (.zip)</span>
              </button>
              <button
                type="button"
                onClick={() => setIsThemeBarDismissed(true)}
                aria-label="Dismiss Shopify theme banner"
                className="p-1 text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      <Header
        activeDepartment={activeDepartment}
        cartCount={cartCount}
        onSelectDepartment={(dept) => handleSelectDepartment(dept, 'All')}
        onOpenMenu={() => setIsMenuOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        {activeDepartment === 'all' && (
          <HeroCarousel
            activeSlideIndex={heroSlideIndex}
            onChangeSlide={setHeroSlideIndex}
            onExploreDepartment={(dept) => handleSelectDepartment(dept, 'All')}
          />
        )}

        <CatalogSection
          department={activeDepartment}
          category={activeCategory}
          sortBy={sortBy}
          colorFilter={colorFilter}
          gridColumns={gridColumns}
          products={filteredProducts}
          favoriteIds={favoriteIds}
          onSelectCategory={setActiveCategory}
          onChangeSort={setSortBy}
          onChangeColorFilter={setColorFilter}
          onChangeGridColumns={setGridColumns}
          onResetFilters={handleResetFilters}
          onSelectProduct={setSelectedProduct}
          onToggleFavorite={handleToggleFavorite}
          onQuickAdd={handleQuickAdd}
        />

        <EditorialStory
          onExploreStudio={(dept) => handleSelectDepartment(dept, 'All')}
        />
      </main>

      <Footer
        onSelectDepartment={(dept) => handleSelectDepartment(dept, 'All')}
        onOpenThemeExporter={() => setIsThemeModalOpen(true)}
        storeDomain={storeDomain}
        shopUrl={shopUrl}
      />

      {/* Accessible Modals & Slide-Over Drawers */}
      <DepartmentDrawer
        isOpen={isMenuOpen}
        activeDepartment={activeDepartment}
        onClose={() => setIsMenuOpen(false)}
        onNavigate={(dept, cat) => handleSelectDepartment(dept, cat ?? 'All')}
      />

      <SearchOverlay
        isOpen={isSearchOpen}
        query={searchQuery}
        products={catalogProducts}
        onChangeQuery={setSearchQuery}
        onClose={() => setIsSearchOpen(false)}
        onSelectProduct={setSelectedProduct}
      />

      <ProductDetailModal
        product={selectedProduct}
        isFavorite={selectedProduct ? favoriteIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
        onToggleFavorite={handleToggleFavorite}
      />

      <CartDrawer
        isOpen={isCartOpen}
        cart={cart}
        favorites={favoriteProducts}
        orders={orders}
        storeDomain={storeDomain}
        shopUrl={shopUrl}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={(key, delta) => setCart((prev) => updateCartQuantity(prev, key, delta))}
        onRemoveItem={(key) => setCart((prev) => removeCartItem(prev, key))}
        onSelectProduct={setSelectedProduct}
        onToggleFavorite={handleToggleFavorite}
        onCompleteOrder={handleCompleteOrder}
      />

      <LiquidThemeModal
        isOpen={isThemeModalOpen}
        storeDomain={storeDomain}
        onClose={() => setIsThemeModalOpen(false)}
      />

      {/* Quiet Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-5 py-3 bg-neutral-950 text-white text-xs tracking-[0.02em] shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
