import mongoose from 'mongoose';
import { dbConfig, getRepo } from '../config/db.js';

// --- MONGOOSE SCHEMAS ---

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  phone: { type: String },
  address: { type: String },
  createdAt: { type: Date, default: Date.now }
});

const vendorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'vendor' },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  phone: { type: String },
  address: { type: String },
  createdAt: { type: Date, default: Date.now }
});

const storeSchema = new mongoose.Schema({
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
  name: { type: String, required: true },
  description: { type: String },
  address: { type: String, required: true },
  category: { type: String, required: true },
  contactNumber: { type: String, required: true },
  status: { type: String, enum: ['active', 'disabled'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
});

const productSchema = new mongoose.Schema({
  storeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
  name: { type: String, required: true },
  description: { type: String },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  stockQuantity: { type: Number, required: true },
  productImage: { type: String },
  returnEligible: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }
});

const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
      quantity: { type: Number, required: true, default: 1 }
    }
  ]
});

const orderSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
      name: { type: String, required: true },
      price: { type: Number, required: true },
      quantity: { type: Number, required: true },
      storeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
      vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true }
    }
  ],
  deliveryAddress: { type: String, required: true },
  totalAmount: { type: Number, required: true },
  paymentMethod: { type: String, default: 'COD' },
  orderStatus: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  createdAt: { type: Date, default: Date.now }
});

// Compile models dynamically (prevents overwrite issues in testing envs)
const UserModel = mongoose.models.User || mongoose.model('User', userSchema);
const VendorModel = mongoose.models.Vendor || mongoose.model('Vendor', vendorSchema);
const StoreModel = mongoose.models.Store || mongoose.model('Store', storeSchema);
const ProductModel = mongoose.models.Product || mongoose.model('Product', productSchema);
const CategoryModel = mongoose.models.Category || mongoose.model('Category', categorySchema);
const CartModel = mongoose.models.Cart || mongoose.model('Cart', cartSchema);
const OrderModel = mongoose.models.Order || mongoose.model('Order', orderSchema);

// --- UNIFIED REPOSITORY WRAPPER ---

const createRepoWrapper = (mongooseModel, memoryCollectionName) => {
  return {
    find: async (query = {}, options = {}) => {
      if (dbConfig.useMongo) {
        let q = mongooseModel.find(query);
        if (options.sort) q = q.sort(options.sort);
        if (options.populate) q = q.populate(options.populate);
        if (options.skip) q = q.skip(options.skip);
        if (options.limit) q = q.limit(options.limit);
        return await q.exec();
      } else {
        const repo = getRepo(memoryCollectionName);
        let items = await repo.find(query);

        // Sort implementation
        if (options.sort) {
          const keys = Object.keys(options.sort);
          if (keys.length > 0) {
            const key = keys[0];
            const direction = options.sort[key]; // 1 or -1 or 'asc' or 'desc'
            const isDesc = direction === -1 || direction === 'desc';
            items.sort((a, b) => {
              if (a[key] < b[key]) return isDesc ? 1 : -1;
              if (a[key] > b[key]) return isDesc ? -1 : 1;
              return 0;
            });
          }
        }

        // Simple populate simulation
        if (options.populate) {
          const popField = options.populate;
          if (popField === 'storeId') {
            for (let item of items) {
              item.storeId = dbConfig.memoryDb.stores.find(s => s.id === item.storeId) || item.storeId;
            }
          } else if (popField === 'vendorId') {
            for (let item of items) {
              item.vendorId = dbConfig.memoryDb.vendors.find(v => v.id === item.vendorId) || item.vendorId;
            }
          } else if (popField === 'customerId') {
            for (let item of items) {
              item.customerId = dbConfig.memoryDb.users.find(u => u.id === item.customerId) || item.customerId;
            }
          }
        }

        // Pagination simulation
        const skip = options.skip || 0;
        const limit = options.limit || items.length;
        return items.slice(skip, skip + limit);
      }
    },

    findOne: async (query = {}) => {
      if (dbConfig.useMongo) {
        return await mongooseModel.findOne(query).exec();
      } else {
        const repo = getRepo(memoryCollectionName);
        return await repo.findOne(query);
      }
    },

    findById: async (id) => {
      if (dbConfig.useMongo) {
        return await mongooseModel.findById(id).exec();
      } else {
        const repo = getRepo(memoryCollectionName);
        return await repo.findById(id);
      }
    },

    create: async (data) => {
      if (dbConfig.useMongo) {
        const newItem = new mongooseModel(data);
        return await newItem.save();
      } else {
        const repo = getRepo(memoryCollectionName);
        return await repo.create(data);
      }
    },

    findByIdAndUpdate: async (id, updateData) => {
      if (dbConfig.useMongo) {
        return await mongooseModel.findByIdAndUpdate(id, updateData, { new: true }).exec();
      } else {
        const repo = getRepo(memoryCollectionName);
        return await repo.findByIdAndUpdate(id, updateData);
      }
    },

    findByIdAndDelete: async (id) => {
      if (dbConfig.useMongo) {
        return await mongooseModel.findByIdAndDelete(id).exec();
      } else {
        const repo = getRepo(memoryCollectionName);
        return await repo.findByIdAndDelete(id);
      }
    },

    deleteMany: async (query = {}) => {
      if (dbConfig.useMongo) {
        return await mongooseModel.deleteMany(query).exec();
      } else {
        const repo = getRepo(memoryCollectionName);
        return await repo.deleteMany(query);
      }
    },

    countDocuments: async (query = {}) => {
      if (dbConfig.useMongo) {
        return await mongooseModel.countDocuments(query).exec();
      } else {
        const repo = getRepo(memoryCollectionName);
        const list = await repo.find(query);
        return list.length;
      }
    }
  };
};

// Export Unified Repositories
export const User = createRepoWrapper(UserModel, 'users');
export const Vendor = createRepoWrapper(VendorModel, 'vendors');
export const Store = createRepoWrapper(StoreModel, 'stores');
export const Product = createRepoWrapper(ProductModel, 'products');
export const Category = createRepoWrapper(CategoryModel, 'categories');
export const Cart = createRepoWrapper(CartModel, 'carts');
export const Order = createRepoWrapper(OrderModel, 'orders');

// Also export Mongoose Models directly if ever needed for raw operations
export { UserModel, VendorModel, StoreModel, ProductModel, CategoryModel, CartModel, OrderModel };
