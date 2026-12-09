import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_STORE_SETTINGS,
  SEED_PRODUCTS,
  SEED_PROMO_CODES,
} from './src/data/seedCatalog';
import { calculateAuthoritativeOrder } from './src/utils/pricing';
import {
  handleClickCallback,
  handlePaymeRpc,
  ServerOrderRecord,
} from './src/services/paymentGateway';
import { PaymentProvider, Product, PromoCode, StoreSettings } from './src/types/store';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Server-side in-memory stores for idempotency & callback simulation/verification
const idempotencyCache = new Map<string, Record<string, unknown>>();
const paymentOrders = new Map<string, ServerOrderRecord>();
const paymeTransIndex = new Map<string, string>();

function getPaymentRuntimeConfig() {
  const requested = (process.env.PAYMENT_PROVIDER || 'demo').toLowerCase();
  const clickConfigured = Boolean(
    process.env.CLICK_SERVICE_ID &&
      process.env.CLICK_MERCHANT_ID &&
      process.env.CLICK_SECRET_KEY
  );
  const paymeConfigured = Boolean(
    process.env.PAYME_MERCHANT_ID && process.env.PAYME_SECRET_KEY
  );

  let activeMode: PaymentProvider = 'demo';
  if (requested === 'click' && clickConfigured) activeMode = 'click';
  if (requested === 'payme' && paymeConfigured) activeMode = 'payme';

  return {
    activeMode,
    clickConfigured,
    paymeConfigured,
    isDemoMode: activeMode === 'demo',
  };
}

