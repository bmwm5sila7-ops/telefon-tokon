import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, Truck, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPriceUZS } from '../utils/format';
import { ProductVisual } from './ProductVisual';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    cartCount,
    cartSubtotal,
    settings,
    updateCartQuantity,
    removeFromCart,
  } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isCartOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const productSavings = cart.reduce((sum, item) => {
    if (item.originalPrice <= item.unitPrice) return sum;
    return sum + (item.originalPrice - item.unitPrice) * item.quantity;
  }, 0);

  const deliveryFee =
    cart.length === 0
      ? 0
      : cartSubtotal >= settings.freeDeliveryThreshold
        ? 0
        : settings.standardDeliveryFee;

  const grandTotal = cartSubtotal + deliveryFee;

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="uz-cart-title"
      className="fixed inset-0 z-50 flex justify-end bg-[#060B19]/70 backdrop-blur-sm"
      onClick={() => setIsCartOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0B132B]"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
          <h2
            id="uz-cart-title"
            className="font-display text-lg font-semibold text-[#0B132B] dark:text-white"
          >
            Savatcha ({cartCount})
          </h2>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Savatchani yopish"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {cart.length === 0 ? (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <ShoppingBag className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="font-display mt-4 text-lg font-semibold text-[#0B132B] dark:text-white">
                Savatchangiz hozircha bo‘sh
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-slate-600 dark:text-slate-400">
                Katalogdan kerakli mahsulotlarni tanlab, savatchaga qo‘shing.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/catalog');
                }}
                className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Katalogni ko‘rish
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-[#0E1730] dark:text-slate-300">
                <Truck className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>
                  {cartSubtotal >= settings.freeDeliveryThreshold
                    ? 'Bepul yetkazib berish faollashtirildi!'
                    : `Bepul yetkazib berish uchun yana ${formatPriceUZS(
                        settings.freeDeliveryThreshold - cartSubtotal
                      )} qo‘shing.`}
                </span>
              </div>

              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {cart.map((item) => (
                  <li key={item.productId} className="flex gap-4 py-4">
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-[#0E1730]">
                      <ProductVisual
                        name={item.name}
                        brand={item.brand}
                        category={item.category}
                        image={item.image}
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {item.brand}
                          </p>
                          <h3 className="font-display line-clamp-1 text-sm font-semibold text-[#0B132B] dark:text-white">
                            {item.name}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId)}
                          aria-label={`${item.name}ni o‘chirish`}
                          className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.productId, -1)}
                            aria-label="Miqdorni kamaytirish"
                            className="flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="tabular-nums w-8 text-center text-xs font-semibold text-[#0B132B] dark:text-white">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.productId, 1)}
                            aria-label="Miqdorni oshirish"
                            className="flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="tabular-nums text-sm font-bold text-[#0B132B] dark:text-white">
                            {formatPriceUZS(item.unitPrice * item.quantity)}
                          </p>
                          {item.originalPrice > item.unitPrice && (
                            <p className="tabular-nums text-[11px] text-slate-400 line-through">
                              {formatPriceUZS(item.originalPrice * item.quantity)}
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
        </div>

        {cart.length > 0 && (
          <div className="border-t border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-[#0B132B] sm:px-6">
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Mahsulotlar summasi:</span>
                <span className="tabular-nums font-medium">
                  {formatPriceUZS(cartSubtotal)}
                </span>
              </div>
              {productSavings > 0 && (
                <div className="flex justify-between text-blue-600 dark:text-blue-400">
                  <span>Chegirmadan tejaldi:</span>
                  <span className="tabular-nums font-semibold">
                    -{formatPriceUZS(productSavings)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Yetkazib berish:</span>
                <span className="tabular-nums font-medium">
                  {deliveryFee === 0 ? 'Bepul' : formatPriceUZS(deliveryFee)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-[#0B132B] dark:border-slate-800 dark:text-white">
                <span>Jami:</span>
                <span className="tabular-nums font-display">
                  {formatPriceUZS(grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              <span>Buyurtma berish</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
