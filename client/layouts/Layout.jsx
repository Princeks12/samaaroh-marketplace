import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import Navbar from '../components/Navbar.jsx';
import Sidebar from '../components/Sidebar.jsx';
import { customerService } from '../services/api.js';

const Layout = () => {
  const { user, loading, isAuthenticated } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const location = useLocation();

  const fetchCartCount = async () => {
    if (user && user.role === 'customer') {
      try {
        const res = await customerService.getCart();
        if (res.success && res.data) {
          const totalQty = res.data.items.reduce((sum, item) => sum + item.quantity, 0);
          setCartCount(totalQty);
        }
      } catch (err) {
        console.error('Error fetching cart count in layout:', err);
      }
    }
  };

  useEffect(() => {
    fetchCartCount();
    
    // Add custom event listener so child components can trigger cart count updates
    window.addEventListener('cart-updated', fetchCartCount);
    return () => {
      window.removeEventListener('cart-updated', fetchCartCount);
    };
  }, [user]);

  // Re-fetch cart count on location change
  useEffect(() => {
    fetchCartCount();
  }, [location.pathname]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm font-semibold text-gray-500 dark:text-slate-400">Loading profile portal...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Double check route-guards based on path prefixes
  const path = location.pathname;
  if (path.startsWith('/customer') && user.role !== 'customer') {
    return <Navigate to={user.role === 'vendor' ? '/vendor/dashboard' : '/admin/dashboard'} replace />;
  }
  if (path.startsWith('/vendor') && user.role !== 'vendor') {
    return <Navigate to={user.role === 'customer' ? '/customer/dashboard' : '/admin/dashboard'} replace />;
  }
  if (path.startsWith('/admin') && user.role !== 'admin') {
    return <Navigate to={user.role === 'customer' ? '/customer/dashboard' : '/vendor/dashboard'} replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-slate-950 text-gray-800 dark:text-slate-200 transition-colors duration-200">
      <Navbar onMenuClick={() => setSidebarOpen(true)} cartCount={cartCount} />
      
      <div className="flex-1 flex overflow-hidden">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
