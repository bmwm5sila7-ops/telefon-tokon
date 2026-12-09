export type BrandName =
  | 'Apple iPhone'
  | 'Samsung Galaxy'
  | 'Xiaomi'
  | 'Redmi'
  | 'POCO'
  | 'Honor'
  | 'Google Pixel';

export type CameraStyle =
  | 'triple-pro'
  | 'dual-vertical'
  | 'quad-ultra'
  | 'circle-leica'
  | 'visor-bar'
  | 'hex-ring'
  | 'square-island';

export interface StorageOption {
  capacity: string;
  price: number;
  oldPrice?: number;
}

export interface ColorOption {
  name: string;
  hex: string;
}

export interface PhoneSpecs {
  display: string;
  processor: string;
  camera: string;
  battery: string;
  os: string;
  warranty: string;
}

export interface PhoneProduct {
  id: string;
  brand: BrandName;
  name: string;
  shortDescription: string;
  fullDescription: string;
  image?: string;
  cameraStyle: CameraStyle;
  accentHex: string;
  frameHex: string;
  rating: number;
  reviewsCount: number;
  isPopular?: boolean;
  inStock: boolean;
  storages: StorageOption[];
  colors: ColorOption[];
  specs: PhoneSpecs;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  brand: BrandName;
  storage: string;
  color: string;
  colorHex: string;
  price: number;
  oldPrice?: number;
  quantity: number;
  image?: string;
  cameraStyle: CameraStyle;
  accentHex: string;
  frameHex: string;
}

export interface DemoOrder {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  note?: string;
  items: CartItem[];
  totalAmount: number;
  totalSavings: number;
}

export type SortOption =
  | 'popular'
  | 'price-asc'
  | 'price-desc'
  | 'discount'
  | 'rating';

export type ToastType = 'success' | 'info' | 'warning';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}
