import React, { useState } from 'react';
import {
  Smartphone,
  Laptop,
  Shirt,
  Footprints,
  Utensils,
  Sparkles,
  Watch,
  Gamepad2,
  Car,
  BookOpen,
  Coffee,
  Package,
} from 'lucide-react';
import { CategoryId } from '../types/store';
import { sanitizeImageUrl } from '../utils/format';

interface ProductVisualProps {
  name: string;
  brand: string;
  category: CategoryId;
  image?: string;
  className?: string;
}

const CATEGORY_ICON_MAP: Record<CategoryId, React.ComponentType<{ className?: string }>> = {
  'telefonlar-va-elektronika': Smartphone,
  'kompyuterlar-va-aksessuarlar': Laptop,
  'kiyim-kechak': Shirt,
  poyabzal: Footprints,
  'uy-va-oshxona': Utensils,
  'gozallik-va-parvarish': Sparkles,
  'sport-va-sayohat': Watch,
  'bolalar-va-oyinchoqlar': Gamepad2,
  'avtomobil-aksessuarlari': Car,
  'kitoblar-va-kanselyariya': BookOpen,
  'maishiy-texnika': Coffee,
  'boshqa-mahsulotlar': Package,
};

export const ProductVisual: React.FC<ProductVisualProps> = ({
  name,
  brand,
  category,
  image,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const safeSrc = sanitizeImageUrl(image);

  if (safeSrc && !imgFailed) {
    return (
      <img
        src={safeSrc}
        alt={`${brand} — ${name}`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  const Icon = CATEGORY_ICON_MAP[category] ?? Package;

  return (
    <div
      role="img"
      aria-label={`${brand} ${name}`}
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50/70 p-6 text-center dark:from-[#0D162F] dark:via-[#0B132B] dark:to-[#091229] ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(37, 99, 235, 0.16), transparent 68%)',
        }}
      />
      <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200/80 bg-white text-[#0B132B] shadow-sm dark:border-slate-700/80 dark:bg-[#070B18] dark:text-blue-400">
        <Icon className="h-8 w-8" aria-hidden="true" />
      </div>
      <p className="relative z-10 mt-3 text-[11px] font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
        {brand}
      </p>
      <p className="font-display relative z-10 mt-0.5 line-clamp-1 max-w-[85%] text-xs font-medium text-slate-600 dark:text-slate-300">
        {name}
      </p>
    </div>
  );
};
