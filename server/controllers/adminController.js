import { User, Vendor, Store, Product, Order } from '../models/index.js';

// @desc    Get dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
export const getAdminStats = async (req, res) => {
  try {
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const totalVendors = await Vendor.countDocuments({});
    const totalStores = await Store.countDocuments({});
    const totalProducts = await Product.countDocuments({});
    const allOrders = await Order.find({});
    const totalOrders = allOrders.length;

    // Calculate total revenue
    const totalRevenue = allOrders.reduce((sum, order) => {
      // Only count completed/processing/delivered orders or all orders for simple dashboard
      if (order.orderStatus !== 'rejected' && order.orderStatus !== 'cancelled') {
        return sum + order.totalAmount;
      }
      return sum;
    }, 0);

    // Get order status summary for dashboard chart support
    const statusCounts = {
      pending: 0,
      accepted: 0,
      rejected: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0
    };

    allOrders.forEach(order => {
      if (statusCounts[order.orderStatus] !== undefined) {
        statusCounts[order.orderStatus]++;
      }
    });

    res.status(200).json({
      success: true,
      data: {
        totalCustomers,
        totalVendors,
        totalStores,
        totalProducts,
        totalOrders,
        totalRevenue,
        statusCounts
      }
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({ success: false, message: 'Server error loading admin stats' });
  }
};

// --- VENDOR APPROVAL MODULE ---

// @desc    Get all vendor applications
// @route   GET /api/admin/vendors
// @access  Private (Admin)
export const getVendors = async (req, res) => {
  try {
    const vendors = await Vendor.find({}, { sort: { createdAt: -1 } });
    res.status(200).json({ success: true, count: vendors.length, data: vendors });
  } catch (error) {
    console.error('Get vendors error:', error);
    res.status(500).json({ success: false, message: 'Server error loading vendors list' });
  }
};

// @desc    Approve or reject a vendor application
// @route   PUT /api/admin/vendors/:id/approve
// @access  Private (Admin)
export const approveVendor = async (req, res) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'
    
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected' });
    }

    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    const updatedVendor = await Vendor.findByIdAndUpdate(req.params.id, { status });

    res.status(200).json({
      success: true,
      message: `Vendor application ${status} successfully`,
      data: updatedVendor
    });
  } catch (error) {
    console.error('Approve vendor error:', error);
    res.status(500).json({ success: false, message: 'Server error resolving vendor status' });
  }
};


// --- STORE MANAGEMENT MODULE ---

// @desc    Get all stores
// @route   GET /api/admin/stores
// @access  Private (Admin)
export const getStores = async (req, res) => {
  try {
    const stores = await Store.find({}, { populate: 'vendorId' });
    res.status(200).json({ success: true, count: stores.length, data: stores });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ success: false, message: 'Server error loading stores list' });
  }
};

// @desc    Enable or disable a store
// @route   PUT /api/admin/stores/:id/toggle
// @access  Private (Admin)
export const toggleStore = async (req, res) => {
  try {
    const { status } = req.body; // 'active' or 'disabled'

    if (!['active', 'disabled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be active or disabled' });
    }

    const store = await Store.findById(req.params.id);
    if (!store) {
      return res.status(404).json({ success: false, message: 'Store not found' });
    }

    const updatedStore = await Store.findByIdAndUpdate(req.params.id, { status });

    res.status(200).json({
      success: true,
      message: `Store state toggled to ${status} successfully`,
      data: updatedStore
    });
  } catch (error) {
    console.error('Toggle store error:', error);
    res.status(500).json({ success: false, message: 'Server error toggling store state' });
  }
};


// --- PRODUCT MODERATION MODULE ---

// @desc    Get all products
// @route   GET /api/admin/products
// @access  Private (Admin)
export const getAdminProducts = async (req, res) => {
  try {
    const products = await Product.find({}, { populate: 'storeId' });
    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (error) {
    console.error('Get admin products error:', error);
    res.status(500).json({ success: false, message: 'Server error loading products list' });
  }
};

// @desc    Delete inappropriate product
// @route   DELETE /api/admin/products/:id
// @access  Private (Admin)
export const deleteInappropriateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: 'Inappropriate product deleted by administrator' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting product' });
  }
};


// --- ORDER MANAGEMENT MODULE ---

// @desc    Get all orders
// @route   GET /api/admin/orders
// @access  Private (Admin)
export const getAdminOrders = async (req, res) => {
  try {
    const orders = await Order.find({}, { sort: { createdAt: -1 } });
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    console.error('Get admin orders error:', error);
    res.status(500).json({ success: false, message: 'Server error loading orders list' });
  }
};

// @desc    Get specific order details
// @route   GET /api/admin/orders/:id
// @access  Private (Admin)
export const getAdminOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Populate customer details
    const customer = await User.findById(order.customerId.toString());
    const orderObj = order.toObject ? order.toObject() : order;
    const responseData = {
      ...orderObj,
      customer: customer ? { name: customer.name, email: customer.email, phone: customer.phone } : null
    };

    res.status(200).json({ success: true, data: responseData });
  } catch (error) {
    console.error('Get order by ID error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching order details' });
  }
};
