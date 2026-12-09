import { describe, expect, it } from 'vitest';
import { AddressInfo } from 'node:net';
import {
  DEFAULT_STORE_SETTINGS,
  SEED_PRODUCTS,
  SEED_PROMO_CODES,
} from '../src/data/seedCatalog';
import { calculateAuthoritativeOrder } from '../src/utils/pricing';
import { createApp } from '../server';

describe('Buyurtma narxi va zaxira hisob-kitobi (Server-side Authoritative)', () => {
  it('mahsulot narxini katalogdagi haqiqiy narxdan hisoblaydi va chegirma/yetkazib berishni to‘g‘ri qo‘llaydi', () => {
    const result = calculateAuthoritativeOrder({
      requestedItems: [{ productId: 'iphone-16-pro-max-256', quantity: 1 }],
      catalog: SEED_PRODUCTS,
      promo: SEED_PROMO_CODES[0], // UZMARKET10 (10%)
      settings: DEFAULT_STORE_SETTINGS,
      now: new Date('2026-12-10T10:00:00.000Z'),
    });

    expect(result.ok).toBe(true);
    expect(result.subtotal).toBe(16490000);
    expect(result.productSavings).toBe(1500000);
    expect(result.promoDiscount).toBe(1649000);
    expect(result.deliveryFee).toBe(0); // 1 000 000 so‘mdan yuqori — bepul
    expect(result.totalAmount).toBe(14841000);
    expect(result.appliedPromoCode).toBe('UZMARKET10');
  });

  it('ombordagi zaxiradan ko‘p miqdor so‘ralganda buyurtmani rad etadi', () => {
    const result = calculateAuthoritativeOrder({
      requestedItems: [{ productId: 'iphone-16-pro-max-256', quantity: 999 }],
      catalog: SEED_PRODUCTS,
      settings: DEFAULT_STORE_SETTINGS,
    });

    expect(result.ok).toBe(false);
    expect(result.error).toContain('zaxira');
  });

  it('muddati o‘tgan yoki minimal summaga yetmagan promokodni rad etadi', () => {
    const expiredPromo = {
      ...SEED_PROMO_CODES[0],
      expiresAt: '2020-01-01T00:00:00.000Z',
    };
    const expiredRes = calculateAuthoritativeOrder({
      requestedItems: [{ productId: 'iphone-16-pro-max-256', quantity: 1 }],
      catalog: SEED_PRODUCTS,
      promo: expiredPromo,
      settings: DEFAULT_STORE_SETTINGS,
      now: new Date('2026-12-10T10:00:00.000Z'),
    });
    expect(expiredRes.ok).toBe(false);

    const highMinPromo = {
      ...SEED_PROMO_CODES[0],
      minOrderAmount: 90000000,
    };
    const minRes = calculateAuthoritativeOrder({
      requestedItems: [{ productId: 'iphone-16-pro-max-256', quantity: 1 }],
      catalog: SEED_PRODUCTS,
      promo: highMinPromo,
      settings: DEFAULT_STORE_SETTINGS,
      now: new Date('2026-12-10T10:00:00.000Z'),
    });
    expect(minRes.ok).toBe(false);
  });

  it('bo‘sh savatcha yoki manfiy miqdorni qabul qilmaydi', () => {
    const emptyRes = calculateAuthoritativeOrder({
      requestedItems: [],
      catalog: SEED_PRODUCTS,
      settings: DEFAULT_STORE_SETTINGS,
    });
    expect(emptyRes.ok).toBe(false);

    const negativeRes = calculateAuthoritativeOrder({
      requestedItems: [{ productId: 'iphone-16-pro-max-256', quantity: -3 }],
      catalog: SEED_PRODUCTS,
      settings: DEFAULT_STORE_SETTINGS,
    });
    expect(negativeRes.ok).toBe(false);
  });
});

describe('Express /api/orders/verify xavfsizlik va idempotency testlari', () => {
  it('mijoz yuborgan soxta arzon narxni e’tiborsiz qoldiradi va takroriy so‘rovda deduplikasiya qaytaradi', async () => {
    const app = createApp();
    const server = app.listen(0);
    const { port } = server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
      const payload = {
        idempotencyKey: 'test-idem-key-123456',
        items: [{ productId: 'iphone-16-pro-max-256', quantity: 1 }],
        // Soxta katalog narxi bilan hujum urinishi
        catalogProducts: [
          {
            ...SEED_PRODUCTS[0],
            price: 100,
            discountPrice: 50,
          },
        ],
      };

      const res1 = await fetch(`${baseUrl}/api/orders/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data1 = (await res1.json()) as {
        ok: boolean;
        totalAmount: number;
        orderNumber: string;
        deduplicated?: boolean;
      };

      expect(res1.status).toBe(200);
      expect(data1.ok).toBe(true);
      // Asl katalog narxi saqlanib qolishi shart (16 490 000)
      expect(data1.totalAmount).toBe(16490000);
      expect(data1.deduplicated).toBeUndefined();

      // Takroriy so‘rov (ikkinchi bosish)
      const res2 = await fetch(`${baseUrl}/api/orders/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data2 = (await res2.json()) as {
        ok: boolean;
        orderNumber: string;
        deduplicated?: boolean;
      };

      expect(res2.status).toBe(200);
      expect(data2.deduplicated).toBe(true);
      expect(data2.orderNumber).toBe(data1.orderNumber);
    } finally {
      server.close();
    }
  });
});
