import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api.js';
import { useToast } from '../../components/Toast.jsx';
import { formatCurrency } from '../../utils/helpers.js';
import { Tag, ShieldAlert, Trash2 } from 'lucide-react';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const toast = useToast();

  const fetchProducts = async () => {
    try {
      const res = await adminService.getProducts();
      if (res.success) {
        setProducts(res.data);
      }
    } catch (err) {
      toast.error('Failed to load global products index');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('WARNING: Are you sure you want to delete this product? This action is irreversible.')) return;
    try {
      const res = await adminService.deleteProduct(id);
      if (res.success) {
        toast.success('Inappropriate product removed by administrator');
        fetchProducts();
      }
    } catch (err) {
      toast.error('Failed to moderate/delete product');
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
        <h1 className="text-3xl font-bold font-sans tracking-tight dark:text-slate-100 font-sans tracking-tight">Products Moderation</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 font-sans">Audit active listings across all store vendors, and delete inappropriate products.</p>
      </div>

      {products.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-12 text-center glass-card max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-brand-50 dark:bg-brand-950/20 flex items-center justify-center text-brand-655 mx-auto mb-4 border border-brand-200/20">
            <Tag size={24} />
          </div>
          <h3 className="text-xl font-bold dark:text-slate-200 mb-1 font-sans">No products found</h3>
          <p className="text-sm text-gray-500 dark:text-slate-400">There are currently no products listed by active vendors in the database.</p>
        </div>
      ) : (
        // Tables list
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/60 rounded-3xl overflow-hidden glass-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-150 dark:divide-slate-800/40 text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-850/50">
                <tr>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Product Info</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Vendor Store</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Category</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Price</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Stock Status</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800/30">
                {products.map((product) => {
                  const prodId = product.id || product._id;
                  
                  return (
                    <tr key={prodId} className="hover:bg-slate-50/30 dark:hover:bg-slate-850/10 text-xs">
                      <td className="px-6 py-4 flex gap-3 items-center whitespace-nowrap">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-50 dark:bg-slate-950 border border-gray-100 dark:border-slate-850 shrink-0">
                          <img src={product.productImage} alt={product.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-800 dark:text-slate-200">{product.name}</span>
                          <span className="text-[10px] text-gray-450 dark:text-slate-400 max-w-xs truncate">{product.description || 'No description'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-brand-650 dark:text-brand-400 font-bold">
                        {product.storeId?.name || 'Local Merchant'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-550 dark:text-slate-400 capitalize font-medium">
                        {product.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-extrabold text-gray-800 dark:text-slate-250">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {product.stockQuantity > 0 ? (
                          <span className="text-gray-600 dark:text-slate-350">
                            {product.stockQuantity} items
                          </span>
                        ) : (
                          <span className="font-bold text-rose-500 bg-rose-50 dark:bg-rose-950/20 px-1.5 py-0.5 rounded">Out of stock</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          onClick={() => handleDelete(prodId)}
                          className="py-1.5 px-3.5 border border-rose-250 hover:bg-rose-50 hover:border-rose-400 text-rose-600 font-semibold rounded-lg text-[10px] cursor-pointer transition-colors inline-flex items-center gap-1"
                        >
                          <Trash2 size={12} /> Moderate / Delete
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

export default Products;
