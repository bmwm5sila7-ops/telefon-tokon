import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Product } from '../types/store';
import { formatPriceUZS, getDiscountPercent, getEffectivePrice } from '../utils/format';
import { useStore } from '../context/StoreContext';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { favorites, toggleFavorite, addToCart } = useStore();
  const isFav = favorites.includes(product.id);
  const effectivePrice = getEffectivePrice(product.price, product.discountPrice);
  const discountPercent = getDiscountPercent(product.price, product.discountPrice);
  const outOfStock = product.stock <= 0 || !product.isActive;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-[#0B132B] dark:hover:border-slate-700">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-[#0E1730]">
        <Link
          to={`/product/${product.id}`}
          aria-label={`${product.name} sahifasiga o‘tish`}
          className="block h-full w-full"
        >
          <ProductVisual
            name={product.name}
            brand={product.brand}
            category={product.category}
            image={product.images[0]}
            className="transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        {discountPercent !== null && (
          <span className="tabular-nums pointer-events-none absolute top-3 left-3 rounded-md bg-[#0B132B]/90 px-2 py-1 text-xs font-semibold text-white dark:bg-blue-600">
            -{discountPercent}%
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleFavorite(product)}
          aria-pressed={isFav}
          aria-label={
            isFav
              ? `${product.name}ni sevimlilardan olib tashlash`
              : `${product.name}ni sevimlilarga qo‘shish`
          }
          className={`absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-lg border backdrop-blur-sm transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
            isFav
              ? 'border-blue-600 bg-blue-600 text-white'
              : 'border-slate-200/80 bg-white/90 text-slate-700 hover:bg-white hover:text-blue-600 dark:border-slate-700/80 dark:bg-[#0B132B]/90 dark:text-slate-200 dark:hover:text-blue-400'
          }`}
        >
          <Heart
            className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="truncate font-medium text-slate-700 dark:text-slate-300">
              {product.brand}
            </span>
            <span className="tabular-nums inline-flex shrink-0 items-center gap-1 font-medium text-slate-700 dark:text-slate-200">
              <Star
                className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                aria-hidden="true"
              />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <Link to={`/product/${product.id}`} className="mt-1.5 block">
            <h3 className="font-display line-clamp-2 text-base font-semibold leading-snug text-[#0B132B] transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {product.description}
          </p>
        </div>

        <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex min-h-[44px] flex-col justify-end">
            {product.discountPrice && product.discountPrice < product.price && (
              <span className="tabular-nums text-xs text-slate-400 line-through dark:text-slate-500">
                {formatPriceUZS(product.price)}
              </span>
            )}
            <span className="tabular-nums font-display text-lg font-bold text-[#0B132B] dark:text-white">
              {formatPriceUZS(effectivePrice)}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product, 1)}
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{outOfStock ? 'Tugagan' : 'Savatga qo‘shish'}</span>
            </button>
            <Link
              to={`/product/${product.id}`}
              className="inline-flex min-h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Batafsil
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};
