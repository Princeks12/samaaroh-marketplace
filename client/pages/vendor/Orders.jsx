import React, { useState, useEffect } from 'react';
import { vendorService } from '../../services/api.js';
import { useToast } from '../../components/Toast.jsx';
import { formatCurrency, formatDate } from '../../utils/helpers.js';
import { ClipboardList, CheckCircle, XCircle, Clock, MapPin, ExternalLink } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);

  const toast = useToast();

  const fetchOrders = async () => {
    try {
      const res = await vendorService.getOrders();
      if (res.success) {
        setOrders(res.data);
      }
    } catch (err) {
      toast.error('Failed to load store orders');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await vendorService.updateOrderStatus(orderId, newStatus);
      if (res.success) {
        toast.success(`Order state updated to '${newStatus}' successfully!`);
        fetchOrders();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update order status');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-50 text-amber-700 border-amber-200/50 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-800/30';
      case 'accepted':
      case 'processing':
        return 'bg-blue-50 text-blue-700 border-blue-200/50 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-800/30';
      case 'shipped':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200/50 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-800/30';
      case 'delivered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/50 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-800/30';
      case 'rejected':
      case 'cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-200/50 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-800/30';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-250/50 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-12 glass-card shadow-sm mt-10">
        <div className="w-16 h-16 rounded-full bg-brand-50 dark:bg-brand-950/20 flex items-center justify-center text-brand-655 mx-auto mb-4 border border-brand-200/20">
          <ClipboardList size={24} />
        </div>
        <h3 className="text-xl font-bold dark:text-slate-200 mb-1">No orders yet</h3>
        <p className="text-sm text-gray-500 dark:text-slate-400">Your store has not received any checkout orders yet.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-3xl font-bold font-sans tracking-tight dark:text-slate-100">Store Orders</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">Moderate vendor checkout order stages, accept or reject incoming shipments.</p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => {
          const isExpanded = expandedOrder === order.id;

          return (
            <div
              key={order.id}
              className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-850 rounded-3xl glass-card shadow-sm overflow-hidden"
            >
              {/* Header Card Container */}
              <div
                onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/40 dark:hover:bg-slate-850/20 transition-colors select-none"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Order #{order.id.substring(0, 8)}</span>
                    <span className="text-[9px] font-bold bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded border border-amber-200/20 uppercase tracking-wider">COD</span>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-slate-400">{formatDate(order.createdAt)}</span>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6">
                  <div className="flex flex-col text-left sm:text-right">
                    <span className="text-[10px] font-semibold text-gray-400 leading-none">Your Revenue</span>
                    <span className="text-base font-extrabold text-brand-650 dark:text-brand-400">
                      {formatCurrency(order.vendorSubtotal)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border capitalize ${getStatusBadgeClass(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                    <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500">
                      <ExternalLink size={15} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Expand details slot */}
              {isExpanded && (
                <div className="px-5 pb-5 pt-1 border-t border-gray-100 dark:border-slate-800/40 space-y-4 animate-fade-in bg-slate-50/20 dark:bg-slate-950/10">
                  {/* Items list belonging to this store */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-gray-400 tracking-wider uppercase border-b border-gray-100 dark:border-slate-800 pb-1">Items in shipment</h4>
                    <div className="divide-y divide-gray-100 dark:divide-slate-800/30">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="py-2 flex items-center justify-between text-xs">
                          <div className="flex flex-col">
                            <span className="font-bold text-gray-800 dark:text-slate-200">{item.name}</span>
                            <span className="text-[10px] text-gray-400">Qty: {item.quantity} × {formatCurrency(item.price)}</span>
                          </div>
                          <span className="font-semibold text-gray-700 dark:text-slate-350">{formatCurrency(item.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 p-3 bg-gray-50 dark:bg-slate-855/50 rounded-2xl text-xs text-gray-600 dark:text-slate-300">
                    <MapPin size={16} className="shrink-0 text-brand-500" />
                    <div className="flex flex-col">
                      <span className="font-bold">Shipment Destination:</span>
                      <span>{order.deliveryAddress}</span>
                    </div>
                  </div>

                  {/* Status transitions operations */}
                  <div className="pt-3 border-t border-gray-100 dark:border-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-[11px] font-semibold text-gray-400">Transition order status:</div>
                    
                    <div className="flex gap-2">
                      {order.orderStatus === 'pending' ? (
                        <>
                          <button
                            onClick={() => handleStatusChange(order.id, 'rejected')}
                            className="py-2 px-4 border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-semibold rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <XCircle size={14} /> Reject
                          </button>
                          <button
                            onClick={() => handleStatusChange(order.id, 'accepted')}
                            className="py-2 px-5 bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1 cursor-pointer transition-all shadow-md shadow-brand-650/10"
                          >
                            <CheckCircle size={14} /> Accept Order
                          </button>
                        </>
                      ) : (
                        <div className="relative border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl overflow-hidden text-xs">
                          <select
                            value={order.orderStatus}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className="pl-3 pr-8 py-2 bg-transparent focus:outline-none appearance-none cursor-pointer font-bold dark:text-slate-300 capitalize"
                          >
                            <option value="accepted">Accepted</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                          <span className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none text-gray-400">
                            <Clock size={12} />
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Orders;
