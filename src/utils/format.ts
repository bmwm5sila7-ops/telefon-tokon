export function formatPriceUZS(amount: number): string {
  const rounded = Math.max(0, Math.round(amount));
  return `${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so‘m`;
}

export function getDiscountPercent(
  price: number,
  discountPrice?: number | null
): number | null {
  if (!discountPrice || discountPrice <= 0 || discountPrice >= price) {
    return null;
  }
  return Math.round(((price - discountPrice) / price) * 100);
}

export function getEffectivePrice(
  price: number,
  discountPrice?: number | null
): number {
  if (discountPrice && discountPrice > 0 && discountPrice < price) {
    return discountPrice;
  }
  return price;
}

export function sanitizeImageUrl(url?: string): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatUzDate(isoString: string): string {
  try {
    return new Date(isoString).toLocaleDateString('uz-UZ', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });
  } catch {
    return isoString;
  }
}

export const UZ_REGIONS: string[] = [
  'Toshkent shahri',
  'Toshkent viloyati',
  'Samarqand viloyati',
  'Buxoro viloyati',
  'Andijon viloyati',
  'Farg‘ona viloyati',
  'Namangan viloyati',
  'Qashqadaryo viloyati',
  'Surxondaryo viloyati',
  'Navoiy viloyati',
  'Jizzax viloyati',
  'Sirdaryo viloyati',
  'Xorazm viloyati',
  'Qoraqalpog‘iston Respublikasi',
];

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: 'Kutilmoqda',
  processing: 'Tayyorlanmoqda',
  shipped: 'Yo‘lda',
  delivered: 'Yetkazildi',
  cancelled: 'Bekor qilindi',
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: 'To‘lov kutilmoqda',
  paid: 'To‘landi',
  cancelled: 'Bekor qilindi',
  failed: 'Xatolik',
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  click: 'Click',
  payme: 'Payme',
  cash: 'Naqd / Kuryerga',
  demo: 'Demo to‘lov',
};