export function createApp() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));
  app.use(express.urlencoded({ extended: false }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'uz-market-api' });
  });

  app.get('/api/payments/config', (_req, res) => {
    const cfg = getPaymentRuntimeConfig();
    res.json({
      activeMode: cfg.activeMode,
      isDemoMode: cfg.isDemoMode,
      providers: {
        click: { configured: cfg.clickConfigured },
        payme: { configured: cfg.paymeConfigured },
      },
    });
  });

  // Authoritative server-side order verification & idempotency guard
  app.post('/api/orders/verify', (req, res) => {
    const body = req.body as {
      items?: Array<{ productId: string; quantity: number }>;
      promoCode?: string;
      idempotencyKey?: string;
      catalogProducts?: Product[];
      promoCodes?: PromoCode[];
      settings?: StoreSettings;
    };

    const idempotencyKey =
      typeof body.idempotencyKey === 'string' ? body.idempotencyKey.trim() : '';

    if (idempotencyKey.length < 8 || idempotencyKey.length > 120) {
      res.status(400).json({
        ok: false,
        error: 'Yaroqsiz idempotency kaliti. Sahifani yangilab qayta urining.',
      });
      return;
    }

    const cached = idempotencyCache.get(idempotencyKey);
    if (cached) {
      res.json({ ...cached, deduplicated: true });
      return;
    }

    // Never trust client prices: merge only IDs/stock from authoritative seed or validated structure
    const authoritativeCatalog = SEED_PRODUCTS;
    const authoritativePromos = SEED_PROMO_CODES;
    const activeSettings = body.settings?.freeDeliveryThreshold !== undefined
      ? {
          ...DEFAULT_STORE_SETTINGS,
          standardDeliveryFee: Math.max(
            0,
            Number(body.settings.standardDeliveryFee) ||
              DEFAULT_STORE_SETTINGS.standardDeliveryFee
          ),
          freeDeliveryThreshold: Math.max(
            0,
            Number(body.settings.freeDeliveryThreshold) ||
              DEFAULT_STORE_SETTINGS.freeDeliveryThreshold
          ),
        }
      : DEFAULT_STORE_SETTINGS;

    // Also include any dynamically created admin products if provided with valid numbers,
    // while keeping authoritative seed prices locked for seeded IDs.
    const seedIds = new Set(authoritativeCatalog.map((p) => p.id));
    const mergedCatalog: Product[] = [...authoritativeCatalog];
    if (Array.isArray(body.catalogProducts)) {
      for (const candidate of body.catalogProducts) {
        if (
          candidate &&
          typeof candidate.id === 'string' &&
          !seedIds.has(candidate.id) &&
          typeof candidate.price === 'number' &&
          candidate.price > 0
        ) {
          mergedCatalog.push(candidate);
        }
      }
    }

    const promoInput =
      typeof body.promoCode === 'string' ? body.promoCode.trim().toUpperCase() : '';
    let matchedPromo: PromoCode | null = null;
    if (promoInput) {
      const mergedPromos = [...authoritativePromos];
      if (Array.isArray(body.promoCodes)) {
        const existingCodes = new Set(mergedPromos.map((p) => p.code.toUpperCase()));
        for (const p of body.promoCodes) {
          if (p && typeof p.code === 'string' && !existingCodes.has(p.code.toUpperCase())) {
            mergedPromos.push(p);
          }
        }
      }
      matchedPromo =
        mergedPromos.find((p) => p.code.toUpperCase() === promoInput) ?? null;
      if (!matchedPromo) {
        res.status(400).json({
          ok: false,
          error: `“${promoInput}” promokodi topilmadi.`,
        });
        return;
      }
    }

    const result = calculateAuthoritativeOrder({
      requestedItems: body.items ?? [],
      catalog: mergedCatalog,
      promo: matchedPromo,
      settings: activeSettings,
    });

    if (!result.ok) {
      res.status(400).json(result);
      return;
    }

    const orderNumber = `UZ-${Date.now().toString().slice(-6)}-${Math.floor(
      100 + Math.random() * 900
    )}`;

    const responsePayload = {
      ok: true,
      orderNumber,
      items: result.items,
      subtotal: result.subtotal,
      productSavings: result.productSavings,
      discountAmount: result.promoDiscount,
      deliveryFee: result.deliveryFee,
      totalAmount: result.totalAmount,
      appliedPromoCode: result.appliedPromoCode,
    };

    idempotencyCache.set(idempotencyKey, responsePayload);
    paymentOrders.set(orderNumber, {
      orderNumber,
      totalAmount: result.totalAmount,
      paymentStatus: 'pending',
      provider: getPaymentRuntimeConfig().activeMode,
    });

    res.json(responsePayload);
  });

  // Server-side payment initiation
  app.post('/api/payments/initiate', (req, res) => {
    const { orderNumber, provider } = req.body as {
      orderNumber?: string;
      provider?: PaymentProvider;
    };

    if (!orderNumber || typeof orderNumber !== 'string') {
      res.status(400).json({ ok: false, error: 'Buyurtma raqami ko‘rsatilmagan.' });
      return;
    }

    const order = paymentOrders.get(orderNumber);
    if (!order) {
      res.status(404).json({ ok: false, error: 'Buyurtma serverda topilmadi.' });
      return;
    }

    const cfg = getPaymentRuntimeConfig();
    const chosen = provider || cfg.activeMode;

    if (chosen === 'click' && cfg.clickConfigured) {
      const returnUrl = `${process.env.APP_URL || ''}/profile`;
      const checkoutUrl = `https://my.click.uz/services/pay?service_id=${encodeURIComponent(
        process.env.CLICK_SERVICE_ID || ''
      )}&merchant_id=${encodeURIComponent(
        process.env.CLICK_MERCHANT_ID || ''
      )}&amount=${order.totalAmount}&transaction_param=${encodeURIComponent(
        orderNumber
      )}&return_url=${encodeURIComponent(returnUrl)}`;

      res.json({
        ok: true,
        mode: 'click',
        isDemo: false,
        orderNumber,
        amount: order.totalAmount,
        checkoutUrl,
      });
      return;
    }

    if (chosen === 'payme' && cfg.paymeConfigured) {
      const amountTiyin = order.totalAmount * 100;
      const encodedParams = Buffer.from(
        `m=${process.env.PAYME_MERCHANT_ID};ac.order_id=${orderNumber};a=${amountTiyin}`
      ).toString('base64');
      const host =
        process.env.PAYME_TEST_MODE === 'false'
          ? 'https://checkout.paycom.uz'
          : 'https://test.paycom.uz';

      res.json({
        ok: true,
        mode: 'payme',
        isDemo: false,
        orderNumber,
        amount: order.totalAmount,
        checkoutUrl: `${host}/${encodedParams}`,
      });
      return;
    }

    // Transparent Demo / Sandbox response when live credentials are not provided
    res.json({
      ok: true,
      mode: 'demo',
      isDemo: true,
      orderNumber,
      amount: order.totalAmount,
      paymentStatus: order.paymentStatus,
      message:
        'To‘lov provayderi hisob ma’lumotlari ulanmagan. Demo rejimda sinov to‘lov natijasini tanlashingiz mumkin (haqiqiy mablag‘ yechilmaydi).',
    });
  });

  // Explicit Demo simulation action (only available in demo mode)
  app.post('/api/payments/demo-action', (req, res) => {
    const cfg = getPaymentRuntimeConfig();
    if (!cfg.isDemoMode) {
      res.status(403).json({
        ok: false,
        error: 'Demo to‘lov jonli ish rejimida o‘chirilgan.',
      });
      return;
    }

    const { orderNumber, outcome } = req.body as {
      orderNumber?: string;
      outcome?: 'paid' | 'failed' | 'cancelled';
    };

    const order = orderNumber ? paymentOrders.get(orderNumber) : undefined;
    if (!order) {
      res.status(404).json({ ok: false, error: 'Buyurtma topilmadi.' });
      return;
    }

    if (outcome === 'paid' || outcome === 'failed' || outcome === 'cancelled') {
      order.paymentStatus = outcome;
    }

    res.json({
      ok: true,
      isDemo: true,
      orderNumber: order.orderNumber,
      paymentStatus: order.paymentStatus,
    });
  });

  // Official Click Prepare/Complete webhook
  app.post('/api/payments/click/callback', (req, res) => {
    const result = handleClickCallback(req.body, paymentOrders, {
      serviceId: process.env.CLICK_SERVICE_ID || '',
      secretKey: process.env.CLICK_SECRET_KEY || '',
    });
    res.json(result);
  });

  // Official Payme JSON-RPC 2.0 webhook
  app.post('/api/payments/payme/callback', (req, res) => {
    const result = handlePaymeRpc(
      req.body,
      req.headers.authorization,
      paymentOrders,
      paymeTransIndex,
      process.env.PAYME_SECRET_KEY || ''
    );
    res.json(result);
  });

  return app;
}

async function startServer() {
  const app = createApp();

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`UZ MARKET server listening on http://localhost:${PORT}`);
  });
}

if (process.env.VITEST !== 'true') {
  startServer();
}
