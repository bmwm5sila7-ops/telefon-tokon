import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, testConnection } from '../firebase/config';
import {
  DEFAULT_STORE_SETTINGS,
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_PROMO_CODES,
} from '../data/seedCatalog';
import {
  CartItem,
  Category,
  Product,
  PromoCode,
  StoreSettings,
  ToastMessage,
  ToastType,
  UserAccount,
} from '../types/store';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  checkIsAdminUser,
  fetchActiveProducts,
  fetchCategories,
  fetchStoreSettings,
  fetchUserFavorites,
  setUserFavorite,
  syncUserAccount,
} from '../services/firestoreService';
import { getEffectivePrice } from '../utils/format';

interface StoreContextValue {
  theme: 'light' | 'dark';
  isDark: boolean;
  toggleTheme: () => void;
  user: User | null;
  userAccount: UserAccount | null;
  isAdmin: boolean;
  authReady: boolean;
  logout: () => Promise<void>;
  products: Product[];
  categories: Category[];
  promoCodes: PromoCode[];
  settings: StoreSettings;
  catalogLoading: boolean;
  refreshCatalog: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, qty?: number) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  favorites: string[];
  toggleFavorite: (product: Product) => Promise<void>;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastType) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>(
    'uz-market-theme',
    'light'
  );
  const [cart, setCart] = useLocalStorage<CartItem[]>('uz-market-cart', []);
  const [guestFavorites, setGuestFavorites] = useLocalStorage<string[]>(
    'uz-market-favorites',
    []
  );

  const [user, setUser] = useState<User | null>(null);
  const [userAccount, setUserAccount] = useState<UserAccount | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [userFavorites, setUserFavorites] = useState<string[]>([]);

  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [promoCodes] = useState<PromoCode[]>(SEED_PROMO_CODES);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [catalogLoading, setCatalogLoading] = useState(true);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isDark = theme === 'dark';

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      showToast(
        next === 'dark' ? 'Qorong‘i rejim yoqildi' : 'Yorug‘ rejim yoqildi',
        'info'
      );
      return next;
    });
  }, [setTheme, showToast]);

  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const [fsProducts, fsCategories, fsSettings] = await Promise.all([
        fetchActiveProducts().catch(() => [] as Product[]),
        fetchCategories().catch(() => [] as Category[]),
        fetchStoreSettings().catch(() => null),
      ]);

      // Merge Firestore products with initial seed catalog so storefront is rich out-of-the-box
      if (fsProducts.length > 0) {
        const fsIds = new Set(fsProducts.map((p) => p.id));
        const remainingSeeds = SEED_PRODUCTS.filter((p) => !fsIds.has(p.id));
        setProducts([...fsProducts, ...remainingSeeds]);
      } else {
        setProducts(SEED_PRODUCTS);
      }

      if (fsCategories.length > 0) {
        setCategories(fsCategories);
      } else {
        setCategories(SEED_CATEGORIES);
      }

      if (fsSettings) {
        setSettings(fsSettings);
      }
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    testConnection();
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const [account, adminFlag, favIds] = await Promise.all([
            syncUserAccount({
              uid: firebaseUser.uid,
              displayName:
                firebaseUser.displayName ||
                firebaseUser.email?.split('@')[0] ||
                'Mijoz',
              email: firebaseUser.email,
            }),
            checkIsAdminUser(firebaseUser.uid, firebaseUser.email),
            fetchUserFavorites(firebaseUser.uid).catch(() => []),
          ]);
          setUserAccount(account);
          setIsAdmin(adminFlag || account.role === 'admin');
          setUserFavorites(favIds);
        } catch {
          setUserAccount(null);
          setIsAdmin(false);
        }
      } else {
        setUserAccount(null);
        setIsAdmin(false);
        setUserFavorites([]);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    showToast('Tizimdan chiqdingiz', 'info');
  }, [showToast]);

  const addToCart = useCallback(
    (product: Product, qty = 1) => {
      if (!product.isActive || product.stock <= 0) {
        showToast('Ushbu mahsulot hozircha omborda mavjud emas', 'warning');
        return;
      }

      const unitPrice = getEffectivePrice(product.price, product.discountPrice);
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === product.id);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + qty);
          return prev.map((i) =>
            i.productId === product.id
              ? { ...i, quantity: nextQty, unitPrice, originalPrice: product.price }
              : i
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            category: product.category,
            brand: product.brand,
            image: product.images[0] ?? '',
            unitPrice,
            originalPrice: product.price,
            quantity: Math.min(product.stock, Math.max(1, qty)),
            stock: product.stock,
          },
        ];
      });
      showToast(`“${product.name}” savatchaga qo‘shildi`, 'success');
    },
    [setCart, showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) => {
            if (item.productId !== productId) return item;
            const nextQty = Math.min(item.stock, item.quantity + delta);
            return { ...item, quantity: nextQty };
          })
          .filter((item) => item.quantity > 0)
      );
    },
    [setCart]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      showToast('Mahsulot savatchadan o‘chirildi', 'info');
    },
    [setCart, showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, [setCart]);

  const favorites = useMemo(
    () => (user ? userFavorites : guestFavorites),
    [user, userFavorites, guestFavorites]
  );

  const toggleFavorite = useCallback(
    async (product: Product) => {
      const exists = favorites.includes(product.id);
      if (user) {
        const nextFav = !exists;
        setUserFavorites((prev) =>
          nextFav ? [...prev, product.id] : prev.filter((id) => id !== product.id)
        );
        try {
          await setUserFavorite(user.uid, product.id, nextFav);
        } catch {
          // Revert on error
          setUserFavorites((prev) =>
            exists ? [...prev, product.id] : prev.filter((id) => id !== product.id)
          );
          showToast('Sevimlilarni saqlashda xatolik yuz berdi', 'error');
          return;
        }
      } else {
        setGuestFavorites((prev) =>
          exists ? prev.filter((id) => id !== product.id) : [...prev, product.id]
        );
      }

      showToast(
        exists
          ? `“${product.name}” sevimlilardan olib tashlandi`
          : `“${product.name}” sevimlilarga qo‘shildi`,
        exists ? 'info' : 'success'
      );
    },
    [favorites, user, setGuestFavorites, showToast]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const value: StoreContextValue = {
    theme,
    isDark,
    toggleTheme,
    user,
    userAccount,
    isAdmin,
    authReady,
    logout,
    products,
    categories,
    promoCodes,
    settings,
    catalogLoading,
    refreshCatalog,
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    favorites,
    toggleFavorite,
    toasts,
    showToast,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore faqat StoreProvider ichida ishlatilishi kerak.');
  }
  return ctx;
}
