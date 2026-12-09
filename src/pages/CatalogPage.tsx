import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, PackageSearch } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SortOrder } from '../types/store';
import { getEffectivePrice } from '../utils/format';
import { ProductCard } from '../components/ProductCard';

const PAGE_SIZE = 9;

export const CatalogPage: React.FC = () => {
  const { products, categories, catalogLoading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'all'
  );
  const [selectedBrand, setSelectedBrand] = useState(
    searchParams.get('brand') || 'all'
  );
  const [onlyDiscount, setOnlyDiscount] = useState(
    searchParams.get('discount') === 'true'
  );
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<SortOrder>('popular');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('category') || 'all');
    setSelectedBrand(searchParams.get('brand') || 'all');
    setOnlyDiscount(searchParams.get('discount') === 'true');
    setPage(1);
  }, [searchParams]);

  const allBrands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand))).sort(),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : null;
    const max = maxPrice ? Number(maxPrice) : null;

    const list = products.filter((p) => {
      if (!p.isActive) return false;
      if (selectedCategory !== 'all' && p.category !== selectedCategory) {
        return false;
      }
      if (selectedBrand !== 'all' && p.brand !== selectedBrand) {
        return false;
      }
      if (onlyInStock && p.stock <= 0) {
        return false;
      }
      if (onlyDiscount && (!p.discountPrice || p.discountPrice >= p.price)) {
        return false;
      }
      const effective = getEffectivePrice(p.price, p.discountPrice);
      if (min !== null && Number.isFinite(min) && effective < min) return false;
      if (max !== null && Number.isFinite(max) && effective > max) return false;

      if (q) {
        const text = `${p.name} ${p.brand} ${p.description} ${p.category}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') {
        return (
          getEffectivePrice(a.price, a.discountPrice) -
          getEffectivePrice(b.price, b.discountPrice)
        );
      }
      if (sortBy === 'price-desc') {
        return (
          getEffectivePrice(b.price, b.discountPrice) -
          getEffectivePrice(a.price, a.discountPrice)
        );
      }
      if (sortBy === 'newest') {
        return b.createdAt.localeCompare(a.createdAt);
      }
      // popular
      const popDiff = (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0);
      return popDiff || b.rating - a.rating;
    });
  }, [
    products,
    query,
    selectedCategory,
    selectedBrand,
    onlyInStock,
    onlyDiscount,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleReset = () => {
    setQuery('');
    setSelectedCategory('all');
    setSelectedBrand('all');
    setOnlyDiscount(false);
    setOnlyInStock(false);
    setMinPrice('');
    setMaxPrice('');
    setSortBy('popular');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B132B] dark:text-white sm:text-3xl">
            Mahsulotlar katalogi
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Topildi:{' '}
            <span className="tabular-nums font-semibold text-[#0B132B] dark:text-white">
              {filteredProducts.length}
            </span>{' '}
            ta mahsulot
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="catalog-sort" className="text-xs font-medium text-slate-500">
            Saralash:
          </label>
          <select
            id="catalog-sort"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as SortOrder);
              setPage(1);
            }}
            className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-[#0B132B] dark:text-slate-200"
          >
            <option value="popular">Mashhur mahsulotlar</option>
            <option value="price-asc">Eng arzonlari</option>
            <option value="price-desc">Eng qimmatlari</option>
            <option value="newest">Eng yangilari</option>
          </select>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside className="space-y-6 lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B132B]">
            <div className="flex items-center justify-between">
              <h2 className="font-display flex items-center gap-2 text-sm font-semibold text-[#0B132B] dark:text-white">
                <SlidersHorizontal className="h-4 w-4 text-blue-600" aria-hidden="true" />
                <span>Filtrlar</span>
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Tozalash
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {/* Search */}
              <div>
                <label
                  htmlFor="catalog-search"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Qidiruv
                </label>
                <div className="relative mt-1.5">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="catalog-search"
                    type="search"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Nomi bo‘yicha..."
                    className="min-h-10 w-full rounded-lg border border-slate-200 bg-white pr-8 pl-9 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Qidiruvni tozalash"
                      className="absolute top-1/2 right-2 -translate-y-1/2 text-slate-400"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {/* Category */}
              <div>
                <label
                  htmlFor="filter-category"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Kategoriya
                </label>
                <select
                  id="filter-category"
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setPage(1);
                  }}
                  className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-slate-200"
                >
                  <option value="all">Barcha kategoriyalar</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Brand */}
              <div>
                <label
                  htmlFor="filter-brand"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Brend
                </label>
                <select
                  id="filter-brand"
                  value={selectedBrand}
                  onChange={(e) => {
                    setSelectedBrand(e.target.value);
                    setPage(1);
                  }}
                  className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-slate-200"
                >
                  <option value="all">Barcha brendlar</option>
                  {allBrands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price range */}
              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Narx oralig‘i (so‘m)
                </p>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={0}
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Dan"
                    aria-label="Minimal narx"
                    className="tabular-nums min-h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                  />
                  <input
                    type="number"
                    min={0}
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Gacha"
                    aria-label="Maksimal narx"
                    className="tabular-nums min-h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                  />
                </div>
              </div>

              {/* Checkboxes */}
              <div className="space-y-2.5 pt-1">
                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={onlyInStock}
                    onChange={(e) => {
                      setOnlyInStock(e.target.checked);
                      setPage(1);
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span>Faqat omborda mavjudlari</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={onlyDiscount}
                    onChange={(e) => {
                      setOnlyDiscount(e.target.checked);
                      setPage(1);
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span>Faqat chegirmadagilar</span>
                </label>
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {catalogLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B132B]"
                >
                  <div className="aspect-[4/3] animate-pulse bg-slate-200 dark:bg-slate-800" />
                  <div className="space-y-3 p-5">
                    <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-3 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-9 w-full animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
                  </div>
                </div>
              ))}
            </div>
          ) : paginatedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-[#0B132B]">
              <PackageSearch
                className="h-10 w-10 text-slate-400"
                aria-hidden="true"
              />
              <h2 className="font-display mt-4 text-lg font-semibold text-[#0B132B] dark:text-white">
                So‘rovingiz bo‘yicha mahsulot topilmadi
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-slate-600 dark:text-slate-400">
                Narx oralig‘i yoki kategoriya filtrlarini o‘zgartirib ko‘ring.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Filtrlarni tozalash
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <nav
                  aria-label="Sahifalash"
                  className="mt-8 flex items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="min-h-9 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-800 dark:text-slate-300"
                  >
                    Oldingi
                  </button>
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const num = idx + 1;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setPage(num)}
                        className={`tabular-nums min-h-9 w-9 rounded-lg text-xs font-semibold ${
                          num === currentPage
                            ? 'bg-blue-600 text-white'
                            : 'border border-slate-200 text-slate-700 dark:border-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="min-h-9 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-800 dark:text-slate-300"
                  >
                    Keyingi
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
