import React, { useState, useEffect } from 'react';
import { vendorService } from '../../services/api.js';
import { useToast } from '../../components/Toast.jsx';
import { Store, User, MapPin, Phone, Edit, Save, Plus } from 'lucide-react';

const Dashboard = () => {
  const [store, setStore] = useState(null);
  const [hasStore, setHasStore] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const toast = useToast();

  const fetchStore = async () => {
    try {
      const res = await vendorService.getStore();
      if (res.success) {
        setHasStore(res.hasStore);
        if (res.data) {
          setStore(res.data);
          setName(res.data.name || '');
          setDescription(res.data.description || '');
          setAddress(res.data.address || '');
          setCategory(res.data.category || '');
          setContactNumber(res.data.contactNumber || '');
        }
      }
    } catch (err) {
      toast.error('Failed to load store profile');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStore();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !address || !category || !contactNumber) {
      return toast.error('All fields except description are required');
    }

    setFormLoading(true);
    const storePayload = { name, description, address, category, contactNumber };
    
    try {
      let res;
      if (hasStore) {
        res = await vendorService.updateStore(storePayload);
      } else {
        res = await vendorService.createStore(storePayload);
      }

      if (res.success) {
        toast.success(hasStore ? 'Store updated successfully!' : 'Store profile created successfully!');
        setEditMode(false);
        fetchStore();
      }
    } catch (error) {
      toast.error(error.message || 'Action failed');
    } finally {
      setFormLoading(false);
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
      <div className="flex flex-col gap-1.5">
        <h1 className="text-3xl font-bold font-sans tracking-tight dark:text-slate-100">Store Profile</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">Configure your store information, description, category, and seller contacts.</p>
      </div>

      {!hasStore && !editMode ? (
        // Vendor has no store profile yet
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-12 text-center glass-card shadow-sm max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-brand-50 dark:bg-brand-950/20 flex items-center justify-center text-brand-600 mx-auto mb-4 border border-brand-200/20">
            <Store size={24} />
          </div>
          <h3 className="text-xl font-bold dark:text-slate-200 mb-1">Configure your Store</h3>
          <p className="text-sm text-gray-500 dark:text-slate-400 mb-6">Before you can list products and receive orders, you need to create your public store profile.</p>
          <button
            onClick={() => setEditMode(true)}
            className="inline-flex items-center gap-2 py-3 px-6 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-2xl shadow-md shadow-brand-600/10 hover:shadow-brand-600/20 transition-all cursor-pointer text-sm"
          >
            <Plus size={16} /> Create Store Profile
          </button>
        </div>
      ) : editMode ? (
        // Form layout for creating/editing store details
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/60 rounded-3xl p-6 glass-card shadow-sm max-w-2xl mx-auto">
          <h3 className="text-lg font-bold border-b border-gray-100 dark:border-slate-850 pb-3 flex items-center gap-2 mb-5 dark:text-slate-250">
            <Store size={18} className="text-brand-650" /> {hasStore ? 'Edit Store Details' : 'Initialize Store Profile'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-slate-350">Store Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Super Gadgets Hub"
                className="mt-1 block w-full px-4 py-2.5 bg-gray-50 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-850 dark:border-slate-700/60 dark:text-slate-200 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-slate-350">Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Give a short overview of products and services your store sells."
                className="mt-1 block w-full px-4 py-2.5 bg-gray-50 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-850 dark:border-slate-700/60 dark:text-slate-200 transition-colors resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-350">Store Category</label>
                <select
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 block w-full px-3 py-2.5 bg-gray-50 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-850 dark:border-slate-700/60 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  <option value="">Select Category</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Groceries">Groceries</option>
                  <option value="Clothing & Fashion">Clothing & Fashion</option>
                  <option value="Books & Stationery">Books & Stationery</option>
                  <option value="Home & Kitchen">Home & Kitchen</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-350">Contact Number</label>
                <input
                  type="text"
                  required
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="Store customer care phone number"
                  className="mt-1 block w-full px-4 py-2.5 bg-gray-50 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-850 dark:border-slate-700/60 dark:text-slate-200 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-slate-350">Physical Address</label>
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Physical location/address of your store"
                className="mt-1 block w-full px-4 py-2.5 bg-gray-50 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-850 dark:border-slate-700/60 dark:text-slate-200 transition-colors resize-none"
              />
            </div>

            <div className="flex gap-3 pt-3">
              <button
                type="button"
                onClick={() => setEditMode(false)}
                className="flex-1 py-3 border border-gray-250 dark:border-slate-800 text-gray-600 dark:text-slate-300 rounded-xl text-sm font-semibold hover:bg-gray-100 dark:hover:bg-slate-850 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={formLoading}
                className="flex-[2] py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-sm font-semibold shadow-md shadow-brand-600/10 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Save size={16} />
                {formLoading ? 'Saving Store...' : 'Save Store Profile'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        // View Store Profile layout
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Summary Card */}
          <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-6 glass-card shadow-sm text-center flex flex-col items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-brand-100 dark:bg-brand-950/40 flex items-center justify-center border border-brand-200 dark:border-brand-800 text-brand-600 dark:text-brand-300 mb-4 font-bold text-2xl uppercase shadow-inner shrink-0">
              {store.name.charAt(0)}
            </div>
            <h2 className="text-xl font-bold dark:text-slate-200 leading-tight">{store.name}</h2>
            <span className="mt-2 px-3 py-1 text-xs font-semibold rounded-full bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300 border border-brand-200/25">
              {store.category}
            </span>
            <span className="mt-2 text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded uppercase">
              {store.status}
            </span>
          </div>

          {/* Details Card */}
          <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-6 glass-card shadow-sm md:col-span-2 space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-850 pb-3">
              <h3 className="text-lg font-bold dark:text-slate-200">Store Profile Details</h3>
              <button
                onClick={() => setEditMode(true)}
                className="py-1.5 px-4 rounded-xl border border-gray-200 dark:border-slate-850 text-gray-500 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-200 flex items-center gap-1 text-xs font-semibold cursor-pointer"
              >
                <Edit size={12} /> Edit
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-gray-400 tracking-wide uppercase">About Store</span>
                <p className="text-gray-600 dark:text-slate-350 leading-relaxed">
                  {store.description || 'No description provided for the store.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex gap-2.5 items-center">
                  <span className="p-2 rounded-lg bg-gray-50 dark:bg-slate-850 text-gray-400 shrink-0">
                    <Phone size={16} />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-gray-400 uppercase leading-none">Contact</span>
                    <span className="font-semibold text-gray-750 dark:text-slate-300 mt-0.5">{store.contactNumber}</span>
                  </div>
                </div>

                <div className="flex gap-2.5 items-center">
                  <span className="p-2 rounded-lg bg-gray-50 dark:bg-slate-850 text-gray-400 shrink-0">
                    <MapPin size={16} />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-gray-400 uppercase leading-none">Location</span>
                    <span className="font-semibold text-gray-750 dark:text-slate-300 mt-0.5 line-clamp-1">{store.address}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
