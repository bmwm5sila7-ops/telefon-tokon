import React, { useState } from 'react';
import { ShoppingBag, Menu, X } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onNavigateSection: (sectionId: string, discountOnly?: boolean) => void;
}

const NAV_ITEMS = [
  { label: 'Bosh sahifa', target: 'bosh-sahifa', discountOnly: false },
  { label: 'Telefonlar', target: 'telefonlar', discountOnly: false },
  { label: 'Brendlar', target: 'brendlar', discountOnly: false },
  { label: 'Chegirmalar', target: 'telefonlar', discountOnly: true },
  { label: 'Aloqa', target: 'aloqa', discountOnly: false },
];

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  onOpenCart,
  onNavigateSection,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    target: string,
    discountOnly: boolean
  ) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigateSection(target, discountOnly);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#070B18]/95">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#bosh-sahifa"
          onClick={(e) => handleLinkClick(e, 'bosh-sahifa', false)}
          className="font-display shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-[#0B132B] transition-colors hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-white dark:hover:text-blue-400 sm:text-xl"
        >
          PHONE MARKET
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Asosiy navigatsiya"
          className="hidden items-center gap-6 md:flex lg:gap-8"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={`#${item.target}`}
              onClick={(e) => handleLinkClick(e, item.target, item.discountOnly)}
              className="shrink-0 whitespace-nowrap text-sm font-medium text-slate-600 underline-offset-8 transition-colors hover:text-[#0B132B] hover:underline focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-slate-300 dark:hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action on desktop + mobile drawer toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Savatchani ochish, ${cartCount} ta mahsulot`}
            className="inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0B132B] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Savatcha</span>
            <span className="tabular-nums text-blue-200 dark:text-blue-100">
              ({cartCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobil navigatsiya"
          className="border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#0B132B] md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={`#${item.target}`}
                onClick={(e) => handleLinkClick(e, item.target, item.discountOnly)}
                className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#0B132B] dark:text-slate-200 dark:hover:bg-slate-800/70 dark:hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};
