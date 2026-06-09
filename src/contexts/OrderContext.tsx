import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Order, DashboardMetrics } from '../types';
import { OrderStore, ProductStore, UserStore, DownloadStore, WebhookStore, hashPassword } from '../lib/datastore';

interface OrderContextType {
  orders: Order[];
  recentOrders: Order[];
  metrics: DashboardMetrics;
  getOrdersByUser: (userId: string) => Order[];
  createOrder: (data: Omit<Order, 'id' | 'createdAt'>) => Order;
  updateOrder: (id: string, data: Partial<Order>) => Order | undefined;
  processWarriorPlusWebhook: (payload: Record<string, string>) => { success: boolean; message: string };
  refreshOrders: () => void;
  getRevenueByDay: (days?: number) => { date: string; revenue: number }[];
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);

  const refreshOrders = useCallback(() => {
    setOrders(OrderStore.getAll());
  }, []);

  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);

  const recentOrders = OrderStore.getRecent(10);

  const metrics: DashboardMetrics = {
    totalRevenue: OrderStore.getTotalRevenue(),
    totalSales: OrderStore.getTotalSales(),
    activeProducts: ProductStore.getActive().length,
    conversionRate: 4.8,
  };

  const getOrdersByUser = useCallback((userId: string) => OrderStore.getByUser(userId), []);

  const createOrder = useCallback(
    (data: Omit<Order, 'id' | 'createdAt'>) => {
      const order = OrderStore.create(data);
      // Auto-generate download link
      DownloadStore.create({
        orderId: order.id,
        userId: order.userId,
        productId: order.productId,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        maxDownloads: 10,
      });
      refreshOrders();
      return order;
    },
    [refreshOrders]
  );

  const updateOrder = useCallback(
    (id: string, data: Partial<Order>) => {
      const order = OrderStore.update(id, data);
      refreshOrders();
      return order;
    },
    [refreshOrders]
  );

  const processWarriorPlusWebhook = useCallback(
    (payload: Record<string, string>) => {
      try {
        const action = payload['WP_ACTION'] || '';
        const buyerEmail = payload['WP_BUYER_EMAIL'] || '';
        const saleAmount = parseFloat(payload['WP_SALE_AMOUNT'] || '0');
        const saleId = payload['WP_SALEID'] || '';
        const wpProductId = payload['WP_ITEM_NUMBER'] || '';

        if (action !== 'sale') {
          WebhookStore.log({
            source: 'warriorplus',
            action,
            payload,
            processedAt: new Date().toISOString(),
            status: 'error',
            message: `Unhandled action: ${action}`,
          });
          return { success: false, message: `Action "${action}" is not a sale. Skipped.` };
        }

        if (!buyerEmail) {
          WebhookStore.log({
            source: 'warriorplus',
            action,
            payload,
            processedAt: new Date().toISOString(),
            status: 'error',
            message: 'Missing buyer email',
          });
          return { success: false, message: 'Missing buyer email in webhook payload.' };
        }

        // Find matching product by WarriorPlus ID
        const product = ProductStore.getAll().find(
          (p) => p.source === 'warriorplus' && p.warriorPlusId === wpProductId
        );

        if (!product) {
          // Log but still provision if we can
          WebhookStore.log({
            source: 'warriorplus',
            action,
            payload,
            processedAt: new Date().toISOString(),
            status: 'error',
            message: `No matching product for WP ID: ${wpProductId}`,
          });
          return { success: false, message: `No product found for WarriorPlus ID: ${wpProductId}` };
        }

        // Auto-provision user account
        let user = UserStore.getByEmail(buyerEmail);
        if (!user) {
          const tempPassword = `DV_${Date.now().toString(36)}`;
          user = UserStore.create({
            name: buyerEmail.split('@')[0],
            email: buyerEmail.toLowerCase(),
            passwordHash: hashPassword(tempPassword),
            role: 'customer',
          });
        }

        // Create the order
        const order = OrderStore.create({
          userId: user.id,
          productId: product.id,
          amount: saleAmount || product.price,
          status: 'completed',
          source: 'warriorplus',
          wpSaleId: saleId,
          buyerEmail,
        });

        // Generate download link
        DownloadStore.create({
          orderId: order.id,
          userId: user.id,
          productId: product.id,
          expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
          maxDownloads: 10,
        });

        WebhookStore.log({
          source: 'warriorplus',
          action,
          payload,
          processedAt: new Date().toISOString(),
          status: 'success',
          message: `Order ${order.id} created for ${buyerEmail}`,
        });

        refreshOrders();
        return {
          success: true,
          message: `✅ Sale processed! User "${buyerEmail}" provisioned, order created, download link generated.`,
        };
      } catch (err) {
        WebhookStore.log({
          source: 'warriorplus',
          action: 'error',
          payload,
          processedAt: new Date().toISOString(),
          status: 'error',
          message: String(err),
        });
        return { success: false, message: `Webhook processing error: ${err}` };
      }
    },
    [refreshOrders]
  );

  const getRevenueByDay = useCallback((days: number = 7) => OrderStore.getRevenueByDay(days), []);

  return (
    <OrderContext.Provider
      value={{
        orders,
        recentOrders,
        metrics,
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
