import { Store, Product, Order, Vendor } from '../models/index.js';

// --- STORE MANAGEMENT ---

// @desc    Get vendor store details
// @route   GET /api/vendor/store
// @access  Private (Vendor)
export const getVendorStore = async (req, res) => {
  try {
    const store = await Store.findOne({ vendorId: req.user.id });
    if (!store) {
      return res.status(200).json({ success: true, hasStore: false, data: null });
    }
    res.status(200).json({ success: true, hasStore: true, data: store });
  } catch (error) {
    console.error('Get vendor store error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching store profile' });
  }
};

// @desc    Create vendor store
// @route   POST /api/vendor/store
// @access  Private (Vendor)
export const createVendorStore = async (req, res) => {
  try {
    // 1. Verify if vendor is approved
    const vendor = await Vendor.findById(req.user.id);
    if (!vendor || vendor.status !== 'approved') {
      return res.status(403).json({ 
        success: false, 
        message: 'Your vendor account is not approved yet. Cannot create a store.' 
      });
    }

    // 2. Check if store already exists
    const storeExists = await Store.findOne({ vendorId: req.user.id });
    if (storeExists) {
      return res.status(400).json({ success: false, message: 'You already have an active store' });
    }

    const { name, description, address, category, contactNumber } = req.body;

    const store = await Store.create({
      vendorId: req.user.id,
      name,
      description,
      address,
      category,
      contactNumber,
      status: 'active'
    });

    res.status(201).json({
      success: true,
      message: 'Store created successfully',
      data: store
    });
  } catch (error) {
    console.error('Create store error:', error);
    res.status(500).json({ success: false, message: 'Server error creating store' });
  }
};

// @desc    Edit vendor store details
// @route   PUT /api/vendor/store
// @access  Private (Vendor)
export const editVendorStore = async (req, res) => {
  try {
    const store = await Store.findOne({ vendorId: req.user.id });
    if (!store) {
      return res.status(404).json({ success: false, message: 'Store not found' });
    }

    const { name, description, address, category, contactNumber } = req.body;

    const updatedStore = await Store.findByIdAndUpdate(store.id || store._id, {
      name: name || store.name,
      description: description !== undefined ? description : store.description,
      address: address || store.address,
      category: category || store.category,
      contactNumber: contactNumber || store.contactNumber
    });

    res.status(200).json({
      success: true,
      message: 'Store updated successfully',
      data: updatedStore
    });
  } catch (error) {
    console.error('Update store error:', error);
    res.status(500).json({ success: false, message: 'Server error updating store' });
  }
};


// --- PRODUCT MANAGEMENT ---

// @desc    Get vendor's products
// @route   GET /api/vendor/products
// @access  Private (Vendor)
export const getVendorProducts = async (req, res) => {
  try {
    const products = await Product.find({ vendorId: req.user.id });
    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (error) {
    console.error('Get vendor products error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching products' });
  }
};

// @desc    Add product to vendor store
// @route   POST /api/vendor/products
// @access  Private (Vendor)
export const addProduct = async (req, res) => {
  try {
    const store = await Store.findOne({ vendorId: req.user.id });
    if (!store) {
      return res.status(400).json({ success: false, message: 'Please create a store profile first' });
    }

    const { name, description, category, price, stockQuantity, productImage, returnEligible } = req.body;

    // Check if Cloudinary is not used and provide fallback default product image
    const finalProductImage = productImage || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60';

    const product = await Product.create({
      storeId: store.id || store._id,
      vendorId: req.user.id,
      name,
      description,
      category,
      price: Number(price),
      stockQuantity: Number(stockQuantity),
      productImage: finalProductImage,
      returnEligible: returnEligible === true || returnEligible === 'true'
    });

    res.status(201).json({
      success: true,
      message: 'Product added successfully',
      data: product
    });
  } catch (error) {
    console.error('Add product error:', error);
    res.status(500).json({ success: false, message: 'Server error adding product' });
  }
};

// @desc    Edit product in vendor store
// @route   PUT /api/vendor/products/:id
// @access  Private (Vendor)
export const editProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Verify ownership
    if (product.vendorId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied: not your product' });
    }

    const { name, description, category, price, stockQuantity, productImage, returnEligible } = req.body;

    const updatedData = {
      name: name || product.name,
      description: description !== undefined ? description : product.description,
      category: category || product.category,
      price: price !== undefined ? Number(price) : product.price,
      stockQuantity: stockQuantity !== undefined ? Number(stockQuantity) : product.stockQuantity,
      productImage: productImage || product.productImage,
      returnEligible: returnEligible !== undefined ? (returnEligible === true || returnEligible === 'true') : product.returnEligible
    };

    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, updatedData);

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct
    });
  } catch (error) {
    console.error('Edit product error:', error);
    res.status(500).json({ success: false, message: 'Server error updating product' });
  }
};

// @desc    Delete product from vendor store
// @route   DELETE /api/vendor/products/:id
// @access  Private (Vendor)
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Verify ownership
    if (product.vendorId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied: not your product' });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting product' });
  }
};


// --- ORDER MANAGEMENT ---

// @desc    Get orders for vendor's store
// @route   GET /api/vendor/orders
// @access  Private (Vendor)
export const getVendorOrders = async (req, res) => {
  try {
    const allOrders = await Order.find({}, { sort: { createdAt: -1 } });

    // Filter orders that have items belonging to this vendor
    const vendorOrders = [];
    for (let order of allOrders) {
      const orderData = order._doc || order;
      const vendorItems = orderData.items.filter(item => item.vendorId.toString() === req.user.id);
      
      if (vendorItems.length > 0) {
        // Calculate vendor-specific order total
        const vendorSubtotal = vendorItems.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
        
        vendorOrders.push({
          id: orderData.id || orderData._id,
          customerId: orderData.customerId,
          items: vendorItems, // show only this vendor's items to this vendor
          deliveryAddress: orderData.deliveryAddress,
          totalAmount: orderData.totalAmount,
          vendorSubtotal, // amount belonging to this vendor
          orderStatus: orderData.orderStatus,
          paymentMethod: orderData.paymentMethod,
          createdAt: orderData.createdAt
        });
      }
    }

    res.status(200).json({ success: true, count: vendorOrders.length, data: vendorOrders });
  } catch (error) {
    console.error('Get vendor orders error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching orders' });
  }
};

// @desc    Update order status (Accept, Reject, Transition status)
// @route   PUT /api/vendor/orders/:id
// @access  Private (Vendor)
export const updateVendorOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const validStatuses = ['accepted', 'rejected', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid order status transition' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Verify if order contains items belonging to this vendor
    const orderData = order._doc || order;
    const hasVendorItems = orderData.items.some(item => item.vendorId.toString() === req.user.id);
    if (!hasVendorItems) {
      return res.status(403).json({ success: false, message: 'Access denied: order does not belong to your store' });
    }

    // Update status
    const updatedOrder = await Order.findByIdAndUpdate(req.params.id, { orderStatus: status });

    res.status(200).json({
      success: true,
      message: `Order status updated to '${status}' successfully`,
      data: updatedOrder
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ success: false, message: 'Server error updating order status' });
  }
};
