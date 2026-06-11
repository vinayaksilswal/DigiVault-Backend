// DigiVault — localStorage-backed Data Store with seed data

import { User, Product, Order, DownloadLink, WebhookEvent } from '../types';

const KEYS = {
  users: 'dv_users',
  products: 'dv_products',
  orders: 'dv_orders',
  downloads: 'dv_downloads',
  webhookEvents: 'dv_webhook_events',
  session: 'dv_session',
  initialized: 'dv_initialized',
};

// ── Utility Helpers ───────────────────────────────────
function generateId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function getStore<T>(key: string): T[] {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function setStore<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// ── Simple password hashing (demo purposes — NOT cryptographic) ──
export function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const chr = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + chr;
    hash |= 0;
  }
  return `dv_hash_${Math.abs(hash).toString(36)}_${password.length}`;
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

// ── Seed Data ─────────────────────────────────────────
const SEED_ADMIN: User = {
  id: 'admin-001',
  email: 'admin@digivault.com',
  name: 'DigiVault Admin',
  passwordHash: hashPassword('Admin123!'),
  role: 'admin',
  createdAt: new Date('2025-01-01').toISOString(),
};

const SEED_CUSTOMER: User = {
  id: 'customer-001',
  email: 'demo@customer.com',
  name: 'Alex Rivera',
  passwordHash: hashPassword('Demo123!'),
  role: 'customer',
  createdAt: new Date('2025-03-15').toISOString(),
};

const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    name: 'Ultimate SEO Mastery Guide',
    description: 'A comprehensive 200-page guide covering advanced SEO strategies, keyword research frameworks, and link building tactics used by top agencies. Includes templates and checklists.',
    price: 47,
    category: 'eBooks',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80'
    ],
    downloadUrl: '/downloads/seo-mastery-guide.pdf',
    isActive: true,
    source: 'internal',
    createdAt: new Date('2025-02-01').toISOString(),
    updatedAt: new Date('2025-02-01').toISOString(),
  },
  {
    id: 'prod-002',
    name: 'Social Media Automation Toolkit',
    description: 'Pre-built automation templates for scheduling, analytics tracking, and engagement workflows. Compatible with all major social platforms. Set up in under 10 minutes.',
    price: 67,
    category: 'Templates',
    imageUrl: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80'
    ],
    downloadUrl: '/downloads/social-toolkit.zip',
    isActive: true,
    source: 'internal',
    createdAt: new Date('2025-03-01').toISOString(),
    updatedAt: new Date('2025-03-01').toISOString(),
  },
  {
    id: 'prod-003',
    name: 'AI Copywriting Accelerator',
    description: 'Master AI-powered copywriting with 50+ proven prompt templates, swipe files, and a step-by-step system for creating high-converting sales copy in minutes.',
    price: 37,
    category: 'Courses',
    imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=800&q=80'
    ],
    downloadUrl: '/downloads/ai-copywriting.zip',
    isActive: true,
    source: 'warriorplus',
    warriorPlusId: 'wp-abc123',
    affiliateLink: 'https://warriorplus.com/o2/a/abc123/0',
    jvPageUrl: 'https://warriorplus.com/jv/abc123',
    createdAt: new Date('2025-04-01').toISOString(),
    updatedAt: new Date('2025-04-01').toISOString(),
  },
  {
    id: 'prod-004',
    name: 'Email Funnel Blueprint',
    description: 'Complete email marketing funnel system with 30 done-for-you email sequences, landing page templates, and split-testing strategies for maximum conversions.',
    price: 27,
    category: 'Templates',
    imageUrl: 'https://images.unsplash.com/photo-1557200134-90327ee9fafa?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80'
    ],
    downloadUrl: '/downloads/email-funnel.zip',
    isActive: true,
    source: 'warriorplus',
    warriorPlusId: 'wp-def456',
    affiliateLink: 'https://warriorplus.com/o2/a/def456/0',
    createdAt: new Date('2025-04-15').toISOString(),
    updatedAt: new Date('2025-04-15').toISOString(),
  },
  {
    id: 'prod-005',
    name: 'Video Marketing Masterclass',
    description: 'Learn to create scroll-stopping video content. Covers scripting, shooting, editing, and distribution strategies across YouTube, TikTok, and Instagram Reels.',
    price: 97,
    category: 'Courses',
    imageUrl: 'https://images.unsplash.com/photo-1626379616459-b2ce1d9decbc?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=800&q=80'
    ],
    downloadUrl: '/downloads/video-masterclass.zip',
    isActive: true,
    source: 'internal',
    createdAt: new Date('2025-05-01').toISOString(),
    updatedAt: new Date('2025-05-01').toISOString(),
  },
  {
    id: 'prod-006',
    name: 'Passive Income WordPress Themes Pack',
    description: 'Collection of 10 premium, conversion-optimized WordPress themes designed for affiliate marketing, digital product sales, and membership sites.',
    price: 57,
    category: 'Software',
    imageUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1581291518655-9523c932ded7?auto=format&fit=crop&w=800&q=80'
    ],
    downloadUrl: '/downloads/wp-themes.zip',
    isActive: true,
    source: 'internal',
    createdAt: new Date('2025-05-15').toISOString(),
    updatedAt: new Date('2025-05-15').toISOString(),
  },
];

