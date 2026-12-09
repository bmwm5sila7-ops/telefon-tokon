import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, auth } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errorHandler';
import {
  AuditLog,
  Category,
  CategoryId,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductReview,
  PromoCode,
  StoreSettings,
  UserAccount,
  UserAddress,
  UserPrivateInfo,
} from '../types/store';

function toIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function fetchActiveProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(
      collection(db, path),
      where('isActive', '==', true),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Omit<Product, 'createdAt' | 'updatedAt'>),
        id: d.id,
        createdAt: toIso(data.createdAt),
        updatedAt: data.updatedAt ? toIso(data.updatedAt) : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllProductsAdmin(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Omit<Product, 'createdAt' | 'updatedAt'>),
        id: d.id,
        createdAt: toIso(data.createdAt),
        updatedAt: data.updatedAt ? toIso(data.updatedAt) : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveProductAdmin(
  product: Omit<Product, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const path = `products/${product.id}`;
  try {
    const docRef = doc(db, 'products', product.id);
    if (isNew) {
      await setDoc(docRef, {
        ...product,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        ...product,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProductAdmin(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function uploadProductImage(
  productId: string,
  file: File
): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `products/${productId}/${Date.now()}_${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

export async function fetchCategories(): Promise<Category[]> {
  const path = 'categories';
  try {
    const q = query(
      collection(db, path),
      where('isActive', '==', true),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...(d.data() as Category), id: d.id as CategoryId }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCategoryAdmin(category: Category): Promise<void> {
  const path = `categories/${category.id}`;
  try {
    await setDoc(doc(db, 'categories', category.id), category);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchProductReviews(
  productId: string
): Promise<ProductReview[]> {
  const path = `products/${productId}/reviews`;
  try {
    const q = query(
      collection(db, 'products', productId, 'reviews'),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId),
        authorName: String(data.authorName),
        rating: Number(data.rating),
        comment: String(data.comment),
        orderId: data.orderId ? String(data.orderId) : undefined,
        verifiedPurchase: Boolean(data.verifiedPurchase),
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createProductReview(
  productId: string,
  review: {
    authorName: string;
    rating: number;
    comment: string;
    orderId?: string;
    verifiedPurchase: boolean;
  }
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sharh qoldirish uchun tizimga kiring.');
  const reviewId = `rev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `products/${productId}/reviews/${reviewId}`;
  try {
    const payload: Record<string, unknown> = {
      userId: uid,
      authorName: review.authorName.trim().slice(0, 100),
      rating: Math.min(5, Math.max(1, Math.round(review.rating))),
      comment: review.comment.trim().slice(0, 1000),
      verifiedPurchase: Boolean(review.verifiedPurchase && review.orderId),
      createdAt: serverTimestamp(),
    };
    if (review.orderId) {
      payload.orderId = review.orderId;
    }
    await setDoc(doc(db, 'products', productId, 'reviews', reviewId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncUserAccount(params: {
  uid: string;
  displayName: string;
  email?: string | null;
}): Promise<UserAccount> {
  const userPath = `users/${params.uid}`;
  const privatePath = `users/${params.uid}/private/info`;
  try {
    const userRef = doc(db, 'users', params.uid);
    const snap = await getDoc(userRef);

    let account: UserAccount;
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: params.uid,
        displayName: params.displayName.slice(0, 120) || 'Foydalanuvchi',
        role: 'customer',
        createdAt: serverTimestamp(),
      });
      account = {
        uid: params.uid,
        displayName: params.displayName.slice(0, 120) || 'Foydalanuvchi',
        role: 'customer',
        createdAt: new Date().toISOString(),
      };
    } else {
      const data = snap.data();
      account = {
        uid: params.uid,
        displayName: String(data.displayName),
        role: data.role === 'admin' ? 'admin' : 'customer',
        createdAt: toIso(data.createdAt),
        updatedAt: data.updatedAt ? toIso(data.updatedAt) : undefined,
      };
    }

    await setDoc(
      doc(db, 'users', params.uid, 'private', 'info'),
      {
        uid: params.uid,
        ...(params.email ? { email: params.email } : {}),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    return account;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${userPath} / ${privatePath}`);
  }
}

export async function checkIsAdminUser(uid: string, email?: string | null): Promise<boolean> {
  if (email === 'bmw.m5.sila7@gmail.com') return true;
  try {
    const adminSnap = await getDoc(doc(db, 'admins', uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

export async function fetchUserPrivateInfo(uid: string): Promise<UserPrivateInfo | null> {
  const path = `users/${uid}/private/info`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid,
      email: data.email ? String(data.email) : undefined,
      phone: data.phone ? String(data.phone) : undefined,
      defaultRegion: data.defaultRegion ? String(data.defaultRegion) : undefined,
      defaultCity: data.defaultCity ? String(data.defaultCity) : undefined,
      updatedAt: toIso(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateUserProfileAndPrivate(params: {
  uid: string;
  displayName: string;
  phone?: string;
  defaultRegion?: string;
  defaultCity?: string;
}): Promise<void> {
  const path = `users/${params.uid}`;
  try {
    await updateDoc(doc(db, 'users', params.uid), {
      displayName: params.displayName.trim().slice(0, 120),
      updatedAt: serverTimestamp(),
    });
    await setDoc(
      doc(db, 'users', params.uid, 'private', 'info'),
      {
        uid: params.uid,
        phone: (params.phone || '').trim().slice(0, 40),
        defaultRegion: (params.defaultRegion || '').trim().slice(0, 80),
        defaultCity: (params.defaultCity || '').trim().slice(0, 80),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchUserAddresses(uid: string): Promise<UserAddress[]> {
  const path = `users/${uid}/addresses`;
  try {
    const q = query(
      collection(db, 'users', uid, 'addresses'),
      where('userId', '==', uid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId),
        label: String(data.label),
        region: String(data.region),
        city: String(data.city),
        street: String(data.street),
        phone: String(data.phone),
        isDefault: Boolean(data.isDefault),
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addUserAddress(
  uid: string,
  addr: Omit<UserAddress, 'id' | 'userId' | 'createdAt'>
): Promise<UserAddress> {
  const id = `addr_${Date.now()}`;
  const path = `users/${uid}/addresses/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'addresses', id), {
      userId: uid,
      label: addr.label.trim().slice(0, 60),
      region: addr.region.trim().slice(0, 80),
      city: addr.city.trim().slice(0, 80),
      street: addr.street.trim().slice(0, 240),
      phone: addr.phone.trim().slice(0, 30),
      isDefault: Boolean(addr.isDefault),
      createdAt: serverTimestamp(),
    });
    return {
      id,
      userId: uid,
      ...addr,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteUserAddress(uid: string, addressId: string): Promise<void> {
  const path = `users/${uid}/addresses/${addressId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'addresses', addressId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserFavorites(uid: string): Promise<string[]> {
  const path = `users/${uid}/favorites`;
  try {
    const q = query(
      collection(db, 'users', uid, 'favorites'),
      where('userId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function setUserFavorite(
  uid: string,
  productId: string,
  isFav: boolean
): Promise<void> {
  const path = `users/${uid}/favorites/${productId}`;
  try {
    const favRef = doc(db, 'users', uid, 'favorites', productId);
    if (isFav) {
      await setDoc(favRef, {
        userId: uid,
        productId,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(favRef);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createOrderInFirestore(
  order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Order> {
  const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `orders/${orderId}`;
  try {
    await setDoc(doc(db, 'orders', orderId), {
      ...order,
      status: 'pending',
      paymentStatus: 'pending',
      createdAt: serverTimestamp(),
    });
    return {
      ...order,
      id: orderId,
      status: 'pending',
      paymentStatus: 'pending',
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserOrders(uid: string): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          ...(data as Omit<Order, 'id' | 'createdAt' | 'updatedAt'>),
          id: d.id,
          createdAt: toIso(data.createdAt),
          updatedAt: data.updatedAt ? toIso(data.updatedAt) : undefined,
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelOwnOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllOrdersAdmin(): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, 'orders'), limit(150));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          ...(data as Omit<Order, 'id' | 'createdAt' | 'updatedAt'>),
          id: d.id,
          createdAt: toIso(data.createdAt),
          updatedAt: data.updatedAt ? toIso(data.updatedAt) : undefined,
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderAdmin(
  orderId: string,
  updates: { status?: OrderStatus; paymentStatus?: PaymentStatus }
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllUsersAdmin(): Promise<UserAccount[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        displayName: String(data.displayName),
        role: data.role === 'admin' ? 'admin' : 'customer',
        createdAt: toIso(data.createdAt),
        updatedAt: data.updatedAt ? toIso(data.updatedAt) : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPromoCodeByCode(code: string): Promise<PromoCode | null> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  const path = `promocodes/${normalized}`;
  try {
    const snap = await getDoc(doc(db, 'promocodes', normalized));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      id: snap.id,
      code: String(data.code),
      discountPercent: Number(data.discountPercent),
      minOrderAmount: Number(data.minOrderAmount),
      expiresAt: toIso(data.expiresAt),
      isActive: Boolean(data.isActive),
      createdAt: toIso(data.createdAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAllPromoCodesAdmin(): Promise<PromoCode[]> {
  const path = 'promocodes';
  try {
    const q = query(collection(db, 'promocodes'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        code: String(data.code),
        discountPercent: Number(data.discountPercent),
        minOrderAmount: Number(data.minOrderAmount),
        expiresAt: toIso(data.expiresAt),
        isActive: Boolean(data.isActive),
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function savePromoCodeAdmin(promo: {
  code: string;
  discountPercent: number;
  minOrderAmount: number;
  expiresAt: string;
  isActive: boolean;
}): Promise<void> {
  const id = promo.code.trim().toUpperCase();
  const path = `promocodes/${id}`;
  try {
    await setDoc(doc(db, 'promocodes', id), {
      code: id,
      discountPercent: Number(promo.discountPercent),
      minOrderAmount: Number(promo.minOrderAmount),
      expiresAt: Timestamp.fromDate(new Date(promo.expiresAt)),
      isActive: promo.isActive,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchStoreSettings(): Promise<StoreSettings | null> {
  const path = 'settings/store';
  try {
    const snap = await getDoc(doc(db, 'settings', 'store'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      standardDeliveryFee: Number(data.standardDeliveryFee),
      freeDeliveryThreshold: Number(data.freeDeliveryThreshold),
      deliveryMode: data.deliveryMode === 'courier' ? 'courier' : 'manual',
      activePaymentProvider:
        data.activePaymentProvider === 'click' || data.activePaymentProvider === 'payme'
          ? data.activePaymentProvider
          : 'demo',
      updatedAt: toIso(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveStoreSettingsAdmin(
  settings: Omit<StoreSettings, 'updatedAt'>
): Promise<void> {
  const path = 'settings/store';
  try {
    await setDoc(doc(db, 'settings', 'store'), {
      ...settings,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function writeAuditLog(entry: {
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
}): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `auditLogs/${logId}`;
  try {
    await setDoc(doc(db, 'auditLogs', logId), {
      actorUid: uid,
      action: entry.action.slice(0, 80),
      targetType: entry.targetType.slice(0, 60),
      targetId: entry.targetId.slice(0, 128),
      summary: entry.summary.slice(0, 300),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAuditLogsAdmin(): Promise<AuditLog[]> {
  const path = 'auditLogs';
  try {
    const q = query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        actorUid: String(data.actorUid),
        action: String(data.action),
        targetType: String(data.targetType),
        targetId: String(data.targetId),
        summary: String(data.summary),
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
