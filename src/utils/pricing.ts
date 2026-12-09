import { OrderItemSnapshot, Product, PromoCode, StoreSettings } from '../types/store';
import { getEffectivePrice } from './format';

export interface OrderPricingInputItem {
  productId: string;
  quantity: number;
}

export interface OrderPricingResult {
  ok: boolean;
  error?: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  productSavings: number;
  promoDiscount: number;
  deliveryFee: number;
  totalAmount: number;
  appliedPromoCode: string | null;
}

export function calculateAuthoritativeOrder(params: {
  requestedItems: OrderPricingInputItem[];
  catalog: Product[];
  promo?: PromoCode | null;
  settings: StoreSettings;
  now?: Date;
}): OrderPricingResult {
  const { requestedItems, catalog, promo, settings, now = new Date() } = params;

  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    return {
      ok: false,
      error: 'Savatcha bo‘sh. Buyurtma uchun kamida 1 ta mahsulot tanlang.',
      items: [],
      subtotal: 0,
      productSavings: 0,
      promoDiscount: 0,
      deliveryFee: 0,
      totalAmount: 0,
      appliedPromoCode: null,
    };
  }

  if (requestedItems.length > 30) {
    return {
      ok: false,
      error: 'Bitta buyurtmada ko‘pi bilan 30 xil mahsulot bo‘lishi mumkin.',
      items: [],
      subtotal: 0,
      productSavings: 0,
      promoDiscount: 0,
      deliveryFee: 0,
      totalAmount: 0,
      appliedPromoCode: null,
    };
  }

  const catalogMap = new Map(catalog.map((p) => [p.id, p]));
  const aggregatedQuantities = new Map<string, number>();

  for (const req of requestedItems) {
    const qty = Math.floor(Number(req.quantity));
    if (!req.productId || !Number.isFinite(qty) || qty <= 0) {
      return {
        ok: false,
        error: 'Mahsulot miqdori noto‘g‘ri ko‘rsatilgan.',
        items: [],
        subtotal: 0,
        productSavings: 0,
        promoDiscount: 0,
        deliveryFee: 0,
        totalAmount: 0,
        appliedPromoCode: null,
      };
    }
    aggregatedQuantities.set(
      req.productId,
      (aggregatedQuantities.get(req.productId) ?? 0) + qty
    );
  }

  const verifiedItems: OrderItemSnapshot[] = [];
  let subtotal = 0;
  let productSavings = 0;

  for (const [productId, quantity] of aggregatedQuantities.entries()) {
    const product = catalogMap.get(productId);
    if (!product || !product.isActive) {
      return {
        ok: false,
        error: `Mahsulot topilmadi yoki sotuvdan olingan (${productId}).`,
        items: [],
        subtotal: 0,
        productSavings: 0,
        promoDiscount: 0,
        deliveryFee: 0,
        totalAmount: 0,
        appliedPromoCode: null,
      };
    }
    if (product.stock < quantity) {
      return {
        ok: false,
        error: `“${product.name}” uchun omborda yetarli zaxira yo‘q (mavjud: ${product.stock} dona).`,
        items: [],
        subtotal: 0,
        productSavings: 0,
        promoDiscount: 0,
        deliveryFee: 0,
        totalAmount: 0,
        appliedPromoCode: null,
      };
    }

    const unitPrice = getEffectivePrice(product.price, product.discountPrice);
    const lineTotal = unitPrice * quantity;
    subtotal += lineTotal;
    if (unitPrice < product.price) {
      productSavings += (product.price - unitPrice) * quantity;
    }

    verifiedItems.push({
      productId: product.id,
      name: product.name,
      brand: product.brand,
      image: product.images[0] ?? '',
      unitPrice,
      originalPrice: product.price,
      quantity,
      lineTotal,
    });
  }

  let promoDiscount = 0;
  let appliedPromoCode: string | null = null;

  if (promo) {
    const expiresDate = new Date(promo.expiresAt);
    if (!promo.isActive || Number.isNaN(expiresDate.getTime()) || expiresDate < now) {
      return {
        ok: false,
        error: 'Promokod faol emas yoki amal qilish muddati tugagan.',
        items: [],
        subtotal: 0,
        productSavings: 0,
        promoDiscount: 0,
        deliveryFee: 0,
        totalAmount: 0,
        appliedPromoCode: null,
      };
    }
    if (subtotal < promo.minOrderAmount) {
      return {
        ok: false,
        error: `Ushbu promokod kamida ${promo.minOrderAmount.toLocaleString('ru-RU')} so‘mlik xaridlarda ishlaydi.`,
        items: [],
        subtotal: 0,
        productSavings: 0,
        promoDiscount: 0,
        deliveryFee: 0,
        totalAmount: 0,
        appliedPromoCode: null,
      };
    }
    promoDiscount = Math.round((subtotal * promo.discountPercent) / 100);
    appliedPromoCode = promo.code.toUpperCase();
  }

  const netSubtotal = Math.max(0, subtotal - promoDiscount);
  const deliveryFee =
    netSubtotal >= settings.freeDeliveryThreshold ? 0 : settings.standardDeliveryFee;
  const totalAmount = netSubtotal + deliveryFee;

  return {
    ok: true,
    items: verifiedItems,
    subtotal,
    productSavings,
    promoDiscount,
    deliveryFee,
    totalAmount,
    appliedPromoCode,
  };
}
