import { Store, Product, Cart, Order, Vendor } from '../models/index.js';

// @desc    Get active stores
// @route   GET /api/customer/stores
// @access  Private (Customer)
export const getActiveStores = async (req, res) => {
  try {
    // A store is active and its vendor must be approved.
    // In Mongoose, we'd do store query, but we can do it in our wrapper easily.
    const allStores = await Store.find({ status: 'active' });
    
    // Filter out stores where the vendor is not approved
    const activeStores = [];
    for (let store of allStores) {
      const vendorId = store.vendorId?._id?.toString() || store.vendorId?.toString() || '';
      const vendor = await Vendor.findById(vendorId.toString());
      if (vendor && vendor.status === 'approved') {
        activeStores.push(store);
      }
    }

    res.status(200).json({ success: true, count: activeStores.length, data: activeStores });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching stores' });
  }
};

// @desc    Get and filter products
// @route   GET /api/customer/products
// @access  Private (Customer)
export const getProducts = async (req, res) => {
  try {
    const { search, category, sort, page = 1, limit = 10 } = req.query;
    
    // Build filter query
    const filterQuery = {};
    
    if (category) {
      filterQuery.category = category;
    }

    // Get all products initially to perform join/lookup searches
    const allProducts = await Product.find(filterQuery, { populate: 'storeId' });
    
    // Client-side/In-memory filtering for Store Name search and Vendor Status check
    let filteredProducts = [];
    for (let prod of allProducts) {
      // 1. Double check store and vendor status
      // In populated or fallback format, storeId could be an object or id
      const storeObj = prod.storeId && typeof prod.storeId === 'object' ? prod.storeId : await Store.findById(prod.storeId?.toString());
      if (!storeObj || storeObj.status !== 'active') continue;

      const vendorId = storeObj.vendorId?._id?.toString() || storeObj.vendorId?.toString() || '';
      const vendor = await Vendor.findById(vendorId.toString());
      if (!vendor || vendor.status !== 'approved') continue;

      // 2. Perform search matches: search by Product Name or Store Name
      if (search) {
        const searchLower = search.toLowerCase();
        const productNameMatches = prod.name.toLowerCase().includes(searchLower);
        const storeNameMatches = storeObj.name.toLowerCase().includes(searchLower);
        if (!productNameMatches && !storeNameMatches) {
          continue;
        }
      }

      filteredProducts.push(prod);
    }

    // 3. Sorting
    if (sort) {
      if (sort === 'priceAsc') {
        filteredProducts.sort((a, b) => a.price - b.price);
      } else if (sort === 'priceDesc') {
        filteredProducts.sort((a, b) => b.price - a.price);
      } else if (sort === 'nameAsc') {
        filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
      } else if (sort === 'nameDesc') {
        filteredProducts.sort((a, b) => b.name.localeCompare(a.name));
      }
    } else {
      // Default: newest first
      filteredProducts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    // 4. Pagination
    const total = filteredProducts.length;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const startIndex = (pageNum - 1) * limitNum;
    const paginatedProducts = filteredProducts.slice(startIndex, startIndex + limitNum);

    res.status(200).json({
      success: true,
      count: paginatedProducts.length,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        limit: limitNum
      },
      data: paginatedProducts
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching products' });
  }
};

// @desc    Get single product details
// @route   GET /api/customer/products/:id
// @access  Private (Customer)
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Populate store details
    const store = await Store.findById(product.storeId.toString());
    const productObj = product.toObject ? product.toObject() : product;
    const responseData = {
      ...productObj,
      store: store ? { name: store.name, address: store.address, contactNumber: store.contactNumber } : null
    };

    res.status(200).json({ success: true, data: responseData });
  } catch (error) {
    console.error('Get product by ID error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching product details' });
  }
};

// @desc    Get customer cart
// @route   GET /api/customer/cart
// @access  Private (Customer)
export const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user.id });
    
    if (!cart) {
      cart = await Cart.create({ userId: req.user.id, items: [] });
    }

    // Populate product details for cart items
    const populatedItems = [];
    let cartTotal = 0;

    for (let item of cart.items) {
      const prodId = item.productId.toString();
      const product = await Product.findById(prodId);
      
      if (product) {
        // Fetch store details to display on cart item
        const store = await Store.findById(product.storeId.toString());
        const itemTotal = product.price * item.quantity;
        cartTotal += itemTotal;

        populatedItems.push({
          productId: prodId,
          name: product.name,
          price: product.price,
          productImage: product.productImage,
          stockQuantity: product.stockQuantity,
          storeName: store ? store.name : 'Unknown Store',
          quantity: item.quantity,
          total: itemTotal
        });
      }
    }

    res.status(200).json({
      success: true,
      data: {
        id: cart.id || cart._id,
        items: populatedItems,
        totalAmount: cartTotal
      }
    });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching cart' });
  }
};

