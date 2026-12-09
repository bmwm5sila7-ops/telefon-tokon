import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Database,
  Package,
  Users,
  BarChart3,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  AuditLog,
  CategoryId,
  Order,
  OrderStatus,
  PaymentProvider,
  PaymentStatus,
  Product,
  PromoCode,
  UserAccount,
} from '../types/store';
import {
  formatPriceUZS,
  formatUzDate,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from '../utils/format';
import {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_PROMO_CODES,
} from '../data/seedCatalog';
import {
  deleteProductAdmin,
  fetchAllOrdersAdmin,
  fetchAllProductsAdmin,
  fetchAllPromoCodesAdmin,
  fetchAllUsersAdmin,
  fetchAuditLogsAdmin,
  saveCategoryAdmin,
  saveProductAdmin,
  savePromoCodeAdmin,
  saveStoreSettingsAdmin,
  updateOrderAdmin,
  uploadProductImage,
  writeAuditLog,
} from '../services/firestoreService';

type AdminTab = 'products' | 'orders' | 'promos' | 'users';

export const AdminPage: React.FC = () => {
  const {
    user,
    isAdmin,
    authReady,
    categories,
    settings,
    refreshCatalog,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('products');
  const [dateFilter, setDateFilter] = useState<'all' | '7d' | '30d'>('all');

  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [adminOrders, setAdminOrders] = useState<Order[]>([]);
  const [adminUsers, setAdminUsers] = useState<UserAccount[]>([]);
  const [adminPromos, setAdminPromos] = useState<PromoCode[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);

  // Product editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<CategoryId>(
    'telefonlar-va-elektronika'
  );
  const [prodBrand, setProdBrand] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodDiscountPrice, setProdDiscountPrice] = useState('');
  const [prodStock, setProdStock] = useState('10');
  const [prodImage, setProdImage] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodActive, setProdActive] = useState(true);
  const [uploadingImg, setUploadingImg] = useState(false);

  // Promo editor state
  const [promoCode, setPromoCode] = useState('');
  const [promoPercent, setPromoPercent] = useState('10');
  const [promoMinOrder, setPromoMinOrder] = useState('300000');
  const [promoExpiry, setPromoExpiry] = useState('2027-12-31');

  // Settings state
  const [deliveryFeeInput, setDeliveryFeeInput] = useState(
    String(settings.standardDeliveryFee)
  );
  const [freeThresholdInput, setFreeThresholdInput] = useState(
    String(settings.freeDeliveryThreshold)
  );
  const [deliveryModeInput, setDeliveryModeInput] = useState<'manual' | 'courier'>(
    settings.deliveryMode
  );
  const [paymentProviderInput, setPaymentProviderInput] = useState<PaymentProvider>(
    settings.activePaymentProvider
  );

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [prods, ords, usrs, prms, logs] = await Promise.all([
        fetchAllProductsAdmin().catch(() => []),
        fetchAllOrdersAdmin().catch(() => []),
        fetchAllUsersAdmin().catch(() => []),
        fetchAllPromoCodesAdmin().catch(() => []),
        fetchAuditLogsAdmin().catch(() => []),
      ]);
      setAdminProducts(prods);
      setAdminOrders(ords);
      setAdminUsers(usrs);
      setAdminPromos(prms);
      setAuditLogs(logs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAdminData();
    }
  }, [authReady, isAdmin]);

  const filteredOrders = useMemo(() => {
    if (dateFilter === 'all') return adminOrders;
    const days = dateFilter === '7d' ? 7 : 30;
    const cutoff = Date.now() - days * 86400000;
    return adminOrders.filter((o) => new Date(o.createdAt).getTime() >= cutoff);
  }, [adminOrders, dateFilter]);

  const totalRevenue = useMemo(
    () =>
      filteredOrders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.totalAmount, 0),
    [filteredOrders]
  );

  if (!authReady) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-16 text-center text-sm text-slate-500">
        Tekshirilmoqda...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#0B132B]">
          <ShieldAlert
            className="mx-auto h-10 w-10 text-amber-600"
            aria-hidden="true"
          />
          <h1 className="font-display mt-4 text-xl font-bold text-[#0B132B] dark:text-white">
            Ruxsat cheklangan
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Admin paneliga faqat tasdiqlangan administrator hisobi orqali kirish
            mumkin.
          </p>
          <Link
            to="/auth"
            className="mt-6 inline-flex min-h-10 items-center rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white"
          >
            Kirish sahifasiga o‘tish
          </Link>
        </div>
      </div>
    );
  }

  const handleSeedFirestore = async () => {
    setLoading(true);
    try {
      for (const cat of SEED_CATEGORIES) {
        await saveCategoryAdmin(cat);
      }
      for (const prod of SEED_PRODUCTS) {
        await saveProductAdmin(
          {
            id: prod.id,
            name: prod.name,
            category: prod.category,
            description: prod.description,
            price: prod.price,
            discountPrice: prod.discountPrice ?? null,
            images: prod.images.length > 0 ? prod.images : ['/src/assets/images/uz_hero_marketplace_1796810833229.jpg'],
            brand: prod.brand,
            stock: prod.stock,
            rating: prod.rating,
            reviewCount: prod.reviewCount ?? 0,
            isActive: prod.isActive,
            isPopular: Boolean(prod.isPopular),
            isFeatured: Boolean(prod.isFeatured),
            specs: prod.specs ?? {},
          },
          true
        );
      }
      for (const pr of SEED_PROMO_CODES) {
        await savePromoCodeAdmin({
          code: pr.code,
          discountPercent: pr.discountPercent,
          minOrderAmount: pr.minOrderAmount,
          expiresAt: pr.expiresAt,
          isActive: pr.isActive,
        });
      }
      await writeAuditLog({
        action: 'seed_catalog',
        targetType: 'system',
        targetId: 'initial_seed',
        summary: 'Namunaviy mahsulotlar, kategoriyalar va promokodlar Firestore’ga yuklandi',
      });
      await Promise.all([loadAdminData(), refreshCatalog()]);
      showToast('Namunaviy katalog Firestore’ga muvaffaqiyatli yuklandi', 'success');
    } catch {
      showToast('Katalogni yuklashda xatolik yuz berdi', 'error');
    } finally {
      setLoading(false);
    }
  };

  const resetProductForm = () => {
    setEditingId(null);
    setProdName('');
    setProdBrand('');
    setProdPrice('');
    setProdDiscountPrice('');
    setProdStock('10');
    setProdImage('');
    setProdDesc('');
    setProdActive(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const targetId = editingId || `prod_${Date.now()}`;
      const url = await uploadProductImage(targetId, file);
      setProdImage(url);
      showToast('Rasm Firebase Storage’ga yuklandi', 'success');
    } catch {
      showToast('Rasm yuklashda xatolik (Storage ruxsatlarini tekshiring)', 'error');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Number(prodPrice);
    const discNum = prodDiscountPrice ? Number(prodDiscountPrice) : null;
    const stockNum = Number(prodStock);

    if (!prodName.trim() || !prodBrand.trim() || !Number.isFinite(priceNum) || priceNum <= 0) {
      showToast('Mahsulot nomi, brendi va narxini to‘g‘ri kiriting', 'warning');
      return;
    }

    const id = editingId || `prod_${Date.now()}`;
    try {
      await saveProductAdmin(
        {
          id,
          name: prodName.trim(),
          category: prodCategory,
          description: prodDesc.trim() || `${prodBrand.trim()} ${prodName.trim()}`,
          price: priceNum,
          discountPrice: discNum && discNum < priceNum ? discNum : null,
          images: [
            prodImage.trim() || '/src/assets/images/uz_hero_marketplace_1796810833229.jpg',
          ],
          brand: prodBrand.trim(),
          stock: Math.max(0, stockNum),
          rating: 4.8,
          reviewCount: 0,
          isActive: prodActive,
          isPopular: true,
          isFeatured: false,
        },
        !editingId
      );
      await writeAuditLog({
        action: editingId ? 'product_updated' : 'product_created',
        targetType: 'product',
        targetId: id,
        summary: `${prodName.trim()} (${priceNum} so‘m) saqlandi`,
      });
      resetProductForm();
      await Promise.all([loadAdminData(), refreshCatalog()]);
      showToast('Mahsulot saqlandi', 'success');
    } catch {
      showToast('Mahsulotni saqlashda xatolik', 'error');
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    try {
      await deleteProductAdmin(id);
      await writeAuditLog({
        action: 'product_deleted',
        targetType: 'product',
        targetId: id,
        summary: `${name} o‘chirildi`,
      });
      await Promise.all([loadAdminData(), refreshCatalog()]);
      showToast('Mahsulot o‘chirildi', 'info');
    } catch {
      showToast('O‘chirishda xatolik', 'error');
    }
  };

  const handleOrderStatusChange = async (
    orderId: string,
    status: OrderStatus,
    paymentStatus: PaymentStatus
  ) => {
    try {
      await updateOrderAdmin(orderId, { status, paymentStatus });
      await writeAuditLog({
        action: 'order_status_updated',
        targetType: 'order',
        targetId: orderId,
        summary: `Holat: ${status}, To‘lov: ${paymentStatus}`,
      });
      setAdminOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status, paymentStatus } : o
        )
      );
      showToast('Buyurtma holati yangilandi', 'success');
    } catch {
      showToast('Holatni yangilashda xatolik', 'error');
    }
  };

  const handleSavePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (promoCode.trim().length < 3) return;
    try {
      await savePromoCodeAdmin({
        code: promoCode.trim().toUpperCase(),
        discountPercent: Number(promoPercent),
        minOrderAmount: Number(promoMinOrder),
        expiresAt: new Date(promoExpiry).toISOString(),
        isActive: true,
      });
      setPromoCode('');
      await loadAdminData();
      showToast('Promokod saqlandi', 'success');
    } catch {
      showToast('Promokod saqlashda xatolik', 'error');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveStoreSettingsAdmin({
        standardDeliveryFee: Number(deliveryFeeInput) || 0,
        freeDeliveryThreshold: Number(freeThresholdInput) || 0,
        deliveryMode: deliveryModeInput,
        activePaymentProvider: paymentProviderInput,
      });
      await refreshCatalog();
      showToast('Do‘kon sozlamalari yangilandi', 'success');
    } catch {
      showToast('Sozlamalarni saqlashda xatolik', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B132B] dark:text-white sm:text-3xl">
            UZ MARKET — Admin Panel
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Mahsulotlar, buyurtmalar, promokodlar va statistika boshqaruvi
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleSeedFirestore}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-blue-600 px-4 py-2 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40"
        >
          <Database className="h-4 w-4" aria-hidden="true" />
          <span>Namunaviy katalogni Firestore’ga yuklash</span>
        </button>
      </div>

      {/* KPI Cards & Date Filter */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium text-slate-500">Davr:</span>
          {[
            { id: 'all', label: 'Barcha vaqt' },
            { id: '7d', label: '7 kun' },
            { id: '30d', label: '30 kun' },
          ].map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDateFilter(d.id as 'all' | '7d' | '30d')}
              className={`rounded-lg px-3 py-1.5 font-semibold ${
                dateFilter === d.id
                  ? 'bg-[#0B132B] text-white dark:bg-blue-600'
                  : 'border border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-300'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B132B]">
          <p className="text-xs font-medium text-slate-500">Umumiy tushum</p>
          <p className="tabular-nums font-display mt-2 text-xl font-bold text-[#0B132B] dark:text-white">
            {formatPriceUZS(totalRevenue)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B132B]">
          <p className="text-xs font-medium text-slate-500">Buyurtmalar soni</p>
          <p className="tabular-nums font-display mt-2 text-xl font-bold text-[#0B132B] dark:text-white">
            {filteredOrders.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B132B]">
          <p className="text-xs font-medium text-slate-500">Bazadagi mahsulotlar</p>
          <p className="tabular-nums font-display mt-2 text-xl font-bold text-[#0B132B] dark:text-white">
            {adminProducts.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B132B]">
          <p className="text-xs font-medium text-slate-500">Foydalanuvchilar</p>
          <p className="tabular-nums font-display mt-2 text-xl font-bold text-[#0B132B] dark:text-white">
            {adminUsers.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {[
          { id: 'products', label: 'Mahsulotlar', icon: Package },
          { id: 'orders', label: 'Buyurtmalar', icon: BarChart3 },
          { id: 'promos', label: 'Promokod va Yetkazish', icon: Tag },
          { id: 'users', label: 'Foydalanuvchilar va Loglar', icon: Users },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as AdminTab)}
              className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
                tab === item.id
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-[#0B132B] dark:text-slate-200'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {tab === 'products' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSaveProduct}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B] lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">
                  {editingId ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot qo‘shish'}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Bekor qilish
                  </button>
                )}
              </div>

              <input
                type="text"
                placeholder="Mahsulot nomi *"
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                className="min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#070B18]"
              />

              <div className="grid grid-cols-2 gap-3">
                <select
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value as CategoryId)}
                  className="min-h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-[#070B18]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Brend *"
                  value={prodBrand}
                  onChange={(e) => setProdBrand(e.target.value)}
                  className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#070B18]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <input
                  type="number"
                  placeholder="Narxi (so‘m)"
                  value={prodPrice}
                  onChange={(e) => setProdPrice(e.target.value)}
                  className="tabular-nums min-h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-[#070B18]"
                />
                <input
                  type="number"
                  placeholder="Chegirma narx"
                  value={prodDiscountPrice}
                  onChange={(e) => setProdDiscountPrice(e.target.value)}
                  className="tabular-nums min-h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-[#070B18]"
                />
                <input
                  type="number"
                  placeholder="Ombor"
                  value={prodStock}
                  onChange={(e) => setProdStock(e.target.value)}
                  className="tabular-nums min-h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-[#070B18]"
                />
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Rasm URL yoki pastdan yuklang"
                  value={prodImage}
                  onChange={(e) => setProdImage(e.target.value)}
                  className="min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-700 dark:bg-[#070B18]"
                />
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {uploadingImg ? 'Yuklanmoqda...' : 'Storage’ga rasm yuklash'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <textarea
                rows={3}
                placeholder="Tavsif"
                value={prodDesc}
                onChange={(e) => setProdDesc(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-[#070B18]"
              />

              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={prodActive}
                  onChange={(e) => setProdActive(e.target.checked)}
                />
                <span>Faol (katalogda ko‘rinsin)</span>
              </label>

              <button
                type="submit"
                className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{editingId ? 'Yangilash' : 'Saqlash'}</span>
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {adminProducts.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0B132B]">
                  Firestore bazasida mahsulotlar hali yo‘q. Yuqoridagi “Namunaviy
                  katalogni Firestore’ga yuklash” tugmasini bosing yoki yangi mahsulot
                  qo‘shing.
                </div>
              ) : (
                adminProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0B132B]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-blue-600">{p.brand}</p>
                      <p className="font-display truncate text-sm font-semibold">
                        {p.name}
                      </p>
                      <p className="tabular-nums text-xs text-slate-500">
                        {formatPriceUZS(p.price)} · Ombor: {p.stock} dona
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(p.id);
                          setProdName(p.name);
                          setProdCategory(p.category);
                          setProdBrand(p.brand);
                          setProdPrice(String(p.price));
                          setProdDiscountPrice(
                            p.discountPrice ? String(p.discountPrice) : ''
                          );
                          setProdStock(String(p.stock));
                          setProdImage(p.images[0] || '');
                          setProdDesc(p.description);
                          setProdActive(p.isActive);
                        }}
                        aria-label="Tahrirlash"
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                      >
                        <Edit3 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id, p.name)}
                        aria-label="O‘chirish"
                        className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 dark:border-red-900/50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0B132B]">
                Tanlangan davrda buyurtmalar topilmadi.
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B132B]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-mono text-sm font-bold">
                        #{order.orderNumber} · {order.customerName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.phone} · {order.region}, {order.city}, {order.address}
                      </p>
                      <p className="tabular-nums mt-1 text-sm font-semibold text-blue-600">
                        {formatPriceUZS(order.totalAmount)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleOrderStatusChange(
                            order.id,
                            e.target.value as OrderStatus,
                            order.paymentStatus
                          )
                        }
                        aria-label="Buyurtma holati"
                        className="min-h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-[#070B18]"
                      >
                        {Object.entries(ORDER_STATUS_LABELS).map(([k, lbl]) => (
                          <option key={k} value={k}>
                            {lbl}
                          </option>
                        ))}
                      </select>

                      <select
                        value={order.paymentStatus}
                        onChange={(e) =>
                          handleOrderStatusChange(
                            order.id,
                            order.status,
                            e.target.value as PaymentStatus
                          )
                        }
                        aria-label="To‘lov holati"
                        className="min-h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-[#070B18]"
                      >
                        {Object.entries(PAYMENT_STATUS_LABELS).map(([k, lbl]) => (
                          <option key={k} value={k}>
                            {lbl}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'promos' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <form
              onSubmit={handleSavePromo}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]"
            >
              <h2 className="font-display text-lg font-semibold">
                Promokod qo‘shish
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Kod (masalan: BAHOR15)"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs uppercase dark:border-slate-700 dark:bg-[#070B18]"
                />
                <input
                  type="number"
                  min={1}
                  max={90}
                  placeholder="Chegirma %"
                  value={promoPercent}
                  onChange={(e) => setPromoPercent(e.target.value)}
                  className="tabular-nums min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-700 dark:bg-[#070B18]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Min summa (so‘m)"
                  value={promoMinOrder}
                  onChange={(e) => setPromoMinOrder(e.target.value)}
                  className="tabular-nums min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-700 dark:bg-[#070B18]"
                />
                <input
                  type="date"
                  value={promoExpiry}
                  onChange={(e) => setPromoExpiry(e.target.value)}
                  className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-700 dark:bg-[#070B18]"
                />
              </div>
              <button
                type="submit"
                className="min-h-10 rounded-lg bg-blue-600 px-5 text-xs font-semibold text-white"
              >
                Promokodni saqlash
              </button>

              {adminPromos.length > 0 && (
                <ul className="space-y-2 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
                  {adminPromos.map((pr) => (
                    <li key={pr.id} className="flex justify-between">
                      <span className="font-mono font-semibold">{pr.code}</span>
                      <span className="tabular-nums">
                        -{pr.discountPercent}% · min{' '}
                        {formatPriceUZS(pr.minOrderAmount)} · gacha{' '}
                        {formatUzDate(pr.expiresAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </form>

            <form
              onSubmit={handleSaveSettings}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]"
            >
              <h2 className="font-display text-lg font-semibold">
                Yetkazib berish va to‘lov sozlamalari
              </h2>
              <div>
                <label className="block text-xs font-semibold">
                  Standart yetkazish narxi (so‘m)
                </label>
                <input
                  type="number"
                  value={deliveryFeeInput}
                  onChange={(e) => setDeliveryFeeInput(e.target.value)}
                  className="tabular-nums mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#070B18]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">
                  Bepul yetkazish chegarasi (so‘m)
                </label>
                <input
                  type="number"
                  value={freeThresholdInput}
                  onChange={(e) => setFreeThresholdInput(e.target.value)}
                  className="tabular-nums mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#070B18]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold">
                    Yetkazish rejimi
                  </label>
                  <select
                    value={deliveryModeInput}
                    onChange={(e) =>
                      setDeliveryModeInput(e.target.value as 'manual' | 'courier')
                    }
                    className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-[#070B18]"
                  >
                    <option value="manual">Qo‘lda boshqarish</option>
                    <option value="courier">Kuryer integratsiyasi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold">
                    To‘lov provayderi
                  </label>
                  <select
                    value={paymentProviderInput}
                    onChange={(e) =>
                      setPaymentProviderInput(e.target.value as PaymentProvider)
                    }
                    className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-[#070B18]"
                  >
                    <option value="demo">Demo / Sandbox</option>
                    <option value="click">Click</option>
                    <option value="payme">Payme</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="min-h-10 rounded-lg bg-[#0B132B] px-5 text-xs font-semibold text-white dark:bg-blue-600"
              >
                Sozlamalarni saqlash
              </button>
            </form>
          </div>
        )}

        {tab === 'users' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
              <h2 className="font-display text-lg font-semibold">
                Foydalanuvchilar ({adminUsers.length})
              </h2>
              <ul className="mt-4 divide-y divide-slate-100 text-xs dark:divide-slate-800">
                {adminUsers.map((u) => (
                  <li key={u.uid} className="flex justify-between py-2.5">
                    <span className="font-medium">{u.displayName}</span>
                    <span className="text-slate-500">
                      {u.role} · {formatUzDate(u.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
              <h2 className="font-display text-lg font-semibold">
                Amallar jurnali (Audit Logs)
              </h2>
              <ul className="mt-4 divide-y divide-slate-100 text-xs dark:divide-slate-800">
                {auditLogs.map((l) => (
                  <li key={l.id} className="py-2.5">
                    <p className="font-semibold">
                      {l.action} · {l.targetType}
                    </p>
                    <p className="text-slate-500">{l.summary}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
