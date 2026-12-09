import crypto from 'node:crypto';
import { PaymentProvider, PaymentStatus } from '../types/store';

export interface ServerOrderRecord {
  orderNumber: string;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  provider: PaymentProvider;
  externalTransId?: string;
  prepareId?: number;
  paymeState?: number;
  paymeCreateTime?: number;
  paymePerformTime?: number;
  paymeCancelTime?: number;
  paymeReason?: number;
}

export interface ClickCallbackPayload {
  click_trans_id: string | number;
  service_id: string | number;
  click_paydoc_id?: string | number;
  merchant_trans_id: string;
  merchant_prepare_id?: string | number;
  amount: string | number;
  action: string | number;
  error: string | number;
  error_note?: string;
  sign_time: string;
  sign_string: string;
}

export interface PaymeRpcRequest {
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a.toLowerCase(), 'utf8');
  const bufB = Buffer.from(b.toLowerCase(), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function computeClickSignString(
  payload: Omit<ClickCallbackPayload, 'sign_string'>,
  secretKey: string
): string {
  const actionStr = String(payload.action);
  const preparePart =
    actionStr === '1' ? String(payload.merchant_prepare_id ?? '') : '';
  const raw =
    String(payload.click_trans_id) +
    String(payload.service_id) +
    secretKey +
    String(payload.merchant_trans_id) +
    preparePart +
    String(payload.amount) +
    actionStr +
    String(payload.sign_time);

  return crypto.createHash('md5').update(raw).digest('hex');
}

export function verifyPaymeBasicAuth(
  authHeader: string | undefined,
  secretKey: string
): boolean {
  if (!authHeader || !authHeader.startsWith('Basic ') || !secretKey) {
    return false;
  }
  const encoded = authHeader.slice(6).trim();
  let decoded = '';
  try {
    decoded = Buffer.from(encoded, 'base64').toString('utf8');
  } catch {
    return false;
  }
  const expected = `Paycom:${secretKey}`;
  const bufA = Buffer.from(decoded, 'utf8');
  const bufB = Buffer.from(expected, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function handleClickCallback(
  payload: ClickCallbackPayload,
  ordersStore: Map<string, ServerOrderRecord>,
  config: { serviceId: string; secretKey: string }
): Record<string, unknown> {
  if (!config.secretKey || !config.serviceId) {
    return { error: -8, error_note: 'Click credentials are not configured' };
  }

  if (String(payload.service_id) !== String(config.serviceId)) {
    return { error: -8, error_note: 'Invalid service_id' };
  }

  const expectedSign = computeClickSignString(payload, config.secretKey);
  if (!payload.sign_string || !safeEqualHex(expectedSign, payload.sign_string)) {
    return { error: -1, error_note: 'SIGN CHECK FAILED!' };
  }

  const order = ordersStore.get(String(payload.merchant_trans_id));
  if (!order) {
    return { error: -5, error_note: 'Order does not exist' };
  }

  const incomingAmount = Number(payload.amount);
  if (!Number.isFinite(incomingAmount) || incomingAmount !== order.totalAmount) {
    return { error: -2, error_note: 'Incorrect parameter amount' };
  }

  const action = String(payload.action);

  if (order.paymentStatus === 'paid') {
    return { error: -4, error_note: 'Already paid' };
  }

  if (order.paymentStatus === 'cancelled') {
    return { error: -9, error_note: 'Transaction cancelled' };
  }

  if (Number(payload.error) < 0) {
    order.paymentStatus = 'cancelled';
    return { error: -9, error_note: 'Transaction cancelled by Click' };
  }

  if (action === '0') {
    // Prepare
    order.prepareId = order.prepareId ?? Math.floor(100000 + Math.random() * 900000);
    order.externalTransId = String(payload.click_trans_id);
    return {
      click_trans_id: payload.click_trans_id,
      merchant_trans_id: payload.merchant_trans_id,
      merchant_prepare_id: order.prepareId,
      error: 0,
      error_note: 'Success',
    };
  }

  if (action === '1') {
    // Complete
    if (
      order.prepareId &&
      String(payload.merchant_prepare_id) !== String(order.prepareId)
    ) {
      return { error: -6, error_note: 'Transaction does not exist' };
    }
    order.paymentStatus = 'paid';
    order.externalTransId = String(payload.click_trans_id);
    return {
      click_trans_id: payload.click_trans_id,
      merchant_trans_id: payload.merchant_trans_id,
      merchant_confirm_id: order.prepareId ?? 1,
      error: 0,
      error_note: 'Success',
    };
  }

  return { error: -3, error_note: 'Action not found' };
}

export function handlePaymeRpc(
  rpc: PaymeRpcRequest,
  authHeader: string | undefined,
  ordersStore: Map<string, ServerOrderRecord>,
  transIdIndex: Map<string, string>,
  secretKey: string
): Record<string, unknown> {
  const id = rpc.id ?? null;

  if (!verifyPaymeBasicAuth(authHeader, secretKey)) {
    return {
      id,
      error: {
        code: -32504,
        message: 'Insufficient privilege to perform this method',
      },
    };
  }

  const params = rpc.params ?? {};
  const account = (params.account ?? {}) as Record<string, unknown>;
  const orderId = typeof account.order_id === 'string' ? account.order_id : '';

  if (rpc.method === 'CheckPerformTransaction') {
    const order = ordersStore.get(orderId);
    if (!order) {
      return { id, error: { code: -31050, message: 'Buyurtma topilmadi' } };
    }
    if (order.paymentStatus === 'paid') {
      return { id, error: { code: -31051, message: 'Buyurtma allaqachon to‘langan' } };
    }
    const amountTiyin = Number(params.amount);
    if (amountTiyin !== order.totalAmount * 100) {
      return { id, error: { code: -31001, message: 'Summa mos kelmadi' } };
    }
    return { id, result: { allow: true } };
  }

  if (rpc.method === 'CreateTransaction') {
    const transId = String(params.id ?? '');
    const order = ordersStore.get(orderId);
    if (!order) {
      return { id, error: { code: -31050, message: 'Buyurtma topilmadi' } };
    }
    const amountTiyin = Number(params.amount);
    if (amountTiyin !== order.totalAmount * 100) {
      return { id, error: { code: -31001, message: 'Summa mos kelmadi' } };
    }
    // Idempotency check
    if (order.externalTransId && order.externalTransId !== transId) {
      return { id, error: { code: -31051, message: 'Boshqa tranzaksiya faol' } };
    }
    if (!order.externalTransId) {
      order.externalTransId = transId;
      order.paymeCreateTime = Number(params.time ?? Date.now());
      order.paymeState = 1;
      transIdIndex.set(transId, orderId);
    }
    return {
      id,
      result: {
        create_time: order.paymeCreateTime,
        transaction: transId,
        state: order.paymeState,
      },
    };
  }

  if (rpc.method === 'PerformTransaction') {
    const transId = String(params.id ?? '');
    const mappedOrderId = transIdIndex.get(transId);
    const order = mappedOrderId ? ordersStore.get(mappedOrderId) : undefined;
    if (!order) {
      return { id, error: { code: -31003, message: 'Tranzaksiya topilmadi' } };
    }
    if (order.paymeState === 2) {
      // Idempotent duplicate PerformTransaction
      return {
        id,
        result: {
          transaction: transId,
          perform_time: order.paymePerformTime,
          state: 2,
        },
      };
    }
    if (order.paymeState !== 1) {
      return { id, error: { code: -31008, message: 'Tranzaksiyani bajarib bo‘lmaydi' } };
    }
    order.paymeState = 2;
    order.paymePerformTime = Date.now();
    order.paymentStatus = 'paid';
    return {
      id,
      result: {
        transaction: transId,
        perform_time: order.paymePerformTime,
        state: 2,
      },
    };
  }

  if (rpc.method === 'CancelTransaction') {
    const transId = String(params.id ?? '');
    const mappedOrderId = transIdIndex.get(transId);
    const order = mappedOrderId ? ordersStore.get(mappedOrderId) : undefined;
    if (!order) {
      return { id, error: { code: -31003, message: 'Tranzaksiya topilmadi' } };
    }
    if (!order.paymeCancelTime) {
      order.paymeCancelTime = Date.now();
      order.paymeReason = Number(params.reason ?? 1);
      order.paymeState = order.paymeState === 2 ? -2 : -1;
      order.paymentStatus = 'cancelled';
    }
    return {
      id,
      result: {
        transaction: transId,
        cancel_time: order.paymeCancelTime,
        state: order.paymeState,
      },
    };
  }

  if (rpc.method === 'CheckTransaction') {
    const transId = String(params.id ?? '');
    const mappedOrderId = transIdIndex.get(transId);
    const order = mappedOrderId ? ordersStore.get(mappedOrderId) : undefined;
    if (!order) {
      return { id, error: { code: -31003, message: 'Tranzaksiya topilmadi' } };
    }
    return {
      id,
      result: {
        create_time: order.paymeCreateTime ?? 0,
        perform_time: order.paymePerformTime ?? 0,
        cancel_time: order.paymeCancelTime ?? 0,
        transaction: transId,
        state: order.paymeState ?? 1,
        reason: order.paymeReason ?? null,
      },
    };
  }

  return { id, error: { code: -32601, message: 'Metod topilmadi' } };
}
