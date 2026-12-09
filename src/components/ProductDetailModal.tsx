import React, { useState, useEffect } from 'react';
import {
  X,
  Star,
  Heart,
  Scale,
  ShoppingBag,
  Check,
  Cpu,
  Monitor,
  Camera,
  BatteryCharging,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { ColorOption, PhoneProduct, StorageOption } from '../types/phone';
import { formatPriceUZS, getDiscountPercent } from '../data/phones';
import { PhoneVisual } from './PhoneVisual';

interface ProductDetailModalProps {
  phone: PhoneProduct | null;
  isWishlisted: boolean;
  isCompared: boolean;
  onClose: () => void;
  onAddToCart: (
    phone: PhoneProduct,
    storage: StorageOption,
    color: ColorOption
  ) => void;
  onToggleWishlist: (phone: PhoneProduct) => void;
  onToggleCompare: (phone: PhoneProduct) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  phone,
  isWishlisted,
  isCompared,
  onClose,
  onAddToCart,
  onToggleWishlist,
  onToggleCompare,
}) => {
  const [selectedStorageIdx, setSelectedStorageIdx] = useState(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);

  useEffect(() => {
    setSelectedStorageIdx(0);
    setSelectedColorIdx(0);
  }, [phone?.id]);

  useEffect(() => {
    if (!phone) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phone, onClose]);

  if (!phone) return null;

  const activeStorage = phone.storages[selectedStorageIdx] ?? phone.storages[0];
  const activeColor = phone.colors[selectedColorIdx] ?? phone.colors[0];
  const discountPercent = getDiscountPercent(
    activeStorage.price,
    activeStorage.oldPrice
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060B19]/75 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0B132B]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Mahsulot tafsilotlarini yopish"
          className="absolute top-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white/90 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-[#0D162F]/90 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Studio Visual Gallery */}
          <div className="flex flex-col justify-between bg-slate-100 p-6 dark:bg-[#0E1730] lg:col-span-5 lg:p-8">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-white dark:bg-[#091024]">
              <PhoneVisual
                name={phone.name}
                brand={phone.brand}
                image={phone.image}
                cameraStyle={phone.cameraStyle}
                accentHex={activeColor.hex}
                frameHex={phone.frameHex}
                size="lg"
              />
            </div>

            <div className="mt-6 space-y-3 border-t border-slate-200/80 pt-5 dark:border-slate-800">
              <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Asosiy xususiyatlar
              </p>
              <dl className="space-y-2.5 text-xs">
                <div className="flex items-start gap-2.5">
                  <Monitor className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Ekran</dt>
                    <dd className="font-medium text-slate-900 dark:text-slate-100">
                      {phone.specs.display}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Protsessor</dt>
                    <dd className="font-medium text-slate-900 dark:text-slate-100">
                      {phone.specs.processor}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Camera className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Kamera</dt>
                    <dd className="font-medium text-slate-900 dark:text-slate-100">
                      {phone.specs.camera}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <BatteryCharging className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Batareya</dt>
                    <dd className="font-medium text-slate-900 dark:text-slate-100">
                      {phone.specs.battery}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Operatsion tizim</dt>
                    <dd className="font-medium text-slate-900 dark:text-slate-100">
                      {phone.specs.os}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="flex flex-col justify-between p-6 lg:col-span-7 lg:p-8">
            <div className="space-y-5">
              {/* Metadata line */}
              <div className="flex flex-wrap items-center gap-2 pr-10 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  {phone.brand}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200">
                  <Star
                    className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                    aria-hidden="true"
                  />
                  {phone.rating.toFixed(1)} ({phone.reviewsCount} ta baho)
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Sotuvda mavjud
                </span>
              </div>

              <h2
                id="pdp-modal-title"
                className="font-display text-2xl font-bold tracking-tight text-[#0B132B] dark:text-white sm:text-3xl"
              >
                {phone.name}
              </h2>

              {/* Price display */}
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="tabular-nums font-display text-2xl font-bold text-[#0B132B] dark:text-white sm:text-3xl">
                  {formatPriceUZS(activeStorage.price)}
                </span>
                {activeStorage.oldPrice && (
                  <span className="tabular-nums text-base text-slate-400 line-through dark:text-slate-500">
                    {formatPriceUZS(activeStorage.oldPrice)}
                  </span>
                )}
                {discountPercent !== null && (
                  <span className="tabular-nums text-xs font-semibold text-blue-600 dark:text-blue-400">
                    -{discountPercent}% tejaladi
                  </span>
                )}
              </div>

              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {phone.fullDescription}
              </p>

              {/* Storage variants */}
              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Xotira hajmi:{' '}
                  <span className="tabular-nums font-bold text-[#0B132B] dark:text-white">
                    {activeStorage.capacity}
                  </span>
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {phone.storages.map((option, idx) => {
                    const active = idx === selectedStorageIdx;
                    return (
                      <button
                        key={option.capacity}
                        type="button"
                        onClick={() => setSelectedStorageIdx(idx)}
                        className={`tabular-nums min-h-10 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                          active
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-[#0D162F] dark:text-slate-200 dark:hover:border-slate-600'
                        }`}
                      >
                        {option.capacity}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color variants */}
              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Rang:{' '}
                  <span className="font-bold text-[#0B132B] dark:text-white">
                    {activeColor.name}
                  </span>
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {phone.colors.map((color, idx) => {
                    const active = idx === selectedColorIdx;
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => setSelectedColorIdx(idx)}
                        className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                          active
                            ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-[#0D162F] dark:text-slate-200 dark:hover:border-slate-600'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-slate-300 dark:border-slate-600"
                          style={{ backgroundColor: color.hex }}
                          aria-hidden="true"
                        />
                        <span>{color.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Primary Purchase CTA & Secondary Actions */}
            <div className="mt-8 space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onAddToCart(phone, activeStorage, activeColor)}
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Savatga qo‘shish</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(phone)}
                  aria-pressed={isWishlisted}
                  aria-label="Sevimlilarga saqlash"
                  className={`inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-xl border px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                    isWishlisted
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">Sevimli</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleCompare(phone)}
                  aria-pressed={isCompared}
                  aria-label="Taqqoslashga qo‘shish"
                  className={`inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-xl border px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                    isCompared
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <Scale className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Taqqoslash</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <ShieldCheck className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>{phone.specs.warranty} · Rasmiy IMEI ro‘yxatdan o‘tgan</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
