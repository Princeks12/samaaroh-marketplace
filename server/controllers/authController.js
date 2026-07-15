import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Vendor } from '../models/index.js';

const generateToken = (id, email, role) => {
  return jwt.sign(
    { id, email, role },
    process.env.JWT_SECRET || 'samaaroh_technologies_secret_key_2026',
    { expiresIn: '7d' }
  );
};

// @desc    Register User or Vendor
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res) => {
  try {
    const { name, email, password, role, phone, address } = req.body;

    // Check if user already exists in either collection
    const userExists = await User.findOne({ email });
    const vendorExists = await Vendor.findOne({ email });

    if (userExists || vendorExists) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    if (role === 'vendor') {
      // Vendors need admin approval
      const vendor = await Vendor.create({
        name,
        email,
        password: hashedPassword,
        phone,
        address,
        status: 'pending' // pending approval by admin
      });

      return res.status(201).json({
        success: true,
        message: 'Vendor registration submitted successfully. Awaiting administrator approval.',
        data: {
          id: vendor.id || vendor._id,
          name: vendor.name,
          email: vendor.email,
          role: 'vendor',
          status: vendor.status
        }
      });
    } else {
      // Customer registration
      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        phone,
        address,
        role: 'customer'
      });

      const token = generateToken(user.id || user._id, user.email, 'customer');

      return res.status(201).json({
        success: true,
        message: 'Registration successful',
        token,
        data: {
          id: user.id || user._id,
          name: user.name,
          email: user.email,
          role: 'customer'
        }
      });
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

// @desc    Login User, Vendor, or Admin
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check in users (customer / admin)
    let matchedUser = await User.findOne({ email });
    let role = 'customer';

    if (matchedUser) {
      role = matchedUser.role; // can be customer or admin
    } else {
      // Check in vendors
      matchedUser = await Vendor.findOne({ email });
      if (matchedUser) {
        role = 'vendor';

        // Check if approved
        if (matchedUser.status === 'pending') {
          return res.status(403).json({
            success: false,
            message: 'Your vendor account is pending approval by the administrator.'
          });
        } else if (matchedUser.status === 'rejected') {
          return res.status(403).json({
            success: false,
            message: 'Your vendor account application was rejected.'
          });
        }
      }
    }

    if (!matchedUser) {
      return res.status(400).json({ success: false, message: 'Invalid email or password' });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, matchedUser.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(matchedUser.id || matchedUser._id, matchedUser.email, role);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      data: {
        id: matchedUser.id || matchedUser._id,
        name: matchedUser.name,
        email: matchedUser.email,
        role,
        phone: matchedUser.phone,
        address: matchedUser.address
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getProfile = async (req, res) => {
  try {
    const { id, role } = req.user;
    let profile;

    if (role === 'vendor') {
      profile = await Vendor.findById(id);
    } else {
      profile = await User.findById(id);
    }

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    // Do not return password
    const profileData = {
      id: profile.id || profile._id,
      name: profile.name,
      email: profile.email,
      role: profile.role || role,
      phone: profile.phone || '',
      address: profile.address || '',
      status: profile.status || undefined
    };

    res.status(200).json({ success: true, data: profileData });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching profile' });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    const { id, role } = req.user;
    const { name, phone, address, password } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (address) updateData.address = address;

    if (password) {
      // Validate password strength again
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
      
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    let updatedProfile;
    if (role === 'vendor') {
      updatedProfile = await Vendor.findByIdAndUpdate(id, updateData);
    } else {
      updatedProfile = await User.findByIdAndUpdate(id, updateData);
    }

    if (!updatedProfile) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    // Fetch updated to return
    let latest;
    if (role === 'vendor') {
      latest = await Vendor.findById(id);
    } else {
      latest = await User.findById(id);
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: latest.id || latest._id,
        name: latest.name,
        email: latest.email,
        role: latest.role || role,
        phone: latest.phone || '',
        address: latest.address || ''
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Server error updating profile' });
  }
};
