import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api.js';
import { useToast } from '../../components/Toast.jsx';
import { formatDate } from '../../utils/helpers.js';
import { Store, ShieldAlert, Check, AlertOctagon } from 'lucide-react';

const Stores = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);

  const toast = useToast();

  const fetchStores = async () => {
    try {
      const res = await adminService.getStores();
      if (res.success) {
        setStores(res.data);
      }
    } catch (err) {
      toast.error('Failed to load stores lists');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const handleToggleStore = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'active' ? 'disabled' : 'active';
    try {
      const res = await adminService.toggleStore(id, nextStatus);
      if (res.success) {
        toast.success(`Store status updated to '${nextStatus}' successfully!`);
        fetchStores();
      }
    } catch (err) {
      toast.error('Failed to toggle store state');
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
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold font-sans tracking-tight dark:text-slate-100 font-sans tracking-tight">Stores Moderation</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 font-sans">View store classifications, and suspend or restore vendor store listings globally.</p>
      </div>

      {stores.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-12 text-center glass-card max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-brand-50 dark:bg-brand-950/20 flex items-center justify-center text-brand-655 mx-auto mb-4 border border-brand-200/20">
            <Store size={24} />
          </div>
          <h3 className="text-xl font-bold dark:text-slate-200 mb-1 font-sans">No stores listed</h3>
          <p className="text-sm text-gray-500 dark:text-slate-400">There are currently no stores profiles initialized by vendors in the database.</p>
        </div>
      ) : (
        // Tables list
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/60 rounded-3xl overflow-hidden glass-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-150 dark:divide-slate-800/40 text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-850/50">
                <tr>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Store Details</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Category</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Contacts</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Address</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Moderation Status</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800/30">
                {stores.map((store) => {
                  const storeId = store.id || store._id;
                  
                  return (
                    <tr key={storeId} className="hover:bg-slate-50/30 dark:hover:bg-slate-850/10 text-xs">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-800 dark:text-slate-200">{store.name}</span>
                          <span className="text-[10px] text-gray-450 dark:text-slate-400 max-w-xs truncate">{store.description || 'No description'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-550 dark:text-slate-400 capitalize font-medium">
                        {store.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-700 dark:text-slate-300 font-semibold">
                        {store.contactNumber}
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate text-gray-700 dark:text-slate-300">
                        {store.address}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {store.status === 'active' ? (
                          <span className="inline-flex items-center gap-0.5 px-2.5 py-1 text-[10px] font-bold border border-emerald-250/20 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-450 rounded-full uppercase tracking-wider">
                            <Check size={10} /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 px-2.5 py-1 text-[10px] font-bold border border-rose-250/20 bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 rounded-full uppercase tracking-wider">
                            <AlertOctagon size={10} /> Suspended
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          onClick={() => handleToggleStore(storeId, store.status)}
                          className={`py-1.5 px-4 font-semibold rounded-lg text-[10px] cursor-pointer transition-colors ${
                            store.status === 'active'
                              ? 'border border-rose-250 hover:bg-rose-50 text-rose-600'
                              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                          }`}
                        >
                          {store.status === 'active' ? 'Suspend Store' : 'Restore Store'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Stores;
