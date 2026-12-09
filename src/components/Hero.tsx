import React from 'react';
import { ArrowRight, ShieldCheck, CreditCard, Truck } from 'lucide-react';
import { HERO_IMAGE } from '../data/phones';

interface HeroProps {
  onShopNow: () => void;
  onViewCatalog: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onShopNow, onViewCatalog }) => {
  return (
    <section
      id="bosh-sahifa"
      className="border-b border-slate-200 bg-white dark:border-slate-800/80 dark:bg-[#070B18]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:py-16">
        {/* 2-Column Balanced Split Hero */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-between gap-8 lg:col-span-6 lg:py-4">
            <div className="space-y-5">
              <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
                Rasmiy kafolat · Toshkent va viloyatlarga yetkazib berish
              </p>
              <h1 className="font-display max-w-xl text-[clamp(2.25rem,4vw,3.75rem)] leading-[1.08] font-semibold tracking-tight text-balance text-[#0B132B] dark:text-white">
                O‘zingizga mos smartfonni tanlang
              </h1>
              <p className="max-w-lg text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Apple iPhone, Samsung Galaxy, Xiaomi, Redmi, POCO, Honor va Google Pixel
                flagman hamda kundalik modellari — barchasi bir joyda, shaffof narxlar va
                tezkor xizmat bilan.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onShopNow}
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  <span>Xarid qilish</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onViewCatalog}
                  className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#0B132B] transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-[#0D162F] dark:text-white dark:hover:border-slate-600 dark:hover:bg-slate-800"
                >
                  Katalogni ko‘rish
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-200 pt-5 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span className="tabular-nums">7 ta yetakchi brend</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">14 ta sinalgan model</span>
                <span aria-hidden="true">·</span>
                <span>12 oylik rasmiy kafolat</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-64 overflow-hidden rounded-2xl bg-[#0B132B] sm:h-80 lg:h-full lg:min-h-[420px]">
              <img
                src={HERO_IMAGE}
                alt="Titan korpusli zamonaviy flagman smartfon studiya suratda"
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
                    2025–2026 Flagman kolleksiyasi
                  </p>
                  <p className="font-display mt-0.5 text-lg font-semibold text-white">
                    Yangi avlod titan va AMOLED smartfonlar
                  </p>
                </div>
                <span className="tabular-nums shrink-0 text-sm font-semibold text-white">
                  2 490 000 so‘mdan
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 3-column Benefits Strip */}
        <div
          id="afzalliklar"
          className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3 lg:mt-12 lg:gap-6"
        >
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0B132B]/70">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-base font-semibold text-[#0B132B] dark:text-white">
                Sifat kafolati
              </h2>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Barcha smartfonlar IMEI ro‘yxatidan o‘tgan, muhrlangan qutida va 12 oylik
              rasmiy servis kafolati bilan taqdim etiladi.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0B132B]/70">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                <CreditCard className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-base font-semibold text-[#0B132B] dark:text-white">
                Qulay xarid
              </h2>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Shaffof so‘m narxlari, modellarni yonma-yon taqqoslash va qulay xotira
              hajmini tanlash imkoniyati.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0B132B]/70">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                <Truck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-base font-semibold text-[#0B132B] dark:text-white">
                Tezkor yetkazib berish
              </h2>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Toshkent shahri bo‘ylab 2 soat ichida, O‘zbekistonning barcha viloyatlariga
              1–2 ish kunida xavfsiz yetkazamiz.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
