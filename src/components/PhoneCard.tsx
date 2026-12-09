import React from 'react';
import { Heart, Scale, Star, ShoppingBag } from 'lucide-react';
import { PhoneProduct } from '../types/phone';
import { formatPriceUZS, getDiscountPercent } from '../data/phones';
import { PhoneVisual } from './PhoneVisual';

interface PhoneCardProps {
  phone: PhoneProduct;
  isWishlisted: boolean;
  isCompared: boolean;
  onToggleWishlist: (phone: PhoneProduct) => void;
  onToggleCompare: (phone: PhoneProduct) => void;
  onAddToCart: (phone: PhoneProduct) => void;
  onOpenDetail: (phone: PhoneProduct) => void;
}

export const PhoneCard: React.FC<PhoneCardProps> = ({
  phone,
  isWishlisted,
  isCompared,
  onToggleWishlist,
  onToggleCompare,
  onAddToCart,
  onOpenDetail,
}) => {
  const defaultStorage = phone.storages[0];
  const discountPercent = getDiscountPercent(
    defaultStorage.price,
    defaultStorage.oldPrice
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-[#0B132B] dark:hover:border-slate-700">
      {/* Studio Image Stage (4:3) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-[#0E1730]">
        <button
          type="button"
          onClick={() => onOpenDetail(phone)}
          aria-label={`${phone.name} batafsil ma’lumotlarini ochish`}
          className="block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600"
        >
          <PhoneVisual
            name={phone.name}
            brand={phone.brand}
            image={phone.image}
            cameraStyle={phone.cameraStyle}
            accentHex={phone.accentHex}
            frameHex={phone.frameHex}
            className="transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        {/* Maximum 1 subtle text tag on card when discounted */}
        {discountPercent !== null && (
          <span className="tabular-nums pointer-events-none absolute top-3 left-3 rounded-md bg-[#0B132B]/90 px-2 py-1 text-xs font-semibold text-white dark:bg-blue-600">
            -{discountPercent}% chegirma
          </span>
        )}

        {/* Quick wishlist & compare icon buttons */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleWishlist(phone)}
            aria-label={
              isWishlisted
                ? `${phone.name}ni sevimlilardan olib tashlash`
                : `${phone.name}ni sevimlilarga qo‘shish`
            }
            aria-pressed={isWishlisted}
            className={`flex h-10 w-10 items-center justify-center rounded-lg border backdrop-blur-sm transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
              isWishlisted
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200/80 bg-white/90 text-slate-700 hover:bg-white hover:text-blue-600 dark:border-slate-700/80 dark:bg-[#0B132B]/90 dark:text-slate-200 dark:hover:text-blue-400'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => onToggleCompare(phone)}
            aria-label={
              isCompared
                ? `${phone.name}ni taqqoslashdan olib tashlash`
                : `${phone.name}ni taqqoslashga qo‘shish`
            }
            aria-pressed={isCompared}
            className={`flex h-10 w-10 items-center justify-center rounded-lg border backdrop-blur-sm transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
              isCompared
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200/80 bg-white/90 text-slate-700 hover:bg-white hover:text-blue-600 dark:border-slate-700/80 dark:bg-[#0B132B]/90 dark:text-slate-200 dark:hover:text-blue-400'
            }`}
          >
            <Scale className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {/* Clean unboxed metadata row */}
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex min-w-0 items-center gap-1.5 truncate">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {phone.brand}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{defaultStorage.capacity}</span>
            </div>
            <div className="tabular-nums flex shrink-0 items-center gap-1 font-medium text-slate-700 dark:text-slate-200">
              <Star
                className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                aria-hidden="true"
              />
              <span>{phone.rating.toFixed(1)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenDetail(phone)}
            className="mt-2 block w-full text-left focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <h3 className="font-display line-clamp-1 text-lg font-semibold text-[#0B132B] transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
              {phone.name}
            </h3>
          </button>

          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {phone.shortDescription}
          </p>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex min-h-[46px] flex-col justify-end">
            {defaultStorage.oldPrice && (
              <span className="tabular-nums text-xs text-slate-400 line-through dark:text-slate-500">
                {formatPriceUZS(defaultStorage.oldPrice)}
              </span>
            )}
            <span className="tabular-nums font-display text-lg font-bold text-[#0B132B] dark:text-white">
              {formatPriceUZS(defaultStorage.price)}
            </span>
          </div>

          <div className="mt-3.5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onAddToCart(phone)}
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Savatga qo‘shish</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenDetail(phone)}
              className="inline-flex min-h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
            >
              Batafsil
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
