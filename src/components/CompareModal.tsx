import React, { useEffect } from 'react';
import { X, Scale, ShoppingBag, Trash2, Star } from 'lucide-react';
import { PhoneProduct } from '../types/phone';
import { formatPriceUZS } from '../data/phones';
import { PhoneVisual } from './PhoneVisual';

interface CompareModalProps {
  isOpen: boolean;
  phones: PhoneProduct[];
  onClose: () => void;
  onRemovePhone: (id: string) => void;
  onClearAll: () => void;
  onAddToCart: (phone: PhoneProduct) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  isOpen,
  phones,
  onClose,
  onRemovePhone,
  onClearAll,
  onAddToCart,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060B19]/75 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0B132B]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Scale className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2
              id="compare-modal-title"
              className="font-display text-lg font-semibold text-[#0B132B] dark:text-white sm:text-xl"
            >
              Smartfonlarni taqqoslash ({phones.length}/3)
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {phones.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                Tozalash
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Taqqoslash oynasini yopish"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="max-h-[calc(90vh-73px)] overflow-auto p-6">
          {phones.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <Scale className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="font-display mt-4 text-lg font-semibold text-[#0B132B] dark:text-white">
                Taqqoslash uchun telefon tanlanmagan
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
                Katalogdagi istalgan 3 tagacha smartfon kartasidan tarozi belgisini
                bosib, texnik xususiyatlarni yonma-yon solishtiring.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Katalogga qaytish
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800">
                    <th className="w-40 py-3 pr-4 align-top text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                      Model
                    </th>
                    {phones.map((phone) => (
                      <th key={phone.id} className="min-w-[190px] px-3 pb-5 align-top">
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-[#0E1730]">
                          <PhoneVisual
                            name={phone.name}
                            brand={phone.brand}
                            image={phone.image}
                            cameraStyle={phone.cameraStyle}
                            accentHex={phone.accentHex}
                            frameHex={phone.frameHex}
                            size="sm"
                          />
                          <button
                            type="button"
                            onClick={() => onRemovePhone(phone.id)}
                            aria-label={`${phone.name}ni taqqoslashdan olib tashlash`}
                            className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-slate-600 shadow-sm transition-colors hover:bg-white hover:text-red-600 dark:bg-[#0B132B]/90 dark:text-slate-300 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="mt-3 text-xs font-medium text-blue-600 dark:text-blue-400">
                          {phone.brand}
                        </p>
                        <p className="font-display mt-0.5 text-base font-semibold text-[#0B132B] dark:text-white">
                          {phone.name}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-slate-500 dark:text-slate-400">
                      Narxi (boshlang‘ich)
                    </td>
                    {phones.map((phone) => (
                      <td
                        key={phone.id}
                        className="tabular-nums px-3 py-3.5 font-semibold text-[#0B132B] dark:text-white"
                      >
                        {formatPriceUZS(phone.storages[0].price)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-slate-500 dark:text-slate-400">
                      Reyting
                    </td>
                    {phones.map((phone) => (
                      <td key={phone.id} className="tabular-nums px-3 py-3.5">
                        <span className="inline-flex items-center gap-1 font-medium text-slate-800 dark:text-slate-200">
                          <Star
                            className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                            aria-hidden="true"
                          />
                          {phone.rating.toFixed(1)} ({phone.reviewsCount})
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-slate-500 dark:text-slate-400">
                      Xotira variantlari
                    </td>
                    {phones.map((phone) => (
                      <td
                        key={phone.id}
                        className="tabular-nums px-3 py-3.5 text-slate-700 dark:text-slate-300"
                      >
                        {phone.storages.map((s) => s.capacity).join(' / ')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-slate-500 dark:text-slate-400">
                      Ekran
                    </td>
                    {phones.map((phone) => (
                      <td
                        key={phone.id}
                        className="px-3 py-3.5 text-slate-700 dark:text-slate-300"
                      >
                        {phone.specs.display}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-slate-500 dark:text-slate-400">
                      Protsessor
                    </td>
                    {phones.map((phone) => (
                      <td
                        key={phone.id}
                        className="px-3 py-3.5 text-slate-700 dark:text-slate-300"
                      >
                        {phone.specs.processor}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-slate-500 dark:text-slate-400">
                      Kamera
                    </td>
                    {phones.map((phone) => (
                      <td
                        key={phone.id}
                        className="px-3 py-3.5 text-slate-700 dark:text-slate-300"
                      >
                        {phone.specs.camera}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-slate-500 dark:text-slate-400">
                      Batareya
                    </td>
                    {phones.map((phone) => (
                      <td
                        key={phone.id}
                        className="px-3 py-3.5 text-slate-700 dark:text-slate-300"
                      >
                        {phone.specs.battery}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-slate-500 dark:text-slate-400">
                      Tizim va kafolat
                    </td>
                    {phones.map((phone) => (
                      <td
                        key={phone.id}
                        className="px-3 py-3.5 text-slate-700 dark:text-slate-300"
                      >
                        {phone.specs.os} · {phone.specs.warranty}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-4 pr-4" />
                    {phones.map((phone) => (
                      <td key={phone.id} className="px-3 py-4">
                        <button
                          type="button"
                          onClick={() => onAddToCart(phone)}
                          className="inline-flex min-h-10 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                        >
                          <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Savatga qo‘shish</span>
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
