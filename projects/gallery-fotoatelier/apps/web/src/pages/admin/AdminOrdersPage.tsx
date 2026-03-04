import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, ShoppingBag } from 'lucide-react';
import { useAdminStore } from '@/lib/admin-store';
import type { OrderStatus } from '@/types';

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'bg-yellow-500/10 text-yellow-500',
  confirmed: 'bg-blue-500/10 text-blue-500',
  processing: 'bg-purple-500/10 text-purple-500',
  shipped: 'bg-indigo-500/10 text-indigo-500',
  delivered: 'bg-green-500/10 text-green-500',
  cancelled: 'bg-red-500/10 text-red-500',
};

const STATUS_DOTS: Record<OrderStatus, string> = {
  pending: 'bg-yellow-500',
  confirmed: 'bg-blue-500',
  processing: 'bg-purple-500',
  shipped: 'bg-indigo-500',
  delivered: 'bg-green-500',
  cancelled: 'bg-red-500',
};

const ALL_STATUSES: Array<OrderStatus | 'all'> = ['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

const AdminOrdersPage: React.FC = () => {
  const orders = useAdminStore((s) => s.orders);
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');

  const filtered = useMemo(() => {
    let items = [...(orders ?? [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    if (statusFilter !== 'all') { items = items.filter((o) => o.status === statusFilter); }
    return items;
  }, [orders, statusFilter]);

  const formatCurrency = (amount: number, currency: string): string => {
    if (currency === 'GEL') return (amount / 100).toLocaleString() + ' GEL';
    return '$' + (amount / 100).toLocaleString();
  };

  const formatDate = (date: string): string => {
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const truncateId = (id: string): string => {
    return id.length > 8 ? id.slice(0, 8) + '...' : id;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-syncopate font-bold tracking-tighter">Orders</h1>
        <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.3em] text-black/20 dark:text-white/20">{(orders ?? []).length} total</p>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {ALL_STATUSES.map((status) => {
          const count = status === 'all' ? (orders ?? []).length : (orders ?? []).filter((o) => o.status === status).length;
          return (
            <button key={status} onClick={() => setStatusFilter(status)} className={`flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] whitespace-nowrap rounded-lg transition-all ${statusFilter === status ? 'bg-black dark:bg-white text-white dark:text-black' : 'text-black/30 dark:text-white/30 hover:text-black/60 dark:hover:text-white/60'}`}>
              {status !== 'all' && <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOTS[status]}`} />}
              {status === 'all' ? 'All' : status}
              <span className="opacity-50">({count})</span>
            </button>
          );
        })}
      </div>

      {filtered.length > 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-black border border-black/[0.04] dark:border-white/[0.04] rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-black/[0.04] dark:border-white/[0.04]">
                {['Order ID', 'Customer', 'Items', 'Total', 'Status', 'Date'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-[9px] font-bold uppercase tracking-[0.2em] text-black/30 dark:text-white/30">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order._id} onClick={() => navigate(`/admin/orders/${order._id}`)} className="border-b border-black/[0.02] dark:border-white/[0.02] hover:bg-black/[0.02] dark:hover:bg-white/[0.02] cursor-pointer transition-colors">
                  <td className="px-4 py-3"><span className="text-[11px] font-mono font-bold text-black/50 dark:text-white/50">{truncateId(order._id)}</span></td>
                  <td className="px-4 py-3"><span className="text-[12px] font-medium">{order.customer?.firstName} {order.customer?.lastName}</span></td>
                  <td className="px-4 py-3"><span className="text-[11px] text-black/50 dark:text-white/50">{(order.items ?? []).length} item{(order.items ?? []).length !== 1 ? 's' : ''}</span></td>
                  <td className="px-4 py-3"><span className="text-[12px] font-bold">{formatCurrency(order.total, order.currency)}</span></td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${STATUS_COLORS[order.status]}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOTS[order.status]}`} />
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3"><span className="text-[10px] text-black/40 dark:text-white/40">{formatDate(order.createdAt)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      ) : (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-black/[0.03] dark:bg-white/[0.03] flex items-center justify-center mx-auto mb-4">
            {(orders ?? []).length === 0 ? <ShoppingBag size={24} className="text-black/10 dark:text-white/10" /> : <Package size={24} className="text-black/10 dark:text-white/10" />}
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-black/20 dark:text-white/20">
            {(orders ?? []).length === 0 ? 'No orders yet' : 'No orders match this filter'}
          </p>
          {(orders ?? []).length === 0 && <p className="text-[10px] text-black/15 dark:text-white/15 mt-1">Orders will appear here when customers make purchases</p>}
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
