import React, { useState } from 'react';
import { MapPin, Phone, Clock, Send, Sun, Moon } from 'lucide-react';
import { BrandName } from '../types/phone';
import { BRANDS } from '../data/phones';

interface ContactFooterProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onSelectBrandAndScroll: (brand: BrandName) => void;
  onShowToast: (message: string, type: 'success' | 'info' | 'warning') => void;
}

export const ContactFooter: React.FC<ContactFooterProps> = ({
  isDark,
  onToggleTheme,
  onSelectBrandAndScroll,
  onShowToast,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || phone.replace(/\D/g, '').length < 9) {
      onShowToast(
        'Iltimos, ismingiz va telefon raqamingizni to‘g‘ri kiriting.',
        'warning'
      );
      return;
    }
    setSent(true);
    setName('');
    setPhone('+998 ');
    setMessage('');
    onShowToast(
      'Demo so‘rovingiz qabul qilindi. Server ulanmagani sababli faqat namoyish tarzida saqlandi.',
      'info'
    );
  };

  return (
    <footer
      id="aloqa"
      className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#060B19]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Brand & Showroom Details */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <span className="font-display text-xl font-bold tracking-tight text-[#0B132B] dark:text-white">
                PHONE MARKET
              </span>
              <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Zamonaviy smartfonlar do‘koni. Sifatli qurilmalar, shaffof narxlar va
                mas’uliyatli servis xizmati.
              </p>
            </div>

            <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>Toshkent sh., Amir Temur shoh ko‘chasi, 108-uy</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <a
                  href="tel:+998712004500"
                  className="tabular-nums font-medium hover:text-blue-600 dark:hover:text-blue-400"
                >
                  +998 71 200 45 00
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span className="tabular-nums">Har kuni: 09:00 – 21:00</span>
              </div>
            </div>

            <div className="pt-2">
              <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Brendlar bo‘yicha o‘tish
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {BRANDS.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => onSelectBrandAndScroll(brand)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-600 hover:text-blue-600 dark:border-slate-800 dark:text-slate-300 dark:hover:border-blue-400 dark:hover:text-blue-400"
                  >
                    {brand}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Demo Consultation Form */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-[#0B132B] lg:col-span-7 lg:p-8">
            <h2 className="font-display text-xl font-semibold text-[#0B132B] dark:text-white">
              Maslahat olish yoki bog‘lanish
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Qaysi smartfon sizga mos kelishini bilmoqchimisiz? Demo so‘rov qoldiring.
            </p>

            <form onSubmit={handleContactSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Ismingiz
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSent(false);
                    }}
                    placeholder="Ismingizni kiriting"
                    className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Telefon raqamingiz
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setSent(false);
                    }}
                    placeholder="+998 90 123 45 67"
                    className="tabular-nums mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Savol yoki model nomi
                </label>
                <input
                  id="contact-message"
                  type="text"
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    setSent(false);
                  }}
                  placeholder="Masalan: iPhone 16 Pro Max 256 GB mavjudmi?"
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {sent
                    ? 'Demo so‘rov brauzerda tasdiqlandi.'
                    : 'Demo rejim: haqiqiy serverga yuborilmaydi.'}
                </span>
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0B132B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>So‘rov yuborish</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Bottom Copyright & Theme Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} PHONE MARKET. Barcha huquqlar himoyalangan.</p>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Yorug‘ ko‘rinish</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Qorong‘i ko‘rinish</span>
              </>
            )}
          </button>
        </div>
      </div>
    </footer>
  );
};
