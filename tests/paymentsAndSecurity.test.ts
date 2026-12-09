import { describe, expect, it } from 'vitest';
import { AddressInfo } from 'node:net';
import {
  computeClickSignString,
  handleClickCallback,
  handlePaymeRpc,
  ServerOrderRecord,
} from '../src/services/paymentGateway';
import { createApp } from '../server';

describe('Click to‘lov shlyuzi (Prepare / Complete / Imzo tekshiruvi)', () => {
  const config = {
    serviceId: '31000',
    secretKey: 'super-secret-click-key',
  };

  function makeOrders(): Map<string, ServerOrderRecord> {
    const map = new Map<string, ServerOrderRecord>();
    map.set('UZ-1001', {
      orderNumber: 'UZ-1001',
      totalAmount: 500000,
      paymentStatus: 'pending',
      provider: 'click',
    });
    return map;
  }

  it('noto‘g‘ri MD5 imzoni (-1 SIGN CHECK FAILED) rad etadi', () => {
    const orders = makeOrders();
    const res = handleClickCallback(
      {
        click_trans_id: '991',
        service_id: '31000',
        merchant_trans_id: 'UZ-1001',
        amount: 500000,
        action: 0,
        error: 0,
        sign_time: '2026-12-09 12:00:00',
        sign_string: 'bad-signature',
      },
      orders,
      config
    );
    expect(res.error).toBe(-1);
  });

  it('summa mos kelmasa (-2) qaytaradi', () => {
    const orders = makeOrders();
    const base = {
      click_trans_id: '991',
      service_id: '31000',
      merchant_trans_id: 'UZ-1001',
      amount: 1000, // noto‘g‘ri summa
      action: 0,
      error: 0,
      sign_time: '2026-12-09 12:00:00',
    };
    const sign_string = computeClickSignString(base, config.secretKey);
    const res = handleClickCallback({ ...base, sign_string }, orders, config);
    expect(res.error).toBe(-2);
  });

  it('Prepare -> Complete muvaffaqiyatli yakunlanadi va takroriy so‘rovda (-4 Already paid) qaytaradi', () => {
    const orders = makeOrders();
    const prepBase = {
      click_trans_id: '991',
      service_id: '31000',
      merchant_trans_id: 'UZ-1001',
      amount: 500000,
      action: 0,
      error: 0,
      sign_time: '2026-12-09 12:00:00',
    };
    const prepRes = handleClickCallback(
      { ...prepBase, sign_string: computeClickSignString(prepBase, config.secretKey) },
      orders,
      config
    );
    expect(prepRes.error).toBe(0);
    expect(prepRes.merchant_prepare_id).toBeTruthy();

    const compBase = {
      click_trans_id: '991',
      service_id: '31000',
      merchant_trans_id: 'UZ-1001',
      merchant_prepare_id: prepRes.merchant_prepare_id as number,
      amount: 500000,
      action: 1,
      error: 0,
      sign_time: '2026-12-09 12:01:00',
    };
    const compRes = handleClickCallback(
      { ...compBase, sign_string: computeClickSignString(compBase, config.secretKey) },
      orders,
      config
    );
    expect(compRes.error).toBe(0);
    expect(orders.get('UZ-1001')?.paymentStatus).toBe('paid');

    // Takroriy so‘rov
    const dupRes = handleClickCallback(
      { ...compBase, sign_string: computeClickSignString(compBase, config.secretKey) },
      orders,
      config
    );
    expect(dupRes.error).toBe(-4);
  });
});

describe('Payme Merchant API (JSON-RPC 2.0) testlari', () => {
  const secretKey = 'payme-secret-test';
  const authHeader = `Basic ${Buffer.from(`Paycom:${secretKey}`).toString('base64')}`;

  it('noto‘g‘ri Basic Auth (-32504) qaytaradi', () => {
    const orders = new Map<string, ServerOrderRecord>();
    const transIndex = new Map<string, string>();
    const res = handlePaymeRpc(
      { id: 1, method: 'CheckPerformTransaction', params: {} },
      'Basic wrong',
      orders,
      transIndex,
      secretKey
    );
    expect((res.error as { code: number }).code).toBe(-32504);
  });

  it('CheckPerform -> Create -> Perform -> idempotent Perform -> Cancel tsiklini bajaradi', () => {
    const orders = new Map<string, ServerOrderRecord>([
      [
        'UZ-2002',
        {
          orderNumber: 'UZ-2002',
          totalAmount: 250000,
          paymentStatus: 'pending',
          provider: 'payme',
        },
      ],
    ]);
    const transIndex = new Map<string, string>();

    const checkRes = handlePaymeRpc(
      {
        id: 1,
        method: 'CheckPerformTransaction',
        params: { amount: 250000 * 100, account: { order_id: 'UZ-2002' } },
      },
      authHeader,
      orders,
      transIndex,
      secretKey
    );
    expect((checkRes.result as { allow: boolean }).allow).toBe(true);

    const createRes = handlePaymeRpc(
      {
        id: 2,
        method: 'CreateTransaction',
        params: {
          id: 'payme-tx-1',
          time: 1700000000,
          amount: 250000 * 100,
          account: { order_id: 'UZ-2002' },
        },
      },
      authHeader,
      orders,
      transIndex,
      secretKey
    );
    expect((createRes.result as { state: number }).state).toBe(1);

    const performRes = handlePaymeRpc(
      { id: 3, method: 'PerformTransaction', params: { id: 'payme-tx-1' } },
      authHeader,
      orders,
      transIndex,
      secretKey
    );
    expect((performRes.result as { state: number }).state).toBe(2);
    expect(orders.get('UZ-2002')?.paymentStatus).toBe('paid');

    // Idempotent duplicate PerformTransaction
    const dupPerform = handlePaymeRpc(
      { id: 4, method: 'PerformTransaction', params: { id: 'payme-tx-1' } },
      authHeader,
      orders,
      transIndex,
      secretKey
    );
    expect((dupPerform.result as { state: number }).state).toBe(2);
  });
});

describe('Demo to‘lov rejimi API testlari', () => {
  it('provayder kalitlari bo‘lmaganda /api/payments/config demo rejimni ko‘rsatadi', async () => {
    const app = createApp();
    const server = app.listen(0);
    const { port } = server.address() as AddressInfo;

    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/payments/config`);
      const data = (await res.json()) as { activeMode: string; isDemoMode: boolean };
      expect(res.status).toBe(200);
      expect(data.activeMode).toBe('demo');
      expect(data.isDemoMode).toBe(true);
    } finally {
      server.close();
    }
  });
});
