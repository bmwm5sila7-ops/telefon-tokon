export type CategoryId =
  | 'telefonlar-va-elektronika'
  | 'kompyuterlar-va-aksessuarlar'
  | 'kiyim-kechak'
  | 'poyabzal'
  | 'uy-va-oshxona'
  | 'gozallik-va-parvarish'
  | 'sport-va-sayohat'
  | 'bolalar-va-oyinchoqlar'
  | 'avtomobil-aksessuarlari'
  | 'kitoblar-va-kanselyariya'
  | 'maishiy-texnika'
  | 'boshqa-mahsulotlar';

export interface Category {
  id: CategoryId;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  price: number;
  discountPrice?: number | null;
  images: string[];
  brand: string;
  stock: number;
  rating: number;
  reviewCount?: number;
  isActive: boolean;
  isPopular?: boolean;
  isFeatured?: boolean;
  specs?: Record<string, string>;
  createdAt: string;
  updatedAt?: string;
}

export interface ProductReview {
  id: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  orderId?: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  category: CategoryId;
  brand: string;
  image: string;
  unitPrice: number;
  originalPrice: number;
  quantity: number;
  stock: number;
}

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'cancelled' | 'failed';

export type PaymentMethod = 'click' | 'payme' | 'cash' | 'demo';

export type PaymentProvider = 'demo' | 'click' | 'payme';

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  brand: string;
  image: string;
  unitPrice: number;
  originalPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  phone: string;
  region: string;
  city: string;
  address: string;
  note?: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  discountAmount: number;
  promoCode?: string | null;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  idempotencyKey: string;
  createdAt: string;
  updatedAt?: string;
}

export interface PromoCode {
  id: string;
  code: string;
  discountPercent: number;
  minOrderAmount: number;
  expiresAt: string;
  isActive: boolean;
  createdAt: string;
}

export interface StoreSettings {
  standardDeliveryFee: number;
  freeDeliveryThreshold: number;
  deliveryMode: 'manual' | 'courier';
  activePaymentProvider: PaymentProvider;
  updatedAt: string;
}

export interface UserAccount {
  uid: string;
  displayName: string;
  role: 'customer' | 'admin';
  createdAt: string;
  updatedAt?: string;
}

export interface UserPrivateInfo {
  uid: string;
  email?: string;
  phone?: string;
  defaultRegion?: string;
  defaultCity?: string;
  updatedAt: string;
}

export interface UserAddress {
  id: string;
  userId: string;
  label: string;
  region: string;
  city: string;
  street: string;
  phone: string;
  isDefault: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorUid: string;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  createdAt: string;
}

export type SortOrder = 'popular' | 'price-asc' | 'price-desc' | 'newest';

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}
