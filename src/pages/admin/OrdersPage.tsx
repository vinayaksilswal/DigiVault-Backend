import React, { useState } from 'react';
import { ShoppingBag, Search, Filter } from 'lucide-react';
import { useOrders } from '../../contexts/OrderContext';
import { ProductStore, UserStore } from '../../lib/datastore';
import { OrderStatus, OrderSource } from '../../types';

export default function OrdersPage() {
  const { orders } = useOrders();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [sourceFilter, setSourceFilter] = useState<OrderSource | 'all'>('all');

  const filteredOrders = orders.filter((order) => {
    const customer = UserStore.getById(order.userId);
    const product = ProductStore.getById(order.productId);
    const matchesSearch =
      customer?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product?.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesSource = sourceFilter === 'all' || order.source === sourceFilter;
    return (searchQuery === '' || matchesSearch) && matchesStatus && matchesSource;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Orders</h2>
        <p className="text-sm text-slate-400 mt-1">{orders.length} total orders</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
            placeholder="Search by customer or product..."
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'all')}
          className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
        >
          <option value="all" className="bg-navy-900">All Statuses</option>
          <option value="completed" className="bg-navy-900">Completed</option>
          <option value="pending" className="bg-navy-900">Pending</option>
          <option value="refunded" className="bg-navy-900">Refunded</option>
        </select>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value as OrderSource | 'all')}
          className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
        >
          <option value="all" className="bg-navy-900">All Sources</option>
          <option value="stripe" className="bg-navy-900">Stripe</option>
          <option value="warriorplus" className="bg-navy-900">WarriorPlus</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Order ID</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Customer</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Product</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Amount</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Source</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredOrders.map((order) => {
                const customer = UserStore.getById(order.userId);
                const product = ProductStore.getById(order.productId);
                return (
                  <tr key={order.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 text-xs text-slate-500 font-mono">{order.id.slice(0, 8)}...</td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm text-white">{customer?.name || order.buyerEmail || 'Unknown'}</p>
                        <p className="text-xs text-slate-500">{customer?.email || order.buyerEmail}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">{product?.name || 'Unknown'}</td>
                    <td className="px-6 py-4 text-sm text-white font-semibold">${order.amount}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-semibold uppercase ${
                        order.source === 'warriorplus' ? 'bg-orange-500/10 text-orange-400' : 'bg-emerald-500/10 text-emerald-400'
                      }`}>
                        {order.source}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-semibold uppercase ${
                        order.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400'
                        : order.status === 'pending' ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-red-500/10 text-red-400'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                );
              })}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500 text-sm">
                    No orders match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
