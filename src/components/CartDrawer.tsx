import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowLeft,
  Info,
  CheckCircle2,
  Truck,
} from 'lucide-react';
import { CartItem, DemoOrder } from '../types/phone';
import { formatPriceUZS } from '../data/phones';
import { PhoneVisual } from './PhoneVisual';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onCompleteDemoOrder: (order: DemoOrder) => void;
}

type DrawerStep = 'cart' | 'checkout' | 'confirmation';

interface FormErrors {
  customerName?: string;
  phone?: string;
  address?: string;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCompleteDemoOrder,
}) => {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [confirmedOrder, setConfirmedOrder] = useState<DemoOrder | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && step === 'confirmation' && !confirmedOrder) {
      setStep('cart');
    }
  }, [isOpen, step, confirmedOrder]);

  if (!isOpen) return null;

  const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const totalAmount = items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const totalSavings = items.reduce((acc, item) => {
    if (!item.oldPrice || item.oldPrice <= item.price) return acc;
    return acc + (item.oldPrice - item.price) * item.quantity;
  }, 0);

  const validateForm = (): boolean => {
    const nextErrors: FormErrors = {};
    const trimmedName = customerName.trim();
    const digitsOnly = phone.replace(/\D/g, '');
    const trimmedAddress = address.trim();

    if (trimmedName.length < 3) {
      nextErrors.customerName =
        'Ism-familiyangizni to‘liq kiriting (kamida 3 ta harf).';
    }
    if (digitsOnly.length < 9) {
      nextErrors.phone =
        'To‘g‘ri telefon raqamini kiriting (masalan: +998 90 123 45 67).';
    }
    if (trimmedAddress.length < 10) {
      nextErrors.address =
        'Yetkazib berish manzilini batafsil kiriting (shahar, tuman, ko‘cha).';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || items.length === 0) return;

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const demoOrder: DemoOrder = {
      orderNumber: `DEMO-${randomCode}`,
      createdAt: new Date().toLocaleString('uz-UZ', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      note: note.trim() || undefined,
      items: [...items],
      totalAmount,
      totalSavings,
    };

    setConfirmedOrder(demoOrder);
    onCompleteDemoOrder(demoOrder);
    setStep('confirmation');
    setCustomerName('');
    setPhone('+998 ');
    setAddress('');
    setNote('');
    setErrors({});
  };

  const handleCloseDrawer = () => {
    if (step === 'confirmation') {
      setStep('cart');
      setConfirmedOrder(null);
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-[#060B19]/70 backdrop-blur-sm"
      onClick={handleCloseDrawer}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0B132B]"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Savatchaga qaytish"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <h2
              id="cart-drawer-title"
              className="font-display text-lg font-semibold text-[#0B132B] dark:text-white"
            >
              {step === 'cart' && `Savatcha (${totalCount})`}
              {step === 'checkout' && 'Demo buyurtma rasmiylashtirish'}
              {step === 'confirmation' && 'Buyurtma tasdiqlandi'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Savatchani yopish"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="flex h-full min-h-[320px] flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    <ShoppingBag className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h3 className="font-display mt-4 text-lg font-semibold text-[#0B132B] dark:text-white">
                    Savatchangiz hozircha bo‘sh
                  </h3>
                  <p className="mt-1.5 max-w-xs text-sm text-slate-600 dark:text-slate-400">
                    Katalogdan o‘zingizga yoqqan smartfonni tanlab, “Savatga qo‘shish”
                    tugmasini bosing.
                  </p>
                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                  >
                    Telefonlarni ko‘rish
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Delivery notice */}
                  <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-[#0E1730] dark:text-slate-300">
                    <Truck className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <span>
                      {totalAmount >= 5000000
                        ? 'Toshkent shahri bo‘ylab bepul yetkazib berish faollashtirildi.'
                        : '5 000 000 so‘mdan yuqori xaridlarga Toshkent bo‘ylab yetkazish bepul.'}
                    </span>
                  </div>

                  <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                    {items.map((item) => (
                      <li key={item.key} className="flex gap-4 py-4">
                        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-[#0E1730]">
                          <PhoneVisual
                            name={item.name}
                            brand={item.brand}
                            image={item.image}
                            cameraStyle={item.cameraStyle}
                            accentHex={item.accentHex}
                            frameHex={item.frameHex}
                            size="sm"
                          />
                        </div>

                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                {item.brand} · {item.storage} · {item.color}
                              </p>
                              <h3 className="font-display text-sm font-semibold text-[#0B132B] dark:text-white">
                                {item.name}
                              </h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`${item.name}ni savatchadan o‘chirish`}
                              className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800 dark:hover:text-red-400"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-3">
                            <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, -1)}
                                aria-label="Miqdorni kamaytirish"
                                className="flex h-8 w-8 items-center justify-center text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span className="tabular-nums w-8 text-center text-xs font-semibold text-[#0B132B] dark:text-white">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, 1)}
                                aria-label="Miqdorni oshirish"
                                className="flex h-8 w-8 items-center justify-center text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <div className="text-right">
                              <p className="tabular-nums text-sm font-bold text-[#0B132B] dark:text-white">
                                {formatPriceUZS(item.price * item.quantity)}
                              </p>
                              {item.quantity > 1 && (
                                <p className="tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                                  1 dona: {formatPriceUZS(item.price)}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="demo-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-5" noValidate>
              {/* Honest Demo Mode Notice */}
              <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/80 p-4 text-xs leading-relaxed text-blue-950 dark:border-blue-900/70 dark:bg-blue-950/40 dark:text-blue-100">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Demo buyurtma rejimi</p>
                  <p className="mt-0.5 text-blue-900/80 dark:text-blue-200/80">
                    Sayt hozircha backend serverga ulanmagan. Buyurtma ma’lumotlari
                    faqat brauzeringizda demo ko‘rinishida tasdiqlanadi va hech qanday
                    to‘lov amalga oshirilmaydi.
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Ism-familiya *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Masalan: Jasur Karimov"
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                />
                {errors.customerName && (
                  <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                    {errors.customerName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Telefon raqami *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="tabular-nums mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Yetkazib berish manzili *
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Shahar, tuman, ko‘cha va uy raqami"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                />
                {errors.address && (
                  <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                    {errors.address}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-note"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Qo‘shimcha izoh (ixtiyoriy)
                </label>
                <input
                  id="checkout-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Kuryer uchun qo‘shimcha ma’lumot"
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                />
              </div>

              {/* Order summary inside checkout */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#0E1730]">
                <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Buyurtma tarkibi
                </p>
                <ul className="mt-3 space-y-2 text-xs">
                  {items.map((item) => (
                    <li
                      key={item.key}
                      className="flex items-center justify-between gap-3 text-slate-700 dark:text-slate-200"
                    >
                      <span className="truncate">
                        {item.name} ({item.storage}) × {item.quantity}
                      </span>
                      <span className="tabular-nums shrink-0 font-semibold">
                        {formatPriceUZS(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </form>
          )}

          {step === 'confirmation' && confirmedOrder && (
            <div className="space-y-6 py-2">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                  <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                </div>
                <p className="mt-4 text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
                  Demo buyurtma qabul qilindi
                </p>
                <h3 className="font-display mt-1 text-2xl font-bold text-[#0B132B] dark:text-white">
                  Rahmat, {confirmedOrder.customerName}!
                </h3>
                <p className="mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-300">
                  Buyurtma raqami:{' '}
                  <span className="font-mono font-semibold text-[#0B132B] dark:text-white">
                    #{confirmedOrder.orderNumber}
                  </span>
                </p>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs leading-relaxed text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                Eslatma: Bu faqat demo tasdiqlash oynasi. Haqiqiy serverga so‘rov
                yuborilmadi va to‘lov amalga oshirilmadi.
              </div>

              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-[#0E1730]">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500 dark:text-slate-400">Sana:</span>
                  <span className="tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {confirmedOrder.createdAt}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500 dark:text-slate-400">Telefon:</span>
                  <span className="tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {confirmedOrder.phone}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500 dark:text-slate-400">Manzil:</span>
                  <span className="text-right font-medium text-slate-900 dark:text-slate-100">
                    {confirmedOrder.address}
                  </span>
                </div>
                <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                  <p className="mb-2 font-semibold text-slate-700 dark:text-slate-300">
                    Tanlangan mahsulotlar:
                  </p>
                  <ul className="space-y-1.5">
                    {confirmedOrder.items.map((item) => (
                      <li
                        key={item.key}
                        className="flex justify-between gap-3 text-slate-700 dark:text-slate-200"
                      >
                        <span>
                          {item.name} ({item.storage}, {item.color}) × {item.quantity}
                        </span>
                        <span className="tabular-nums shrink-0 font-semibold">
                          {formatPriceUZS(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-sm font-bold text-[#0B132B] dark:border-slate-800 dark:text-white">
                  <span>Jami summa:</span>
                  <span className="tabular-nums">
                    {formatPriceUZS(confirmedOrder.totalAmount)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {(step === 'cart' && items.length > 0) ||
        step === 'checkout' ||
        step === 'confirmation' ? (
          <div className="border-t border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-[#0B132B] sm:px-6">
            {step === 'cart' && (
              <div className="space-y-3">
                {totalSavings > 0 && (
                  <div className="flex items-center justify-between text-xs text-blue-600 dark:text-blue-400">
                    <span>Chegirma orqali tejaldi:</span>
                    <span className="tabular-nums font-semibold">
                      -{formatPriceUZS(totalSavings)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    Jami summa:
                  </span>
                  <span className="tabular-nums font-display text-xl font-bold text-[#0B132B] dark:text-white">
                    {formatPriceUZS(totalAmount)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="min-h-12 w-full rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  Buyurtma berish
                </button>
              </div>
            )}

            {step === 'checkout' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    To‘lanadigan jami (demo):
                  </span>
                  <span className="tabular-nums font-display text-xl font-bold text-[#0B132B] dark:text-white">
                    {formatPriceUZS(totalAmount)}
                  </span>
                </div>
                <button
                  type="submit"
                  form="demo-checkout-form"
                  className="min-h-12 w-full rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  Demo buyurtmani tasdiqlash
                </button>
              </div>
            )}

            {step === 'confirmation' && (
              <button
                type="button"
                onClick={handleCloseDrawer}
                className="min-h-12 w-full rounded-xl bg-[#0B132B] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                Xaridni davom ettirish
              </button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
