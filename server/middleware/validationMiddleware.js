export const validateRegister = (req, res, next) => {
  const { name, email, password, role } = req.body;

  // Required Fields
  if (!name || !email || !password || !role) {
    return res.status(400).json({ success: false, message: 'All fields (name, email, password, role) are required' });
  }

  // Role validation
  if (!['customer', 'vendor'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Role must be either customer or vendor' });
  }

  // Email Format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
  }

  // Password Strength: min 6 chars, at least one letter, one number, and one special character
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
  }
  
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^a-zA-Z0-9]/.test(password);
  
  if (!hasLetter || !hasNumber || !hasSpecial) {
    return res.status(400).json({ 
      success: false, 
      message: 'Password must contain at least one letter, one number, and one special character' 
    });
  }

  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  next();
};

export const validateProduct = (req, res, next) => {
  const { name, price, stockQuantity, category } = req.body;

  if (!name || price === undefined || stockQuantity === undefined || !category) {
    return res.status(400).json({ success: false, message: 'Product name, price, stockQuantity, and category are required' });
  }

  // Product Price validation
  const numPrice = Number(price);
  if (isNaN(numPrice) || numPrice <= 0) {
    return res.status(400).json({ success: false, message: 'Price must be a positive number greater than 0' });
  }

  // Stock Quantity validation
  const numStock = Number(stockQuantity);
  if (isNaN(numStock) || !Number.isInteger(numStock) || numStock < 0) {
    return res.status(400).json({ success: false, message: 'Stock quantity must be a non-negative integer' });
  }

  next();
};

export const validateStore = (req, res, next) => {
  const { name, address, category, contactNumber } = req.body;

  if (!name || !address || !category || !contactNumber) {
    return res.status(400).json({ success: false, message: 'Store name, address, category, and contactNumber are required' });
  }

  next();
};
