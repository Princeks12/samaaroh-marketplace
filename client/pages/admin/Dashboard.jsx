import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api.js';
import { useToast } from '../../components/Toast.jsx';
import { formatCurrency } from '../../utils/helpers.js';
import { Users, Store, Tag, ShoppingBag, Landmark, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const toast = useToast();

  const fetchStats = async () => {
    try {
      const res = await adminService.getDashboardStats();
      if (res.success) {
        setStats(res.data);
      }
    } catch (err) {
      toast.error('Failed to load admin stats dashboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!stats) return null;

  // Derive counts for charts
  const { totalCustomers, totalVendors, totalStores, totalProducts, totalOrders, totalRevenue, statusCounts } = stats;

  const cardsData = [
    { label: 'Total Revenue', value: formatCurrency(totalRevenue), icon: <Landmark size={22} />, color: 'from-emerald-550 to-teal-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20' },
    { label: 'Total Orders', value: totalOrders, icon: <ShoppingBag size={22} />, color: 'from-brand-600 to-indigo-500 text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/20' },
    { label: 'Total Stores', value: totalStores, icon: <Store size={22} />, color: 'from-sky-500 to-blue-500 text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/20' },
    { label: 'Total Products', value: totalProducts, icon: <Tag size={22} />, color: 'from-amber-500 to-orange-500 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20' },
    { label: 'Platform Customers', value: totalCustomers, icon: <Users size={22} />, color: 'from-violet-500 to-purple-500 text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/20' },
    { label: 'Platform Vendors', value: totalVendors, icon: <Users size={22} />, color: 'from-pink-500 to-rose-550 text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-950/20' },
  ];

  // Calculate percentages for SVG status bar chart
  const maxStatus = Math.max(...Object.values(statusCounts), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold font-sans tracking-tight dark:text-slate-100">Stats Dashboard</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">Monitor system performance, user distribution, store counts, and payment volumes.</p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cardsData.map((card, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/60 rounded-3xl p-6 glass-card shadow-sm flex items-center justify-between transition-transform duration-300 hover:-translate-y-1"
          >
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{card.label}</span>
              <p className="text-2xl font-extrabold text-gray-800 dark:text-slate-100 font-sans tracking-tight">
                {card.value}
              </p>
            </div>
            <div className={`p-3.5 rounded-2xl shrink-0 ${card.color}`}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* SVG Chart Widgets & Order Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* SVG Sales Trend Simulation */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-6 glass-card shadow-sm space-y-4">
          <h3 className="text-base font-bold dark:text-slate-200">Revenue Contribution by Category</h3>
          <div className="flex justify-center items-center h-48 relative">
            <svg className="w-40 h-40 transform -rotate-90" viewBox="0 0 36 36">
              {/* Circle 1 */}
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#e2e8f0" strokeWidth="2.5" className="dark:stroke-slate-800" />
              {/* Electronics */}
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#6380ff" strokeWidth="2.5" strokeDasharray="45 100" strokeDashoffset="0" />
              {/* Groceries */}
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" strokeWidth="2.5" strokeDasharray="30 100" strokeDashoffset="-45" />
              {/* Clothing */}
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="25 100" strokeDashoffset="-75" />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-xl font-extrabold dark:text-slate-100">80%</span>
              <span className="text-[10px] text-gray-400">Total Sales</span>
            </div>
          </div>
          <div className="flex justify-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-brand-500" /> Electronics</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-500" /> Groceries</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-amber-500" /> Fashion</span>
          </div>
        </div>

        {/* Order Status Breakdown Chart */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-6 glass-card shadow-sm space-y-4">
          <h3 className="text-base font-bold dark:text-slate-200">Order Status Ratios</h3>
          <div className="space-y-3 pt-2">
            {Object.entries(statusCounts).map(([status, count]) => {
              const percentage = Math.round((count / maxStatus) * 100);
              
              return (
                <div key={status} className="space-y-1 text-xs">
                  <div className="flex justify-between items-baseline capitalize">
                    <span className="font-semibold text-gray-655 dark:text-slate-300">{status}</span>
                    <span className="font-bold text-gray-400">{count} orders</span>
                  </div>
                  <div className="h-2 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        status === 'delivered'
                          ? 'bg-emerald-500'
                          : status === 'pending'
                          ? 'bg-amber-500'
                          : status === 'rejected' || status === 'cancelled'
                          ? 'bg-rose-500'
                          : 'bg-brand-500'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
