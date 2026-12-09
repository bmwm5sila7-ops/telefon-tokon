import * as crypto from 'node:crypto';
import { onRequest, HttpsError, onCall } from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

/**
 * Authoritative server-side order creation Cloud Function.
 * Recomputes prices, validates stock atomically inside a transaction,
 * checks promo codes, and blocks duplicate submissions via idempotencyKey.
 */
export const createVerifiedOrder = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Buyurtma berish uchun tizimga kiring.');
  }

  const uid = request.auth.uid;
  const { items, promoCode, idempotencyKey, customer } = request.data as {
    items: Array<{ productId: string; quantity: number }>;
    promoCode?: string;
    idempotencyKey: string;
    customer: {
      customerName: string;
      phone: string;
      region: string;
      city: string;
      address: string;
      note?: string;
      paymentMethod: 'click' | 'payme' | 'cash' | 'demo';
    };
  };

  if (!idempotencyKey || idempotencyKey.length < 8) {
    throw new HttpsError('invalid-argument', 'Yaroqsiz idempotency kaliti.');
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
    throw new HttpsError('invalid-argument', 'Buyurtma tarkibi noto‘g‘ri.');
  }

  const existingOrderSnap = await db
    .collection('orders')
    .where('userId', '==', uid)
    .where('idempotencyKey', '==', idempotencyKey)
    .limit(1)
    .get();

  if (!existingOrderSnap.empty) {
    const docSnap = existingOrderSnap.docs[0];
    return { orderId: docSnap.id, ...docSnap.data(), deduplicated: true };
  }

  return db.runTransaction(async (tx) => {
    let subtotal = 0;
    const verifiedItems: Array<Record<string, unknown>> = [];

    for (const reqItem of items) {
      const qty = Math.floor(Number(reqItem.quantity));
      if (!reqItem.productId || qty <= 0) {
        throw new HttpsError('invalid-argument', 'Miqdor noto‘g‘ri.');
      }

      const prodRef = db.collection('products').doc(reqItem.productId);
      const prodSnap = await tx.get(prodRef);
      if (!prodSnap.exists || !prodSnap.data()?.isActive) {
        throw new HttpsError('failed-precondition', 'Mahsulot topilmadi.');
      }

      const prod = prodSnap.data()!;
      if (Number(prod.stock) < qty) {
        throw new HttpsError(
          'failed-precondition',
          `${prod.name} uchun omborda yetarli mahsulot yo‘q.`
        );
      }

      const unitPrice =
        prod.discountPrice && prod.discountPrice > 0 && prod.discountPrice < prod.price
          ? Number(prod.discountPrice)
          : Number(prod.price);
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;

      verifiedItems.push({
        productId: prodSnap.id,
        name: prod.name,
        brand: prod.brand,
        image: Array.isArray(prod.images) ? prod.images[0] || '' : '',
        unitPrice,
        originalPrice: Number(prod.price),
        quantity: qty,
        lineTotal,
      });

      tx.update(prodRef, {
        stock: Number(prod.stock) - qty,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    let discountAmount = 0;
    let appliedPromo: string | null = null;
    if (promoCode) {
      const codeUpper = promoCode.trim().toUpperCase();
      const promoSnap = await tx.get(db.collection('promocodes').doc(codeUpper));
      if (promoSnap.exists) {
        const promo = promoSnap.data()!;
        const expired = promo.expiresAt?.toDate() < new Date();
        if (promo.isActive && !expired && subtotal >= Number(promo.minOrderAmount || 0)) {
          discountAmount = Math.round((subtotal * Number(promo.discountPercent)) / 100);
          appliedPromo = codeUpper;
        }
      }
    }

    const settingsSnap = await tx.get(db.collection('settings').doc('store'));
    const stdFee = Number(settingsSnap.data()?.standardDeliveryFee ?? 35000);
    const freeThreshold = Number(settingsSnap.data()?.freeDeliveryThreshold ?? 1000000);
    const netSubtotal = Math.max(0, subtotal - discountAmount);
    const deliveryFee = netSubtotal >= freeThreshold ? 0 : stdFee;
    const totalAmount = netSubtotal + deliveryFee;

    const orderNumber = `UZ-${Date.now().toString().slice(-6)}`;
    const orderRef = db.collection('orders').doc();

    const orderDoc = {
      orderNumber,
      userId: uid,
      customerName: customer.customerName,
      phone: customer.phone,
      region: customer.region,
      city: customer.city,
      address: customer.address,
      note: customer.note || '',
      items: verifiedItems,
      subtotal,
      discountAmount,
      promoCode: appliedPromo,
      deliveryFee,
      totalAmount,
      paymentMethod: customer.paymentMethod,
      paymentStatus: 'pending',
      status: 'pending',
      idempotencyKey,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    tx.set(orderRef, orderDoc);
    return { orderId: orderRef.id, orderNumber, totalAmount };
  });
});

/**
 * Click Merchant API Webhook (Prepare & Complete)
 */
export const clickWebhook = onRequest(async (req, res) => {
  const secretKey = process.env.CLICK_SECRET_KEY || '';
  const serviceId = process.env.CLICK_SERVICE_ID || '';
  if (!secretKey || !serviceId) {
    res.status(503).json({ error: -8, error_note: 'Click not configured' });
    return;
  }

  const p = req.body;
  const preparePart = String(p.action) === '1' ? String(p.merchant_prepare_id || '') : '';
  const expected = crypto
    .createHash('md5')
    .update(
      `${p.click_trans_id}${p.service_id}${secretKey}${p.merchant_trans_id}${preparePart}${p.amount}${p.action}${p.sign_time}`
    )
    .digest('hex');

  if (expected !== String(p.sign_string).toLowerCase()) {
    res.json({ error: -1, error_note: 'SIGN CHECK FAILED!' });
    return;
  }

  const snap = await db
    .collection('orders')
    .where('orderNumber', '==', String(p.merchant_trans_id))
    .limit(1)
    .get();

  if (snap.empty) {
    res.json({ error: -5, error_note: 'Order does not exist' });
    return;
  }

  const orderDoc = snap.docs[0];
  const orderData = orderDoc.data();
  if (Number(p.amount) !== Number(orderData.totalAmount)) {
    res.json({ error: -2, error_note: 'Incorrect parameter amount' });
    return;
  }
  if (orderData.paymentStatus === 'paid') {
    res.json({ error: -4, error_note: 'Already paid' });
    return;
  }

  if (String(p.action) === '0') {
    res.json({
      click_trans_id: p.click_trans_id,
      merchant_trans_id: p.merchant_trans_id,
      merchant_prepare_id: 1,
      error: 0,
      error_note: 'Success',
    });
    return;
  }

  if (String(p.action) === '1') {
    await orderDoc.ref.update({
      paymentStatus: 'paid',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    res.json({
      click_trans_id: p.click_trans_id,
      merchant_trans_id: p.merchant_trans_id,
      merchant_confirm_id: 1,
      error: 0,
      error_note: 'Success',
    });
    return;
  }

  res.json({ error: -3, error_note: 'Action not found' });
});
