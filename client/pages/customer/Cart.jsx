import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerService } from '../../services/api.js';
import { useToast } from '../../components/Toast.jsx';
import { formatCurrency } from '../../utils/helpers.js';
import { useAuth } from '../../hooks/useAuth.jsx';
import { ShoppingCart, Plus, Minus, Trash2, MapPin, ShieldAlert, ArrowRight, ArrowLeft } from 'lucide-react';

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // Checkout flow state
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const res = await customerService.getCart();
      if (res.success && res.data) {
        setCartItems(res.data.items);
        setTotalAmount(res.data.totalAmount);
      }
    } catch (err) {
      toast.error('Failed to load cart');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // Pre-fill user's profile address in the delivery address block
  useEffect(() => {
    if (user && user.address) {
      setDeliveryAddress(user.address);
    }
  }, [user, checkoutMode]);

  const updateQuantity = async (productId, currentQty, stockQty, newQty) => {
    if (newQty > stockQty) {
      return toast.warning(`Only ${stockQty} items available in stock`);
    }

    try {
      const res = await customerService.addToCart(productId, newQty);
      if (res.success) {
        // Optimistic UI updates
        fetchCart();
        window.dispatchEvent(new Event('cart-updated'));
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update quantity');
    }
  };

  const handleRemoveItem = async (productId) => {
    try {
      const res = await customerService.removeFromCart(productId);
      if (res.success) {
        toast.success('Item removed from cart');
        fetchCart();
        window.dispatchEvent(new Event('cart-updated'));
      }
    } catch (err) {
      toast.error('Failed to remove item');
    }
  };

  const handleClearCart = async () => {
    try {
      const res = await customerService.clearCart();
      if (res.success) {
        toast.success('Cart cleared');
        setCartItems([]);
        setTotalAmount(0);
        window.dispatchEvent(new Event('cart-updated'));
      }
    } catch (err) {
      toast.error('Failed to clear cart');
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!deliveryAddress) {
      return toast.error('Please enter a delivery address');
    }

    setCheckoutLoading(true);
    try {
      const res = await customerService.checkout(deliveryAddress);
      if (res.success) {
        toast.success('Order placed successfully! Cash on Delivery.');
        window.dispatchEvent(new Event('cart-updated'));
        navigate('/customer/orders');
      }
    } catch (err) {
      toast.error(err.message || 'Checkout failed');
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/60 rounded-3xl p-12 glass-card shadow-sm mt-10">
        <div className="w-16 h-16 rounded-full bg-brand-50 dark:bg-brand-950/20 flex items-center justify-center text-brand-600 mx-auto mb-4 border border-brand-200/20">
          <ShoppingCart size={24} />
        </div>
        <h3 className="text-xl font-bold dark:text-slate-200 mb-1">Your cart is empty</h3>
        <p className="text-sm text-gray-500 dark:text-slate-400 mb-6">Looks like you haven't added any products to your cart yet.</p>
        <button
          onClick={() => navigate('/customer/dashboard')}
          className="inline-flex items-center gap-2 py-3 px-6 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-2xl shadow-md shadow-brand-600/10 hover:shadow-brand-600/20 transition-all cursor-pointer"
        >
          <ArrowLeft size={16} /> Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-3xl font-bold font-sans tracking-tight dark:text-slate-100">
          {checkoutMode ? 'Checkout details' : 'Shopping Cart'}
        </h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">
          {checkoutMode ? 'Review delivery details for Cash on Delivery checkout.' : 'Verify selected items before placing order.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Left column: Cart Items list or Checkout details */}
        <div className="md:col-span-2 space-y-4">
          {!checkoutMode ? (
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/60 rounded-3xl overflow-hidden glass-card shadow-sm divide-y divide-gray-100 dark:divide-slate-800/40">
              {cartItems.map((item) => (
                <div key={item.productId} className="p-4 flex gap-4 items-center">
                  {/* Image */}
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-50 dark:bg-slate-950 shrink-0 border border-gray-100 dark:border-slate-850">
                    <img src={item.productImage} alt={item.name} className="w-full h-full object-cover" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tight block leading-none">{item.storeName}</span>
                    <h3 className="font-bold text-sm text-gray-800 dark:text-slate-200 truncate">{item.name}</h3>
                    <p className="text-xs text-brand-600 dark:text-brand-400 font-extrabold">{formatCurrency(item.price)}</p>
                  </div>

                  {/* Qty adjustments */}
                  <div className="flex items-center gap-2 border border-gray-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-850/45 p-1">
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity, item.stockQuantity, item.quantity - 1)}
                      className="p-1 rounded-lg text-gray-500 hover:bg-gray-200 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="text-xs font-bold text-gray-700 dark:text-slate-250 w-5 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity, item.stockQuantity, item.quantity + 1)}
                      className="p-1 rounded-lg text-gray-500 hover:bg-gray-200 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  {/* Action Delete */}
                  <button
                    onClick={() => handleRemoveItem(item.productId)}
                    className="p-2.5 rounded-xl border border-rose-100/50 hover:bg-rose-50 text-rose-500 dark:border-rose-950/20 dark:hover:bg-rose-950/30 transition-all shrink-0 cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}

              <div className="p-4 flex justify-between bg-slate-50/50 dark:bg-slate-900/30">
                <button
                  onClick={() => navigate('/customer/dashboard')}
                  className="text-xs font-semibold text-brand-650 hover:text-brand-500 dark:text-brand-400 dark:hover:text-brand-300"
                >
                  ← Add more items
                </button>
                <button
                  onClick={handleClearCart}
                  className="text-xs font-semibold text-rose-500 hover:text-rose-600"
                >
                  Clear entire cart
                </button>
              </div>
            </div>
          ) : (
            // Checkout Delivery Form
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/60 rounded-3xl p-6 glass-card shadow-sm space-y-4">
              <h3 className="text-base font-bold dark:text-slate-200 flex items-center gap-2 border-b border-gray-100 dark:border-slate-800 pb-3">
                <MapPin size={18} className="text-brand-600" /> Delivery Details
              </h3>
              
              <form onSubmit={handlePlaceOrder} className="space-y-4">
                <div>
                  <label htmlFor="address" className="block text-sm font-semibold text-gray-700 dark:text-slate-350">
                    Delivery Address
                  </label>
                  <textarea
                    id="address"
                    required
                    rows={4}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Provide detailed address for delivery (house number, block, landmark, pincode)"
                    className="mt-1 block w-full px-4 py-3 bg-gray-50 border border-gray-250/70 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-850 dark:border-slate-700/60 dark:text-slate-200 transition-colors resize-none"
                  />
                </div>

                <div className="flex gap-2 p-3.5 bg-brand-50 dark:bg-brand-950/20 border border-brand-200/25 rounded-2xl text-xs text-brand-850 dark:text-brand-300">
                  <ShieldAlert size={18} className="shrink-0" />
                  <span>
                    <strong>Cash on Delivery (COD) Only:</strong> For Phase 1 release, we support Cash on Delivery only. Please have exact change ready at delivery.
                  </span>
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setCheckoutMode(false)}
                    className="flex-1 py-3 border border-gray-250 dark:border-slate-800 text-gray-600 dark:text-slate-350 rounded-2xl text-sm font-semibold hover:bg-gray-100 dark:hover:bg-slate-855 transition-colors cursor-pointer"
                  >
                    Back to Cart
                  </button>
                  <button
                    type="submit"
                    disabled={checkoutLoading}
                    className="flex-[2] py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-2xl text-sm font-semibold shadow-md shadow-brand-600/10 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {checkoutLoading ? 'Placing Order...' : 'Confirm COD Order'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Right column: Order Total / pricing summary */}
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/60 rounded-3xl p-6 glass-card shadow-sm space-y-4 sticky top-24">
          <h3 className="text-base font-bold dark:text-slate-200 border-b border-gray-100 dark:border-slate-800 pb-3">Order Summary</h3>
          
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-500 dark:text-slate-400">
              <span>Total Items</span>
              <span className="font-semibold text-gray-700 dark:text-slate-250">
                {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            </div>
            
            <div className="flex justify-between text-gray-500 dark:text-slate-400">
              <span>Delivery Charges</span>
              <span className="text-emerald-500 font-bold">FREE</span>
            </div>

            <div className="flex justify-between text-gray-550 dark:text-slate-400">
              <span>Payment Type</span>
              <span className="font-semibold bg-gray-100 dark:bg-slate-850 px-2 py-0.5 rounded text-[10px] uppercase text-gray-600 dark:text-slate-300">COD</span>
            </div>

            <div className="border-t border-gray-100 dark:border-slate-800 pt-3 flex justify-between items-baseline">
              <span className="font-bold text-gray-800 dark:text-slate-200">Total Amount</span>
              <span className="text-xl font-extrabold text-brand-600 dark:text-brand-400">
                {formatCurrency(totalAmount)}
              </span>
            </div>
          </div>

          {!checkoutMode && (
            <button
              onClick={() => setCheckoutMode(true)}
              className="w-full py-3.5 bg-brand-600 hover:bg-brand-500 text-white rounded-2xl text-sm font-semibold shadow-md shadow-brand-600/10 hover:shadow-brand-600/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-4"
            >
              Checkout Now <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Cart;
