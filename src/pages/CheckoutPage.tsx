import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Info,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Tag,
  ExternalLink,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  Order,
  PaymentMethod,
  PaymentStatus,
  PromoCode,
  UserAddress,
} from '../types/store';
import { formatPriceUZS, UZ_REGIONS, PAYMENT_METHOD_LABELS } from '../utils/format';
import {
  createOrderInFirestore,
  fetchPromoCodeByCode,
  fetchUserAddresses,
  fetchUserPrivateInfo,
  writeAuditLog,
} from '../services/firestoreService';
import {
  getPaymentConfig,
  initiateServerPayment,
  PaymentConfigResponse,
  simulateDemoPaymentOutcome,
  verifyOrderOnServer,
} from '../services/paymentClient';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    products,
    promoCodes,
    settings,
    user,
    clearCart,
    showToast,
  } = useStore();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [region, setRegion] = useState(UZ_REGIONS[0]);
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('demo');

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [promoError, setPromoError] = useState('');

  const [savedAddresses, setSavedAddresses] = useState<UserAddress[]>([]);
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfigResponse | null>(
    null
  );
  const [idempotencyKey] = useState(
    () => `uzm_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  );

  const [submitting, setSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [paymentState, setPaymentState] = useState<{
    isDemo: boolean;
    checkoutUrl?: string;
    paymentStatus: PaymentStatus;
    message?: string;
  } | null>(null);

  useEffect(() => {
    getPaymentConfig().then(setPaymentConfig);
  }, []);

  useEffect(() => {
    if (!user) return;
    setCustomerName((prev) => prev || user.displayName || '');
    fetchUserPrivateInfo(user.uid)
      .then((info) => {
        if (info?.phone) setPhone(info.phone);
        if (info?.defaultRegion) setRegion(info.defaultRegion);
        if (info?.defaultCity) setCity(info.defaultCity);
      })
      .catch(() => {});

    fetchUserAddresses(user.uid)
      .then((list) => setSavedAddresses(list))
      .catch(() => setSavedAddresses([]));
  }, [user]);

  const promoDiscount = useMemo(() => {
    if (!appliedPromo) return 0;
    if (cartSubtotal < appliedPromo.minOrderAmount) return 0;
    return Math.round((cartSubtotal * appliedPromo.discountPercent) / 100);
  }, [appliedPromo, cartSubtotal]);

  const netSubtotal = Math.max(0, cartSubtotal - promoDiscount);
  const deliveryFee =
    cart.length === 0
      ? 0
      : netSubtotal >= settings.freeDeliveryThreshold
        ? 0
        : settings.standardDeliveryFee;
  const totalAmount = netSubtotal + deliveryFee;

  const handleApplyPromo = async () => {
    setPromoError('');
    const code = promoInput.trim().toUpperCase();
    if (!code) return;

    // Check Firestore first, fallback to seeded promos
    let found: PromoCode | null = null;
    try {
      found = await fetchPromoCodeByCode(code);
    } catch {
      found = null;
    }
    if (!found) {
      found = promoCodes.find((p) => p.code.toUpperCase() === code) ?? null;
    }

    if (!found || !found.isActive || new Date(found.expiresAt) < new Date()) {
      setAppliedPromo(null);
      setPromoError('Promokod topilmadi yoki muddati tugagan.');
      return;
    }
    if (cartSubtotal < found.minOrderAmount) {
      setAppliedPromo(null);
      setPromoError(
        `Minimal xarid summasi: ${formatPriceUZS(found.minOrderAmount)}`
      );
      return;
    }

    setAppliedPromo(found);
    showToast(`${found.code} promokodi qo‘llandi (-${found.discountPercent}%)`, 'success');
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (customerName.trim().length < 3) {
      showToast('Ism-familiyangizni to‘liq kiriting', 'warning');
      return;
    }
    if (phone.replace(/\D/g, '').length < 9) {
      showToast('Telefon raqamini to‘g‘ri kiriting', 'warning');
      return;
    }
    if (city.trim().length < 2 || address.trim().length < 5) {
      showToast('Shahar va yetkazib berish manzilini kiriting', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      // 1. Server-side authoritative verification of price, stock & promo
      const verified = await verifyOrderOnServer({
        items: cart.map((c) => ({ productId: c.productId, quantity: c.quantity })),
        promoCode: appliedPromo?.code,
        idempotencyKey,
        catalogProducts: products,
        promoCodes,
        settings,
      });

      if (!verified.ok || !verified.orderNumber || !verified.items) {
        showToast(verified.error || 'Buyurtmani tekshirishda xatolik', 'error');
        setSubmitting(false);
        return;
      }

      // 2. Persist order in Firestore when authenticated (otherwise keep transparent local session order)
      let savedOrder: Order;
      if (user) {
        savedOrder = await createOrderInFirestore({
          orderNumber: verified.orderNumber,
          userId: user.uid,
          customerName: customerName.trim(),
          phone: phone.trim(),
          region,
          city: city.trim(),
          address: address.trim(),
          note: note.trim() || undefined,
          items: verified.items,
          subtotal: verified.subtotal ?? cartSubtotal,
          discountAmount: verified.discountAmount ?? promoDiscount,
          promoCode: verified.appliedPromoCode ?? null,
          deliveryFee: verified.deliveryFee ?? deliveryFee,
          totalAmount: verified.totalAmount ?? totalAmount,
          paymentMethod,
          paymentStatus: 'pending',
          status: 'pending',
          idempotencyKey,
        });

        writeAuditLog({
          action: 'order_created',
          targetType: 'order',
          targetId: savedOrder.id,
          summary: `Buyurtma ${savedOrder.orderNumber} yaratildi`,
        }).catch(() => {});
      } else {
        savedOrder = {
          id: `local_${Date.now()}`,
          orderNumber: verified.orderNumber,
          userId: 'guest',
          customerName: customerName.trim(),
          phone: phone.trim(),
          region,
          city: city.trim(),
          address: address.trim(),
          note: note.trim() || undefined,
          items: verified.items,
          subtotal: verified.subtotal ?? cartSubtotal,
          discountAmount: verified.discountAmount ?? promoDiscount,
          promoCode: verified.appliedPromoCode ?? null,
          deliveryFee: verified.deliveryFee ?? deliveryFee,
          totalAmount: verified.totalAmount ?? totalAmount,
          paymentMethod,
          paymentStatus: 'pending',
          status: 'pending',
          idempotencyKey,
          createdAt: new Date().toISOString(),
        };
      }

      // 3. Initiate payment session via server
      const payProvider =
        paymentMethod === 'click' || paymentMethod === 'payme'
          ? paymentMethod
          : 'demo';
      const initRes = await initiateServerPayment({
        orderNumber: savedOrder.orderNumber,
        provider: payProvider,
      });

      setCreatedOrder(savedOrder);
      setPaymentState({
        isDemo: initRes.isDemo,
        checkoutUrl: initRes.checkoutUrl,
        paymentStatus: 'pending',
        message: initRes.message,
      });
      clearCart();
      showToast(`Buyurtma #${savedOrder.orderNumber} yaratildi`, 'success');
    } catch {
      showToast('Buyurtmani rasmiylashtirishda xatolik yuz berdi', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoPaymentOutcome = async (
    outcome: 'paid' | 'failed' | 'cancelled'
  ) => {
    if (!createdOrder) return;
    const res = await simulateDemoPaymentOutcome({
      orderNumber: createdOrder.orderNumber,
      outcome,
    });
    if (res.ok && res.paymentStatus) {
      setPaymentState((prev) =>
        prev ? { ...prev, paymentStatus: res.paymentStatus! } : prev
      );
      showToast(
        outcome === 'paid'
          ? 'Demo to‘lov muvaffaqiyatli yakunlandi (haqiqiy mablag‘ yechilmadi)'
          : outcome === 'failed'
            ? 'Demo to‘lovda xatolik yuz berdi — qayta urinib ko‘rishingiz mumkin'
            : 'Demo to‘lov bekor qilindi',
        outcome === 'paid' ? 'success' : 'warning'
      );
    }
  };

  if (createdOrder && paymentState) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0B132B] sm:p-8">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              {paymentState.paymentStatus === 'failed' ||
              paymentState.paymentStatus === 'cancelled' ? (
                <XCircle className="h-8 w-8 text-amber-600" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              )}
            </div>
            <p className="mt-4 text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
              Buyurtma #{createdOrder.orderNumber}
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold text-[#0B132B] dark:text-white">
              {paymentState.paymentStatus === 'paid'
                ? 'Buyurtma va demo to‘lov tasdiqlandi'
                : paymentState.paymentStatus === 'failed'
                  ? 'To‘lov amalga oshmadi'
                  : paymentState.paymentStatus === 'cancelled'
                    ? 'To‘lov bekor qilindi'
                    : 'Buyurtma yaratildi — to‘lov kutilmoqda'}
            </h1>
          </div>

          <div className="mt-6 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-[#0E1730]">
            <div className="flex justify-between">
              <span className="text-slate-500">Xaridor:</span>
              <span className="font-semibold text-[#0B132B] dark:text-white">
                {createdOrder.customerName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Manzil:</span>
              <span className="text-right font-medium">
                {createdOrder.region}, {createdOrder.city}, {createdOrder.address}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">To‘lov usuli:</span>
              <span className="font-semibold">
                {PAYMENT_METHOD_LABELS[createdOrder.paymentMethod]}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2.5 text-sm font-bold dark:border-slate-800">
              <span>Jami summa:</span>
              <span className="tabular-nums">
                {formatPriceUZS(createdOrder.totalAmount)}
              </span>
            </div>
          </div>

          {/* Live Payment URL or Honest Demo Sandbox Controls */}
          {paymentState.checkoutUrl && !paymentState.isDemo ? (
            <div className="mt-6 space-y-3">
              <a
                href={paymentState.checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <span>To‘lov sahifasiga o‘tish</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          ) : (
            createdOrder.paymentMethod !== 'cash' && (
              <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50/80 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
                <div className="flex items-start gap-2.5 text-xs text-blue-950 dark:text-blue-100">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Demo to‘lov rejimi (Sandbox)</p>
                    <p className="mt-0.5 text-blue-900/80 dark:text-blue-200/80">
                      {paymentState.message ||
                        'Provayder kalitlari kiritilmaganligi sababli to‘lov demo rejimida ishlamoqda. Haqiqiy karta ma’lumotlari so‘ralmaydi.'}
                    </p>
                  </div>
                </div>

                {paymentState.paymentStatus === 'pending' && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleDemoPaymentOutcome('paid')}
                      className="min-h-10 flex-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Sinov: To‘landi (Demo)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDemoPaymentOutcome('failed')}
                      className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0B132B] dark:text-slate-200"
                    >
                      Sinov: Xatolik
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDemoPaymentOutcome('cancelled')}
                      className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0B132B] dark:text-slate-200"
                    >
                      Bekor qilish
                    </button>
                  </div>
                )}

                {(paymentState.paymentStatus === 'failed' ||
                  paymentState.paymentStatus === 'cancelled') && (
                  <button
                    type="button"
                    onClick={() =>
                      setPaymentState((prev) =>
                        prev ? { ...prev, paymentStatus: 'pending' } : prev
                      )
                    }
                    className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Qayta urinish</span>
                  </button>
                )}
              </div>
            )
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            {user && (
              <Link
                to="/profile"
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-[#0B132B] px-5 py-2.5 text-sm font-semibold text-white dark:bg-blue-600"
              >
                Buyurtmalarimni ko‘rish
              </Link>
            )}
            <Link
              to="/catalog"
              className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Xaridni davom ettirish
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold text-[#0B132B] dark:text-white">
          Savatchangiz bo‘sh
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Buyurtma berish uchun avval katalogdan mahsulot tanlang.
        </p>
        <Link
          to="/catalog"
          className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white"
        >
          Katalogga o‘tish
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:py-12">
      <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <h1 className="font-display text-2xl font-bold text-[#0B132B] dark:text-white sm:text-3xl">
          Buyurtmani rasmiylashtirish
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Narxlar, chegirmalar va ombor zaxirasi server tomonida qayta tekshiriladi
        </p>
      </div>

      {!user && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-950 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-100">
          <span>
            Buyurtma tarixini kabinetingizda saqlash uchun tizimga kirishingiz mumkin.
          </span>
          <button
            type="button"
            onClick={() => navigate('/auth')}
            className="font-semibold text-blue-700 underline dark:text-blue-300"
          >
            Kirish / Ro‘yxatdan o‘tish
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmitOrder}
        className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Left: Delivery & Payment Form */}
        <div className="space-y-6 lg:col-span-7">
          {savedAddresses.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B132B]">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Saqlangan manzillardan tanlash:
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => {
                      setRegion(addr.region);
                      setCity(addr.city);
                      setAddress(addr.street);
                      setPhone(addr.phone);
                    }}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-600 hover:text-blue-600 dark:border-slate-700 dark:text-slate-200"
                  >
                    {addr.label}: {addr.city}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
            <h2 className="font-display text-lg font-semibold text-[#0B132B] dark:text-white">
              Qabul qiluvchi va manzil
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="co-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Ism va familiya *
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="co-phone"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Telefon raqami *
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="tabular-nums mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="co-region"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Viloyat / Shahar *
                </label>
                <select
                  id="co-region"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                >
                  {UZ_REGIONS.map((reg) => (
                    <option key={reg} value={reg}>
                      {reg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="co-city"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Tuman / Shahar *
                </label>
                <input
                  id="co-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Masalan: Yunusobod tumani"
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="co-address"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Yetkazib berish manzili *
              </label>
              <input
                id="co-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ko‘cha, uy va xonadon raqami"
                className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="co-note"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Buyurtmaga izoh (ixtiyoriy)
              </label>
              <textarea
                id="co-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Kuryer kelish vaqti yoki qo‘shimcha eslatma"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white p-3 text-sm focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#0B132B] dark:text-white">
                To‘lov usuli
              </h2>
              {paymentConfig?.isDemoMode && (
                <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                  Demo / Sandbox rejim faol
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                {
                  id: 'click',
                  label: 'Click',
                  desc: paymentConfig?.providers.click.configured
                    ? 'Click xavfsiz to‘lov sahifasi'
                    : 'Click (kalitlar kiritilmagan — demo)',
                },
                {
                  id: 'payme',
                  label: 'Payme',
                  desc: paymentConfig?.providers.payme.configured
                    ? 'Payme xavfsiz to‘lov sahifasi'
                    : 'Payme (kalitlar kiritilmagan — demo)',
                },
                {
                  id: 'cash',
                  label: 'Naqd / Kuryerga',
                  desc: 'Mahsulot yetkazilganda to‘lash',
                },
                {
                  id: 'demo',
                  label: 'Demo to‘lov',
                  desc: 'Sinov to‘lov oqimini tekshirish',
                },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                    paymentMethod === opt.id
                      ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === opt.id}
                    onChange={() => setPaymentMethod(opt.id as PaymentMethod)}
                    className="mt-1 text-blue-600"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#0B132B] dark:text-white">
                      {opt.label}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {opt.desc}
                    </p>
                  </div>
                </label>
              ))}
            </div>

            <p className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <span>
                Karta PIN-kodi yoki SMS tasdiqlash kodi hech qachon saytimizda
                so‘ralmaydi.
              </span>
            </p>
          </div>
        </div>

        {/* Right: Order Summary & Promo Code */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
            <h2 className="font-display text-lg font-semibold text-[#0B132B] dark:text-white">
              Buyurtma tarkibi
            </h2>

            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {cart.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center justify-between gap-3 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#0B132B] dark:text-white">
                      {item.name}
                    </p>
                    <p className="tabular-nums text-slate-500 dark:text-slate-400">
                      {item.quantity} × {formatPriceUZS(item.unitPrice)}
                    </p>
                  </div>
                  <span className="tabular-nums shrink-0 font-semibold text-[#0B132B] dark:text-white">
                    {formatPriceUZS(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Promo code */}
            <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
              <label
                htmlFor="promo-input"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Tag className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                <span>Promokod (masalan: UZMARKET10)</span>
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="promo-input"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="Promokodni kiriting"
                  className="min-h-10 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-xs uppercase focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="min-h-10 rounded-lg border border-slate-300 px-4 text-xs font-semibold text-[#0B132B] hover:bg-slate-50 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
                >
                  Qo‘llash
                </button>
              </div>
              {promoError && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {promoError}
                </p>
              )}
              {appliedPromo && (
                <p className="mt-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {appliedPromo.code} qo‘llandi (-{appliedPromo.discountPercent}%)
                </p>
              )}
            </div>

            <div className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Mahsulotlar:</span>
                <span className="tabular-nums font-medium">
                  {formatPriceUZS(cartSubtotal)}
                </span>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-blue-600 dark:text-blue-400">
                  <span>Promokod chegirmasi:</span>
                  <span className="tabular-nums font-semibold">
                    -{formatPriceUZS(promoDiscount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Yetkazib berish:</span>
                <span className="tabular-nums font-medium">
                  {deliveryFee === 0 ? 'Bepul' : formatPriceUZS(deliveryFee)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-base font-bold text-[#0B132B] dark:border-slate-800 dark:text-white">
                <span>Yakuniy summa:</span>
                <span className="tabular-nums font-display text-lg">
                  {formatPriceUZS(totalAmount)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 min-h-12 w-full rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? 'Tekshirilmoqda...' : 'Buyurtmani tasdiqlash'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
