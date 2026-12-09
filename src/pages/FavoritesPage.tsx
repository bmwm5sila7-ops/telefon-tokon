import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export const FavoritesPage: React.FC = () => {
  const { products, favorites } = useStore();
  const favProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:py-12">
      <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <h1 className="font-display text-2xl font-bold text-[#0B132B] dark:text-white sm:text-3xl">
          Sevimli mahsulotlar ({favProducts.length})
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Keyinroq xarid qilish uchun saqlab qo‘yilgan mahsulotlar
        </p>
      </div>

      {favProducts.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-[#0B132B]">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <Heart className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display mt-4 text-lg font-semibold text-[#0B132B] dark:text-white">
            Sevimlilar ro‘yxati bo‘sh
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-600 dark:text-slate-400">
            Yoqqan mahsulotlaringizdagi yurakcha tugmasini bosing va ular shu yerda
            saqlanadi.
          </p>
          <Link
            to="/catalog"
            className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            Katalogga o‘tish
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {favProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