// @desc    Add product or update quantity in cart
// @route   POST /api/customer/cart
// @access  Private (Customer)
export const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || quantity === undefined) {
      return res.status(400).json({ success: false, message: 'Product ID and quantity are required' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check stock
    if (product.stockQuantity < quantity) {
      return res.status(400).json({ 
        success: false, 
        message: `Only ${product.stockQuantity} items left in stock` 
      });
    }

    let cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      cart = await Cart.create({ userId: req.user.id, items: [] });
    }

    const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);

    if (itemIndex > -1) {
      // Item already in cart, update quantity
      if (quantity <= 0) {
        cart.items.splice(itemIndex, 1); // remove if quantity <= 0
      } else {
        cart.items[itemIndex].quantity = quantity;
      }
    } else if (quantity > 0) {
      // Add new item
      cart.items.push({ productId, quantity });
    }

    await Cart.findByIdAndUpdate(cart.id || cart._id, { items: cart.items });

    res.status(200).json({ success: true, message: 'Cart updated successfully' });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ success: false, message: 'Server error updating cart' });
  }
};

// @desc    Remove product from cart
// @route   DELETE /api/customer/cart/:productId
// @access  Private (Customer)
export const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    let cart = await Cart.findOne({ userId: req.user.id });

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    const updatedItems = cart.items.filter(item => item.productId.toString() !== productId);
    await Cart.findByIdAndUpdate(cart.id || cart._id, { items: updatedItems });

    res.status(200).json({ success: true, message: 'Item removed from cart' });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ success: false, message: 'Server error updating cart' });
  }
};

// @desc    Clear cart
// @route   POST /api/customer/cart/clear
// @access  Private (Customer)
export const clearCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user.id });
    if (cart) {
      await Cart.findByIdAndUpdate(cart.id || cart._id, { items: [] });
    }
    res.status(200).json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ success: false, message: 'Server error clearing cart' });
  }
};

// @desc    Place COD checkout order
// @route   POST /api/customer/checkout
// @access  Private (Customer)
export const checkout = async (req, res) => {
  try {
    const { deliveryAddress } = req.body;

    if (!deliveryAddress) {
      return res.status(400).json({ success: false, message: 'Delivery address is required' });
    }

    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Your cart is empty' });
    }

    const orderItems = [];
    let orderTotal = 0;

    // Validate and fetch details for each product
    for (let item of cart.items) {
      const product = await Product.findById(item.productId.toString());
      if (!product) {
        return res.status(404).json({ success: false, message: `Product ${item.productId} not found` });
      }

      if (product.stockQuantity < item.quantity) {
        return res.status(400).json({ 
          success: false, 
          message: `Product ${product.name} is out of stock. Available: ${product.stockQuantity}` 
        });
      }

      orderItems.push({
        productId: product.id || product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        storeId: product.storeId,
        vendorId: product.vendorId
      });

      orderTotal += product.price * item.quantity;

      // Deduct stock quantity
      const newStock = product.stockQuantity - item.quantity;
      await Product.findByIdAndUpdate(product.id || product._id, { stockQuantity: newStock });
    }

    // Create Order
    const order = await Order.create({
      customerId: req.user.id,
      items: orderItems,
      deliveryAddress,
      totalAmount: orderTotal,
      paymentMethod: 'COD',
      orderStatus: 'pending' // Initial status tracking
    });

    // Clear cart after successful checkout
    await Cart.findByIdAndUpdate(cart.id || cart._id, { items: [] });

    res.status(201).json({
      success: true,
      message: 'COD Order placed successfully',
      data: order
    });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ success: false, message: 'Server error during checkout' });
  }
};

// @desc    Get customer order history
// @route   GET /api/customer/orders
// @access  Private (Customer)
export const getOrderHistory = async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.user.id }, { sort: { createdAt: -1 } });
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching order history' });
  }
};
