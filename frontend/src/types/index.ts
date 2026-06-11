// DigiVault — Core Type Definitions

export type UserRole = 'customer' | 'admin';
export type ProductSource = 'internal' | 'warriorplus';
export type OrderStatus = 'completed' | 'pending' | 'refunded';
export type OrderSource = 'stripe' | 'warriorplus';

export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  images?: string[];
  downloadUrl: string;
  isActive: boolean;
  source: ProductSource;
  warriorPlusId?: string;
  affiliateLink?: string;
  jvPageUrl?: string;
  paymentLink?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  userId: string;
  productId: string;
  amount: number;
  status: OrderStatus;
  source: OrderSource;
  wpSaleId?: string;
  buyerEmail?: string;
  createdAt: string;
}

export interface DownloadLink {
  id: string;
  orderId: string;
  userId: string;
  productId: string;
  token: string;
  expiresAt: string;
  downloadCount: number;
  maxDownloads: number;
}

export interface WebhookEvent {
  id: string;
  source: 'warriorplus';
  action: string;
  payload: Record<string, string>;
  processedAt: string;
  status: 'success' | 'error';
  message?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  avatar: string;
  role: string;
  quote: string;
  rating: number;
  verified: boolean;
}

export interface DashboardMetrics {
  totalRevenue: number;
  totalSales: number;
  activeProducts: number;
  conversionRate: number;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
  duration?: number;
}
