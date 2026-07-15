import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api.js';
import { useToast } from '../../components/Toast.jsx';
import { formatCurrency, formatDate } from '../../utils/helpers.js';
import { ClipboardList, Eye, MapPin, Calendar, Info, User } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const toast = useToast();

  const fetchOrders = async () => {
    try {
      const res = await adminService.getOrders();
      if (res.success) {
        setOrders(res.data);
      }
    } catch (err) {
      toast.error('Failed to load platform orders log');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleExpandOrder = async (orderId) => {
    const isExpanded = expandedOrder === orderId;
    if (isExpanded) {
      setExpandedOrder(null);
      setSelectedOrderDetails(null);
      return;
    }

    setExpandedOrder(orderId);
    setDetailsLoading(true);
    try {
      const res = await adminService.getOrderById(orderId);
      if (res.success) {
        setSelectedOrderDetails(res.data);
      }
    } catch (err) {
      toast.error('Failed to fetch full order details');
    } finally {
      setDetailsLoading(false);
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
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/50 dark:bg-emerald-950/20 dark:text-emerald-450 dark:border-emerald-800/30';
      case 'rejected':
      case 'cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-200/50 dark:bg-rose-950/20 dark:text-rose-450 dark:border-rose-800/30';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-250/50 dark:bg-slate-900 dark:text-slate-450 dark:border-slate-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold font-sans tracking-tight dark:text-slate-100 font-sans tracking-tight">Platform Orders</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 font-sans">Audit and inspect every sales transaction, customer addresses, and delivery state tracking logs.</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-12 text-center glass-card max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-brand-50 dark:bg-brand-950/20 flex items-center justify-center text-brand-655 mx-auto mb-4 border border-brand-200/20">
            <ClipboardList size={24} />
          </div>
          <h3 className="text-xl font-bold dark:text-slate-200 mb-1 font-sans">No orders recorded</h3>
          <p className="text-sm text-gray-500 dark:text-slate-400">There are currently no transactions checked out on the marketplace platform.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const orderId = order.id || order._id;
            const isExpanded = expandedOrder === orderId;

            return (
              <div
                key={orderId}
                className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-850 rounded-3xl glass-card shadow-sm overflow-hidden"
              >
                {/* Header card */}
                <div
                  onClick={() => handleExpandOrder(orderId)}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/40 dark:hover:bg-slate-850/20 transition-colors select-none"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Order #{orderId.substring(0, 8)}</span>
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
                      <Calendar size={12} />
                      <span>{formatDate(order.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6">
                    <div className="flex flex-col text-left sm:text-right">
                      <span className="text-[10px] font-semibold text-gray-400 leading-none">Total Value</span>
                      <span className="text-base font-extrabold text-brand-650 dark:text-brand-400">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border capitalize ${getStatusBadgeClass(order.orderStatus)}`}>
                        {order.orderStatus}
                      </span>
                      <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500">
                        <Eye size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expand slot */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-1 border-t border-gray-100 dark:border-slate-800/40 space-y-4 animate-fade-in bg-slate-50/20 dark:bg-slate-950/10 text-xs">
                    {detailsLoading ? (
                      <p className="text-gray-400 text-center animate-pulse py-4">Fetching transaction details...</p>
                    ) : selectedOrderDetails ? (
                      <>
                        {/* Customer details */}
                        {selectedOrderDetails.customer && (
                          <div className="flex gap-2.5 p-3.5 bg-gray-55/65 dark:bg-slate-855 rounded-2xl text-gray-600 dark:text-slate-300">
                            <User size={16} className="shrink-0 text-brand-500 mt-0.5" />
                            <div className="flex flex-col">
                              <span className="font-bold text-[10px] uppercase text-gray-400">Customer Info</span>
                              <span className="font-semibold text-gray-800 dark:text-slate-200 mt-0.5">{selectedOrderDetails.customer.name}</span>
                              <span className="text-[10px] font-mono mt-0.5">{selectedOrderDetails.customer.email} | Tel: {selectedOrderDetails.customer.phone || 'N/A'}</span>
                            </div>
                          </div>
                        )}

                        {/* Items list */}
                        <div className="space-y-2">
                          <h4 className="text-[10px] font-bold text-gray-400 tracking-wider uppercase border-b border-gray-100 dark:border-slate-800 pb-1.5">Checkout Items</h4>
                          <div className="divide-y divide-gray-100 dark:divide-slate-800/30">
                            {selectedOrderDetails.items.map((item, idx) => (
                              <div key={idx} className="py-2.5 flex items-center justify-between">
                                <div className="flex flex-col">
                                  <span className="font-bold text-gray-850 dark:text-slate-250">{item.name}</span>
                                  <span className="text-[10px] text-gray-400">Qty: {item.quantity} × {formatCurrency(item.price)}</span>
                                </div>
                                <span className="font-bold text-gray-700 dark:text-slate-300">{formatCurrency(item.price * item.quantity)}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Delivery address */}
                        <div className="flex gap-2.5 p-3.5 bg-gray-55/65 dark:bg-slate-855 rounded-2xl text-gray-600 dark:text-slate-300">
                          <MapPin size={16} className="shrink-0 text-indigo-500 mt-0.5" />
                          <div className="flex flex-col">
                            <span className="font-bold text-[10px] uppercase text-gray-400">Delivery Address</span>
                            <span className="mt-0.5">{selectedOrderDetails.deliveryAddress}</span>
                          </div>
                        </div>

                        {/* COD notice */}
                        <div className="flex gap-2.5 p-3.5 bg-brand-50 dark:bg-brand-950/20 border border-brand-200/25 rounded-2xl text-[10px] text-brand-850 dark:text-brand-300">
                          <Info size={16} className="shrink-0" />
                          <span>
                            Method is <strong>Cash on Delivery (COD)</strong>. The system status is currently set to <strong>{selectedOrderDetails.orderStatus}</strong>.
                          </span>
                        </div>
                      </>
                    ) : (
                      <p className="text-rose-500 text-center py-4">Failed to load details.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Orders;
