import React, { useState, useEffect } from 'react';
import { customerService } from '../../services/api.js';
import { useToast } from '../../components/Toast.jsx';
import { formatCurrency } from '../../utils/helpers.js';
import { Search, SlidersHorizontal, ShoppingCart, Heart, Eye, ArrowUpDown, ChevronLeft, ChevronRight, X, Info } from 'lucide-react';

const Dashboard = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  // Modal detail view state
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const toast = useToast();

  const fetchFilters = async () => {
    try {
      // In Phase 1, we can fetch active stores list and derive categories from products
      const storeRes = await customerService.getStores();
      if (storeRes.success) {
        setStores(storeRes.data);
      }
    } catch (err) {
      console.error('Error fetching filter lists:', err);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {
        search,
        category,
        sort,
        page,
        limit: 8
      };
      const res = await customerService.getProducts(params);
      if (res.success) {
        setProducts(res.data);
        setTotalPages(res.pagination.pages || 1);
        
        // Populate global category list based on products if categories is empty
        if (categories.length === 0) {
          const uniqueCategories = [...new Set(res.data.map(p => p.category))];
          setCategories(uniqueCategories);
        }
      }
    } catch (err) {
      toast.error('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilters();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [search, category, sort, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  const handleCategorySelect = (cat) => {
    setCategory(cat === category ? '' : cat);
    setPage(1);
  };

  const toggleWishlist = (product) => {
    const prodId = product.id || product._id;
    let updated;
    if (wishlist.includes(prodId)) {
      updated = wishlist.filter(id => id !== prodId);
      toast.info(`${product.name} removed from Wishlist`);
    } else {
      updated = [...wishlist, prodId];
      toast.success(`${product.name} added to Wishlist!`);
    }
    setWishlist(updated);
    localStorage.setItem('wishlist', JSON.stringify(updated));
  };

  const handleAddToCart = async (product) => {
    const prodId = product.id || product._id;
    try {
      const res = await customerService.addToCart(prodId, 1);
      if (res.success) {
        toast.success(`Added ${product.name} to cart!`);
        // Emit cart-updated event to update Navbar cart badge
        window.dispatchEvent(new Event('cart-updated'));
      }
    } catch (err) {
      toast.error(err.message || 'Failed to add item to cart');
    }
  };

  const viewProductDetails = async (product) => {
    const prodId = product.id || product._id;
    setDetailLoading(true);
    setSelectedProduct(product); // set temporary info first
    try {
      const res = await customerService.getProductById(prodId);
      if (res.success) {
        setSelectedProduct(res.data);
      }
    } catch (err) {
      console.error('Error fetching full product details:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-brand-600 to-indigo-600 dark:from-brand-900 dark:to-indigo-950 p-6 md:p-8 text-white shadow-xl shadow-brand-500/10">
        <div className="relative z-10 max-w-2xl space-y-4">
          <h1 className="text-3xl md:text-4xl font-extrabold font-sans tracking-tight">Discover Local Gems</h1>
          <p className="text-sm md:text-base text-brand-100/90 font-medium">Browse products from verified neighborhood stores with instant cash on delivery.</p>
          
          {/* Unified Search Form */}
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1 rounded-2xl overflow-hidden shadow-inner">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                <Search size={18} />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by product name or store name..."
                className="w-full pl-11 pr-4 py-3.5 bg-white text-gray-800 focus:outline-none text-sm dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="py-3 px-6 bg-slate-950 hover:bg-slate-900 text-white text-sm font-semibold rounded-2xl shadow-lg transition-all"
            >
              Search
            </button>
          </form>
        </div>
        {/* Background decorative circles */}
        <div className="absolute right-[-5%] top-[-20%] w-72 h-72 rounded-full bg-white/5 blur-2xl" />
        <div className="absolute right-[15%] bottom-[-30%] w-48 h-48 rounded-full bg-white/5 blur-2xl" />
      </div>

      {/* Filter and sorting section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-200/60 dark:border-slate-800/40 pb-4">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => { setCategory(''); setPage(1); }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
              category === ''
                ? 'bg-brand-600 border-brand-600 text-white'
                : 'bg-white border-gray-200 text-gray-650 hover:bg-gray-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-355'
            }`}
          >
            All Categories
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => handleCategorySelect(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all capitalize ${
                category === cat
                  ? 'bg-brand-600 border-brand-600 text-white'
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between sm:justify-start">
          <span className="text-xs font-semibold text-gray-400 flex items-center gap-1">
            <SlidersHorizontal size={14} /> Sort By:
          </span>
          <div className="relative rounded-xl overflow-hidden border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <select
              value={sort}
              onChange={(e) => { setSort(e.target.value); setPage(1); }}
              className="pl-3 pr-8 py-2 text-xs font-semibold bg-transparent focus:outline-none appearance-none cursor-pointer dark:text-slate-200"
            >
              <option value="">Newest Arrivals</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
              <option value="nameAsc">Name: A to Z</option>
              <option value="nameDesc">Name: Z to A</option>
            </select>
            <span className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none text-gray-400">
              <ArrowUpDown size={12} />
            </span>
          </div>
        </div>
      </div>

      {/* Main product display grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="animate-pulse bg-white dark:bg-slate-900 rounded-3xl border border-gray-150 dark:border-slate-850 p-4 h-80 flex flex-col gap-4">
              <div className="bg-gray-200 dark:bg-slate-800 w-full h-40 rounded-2xl" />
              <div className="h-4 bg-gray-200 dark:bg-slate-800 rounded w-2/3" />
              <div className="h-3 bg-gray-200 dark:bg-slate-800 rounded w-1/2 mt-auto" />
              <div className="h-8 bg-gray-200 dark:bg-slate-800 rounded w-full mt-2" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        // Empty State UI
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/60 rounded-3xl p-12 text-center glass-card max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-brand-50 dark:bg-brand-950/20 flex items-center justify-center text-brand-500 mx-auto mb-4 border border-brand-200/20">
            <Info size={28} />
          </div>
          <h3 className="text-lg font-bold dark:text-slate-200 mb-1">No products found</h3>
          <p className="text-sm text-gray-500 dark:text-slate-400">We couldn't find any products matching your search criteria. Try adjusting filters or searches.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map(product => {
              const prodId = product.id || product._id;
              const isWishlisted = wishlist.includes(prodId);
              
              return (
                <div
                  key={prodId}
                  className="group bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/60 rounded-3xl overflow-hidden glass-card transition-all duration-300 hover:shadow-lg hover:-translate-y-1 flex flex-col h-full relative"
                >
                  {/* Image container */}
                  <div className="relative h-44 overflow-hidden bg-gray-50 dark:bg-slate-950 shrink-0">
                    <img
                      src={product.productImage}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    
                    {/* Floating top bar buttons */}
                    <div className="absolute top-3 inset-x-3 flex justify-between">
                      <span className="px-2.5 py-1 text-[10px] font-bold tracking-wider rounded-lg bg-white/95 dark:bg-slate-900/95 text-gray-700 dark:text-slate-300 shadow-sm capitalize border border-gray-100 dark:border-slate-850">
                        {product.category}
                      </span>
                      <button
                        onClick={() => toggleWishlist(product)}
                        className={`p-2 rounded-lg backdrop-blur-md shadow-sm border transition-colors ${
                          isWishlisted
                            ? 'bg-rose-500 border-rose-500 text-white'
                            : 'bg-white/80 border-gray-200/30 text-gray-500 hover:bg-white hover:text-rose-500 dark:bg-slate-900/80'
                        }`}
                        title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                      >
                        <Heart size={14} fill={isWishlisted ? "currentColor" : "none"} />
                      </button>
                    </div>
                  </div>

                  {/* Body description */}
                  <div className="p-4 flex flex-col flex-1 gap-2">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">
                        {product.storeId?.name || 'Local Store'}
                      </span>
                      <h3 className="font-bold text-sm text-gray-800 dark:text-slate-200 line-clamp-1 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                        {product.name}
                      </h3>
                    </div>
                    
                    <p className="text-xs text-gray-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {product.description || 'No description provided.'}
                    </p>

                    <div className="mt-auto pt-2 flex items-end justify-between border-t border-gray-55/60 dark:border-slate-800/30">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-semibold text-gray-400 leading-none">Price</span>
                        <span className="text-base font-extrabold text-brand-600 dark:text-brand-400">
                          {formatCurrency(product.price)}
                        </span>
                      </div>
                      
                      {product.stockQuantity > 0 ? (
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400 px-2 py-0.5 rounded">
                          In Stock ({product.stockQuantity})
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-rose-500 bg-rose-50 dark:bg-rose-950/20 px-2 py-0.5 rounded">
                          Out of Stock
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions overlay / bottom links */}
                  <div className="px-4 pb-4 pt-1 grid grid-cols-3 gap-2 shrink-0">
                    <button
                      onClick={() => viewProductDetails(product)}
                      className="py-2.5 px-3 rounded-xl border border-gray-250 dark:border-slate-800 text-gray-500 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-250 bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-850/40 dark:hover:bg-slate-850 flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-xs font-semibold"
                    >
                      <Eye size={14} /> Detail
                    </button>
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stockQuantity <= 0}
                      className="col-span-2 py-2.5 px-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-brand-600/10 hover:shadow-brand-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ShoppingCart size={14} /> Add to Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 pt-6 border-t border-gray-200/50 dark:border-slate-800/40">
              <button
                onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                disabled={page === 1}
                className="p-2.5 rounded-xl border border-gray-200 dark:border-slate-800 hover:bg-gray-150 dark:hover:bg-slate-850 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs font-bold text-gray-500 dark:text-slate-400">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
                disabled={page === totalPages}
                className="p-2.5 rounded-xl border border-gray-200 dark:border-slate-800 hover:bg-gray-150 dark:hover:bg-slate-850 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl relative flex flex-col md:flex-row h-[90vh] md:h-auto max-h-[90vh]">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-xl bg-white/95 dark:bg-slate-900 shadow-md text-gray-500 hover:text-gray-700 dark:hover:text-slate-200 border border-gray-150/40 dark:border-slate-800 transition-colors"
            >
              <X size={16} />
            </button>

            {/* Left/Top: Image cover */}
            <div className="w-full md:w-1/2 h-56 md:h-auto min-h-[220px] bg-slate-100 dark:bg-slate-950 relative">
              <img
                src={selectedProduct.productImage}
                alt={selectedProduct.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Right/Bottom: Description form */}
            <div className="w-full md:w-1/2 p-6 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                <div>
                  <span className="px-2 py-0.5 text-[9px] font-bold rounded bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300 capitalize">
                    {selectedProduct.category}
                  </span>
                  <h2 className="text-xl font-bold dark:text-slate-200 mt-1 leading-tight">{selectedProduct.name}</h2>
                  {selectedProduct.store && (
                    <p className="text-[11px] font-bold text-brand-600 dark:text-brand-400 mt-0.5">
                      Store: {selectedProduct.store.name}
                    </p>
                  )}
                </div>

                <div className="border-t border-b border-gray-100 dark:border-slate-800 py-3 space-y-2">
                  <p className="text-xs text-gray-500 dark:text-slate-400 leading-relaxed">
                    {selectedProduct.description || 'No detailed product description available.'}
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-400 font-medium pt-1">
                    <span>Return Eligible: <strong className={selectedProduct.returnEligible ? 'text-emerald-500' : 'text-rose-500'}>{selectedProduct.returnEligible ? 'Yes' : 'No'}</strong></span>
                    <span>Stock Left: <strong>{selectedProduct.stockQuantity} items</strong></span>
                  </div>
                </div>

                {selectedProduct.store && (
                  <div className="p-3 bg-gray-50 dark:bg-slate-850/50 rounded-2xl text-[10px] space-y-1">
                    <p className="font-semibold text-gray-600 dark:text-slate-300">Seller Details</p>
                    <p>Address: {selectedProduct.store.address}</p>
                    <p>Phone: {selectedProduct.store.contactNumber}</p>
                  </div>
                )}
              </div>

              <div className="pt-6 flex items-center justify-between border-t border-gray-100 dark:border-slate-850">
                <div className="flex flex-col">
                  <span className="text-[10px] font-semibold text-gray-400">Total Price</span>
                  <span className="text-xl font-extrabold text-brand-600 dark:text-brand-400">
                    {formatCurrency(selectedProduct.price)}
                  </span>
                </div>

                <button
                  onClick={() => { handleAddToCart(selectedProduct); setSelectedProduct(null); }}
                  disabled={selectedProduct.stockQuantity <= 0}
                  className="py-3 px-6 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md shadow-brand-600/10 transition-all disabled:opacity-50 cursor-pointer"
                >
                  <ShoppingCart size={15} /> Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