const SEED_ORDERS: Order[] = [
  {
    id: 'ord-001',
    userId: 'customer-001',
    productId: 'prod-001',
    amount: 47,
    status: 'completed',
    source: 'stripe',
    createdAt: new Date('2025-06-01').toISOString(),
  },
  {
    id: 'ord-002',
    userId: 'customer-001',
    productId: 'prod-003',
    amount: 37,
    status: 'completed',
    source: 'warriorplus',
    wpSaleId: 'WP-SALE-001',
    createdAt: new Date('2025-06-05').toISOString(),
  },
  {
    id: 'ord-003',
    userId: 'customer-001',
    productId: 'prod-005',
    amount: 97,
    status: 'completed',
    source: 'stripe',
    createdAt: new Date('2025-06-08').toISOString(),
  },
];

// ── Initialize store with seed data if fresh ──────────
export function initializeDataStore(): void {
  const forceResetKey = 'dv_initialized_v2';
  if (localStorage.getItem(forceResetKey)) return;

  setStore<User>(KEYS.users, [SEED_ADMIN, SEED_CUSTOMER]);
  setStore<Product>(KEYS.products, SEED_PRODUCTS);
  setStore<Order>(KEYS.orders, SEED_ORDERS);
  setStore<DownloadLink>(KEYS.downloads, []);
  setStore<WebhookEvent>(KEYS.webhookEvents, []);

  localStorage.setItem(KEYS.initialized, 'true');
  localStorage.setItem(forceResetKey, 'true');
}

// ── User CRUD ─────────────────────────────────────────
export const UserStore = {
  getAll: (): User[] => getStore<User>(KEYS.users),

  getById: (id: string): User | undefined =>
    getStore<User>(KEYS.users).find((u) => u.id === id),

  getByEmail: (email: string): User | undefined =>
    getStore<User>(KEYS.users).find((u) => u.email.toLowerCase() === email.toLowerCase()),

  create: (data: Omit<User, 'id' | 'createdAt'>): User => {
    const users = getStore<User>(KEYS.users);
    const user: User = { ...data, id: generateId(), createdAt: new Date().toISOString() };
    users.push(user);
    setStore(KEYS.users, users);
    return user;
  },

  update: (id: string, data: Partial<User>): User | undefined => {
    const users = getStore<User>(KEYS.users);
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) return undefined;
    users[idx] = { ...users[idx], ...data };
    setStore(KEYS.users, users);
    return users[idx];
  },
};

