import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Search, Sun, Moon, LayoutGrid } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { CartDrawer } from '../components/CartDrawer';
import { ToastContainer } from '../components/ToastContainer';

export const MainLayout: React.FC = () => {
  const { categories, isDark, toggleTheme, toasts, dismissToast } = useStore();
  const [quickSearch, setQuickSearch] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickSearch.trim();
    if (trimmed) {
      navigate(`/catalog?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/catalog');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-950 dark:bg-[#070B18] dark:text-slate-100">
      <Header />

      {/* Storefront Search, Category Selector & Theme Bar */}
      <div className="border-b border-slate-200/80 bg-slate-50/70 dark:border-slate-800/80 dark:bg-[#090F22]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex flex-1 items-center gap-2.5">
            <div className="relative hidden items-center sm:flex">
              <LayoutGrid
                className="pointer-events-none absolute left-3 h-4 w-4 text-slate-500"
                aria-hidden="true"
              />
              <label htmlFor="header-category-jump" className="sr-only">
                Kategoriya tanlash
              </label>
              <select
                id="header-category-jump"
                defaultValue=""
                onChange={(e) => {
                  const val = e.target.value;
                  if (val) {
                    navigate(`/catalog?category=${encodeURIComponent(val)}`);
                  } else {
                    navigate('/catalog');
                  }
                }}
                className="h-9 rounded-lg border border-slate-200 bg-white pr-8 pl-9 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-[#0B132B] dark:text-slate-200"
              >
                <option value="">Barcha 12 kategoriya</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="relative flex-1 sm:max-w-md"
            >
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Mahsulot yoki brend bo‘yicha qidirish..."
                aria-label="Sayt bo‘ylab qidirish"
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-20 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-[#0B132B] dark:text-white dark:placeholder:text-slate-500"
              />
              <button
                type="submit"
                className="absolute top-1 right-1 bottom-1 rounded-md bg-blue-600 px-3 text-[11px] font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Qidirish
              </button>
            </form>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Yorug‘ rejimga o‘tish' : 'Qorong‘i rejimga o‘tish'}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-[#0B132B] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span className="hidden sm:inline">Yorug‘</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Qorong‘i</span>
              </>
            )}
          </button>
        </div>
      </div>

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
      <CartDrawer />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
