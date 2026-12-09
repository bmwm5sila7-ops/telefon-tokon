import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Scale } from 'lucide-react';
import { PHONES, getDiscountPercent } from './data/phones';
import {
  BrandName,
  CartItem,
  ColorOption,
  DemoOrder,
  PhoneProduct,
  SortOption,
  StorageOption,
  ToastMessage,
  ToastType,
} from './types/phone';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { CatalogSection } from './components/CatalogSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CompareModal } from './components/CompareModal';
import { CartDrawer } from './components/CartDrawer';
import { ContactFooter } from './components/ContactFooter';
import { ToastContainer } from './components/ToastContainer';

export default function App() {
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>(
    'phone-market-theme',
    'light'
  );
  const [cart, setCart] = useLocalStorage<CartItem[]>('phone-market-cart', []);
  const [wishlistIds, setWishlistIds] = useLocalStorage<string[]>(
    'phone-market-wishlist',
    []
  );
  const [compareIds, setCompareIds] = useLocalStorage<string[]>(
    'phone-market-compare',
    []
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<BrandName | 'Barchasi'>(
    'Barchasi'
  );
  const [onlyDiscounts, setOnlyDiscounts] = useState(false);
  const [onlyWishlist, setOnlyWishlist] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [isCatalogLoading, setIsCatalogLoading] = useState(false);

  const [activeProduct, setActiveProduct] = useState<PhoneProduct | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const loadingTimerRef = useRef<number | null>(null);

  const isDark = theme === 'dark';

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const triggerBriefLoading = useCallback(() => {
    if (loadingTimerRef.current) {
      window.clearTimeout(loadingTimerRef.current);
    }
    setIsCatalogLoading(true);
    loadingTimerRef.current = window.setTimeout(() => {
      setIsCatalogLoading(false);
    }, 150);
  }, []);

  useEffect(() => {
    return () => {
      if (loadingTimerRef.current) {
        window.clearTimeout(loadingTimerRef.current);
      }
    };
  }, []);

  const handleToggleTheme = () => {
    const nextTheme = isDark ? 'light' : 'dark';
    setTheme(nextTheme);
    showToast(
      nextTheme === 'dark' ? 'Qorong‘i rejim yoqildi' : 'Yorug‘ rejim yoqildi',
      'info'
    );
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavigateSection = (sectionId: string, discountOnly = false) => {
    if (sectionId === 'telefonlar') {
      if (discountOnly) {
        setOnlyDiscounts(true);
        setSelectedBrand('Barchasi');
        setOnlyWishlist(false);
        triggerBriefLoading();
      } else {
        setOnlyDiscounts(false);
        setOnlyWishlist(false);
      }
    }
    if (sectionId === 'brendlar') {
      setOnlyDiscounts(false);
      setOnlyWishlist(false);
    }
    scrollToSection(sectionId);
  };

  const handleSelectBrand = (brand: BrandName | 'Barchasi') => {
    setSelectedBrand(brand);
    setOnlyDiscounts(false);
    triggerBriefLoading();
  };

  const handleToggleDiscounts = () => {
    setOnlyDiscounts((prev) => !prev);
    setSelectedBrand('Barchasi');
    triggerBriefLoading();
  };

  const handleToggleOnlyWishlist = () => {
    setOnlyWishlist((prev) => !prev);
    triggerBriefLoading();
  };

  const handleSortChange = (sort: SortOption) => {
    setSortBy(sort);
    triggerBriefLoading();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedBrand('Barchasi');
    setOnlyDiscounts(false);
    setOnlyWishlist(false);
    setSortBy('popular');
    triggerBriefLoading();
  };

  const handleAddToCart = (
    phone: PhoneProduct,
    customStorage?: StorageOption,
    customColor?: ColorOption
  ) => {
    const storage = customStorage ?? phone.storages[0];
    const color = customColor ?? phone.colors[0];
    const key = `${phone.id}__${storage.capacity}__${color.name}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      const newItem: CartItem = {
        key,
        productId: phone.id,
        name: phone.name,
        brand: phone.brand,
        storage: storage.capacity,
        color: color.name,
        colorHex: color.hex,
        price: storage.price,
        oldPrice: storage.oldPrice,
        quantity: 1,
        image: phone.image,
        cameraStyle: phone.cameraStyle,
        accentHex: phone.accentHex,
        frameHex: phone.frameHex,
      };
      return [...prev, newItem];
    });

    showToast(`${phone.name} (${storage.capacity}) savatchaga qo‘shildi`, 'success');
  };

  const handleUpdateCartQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
    showToast('Mahsulot savatchadan o‘chirildi', 'info');
  };

  const handleCompleteDemoOrder = (order: DemoOrder) => {
    setCart([]);
    showToast(`Demo buyurtma #${order.orderNumber} tasdiqlandi`, 'success');
  };

  const handleToggleWishlist = (phone: PhoneProduct) => {
    const exists = wishlistIds.includes(phone.id);
    if (exists) {
      setWishlistIds((prev) => prev.filter((id) => id !== phone.id));
      showToast(`${phone.name} sevimlilardan olib tashlandi`, 'info');
    } else {
      setWishlistIds((prev) => [...prev, phone.id]);
      showToast(`${phone.name} sevimlilarga qo‘shildi`, 'success');
    }
  };

  const handleToggleCompare = (phone: PhoneProduct) => {
    const exists = compareIds.includes(phone.id);
    if (exists) {
      setCompareIds((prev) => prev.filter((id) => id !== phone.id));
      showToast(`${phone.name} taqqoslashdan olib tashlandi`, 'info');
      return;
    }
    if (compareIds.length >= 3) {
      showToast('Bir vaqtda ko‘pi bilan 3 ta telefonni taqqoslash mumkin', 'warning');
      return;
    }
    setCompareIds((prev) => [...prev, phone.id]);
    showToast(`${phone.name} taqqoslashga qo‘shildi`, 'success');
  };

  const filteredPhones = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = PHONES.filter((phone) => {
      if (selectedBrand !== 'Barchasi' && phone.brand !== selectedBrand) {
        return false;
      }
      if (onlyDiscounts) {
        const hasDiscount = phone.storages.some(
          (s) => s.oldPrice && s.oldPrice > s.price
        );
        if (!hasDiscount) return false;
      }
      if (onlyWishlist && !wishlistIds.includes(phone.id)) {
        return false;
      }
      if (query) {
        const haystack = [
          phone.name,
          phone.brand,
          phone.shortDescription,
          phone.specs.processor,
          phone.specs.camera,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') {
        return a.storages[0].price - b.storages[0].price;
      }
      if (sortBy === 'price-desc') {
        return b.storages[0].price - a.storages[0].price;
      }
      if (sortBy === 'rating') {
        return b.rating - a.rating || b.reviewsCount - a.reviewsCount;
      }
      if (sortBy === 'discount') {
        const discA =
          getDiscountPercent(a.storages[0].price, a.storages[0].oldPrice) ?? 0;
        const discB =
          getDiscountPercent(b.storages[0].price, b.storages[0].oldPrice) ?? 0;
        return discB - discA;
      }
      // 'popular'
      const popA = a.isPopular ? 1 : 0;
      const popB = b.isPopular ? 1 : 0;
      return popB - popA || b.rating - a.rating;
    });
  }, [searchQuery, selectedBrand, onlyDiscounts, onlyWishlist, wishlistIds, sortBy]);

  const comparePhones = useMemo(
    () => PHONES.filter((p) => compareIds.includes(p.id)),
    [compareIds]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  return (
    <div className="min-h-screen bg-white text-slate-950 dark:bg-[#070B18] dark:text-slate-100">
      <Header
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onNavigateSection={handleNavigateSection}
      />

      <main>
        <Hero
          onShopNow={() => {
            setOnlyDiscounts(false);
            setOnlyWishlist(false);
            setSelectedBrand('Barchasi');
            setSortBy('popular');
            scrollToSection('telefonlar');
          }}
          onViewCatalog={() => {
            handleResetFilters();
            scrollToSection('telefonlar');
          }}
        />

        <CatalogSection
          phones={filteredPhones}
          allPhonesCount={PHONES.length}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedBrand={selectedBrand}
          onSelectBrand={handleSelectBrand}
          onlyDiscounts={onlyDiscounts}
          onToggleDiscounts={handleToggleDiscounts}
          onlyWishlist={onlyWishlist}
          onToggleOnlyWishlist={handleToggleOnlyWishlist}
          sortBy={sortBy}
          onSortChange={handleSortChange}
          isLoading={isCatalogLoading}
          wishlistIds={wishlistIds}
          compareIds={compareIds}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onOpenCompareModal={() => setIsCompareOpen(true)}
          onToggleWishlist={handleToggleWishlist}
          onToggleCompare={handleToggleCompare}
          onAddToCart={(phone) => handleAddToCart(phone)}
          onOpenDetail={(phone) => setActiveProduct(phone)}
          onResetFilters={handleResetFilters}
        />
      </main>

      <ContactFooter
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        onSelectBrandAndScroll={(brand) => {
          handleSelectBrand(brand);
          scrollToSection('telefonlar');
        }}
        onShowToast={showToast}
      />

      {/* Compact Compare Trigger when items selected */}
      {comparePhones.length > 0 && !isCompareOpen && (
        <div className="fixed bottom-4 left-4 z-40 hidden sm:block">
          <button
            type="button"
            onClick={() => setIsCompareOpen(true)}
            className="inline-flex min-h-11 items-center gap-2.5 rounded-xl border border-blue-600 bg-[#0B132B] px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition-colors hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <Scale className="h-4 w-4" aria-hidden="true" />
            <span>Taqqoslashni ochish</span>
            <span className="tabular-nums rounded bg-white/15 px-1.5 py-0.5">
              {comparePhones.length}/3
            </span>
          </button>
        </div>
      )}

      <ProductDetailModal
        phone={activeProduct}
        isWishlisted={activeProduct ? wishlistIds.includes(activeProduct.id) : false}
        isCompared={activeProduct ? compareIds.includes(activeProduct.id) : false}
        onClose={() => setActiveProduct(null)}
        onAddToCart={(phone, storage, color) =>
          handleAddToCart(phone, storage, color)
        }
        onToggleWishlist={handleToggleWishlist}
        onToggleCompare={handleToggleCompare}
      />

      <CompareModal
        isOpen={isCompareOpen}
        phones={comparePhones}
        onClose={() => setIsCompareOpen(false)}
        onRemovePhone={(id) =>
          setCompareIds((prev) => prev.filter((itemId) => itemId !== id))
        }
        onClearAll={() => setCompareIds([])}
        onAddToCart={(phone) => handleAddToCart(phone)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onCompleteDemoOrder={handleCompleteDemoOrder}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
