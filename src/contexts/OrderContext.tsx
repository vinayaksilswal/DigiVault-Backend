import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Order, DashboardMetrics, WebhookEvent } from '../types';
import { apiClient } from '../lib/apiClient';
import { useAuth } from './AuthContext';

interface OrderContextType {
  orders: Order[];
  recentOrders: Order[];
  metrics: DashboardMetrics;
  webhookEvents: WebhookEvent[];
  getOrdersByUser: (userId: string) => Order[];
  createOrder: (data: { productId: string; amount: number; source: string }) => Promise<Order>;
  updateOrder: (id: string, data: Partial<Order>) => Promise<Order | undefined>;
  processWarriorPlusWebhook: (payload: Record<string, string>) => Promise<{ success: boolean; message: string }>;
  refreshOrders: () => Promise<void>;
  getRevenueByDay: (days?: number) => { date: string; revenue: number }[];
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [webhookEvents, setWebhookEvents] = useState<WebhookEvent[]>([]);
  const [revenueData, setRevenueData] = useState<{ date: string; revenue: number }[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalRevenue: 0,
    totalSales: 0,
    activeProducts: 0,
    conversionRate: 4.8,
  });

  const refreshOrders = useCallback(async () => {
    if (!isAuthenticated) {
      setOrders([]);
      setRecentOrders([]);
      setWebhookEvents([]);
      setRevenueData([]);
      return;
    }

    try {
      // 1. Fetch user orders
      const list = await apiClient.get<Order[]>('/orders');
      setOrders(list);

      // 2. Fetch admin analytics if role is admin
      if (user?.role === 'admin') {
        const adminMetrics = await apiClient.get<DashboardMetrics>('/orders/metrics');
        setMetrics(adminMetrics);

        const recent = await apiClient.get<Order[]>('/orders/recent');
        setRecentOrders(recent);

        const rev = await apiClient.get<{ date: string; revenue: number }[]>('/orders/revenue/day?days=7');
        setRevenueData(rev);

        const events = await apiClient.get<WebhookEvent[]>('/webhooks/events');
        setWebhookEvents(events);
      }
    } catch (err) {
      console.error('Failed to sync orders or metrics:', err);
    }
  }, [isAuthenticated, user]);

  // Sync orders on mount or auth changes
  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);

  const getOrdersByUser = useCallback(
    (userId: string) => {
      return orders.filter((o) => o.userId === userId || (o as any).user_id === userId);
    },
    [orders]
  );

  const createOrder = useCallback(
    async (data: { productId: string; amount: number; source: string }) => {
      const order = await apiClient.post<Order>('/orders', data);
      await refreshOrders();
      return order;
    },
    [refreshOrders]
  );

  const updateOrder = useCallback(
    async (id: string, data: Partial<Order>) => {
      const order = await apiClient.put<Order>(`/orders/${id}`, data);
      await refreshOrders();
      return order;
    },
    [refreshOrders]
  );

  const processWarriorPlusWebhook = useCallback(
    async (payload: Record<string, string>) => {
      try {
        const res = await apiClient.post<{ success: boolean; message: string }>('/webhooks/warriorplus', payload);
        await refreshOrders();
        return res;
      } catch (err: any) {
        return { success: false, message: err.message || 'Webhook simulation failed.' };
      }
    },
    [refreshOrders]
  );

  const getRevenueByDay = useCallback(
    (days: number = 7) => {
      return revenueData;
    },
    [revenueData]
  );

  return (
    <OrderContext.Provider
      value={{
        orders,
        recentOrders,
        metrics,
        webhookEvents,
        getOrdersByUser,
        createOrder,
        updateOrder,
        processWarriorPlusWebhook,
        refreshOrders,
        getRevenueByDay,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders(): OrderContextType {
  const context = useContext(OrderContext);
  if (!context) throw new Error('useOrders must be used within an OrderProvider');
  return context;
}
