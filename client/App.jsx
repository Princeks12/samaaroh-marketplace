import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth.jsx';
import { ThemeProvider } from './hooks/useTheme.jsx';
import { ToastProvider } from './components/Toast.jsx';

// Common Layout & Pages
import Layout from './layouts/Layout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Profile from './pages/Profile.jsx';

// Customer Pages
import CustomerDashboard from './pages/customer/Dashboard.jsx';
import CustomerCart from './pages/customer/Cart.jsx';
import CustomerOrders from './pages/customer/Orders.jsx';

// Vendor Pages
import VendorDashboard from './pages/vendor/Dashboard.jsx';
import VendorProducts from './pages/vendor/Products.jsx';
import VendorOrders from './pages/vendor/Orders.jsx';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminVendors from './pages/admin/Vendors.jsx';
import AdminStores from './pages/admin/Stores.jsx';
import AdminProducts from './pages/admin/Products.jsx';
import AdminOrders from './pages/admin/Orders.jsx';

// Home Portal Redirector based on User Role
const HomeRedirector = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  
  switch (user.role) {
    case 'admin':
      return <Navigate to="/admin/dashboard" replace />;
    case 'vendor':
      return <Navigate to="/vendor/dashboard" replace />;
    case 'customer':
      return <Navigate to="/customer/dashboard" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

const App = () => {
  return (
    <Router>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Portal Routes */}
              <Route element={<Layout />}>
                <Route path="/" element={<HomeRedirector />} />
                
                {/* Customer Routes */}
                <Route path="/customer/dashboard" element={<CustomerDashboard />} />
                <Route path="/customer/cart" element={<CustomerCart />} />
                <Route path="/customer/orders" element={<CustomerOrders />} />
                <Route path="/customer/profile" element={<Profile />} />

                {/* Vendor Routes */}
                <Route path="/vendor/dashboard" element={<VendorDashboard />} />
                <Route path="/vendor/products" element={<VendorProducts />} />
                <Route path="/vendor/orders" element={<VendorOrders />} />
                <Route path="/vendor/profile" element={<Profile />} />

                {/* Admin Routes */}
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/vendors" element={<AdminVendors />} />
                <Route path="/admin/stores" element={<AdminStores />} />
                <Route path="/admin/products" element={<AdminProducts />} />
                <Route path="/admin/orders" element={<AdminOrders />} />
                <Route path="/admin/profile" element={<Profile />} />
              </Route>

              {/* Fallback Catch-All */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </Router>
  );
};

export default App;
