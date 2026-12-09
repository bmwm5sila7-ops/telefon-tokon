import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, RefreshCw, HelpCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { UZ_HERO_IMAGE } from '../data/seedCatalog';
import { formatPriceUZS } from '../utils/format';
import { ProductCard } from '../components/ProductCard';

type CollectionTab = 'popular' | 'new' | 'discount' | 'featured';

export const HomePage: React.FC = () => {
  const { products, categories, settings } = useStore();
  const [activeTab, setActiveTab] = useState<CollectionTab>('popular');

  const showcasedProducts = useMemo(() => {
    let filtered = products;
    if (activeTab === 'popular') {
      filtered = products.filter((p) => p.isPopular);
    } else if (activeTab === 'new') {
      filtered = [...products].sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      );
    } else if (activeTab === 'discount') {
      filtered = products.filter(
        (p) => p.discountPrice && p.discountPrice < p.price
      );
    } else if (activeTab === 'featured') {
      filtered = products.filter((p) => p.isFeatured);
    }
    return filtered.slice(0, 6);
  }, [products, activeTab]);

  const brands = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.brand)));
    return unique.slice(0, 10);
  }, [products]);

  return (
    <div>
      {/* 1. Storefront Hero */}
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#070B18]">
        <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:py-14">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col justify-between gap-8 lg:col-span-6 lg:py-3">
              <div className="space-y-4">
                <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
                  O‘zbekiston bo‘ylab rasmiy yetkazish · 12 ta toifa
                </p>
                <h1 className="font-display max-w-xl text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-semibold tracking-tight text-balance text-[#0B132B] dark:text-white">
                  Kundalik hayot va texnologiya uchun eng sara mahsulotlar
                </h1>
                <p className="max-w-lg text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  Elektronika, kompyuterlar, kiyim-kechak, uy texnikasi va sport
                  jihozlari — barchasi so‘mda, kafolatlangan zaxira va qulay to‘lov
                  usullari bilan.
                </p>
              </div>

              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to="/catalog?discount=true"
                    className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                  >
                    <span>Xarid qilish</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/catalog"
                    className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#0B132B] transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0D162F] dark:text-white dark:hover:bg-slate-800"
                  >
                    Katalogni ko‘rish
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-200 pt-4 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <span>
                    {formatPriceUZS(settings.freeDeliveryThreshold)} dan bepul yetkazish
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>14 kun ichida qaytarish kafolati</span>
                  <span aria-hidden="true">·</span>
                  <span>Promokod: UZMARKET10 (-10%)</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-64 overflow-hidden rounded-2xl bg-[#0B132B] sm:h-80 lg:h-full lg:min-h-[400px]">
                <img
                  src={UZ_HERO_IMAGE}
                  alt="UZ MARKET saralangan texnika va uy buyumlari ko‘rgazmasi"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#060B19]/85 via-[#060B19]/25 to-transparent"
                />
                <div className="absolute right-0 bottom-0 left-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                  <div>
                    <p className="text-xs font-medium text-blue-300">
                      Mavsumiy takliflar
                    </p>
                    <p className="font-display mt-0.5 text-lg font-semibold text-white">
                      Tasdiqlangan brendlar to‘plami
                    </p>
                  </div>
                  <Link
                    to="/catalog"
                    className="shrink-0 text-xs font-semibold text-white underline underline-offset-4 hover:text-blue-300"
                  >
                    Barchasini ko‘rish
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured / Curated Collection Tabs */}
      <section className="bg-slate-50/60 py-12 dark:bg-[#080D1D] sm:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#0B132B] dark:text-white sm:text-3xl">
                Tanlangan mahsulotlar
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Xaridorlar orasida eng ommabop va chegirmadagi takliflar
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#0B132B]">
              {[
                { id: 'popular', label: 'Mashhur' },
                { id: 'new', label: 'Yangi' },
                { id: 'discount', label: 'Chegirmalar' },
                { id: 'featured', label: 'Tavsiya etilgan' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as CollectionTab)}
                  className={`min-h-9 shrink-0 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-[#0B132B] text-white dark:bg-blue-600'
                      : 'text-slate-600 hover:text-[#0B132B] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {showcasedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <Link
              to="/catalog"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-[#0B132B] transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0B132B] dark:text-white dark:hover:bg-slate-800"
            >
              <span>Barcha {products.length} ta mahsulotni ko‘rish</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. All 12 Categories + Brands */}
      <section className="border-t border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-[#070B18] sm:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#0B132B] dark:text-white sm:text-3xl">
                Barcha kategoriyalar
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                12 ta asosiy yo‘nalish bo‘yicha qulay qidiruv
              </p>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/catalog?category=${cat.id}`}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition-colors hover:border-blue-600 hover:bg-white dark:border-slate-800 dark:bg-[#0B132B]/70 dark:hover:border-blue-500 dark:hover:bg-[#0D162F]"
              >
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#0B132B] group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                    {cat.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                    {cat.description}
                  </p>
                </div>
                <span className="mt-3 text-xs font-medium text-blue-600 dark:text-blue-400">
                  Ko‘rish →
                </span>
              </Link>
            ))}
          </div>

          {/* Brands strip */}
          <div className="mt-12 border-t border-slate-200 pt-8 dark:border-slate-800">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Hamkor brendlar
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {brands.map((brand) => (
                <Link
                  key={brand}
                  to={`/catalog?brand=${encodeURIComponent(brand)}`}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-600 hover:text-blue-600 dark:border-slate-800 dark:bg-[#0B132B] dark:text-slate-200 dark:hover:border-blue-400"
                >
                  {brand}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Delivery, Return Policy & Customer Help */}
      <section
        id="yordam"
        className="border-t border-slate-200 bg-slate-50/60 py-12 dark:border-slate-800 dark:bg-[#080D1D] sm:py-16"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#0B132B] dark:text-white">
            Yetkazib berish, qaytarish va mijozlarga yordam
          </h2>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B132B]">
              <Truck className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h3 className="font-display mt-3 text-base font-semibold text-[#0B132B] dark:text-white">
                Tezkor yetkazish
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Toshkentda 24 soat ichida, viloyatlarga 1–3 ish kunida.{' '}
                {formatPriceUZS(settings.freeDeliveryThreshold)} dan yuqori buyurtmalarga
                yetkazish bepul.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B132B]">
              <RefreshCw className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h3 className="font-display mt-3 text-base font-semibold text-[#0B132B] dark:text-white">
                14 kunlik qaytarish
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Qadoq va tovar ko‘rinishi saqlangan mahsulotlarni 14 kun ichida
                almashtirish yoki qaytarib berish mumkin.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B132B]">
              <ShieldCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h3 className="font-display mt-3 text-base font-semibold text-[#0B132B] dark:text-white">
                Xavfsiz to‘lov
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Click, Payme hamda yetkazilganda naqd to‘lov qo‘llab-quvvatlanadi. Karta
                PIN yoki SMS kodi hech qachon so‘ralmaydi.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B132B]">
              <HelpCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h3 className="font-display mt-3 text-base font-semibold text-[#0B132B] dark:text-white">
                Mijozlar yordami
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Har kuni 09:00 dan 21:00 gacha +998 71 200 45 00 raqami orqali
                operatorlarimiz maslahat beradi.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
