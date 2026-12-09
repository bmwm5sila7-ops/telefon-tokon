import React from 'react';
import {
  Search,
  X,
  Heart,
  Scale,
  Sun,
  Moon,
  ArrowUpDown,
  Smartphone,
} from 'lucide-react';
import { BRANDS } from '../data/phones';
import { BrandName, PhoneProduct, SortOption } from '../types/phone';
import { PhoneCard } from './PhoneCard';

interface CatalogSectionProps {
  phones: PhoneProduct[];
  allPhonesCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedBrand: BrandName | 'Barchasi';
  onSelectBrand: (brand: BrandName | 'Barchasi') => void;
  onlyDiscounts: boolean;
  onToggleDiscounts: () => void;
  onlyWishlist: boolean;
  onToggleOnlyWishlist: () => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  isLoading: boolean;
  wishlistIds: string[];
  compareIds: string[];
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenCompareModal: () => void;
  onToggleWishlist: (phone: PhoneProduct) => void;
  onToggleCompare: (phone: PhoneProduct) => void;
  onAddToCart: (phone: PhoneProduct) => void;
  onOpenDetail: (phone: PhoneProduct) => void;
  onResetFilters: () => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  phones,
  allPhonesCount,
  searchQuery,
  onSearchChange,
  selectedBrand,
  onSelectBrand,
  onlyDiscounts,
  onToggleDiscounts,
  onlyWishlist,
  onToggleOnlyWishlist,
  sortBy,
  onSortChange,
  isLoading,
  wishlistIds,
  compareIds,
  isDark,
  onToggleTheme,
  onOpenCompareModal,
  onToggleWishlist,
  onToggleCompare,
  onAddToCart,
  onOpenDetail,
  onResetFilters,
}) => {
  return (
    <section
      id="telefonlar"
      className="bg-slate-50/60 py-12 dark:bg-[#070B18] sm:py-16"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Section Heading & Utility Controls */}
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#0B132B] dark:text-white sm:text-3xl">
              Smartfonlar katalogi
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Jami <span className="tabular-nums font-medium">{allPhonesCount}</span> ta
              model · Ko‘rsatilmoqda:{' '}
              <span className="tabular-nums font-medium text-[#0B132B] dark:text-slate-200">
                {phones.length}
              </span>{' '}
              ta
            </p>
          </div>

          {/* Storefront Utility Toolbar: Wishlist filter, Compare drawer, Light/Dark mode */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleOnlyWishlist}
              aria-pressed={onlyWishlist}
              className={`inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                onlyWishlist
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0B132B] dark:text-slate-200 dark:hover:border-slate-700'
              }`}
            >
              <Heart
                className={`h-4 w-4 ${onlyWishlist ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>Sevimlilar</span>
              <span className="tabular-nums">({wishlistIds.length})</span>
            </button>

            <button
              type="button"
              onClick={onOpenCompareModal}
              className={`inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                compareIds.length > 0
                  ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0B132B] dark:text-slate-200 dark:hover:border-slate-700'
              }`}
            >
              <Scale className="h-4 w-4" aria-hidden="true" />
              <span>Taqqoslash</span>
              <span className="tabular-nums">({compareIds.length}/3)</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Yorug‘ rejimga o‘tish' : 'Qorong‘i rejimga o‘tish'}
              className="inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-[#0B132B] dark:text-slate-200 dark:hover:border-slate-700"
            >
              {isDark ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  <span>Yorug‘ rejim</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-slate-700" aria-hidden="true" />
                  <span>Qorong‘i rejim</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Search & Sort Row */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Model, brend yoki protsessor bo‘yicha qidirish..."
              aria-label="Smartfon qidirish"
              className="min-h-11 w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-[#0B132B] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Qidiruvni tozalash"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown
              className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="sort-select" className="sr-only">
              Saralash tartibi
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="min-h-11 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-[#0B132B] dark:text-slate-200 dark:focus:border-blue-500"
            >
              <option value="popular">Mashhurlik bo‘yicha</option>
              <option value="price-asc">Avval arzonroqlari</option>
              <option value="price-desc">Avval qimmatroqlari</option>
              <option value="discount">Chegirmalar bo‘yicha</option>
              <option value="rating">Reyting bo‘yicha</option>
            </select>
          </div>
        </div>

        {/* Brand & Discount Filter Tabs */}
        <div
          id="brendlar"
          aria-label="Brendlar bo‘yicha filtrlash"
          className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-2"
        >
          <button
            type="button"
            onClick={() => onSelectBrand('Barchasi')}
            className={`min-h-10 shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
              selectedBrand === 'Barchasi' && !onlyDiscounts
                ? 'bg-[#0B132B] text-white dark:bg-blue-600'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0B132B] dark:text-slate-300 dark:hover:border-slate-700'
            }`}
          >
            Barchasi
          </button>

          <button
            type="button"
            onClick={onToggleDiscounts}
            aria-pressed={onlyDiscounts}
            className={`min-h-10 shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
              onlyDiscounts
                ? 'bg-blue-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0B132B] dark:text-slate-300 dark:hover:border-slate-700'
            }`}
          >
            Chegirmadagi modellar
          </button>

          {BRANDS.map((brand) => {
            const active = selectedBrand === brand;
            return (
              <button
                key={brand}
                type="button"
                onClick={() => onSelectBrand(brand)}
                className={`min-h-10 shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'bg-[#0B132B] text-white dark:bg-blue-600'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0B132B] dark:text-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {brand}
              </button>
            );
          })}
        </div>

        {/* Loading Skeleton State */}
        {isLoading ? (
          <div
            aria-busy="true"
            aria-label="Katalog yuklanmoqda"
            className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8"
          >
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B132B]"
              >
                <div className="aspect-[4/3] w-full animate-pulse bg-slate-200 dark:bg-slate-800" />
                <div className="space-y-3 p-5">
                  <div className="h-3.5 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="pt-4">
                    <div className="h-6 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="mt-3 h-10 w-full animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : phones.length === 0 ? (
          /* Empty State */
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-[#0B132B]">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <Smartphone className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="font-display mt-4 text-lg font-semibold text-[#0B132B] dark:text-white">
              {onlyWishlist
                ? 'Sevimlilar ro‘yxati hozircha bo‘sh'
                : 'Mos keluvchi smartfon topilmadi'}
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
              {onlyWishlist
                ? 'Yoqqan smartfon kartasidagi yurakcha tugmasini bosib, ularni shu yerda saqlab qo‘yishingiz mumkin.'
                : 'Qidiruv so‘rovini o‘zgartirib ko‘ring yoki barcha brend filtrlarni tozalang.'}
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-6 inline-flex min-h-10 items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              Barcha telefonlarni ko‘rsatish
            </button>
          </div>
        ) : (
          /* 3-Column Uniform Product Grid */
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {phones.map((phone) => (
              <PhoneCard
                key={phone.id}
                phone={phone}
                isWishlisted={wishlistIds.includes(phone.id)}
                isCompared={compareIds.includes(phone.id)}
                onToggleWishlist={onToggleWishlist}
                onToggleCompare={onToggleCompare}
                onAddToCart={onAddToCart}
                onOpenDetail={onOpenDetail}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
