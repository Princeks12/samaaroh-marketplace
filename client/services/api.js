import axios from 'axios';

// Create Axios Instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add Interceptor to automatically add JWT Token to headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor to handle common errors like 401 Unauthorized
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || 'Something went wrong. Please try again.';
    
    if (error.response?.status === 401) {
      // Clear token and redirect to login if expired or unauthorized
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject({
      message,
      status: error.response?.status,
      data: error.response?.data,
    });
  }
);

// Auth Endpoints
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
};

// Customer Endpoints
export const customerService = {
  getStores: () => api.get('/customer/stores'),
  getProducts: (params) => api.get('/customer/products', { params }),
  getProductById: (id) => api.get(`/customer/products/${id}`),
  getCart: () => api.get('/customer/cart'),
  addToCart: (productId, quantity) => api.post('/customer/cart', { productId, quantity }),
  removeFromCart: (productId) => api.delete(`/customer/cart/${productId}`),
  clearCart: () => api.post('/customer/cart/clear'),
  checkout: (deliveryAddress) => api.post('/customer/checkout', { deliveryAddress }),
  getOrders: () => api.get('/customer/orders'),
};

// Vendor Endpoints
export const vendorService = {
  getStore: () => api.get('/vendor/store'),
  createStore: (storeData) => api.post('/vendor/store', storeData),
  updateStore: (storeData) => api.put('/vendor/store', storeData),
  getProducts: () => api.get('/vendor/products'),
  addProduct: (productData) => api.post('/vendor/products', productData),
  updateProduct: (id, productData) => api.put(`/vendor/products/${id}`, productData),
  deleteProduct: (id) => api.delete(`/vendor/products/${id}`),
  getOrders: () => api.get('/vendor/orders'),
  updateOrderStatus: (id, status) => api.put(`/vendor/orders/${id}`, { status }),
};

// Admin Endpoints
export const adminService = {
  getDashboardStats: () => api.get('/admin/dashboard'),
  getVendors: () => api.get('/admin/vendors'),
  approveVendor: (id, status) => api.put(`/admin/vendors/${id}/approve`, { status }),
  getStores: () => api.get('/admin/stores'),
  toggleStore: (id, status) => api.put(`/admin/stores/${id}/toggle`, { status }),
  getProducts: () => api.get('/admin/products'),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
  getOrders: () => api.get('/admin/orders'),
  getOrderById: (id) => api.get(`/admin/orders/${id}`),
};

export default api;