// ── Product CRUD ──────────────────────────────────────
export const ProductStore = {
  getAll: (): Product[] => getStore<Product>(KEYS.products),

  getActive: (): Product[] =>
    getStore<Product>(KEYS.products).filter((p) => p.isActive),

  getById: (id: string): Product | undefined =>
    getStore<Product>(KEYS.products).find((p) => p.id === id),

  getBySource: (source: 'internal' | 'warriorplus'): Product[] =>
    getStore<Product>(KEYS.products).filter((p) => p.source === source),

  create: (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product => {
    const products = getStore<Product>(KEYS.products);
    const now = new Date().toISOString();
    const product: Product = { ...data, id: generateId(), createdAt: now, updatedAt: now };
    products.push(product);
    setStore(KEYS.products, products);
    return product;
  },

  update: (id: string, data: Partial<Product>): Product | undefined => {
    const products = getStore<Product>(KEYS.products);
    const idx = products.findIndex((p) => p.id === id);
    if (idx === -1) return undefined;
    products[idx] = { ...products[idx], ...data, updatedAt: new Date().toISOString() };
    setStore(KEYS.products, products);
    return products[idx];
  },

  delete: (id: string): boolean => {
    const products = getStore<Product>(KEYS.products);
    const filtered = products.filter((p) => p.id !== id);
    if (filtered.length === products.length) return false;
    setStore(KEYS.products, filtered);
    return true;
  },
};

// ── Order CRUD ────────────────────────────────────────
export const OrderStore = {
  getAll: (): Order[] => getStore<Order>(KEYS.orders),

  getById: (id: string): Order | undefined =>
    getStore<Order>(KEYS.orders).find((o) => o.id === id),

  getByUser: (userId: string): Order[] =>
    getStore<Order>(KEYS.orders).filter((o) => o.userId === userId),

  getByProduct: (productId: string): Order[] =>
    getStore<Order>(KEYS.orders).filter((o) => o.productId === productId),

  getRecent: (count: number = 10): Order[] =>
    getStore<Order>(KEYS.orders)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, count),

  create: (data: Omit<Order, 'id' | 'createdAt'>): Order => {
    const orders = getStore<Order>(KEYS.orders);
    const order: Order = { ...data, id: generateId(), createdAt: new Date().toISOString() };
    orders.push(order);
    setStore(KEYS.orders, orders);
    return order;
  },

  update: (id: string, data: Partial<Order>): Order | undefined => {
    const orders = getStore<Order>(KEYS.orders);
    const idx = orders.findIndex((o) => o.id === id);
    if (idx === -1) return undefined;
    orders[idx] = { ...orders[idx], ...data };
    setStore(KEYS.orders, orders);
    return orders[idx];
  },

  getTotalRevenue: (): number =>
    getStore<Order>(KEYS.orders)
      .filter((o) => o.status === 'completed')
      .reduce((sum, o) => sum + o.amount, 0),

  getTotalSales: (): number =>
    getStore<Order>(KEYS.orders).filter((o) => o.status === 'completed').length,

  getRevenueByDay: (days: number = 7): { date: string; revenue: number }[] => {
    const orders = getStore<Order>(KEYS.orders).filter((o) => o.status === 'completed');
    const result: { date: string; revenue: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayRevenue = orders
        .filter((o) => o.createdAt.startsWith(dateStr))
        .reduce((sum, o) => sum + o.amount, 0);
      result.push({ date: dateStr, revenue: dayRevenue });
    }
    return result;
  },
};

// ── Download Link Management ──────────────────────────
export const DownloadStore = {
  getAll: (): DownloadLink[] => getStore<DownloadLink>(KEYS.downloads),

  getByUser: (userId: string): DownloadLink[] =>
    getStore<DownloadLink>(KEYS.downloads).filter((d) => d.userId === userId),

  getByToken: (token: string): DownloadLink | undefined =>
    getStore<DownloadLink>(KEYS.downloads).find((d) => d.token === token),

  create: (data: Omit<DownloadLink, 'id' | 'token' | 'downloadCount'>): DownloadLink => {
    const downloads = getStore<DownloadLink>(KEYS.downloads);
    const link: DownloadLink = {
      ...data,
      id: generateId(),
      token: generateId(),
      downloadCount: 0,
    };
    downloads.push(link);
    setStore(KEYS.downloads, downloads);
    return link;
  },

  incrementCount: (id: string): void => {
    const downloads = getStore<DownloadLink>(KEYS.downloads);
    const idx = downloads.findIndex((d) => d.id === id);
    if (idx !== -1) {
      downloads[idx].downloadCount += 1;
      setStore(KEYS.downloads, downloads);
    }
  },
};

// ── Webhook Event Log ─────────────────────────────────
export const WebhookStore = {
  getAll: (): WebhookEvent[] =>
    getStore<WebhookEvent>(KEYS.webhookEvents)
      .sort((a, b) => new Date(b.processedAt).getTime() - new Date(a.processedAt).getTime()),

  log: (event: Omit<WebhookEvent, 'id'>): WebhookEvent => {
    const events = getStore<WebhookEvent>(KEYS.webhookEvents);
    const entry: WebhookEvent = { ...event, id: generateId() };
    events.push(entry);
    setStore(KEYS.webhookEvents, events);
    return entry;
  },
};

// ── Session Management ────────────────────────────────
export const SessionStore = {
  get: (): string | null => localStorage.getItem(KEYS.session),
  set: (userId: string): void => localStorage.setItem(KEYS.session, userId),
  clear: (): void => localStorage.removeItem(KEYS.session),
};
