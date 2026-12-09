import {
  OrderItemSnapshot,
  PaymentProvider,
  PaymentStatus,
  Product,
  PromoCode,
  StoreSettings,
} from '../types/store';

export interface VerifyOrderResponse {
  ok: boolean;
  error?: string;
  deduplicated?: boolean;
  orderNumber?: string;
  items?: OrderItemSnapshot[];
  subtotal?: number;
  productSavings?: number;
  discountAmount?: number;
  deliveryFee?: number;
  totalAmount?: number;
  appliedPromoCode?: string | null;
}

export interface PaymentConfigResponse {
  activeMode: PaymentProvider;
  isDemoMode: boolean;
  providers: {
    click: { configured: boolean };
    payme: { configured: boolean };
  };
}

export interface InitiatePaymentResponse {
  ok: boolean;
  mode: PaymentProvider;
  isDemo: boolean;
  orderNumber: string;
  amount: number;
  checkoutUrl?: string;
  paymentStatus?: PaymentStatus;
  message?: string;
  error?: string;
}

export async function getPaymentConfig(): Promise<PaymentConfigResponse> {
  try {
    const res = await fetch('/api/payments/config');
    if (!res.ok) throw new Error('Config error');
    return (await res.json()) as PaymentConfigResponse;
  } catch {
    return {
      activeMode: 'demo',
      isDemoMode: true,
      providers: {
        click: { configured: false },
        payme: { configured: false },
      },
    };
  }
}

export async function verifyOrderOnServer(payload: {
  items: Array<{ productId: string; quantity: number }>;
  promoCode?: string;
  idempotencyKey: string;
  catalogProducts: Product[];
  promoCodes: PromoCode[];
  settings: StoreSettings;
}): Promise<VerifyOrderResponse> {
  const res = await fetch('/api/orders/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return (await res.json()) as VerifyOrderResponse;
}

export async function initiateServerPayment(payload: {
  orderNumber: string;
  provider?: PaymentProvider;
}): Promise<InitiatePaymentResponse> {
  const res = await fetch('/api/payments/initiate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return (await res.json()) as InitiatePaymentResponse;
}

export async function simulateDemoPaymentOutcome(payload: {
  orderNumber: string;
  outcome: 'paid' | 'failed' | 'cancelled';
}): Promise<{ ok: boolean; paymentStatus?: PaymentStatus; error?: string }> {
  const res = await fetch('/api/payments/demo-action', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return (await res.json()) as {
    ok: boolean;
    paymentStatus?: PaymentStatus;
    error?: string;
  };
}
