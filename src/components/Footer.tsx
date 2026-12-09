import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Sun, Moon, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { categories, isDark, toggleTheme } = useStore();

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#060B19]">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Contact */}
          <div className="space-y-4 lg:col-span-4">
            <span className="font-display text-xl font-bold tracking-tight text-[#0B132B] dark:text-white">
              UZ MARKET
            </span>
            <p className="max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              O‘zbekiston bo‘ylab sifatli mahsulotlar, shaffof narxlar va tezkor
              yetkazib berish xizmati.
            </p>
            <div className="space-y-2.5 pt-2 text-sm text-slate-700 dark:text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>Toshkent sh., Amir Temur shoh ko‘chasi, 108-uy</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <a
                  href="tel:+998712004500"
                  className="tabular-nums font-medium hover:text-blue-600 dark:hover:text-blue-400"
                >
                  +998 71 200 45 00
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span className="tabular-nums">Har kuni: 09:00 – 21:00</span>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Asosiy kategoriyalar
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {categories.slice(0, 8).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/catalog?category=${cat.id}`}
                    className="text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Help & Links */}
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Mijozlar uchun va sahifalar
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link
                  to="/catalog"
                  className="text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                >
                  Barcha mahsulotlar katalogi
                </Link>
              </li>
              <li>
                <Link
                  to="/catalog?discount=true"
                  className="text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                >
                  Chegirmadagi mahsulotlar
                </Link>
              </li>
              <li>
                <Link
                  to="/favorites"
                  className="text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                >
                  Sevimlilar ro‘yxati
                </Link>
              </li>
              <li>
                <Link
                  to="/profile"
                  className="text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                >
                  Buyurtmalar tarixi va profil
                </Link>
              </li>
              <li>
                <Link
                  to="/#yordam"
                  className="text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                >
                  Yetkazib berish va qaytarish shartlari
                </Link>
              </li>
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="https://t.me"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-600 hover:text-blue-600 dark:border-slate-800 dark:text-slate-300 dark:hover:border-blue-400"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Telegram</span>
              </a>
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
              >
                {isDark ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                    <span>Yorug‘ rejim</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Qorong‘i rejim</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} UZ MARKET. Barcha huquqlar himoyalangan.</p>
          <p>Click · Payme · Naqd to‘lov arxitekturasi</p>
        </div>
      </div>
    </footer>
  );
};
