import React, { useState, useEffect } from 'react';
import { vendorService } from '../../services/api.js';
import { useToast } from '../../components/Toast.jsx';
import { formatCurrency } from '../../utils/helpers.js';
import { Plus, Edit, Trash2, Tag, Percent, Image as ImageIcon, Check, X, ShieldAlert } from 'lucide-react';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasStore, setHasStore] = useState(true);

  // Modal forms state
  const [modalOpen, setModalOpen] = useState(false);
  const [editProductId, setEditProductId] = useState(null); // if null -> add mode, else edit mode
  
  // Fields State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('');
  const [productImage, setProductImage] = useState('');
  const [returnEligible, setReturnEligible] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  const toast = useToast();

  const fetchProducts = async () => {
    try {
      // 1. Verify store exists
      const storeRes = await vendorService.getStore();
      if (storeRes.success) {
        setHasStore(storeRes.hasStore);
        if (!storeRes.hasStore) {
          setLoading(false);
          return;
        }
      }

      // 2. Fetch products
      const prodRes = await vendorService.getProducts();
      if (prodRes.success) {
        setProducts(prodRes.data);
      }
    } catch (err) {
      toast.error('Failed to load products list');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openAddModal = () => {
    setEditProductId(null);
    setName('');
    setDescription('');
    setCategory('');
    setPrice('');
    setStockQuantity('');
    setProductImage('');
    setReturnEligible(false);
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    const prodId = product.id || product._id;
    setEditProductId(prodId);
    setName(product.name);
    setDescription(product.description || '');
    setCategory(product.category);
    setPrice(product.price.toString());
    setStockQuantity(product.stockQuantity.toString());
    setProductImage(product.productImage || '');
    setReturnEligible(product.returnEligible === true);
    setModalOpen(true);
  };

  // Convert files to base64 (Cloudinary simulated fallback)
  const handleImageFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check size limit: 5MB for base64 storage
    if (file.size > 5 * 1024 * 1024) {
      return toast.error('Image size should be less than 5MB');
    }

    setUploadLoading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      setProductImage(reader.result);
      setUploadLoading(false);
      toast.success('Image processed successfully!');
    };
    reader.onerror = () => {
      toast.error('Failed to process image file');
      setUploadLoading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await vendorService.deleteProduct(id);
      if (res.success) {
        toast.success('Product deleted successfully');
        fetchProducts();
      }
    } catch (err) {
      toast.error('Failed to delete product');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Required fields check
    if (!name || !category || price === '' || stockQuantity === '') {
      return toast.error('Name, category, price, and stock quantity are required');
    }

    // Positive price check
    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice <= 0) {
      return toast.error('Price must be a positive number greater than 0');
    }

    // Non-negative integer stock check
    const numStock = Number(stockQuantity);
    if (isNaN(numStock) || !Number.isInteger(numStock) || numStock < 0) {
      return toast.error('Stock quantity must be a non-negative integer (e.g. 0, 1, 2)');
    }

    setSubmitLoading(true);
    const productPayload = {
      name,
      description,
      category,
      price: numPrice,
      stockQuantity: numStock,
      productImage,
      returnEligible
    };

    try {
      let res;
      if (editProductId) {
        res = await vendorService.updateProduct(editProductId, productPayload);
      } else {
        res = await vendorService.addProduct(productPayload);
      }

      if (res.success) {
        toast.success(editProductId ? 'Product updated successfully' : 'Product added successfully');
        setModalOpen(false);
        fetchProducts();
      }
    } catch (err) {
      toast.error(err.message || 'Action failed');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!hasStore) {
    return (
      <div className="max-w-md mx-auto text-center bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-12 glass-card shadow-sm mt-10">
        <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-950/20 flex items-center justify-center text-amber-500 mx-auto mb-4 border border-amber-200/20">
          <ShieldAlert size={24} />
        </div>
        <h3 className="text-xl font-bold dark:text-slate-200 mb-1">Create your Store first</h3>
        <p className="text-sm text-gray-500 dark:text-slate-400 mb-6">You need to configure your store profile before you can manage products.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold font-sans tracking-tight dark:text-slate-100">Products Inventory</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">View and update stock levels, prices, description, and return policies for your items.</p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 py-3 px-6 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-2xl shadow-md shadow-brand-600/10 hover:shadow-brand-600/20 transition-all cursor-pointer text-sm self-start sm:self-auto"
        >
          <Plus size={16} /> Add Product
        </button>
      </div>

      {products.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-12 text-center glass-card max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-brand-50 dark:bg-brand-950/20 flex items-center justify-center text-brand-655 mx-auto mb-4 border border-brand-200/20">
            <Tag size={24} />
          </div>
          <h3 className="text-xl font-bold dark:text-slate-200 mb-1">List your first product</h3>
          <p className="text-sm text-gray-500 dark:text-slate-400 mb-6">Click the Add Product button above to insert products into your store catalog.</p>
        </div>
      ) : (
        // Products Table Layout
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/60 rounded-3xl overflow-hidden glass-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-150 dark:divide-slate-800/40 text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-850/50">
                <tr>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Item info</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Category</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Price</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Stock Qty</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400">Return Policy</th>
                  <th className="px-6 py-4 font-bold text-gray-550 dark:text-slate-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800/30">
                {products.map((product) => {
                  const prodId = product.id || product._id;
                  
                  return (
                    <tr key={prodId} className="hover:bg-slate-50/30 dark:hover:bg-slate-850/10">
                      <td className="px-6 py-4 flex gap-3 items-center whitespace-nowrap">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-50 dark:bg-slate-950 border border-gray-100 dark:border-slate-850 shrink-0">
                          <img src={product.productImage} alt={product.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-800 dark:text-slate-200">{product.name}</span>
                          <span className="text-[10px] text-gray-450 dark:text-slate-400 max-w-xs truncate">{product.description || 'No description'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-550 dark:text-slate-400 capitalize">
                        {product.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-bold text-brand-650 dark:text-brand-400">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {product.stockQuantity > 0 ? (
                          <span className="text-xs font-semibold text-gray-700 dark:text-slate-300">
                            {product.stockQuantity} items left
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-rose-500">Out of Stock</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {product.returnEligible ? (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-250/20">
                            <Check size={10} /> Eligible
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 border border-rose-250/20">
                            <X size={10} /> Non-Returnable
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                        <button
                          onClick={() => openEditModal(product)}
                          className="p-2 border border-gray-200 dark:border-slate-800 hover:border-brand-500 text-gray-500 hover:text-brand-600 dark:hover:text-brand-400 rounded-xl transition-all inline-flex items-center justify-center cursor-pointer"
                          title="Edit Product"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(prodId)}
                          className="p-2 border border-rose-100 hover:bg-rose-50 hover:border-rose-300 text-rose-550 rounded-xl transition-all inline-flex items-center justify-center cursor-pointer"
                          title="Delete Product"
                        >
                          <Trash2 size={14} />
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

      {/* Forms Overlay Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-850 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-slate-800/40">
              <h3 className="text-lg font-bold dark:text-slate-205">
                {editProductId ? 'Modify Product Catalog' : 'Add New Product'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-slate-350">Product Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Wireless Mouse"
                    className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-200/80 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-850 dark:border-slate-700/60 dark:text-slate-200 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-slate-350">Category</label>
                  <select
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 block w-full px-2.5 py-2 bg-gray-50 border border-gray-200/80 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-850 dark:border-slate-700/60 dark:text-slate-200 transition-colors cursor-pointer"
                  >
                    <option value="">Select Category</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Groceries">Groceries</option>
                    <option value="Clothing & Fashion">Clothing & Fashion</option>
                    <option value="Books & Stationery">Books & Stationery</option>
                    <option value="Home & Kitchen">Home & Kitchen</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-350">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide brief product descriptions and specifications..."
                  className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-200/80 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-850 dark:border-slate-700/60 dark:text-slate-200 transition-colors resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-slate-350">Price (INR)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="999"
                    className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-200/80 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-850 dark:border-slate-700/60 dark:text-slate-200 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-slate-350">Stock Quantity</label>
                  <input
                    type="number"
                    required
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(e.target.value)}
                    placeholder="50"
                    className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-200/80 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-850 dark:border-slate-700/60 dark:text-slate-200 transition-colors"
                  />
                </div>
              </div>

              {/* Cloudinary Simulation Selector */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-350 mb-1">Product Image</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-gray-50 dark:bg-slate-850/50 rounded-xl">
                  {/* File Selector */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tight">Upload Local File</span>
                    <label className="py-2.5 px-3 rounded-lg border border-dashed border-gray-300 hover:border-brand-500 bg-white hover:bg-brand-50/10 text-gray-500 text-xs flex items-center justify-center gap-1.5 cursor-pointer dark:bg-slate-900 dark:border-slate-800">
                      <ImageIcon size={14} /> Select File
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Text Input (Optional URL) */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tight">Or Image Web Link</span>
                    <input
                      type="url"
                      value={productImage}
                      onChange={(e) => setProductImage(e.target.value)}
                      placeholder="https://example.com/image.jpg"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none dark:bg-slate-900 dark:border-slate-800"
                    />
                  </div>
                </div>
                
                {/* Upload Status / Image Preview */}
                {uploadLoading && <p className="text-[9px] text-gray-400 mt-1 animate-pulse">Processing image...</p>}
                {productImage && !uploadLoading && (
                  <div className="mt-2 flex gap-2 items-center">
                    <div className="w-10 h-10 rounded border border-gray-200 dark:border-slate-800 overflow-hidden bg-slate-100 shrink-0">
                      <img src={productImage} alt="preview" className="w-full h-full object-cover" />
                    </div>
                    <span className="text-[9px] text-gray-450 dark:text-slate-400 truncate max-w-xs">Selected Image Loaded</span>
                  </div>
                )}
              </div>

              {/* Return Policy Selection */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  id="returnPolicy"
                  type="checkbox"
                  checked={returnEligible}
                  onChange={(e) => setReturnEligible(e.target.checked)}
                  className="rounded border-gray-300 text-brand-650 focus:ring-brand-500 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="returnPolicy" className="text-xs font-semibold text-gray-700 dark:text-slate-350 cursor-pointer select-none">
                  Return Eligible (Yes / No)
                </label>
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-100 dark:border-slate-800/40">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2.5 border border-gray-250 dark:border-slate-800 text-gray-600 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-gray-100 dark:hover:bg-slate-850 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitLoading || uploadLoading}
                  className="flex-[2] py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-brand-600/10 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {submitLoading ? 'Saving Product...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
