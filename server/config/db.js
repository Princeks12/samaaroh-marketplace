import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FALLBACK_DB_DIR = path.join(__dirname, '../data');
const FALLBACK_DB_PATH = path.join(FALLBACK_DB_DIR, 'fallback_db.json');

// Configuration
export const dbConfig = {
  useMongo: false,
  isLoaded: false,
  memoryDb: {
    users: [],
    vendors: [],
    stores: [],
    products: [],
    categories: [
      { id: 'cat-1', name: 'Groceries' },
      { id: 'cat-2', name: 'Electronics' },
      { id: 'cat-3', name: 'Clothing & Fashion' },
      { id: 'cat-4', name: 'Books & Stationery' },
      { id: 'cat-5', name: 'Home & Kitchen' }
    ],
    carts: [],
    orders: []
  }
};

// Seed initial mock data (e.g. Default Admin)
const seedDefaultData = () => {
  // Admin password is 'admin123' hashed with bcrypt or plain text fallback.
  // For fallback, we will do plain text check if bcrypt is too heavy, but we'll use bcrypt.
  // bcrypt hash for 'admin123': $2a$10$eImi/yv649.p4yWpT6067exN19Xh0m.3CgqYv2K50xYVl6T1T6Dpq
  const adminExists = dbConfig.memoryDb.users.some(u => u.email === 'admin@samaaroh.com');
  if (!adminExists) {
    dbConfig.memoryDb.users.push({
      id: 'admin-1',
      name: 'Platform Admin',
      email: 'admin@samaaroh.com',
      // password is 'admin123'
      password: '$2a$10$eImi/yv649.p4yWpT6067exN19Xh0m.3CgqYv2K50xYVl6T1T6Dpq',
      role: 'admin',
      phone: '9999999999',
      address: 'Admin Headquarters, Delhi',
      createdAt: new Date().toISOString()
    });
  } else {
    // Force role to admin if mismatched
    const adminIdx = dbConfig.memoryDb.users.findIndex(u => u.email === 'admin@samaaroh.com');
    if (adminIdx !== -1) {
      dbConfig.memoryDb.users[adminIdx].role = 'admin';
    }
  }

  // Pre-seed an approved vendor: vendor@samaaroh.com / 'vendor123'
  // bcrypt hash for 'vendor123': $2a$10$P2N5zIqVfP2gJ2m1N/1h.uzY8.68fLq75XfS95Y51H.9p6JzUvPZ6
  const vendorExists = dbConfig.memoryDb.vendors.some(v => v.email === 'vendor@samaaroh.com');
  if (!vendorExists) {
    dbConfig.memoryDb.vendors.push({
      id: 'vendor-1',
      name: 'Reliable Electronics Store Owner',
      email: 'vendor@samaaroh.com',
      password: '$2a$10$P2N5zIqVfP2gJ2m1N/1h.uzY8.68fLq75XfS95Y51H.9p6JzUvPZ6',
      role: 'vendor',
      status: 'approved',
      phone: '8888888888',
      address: 'Tech Market, Bangalore',
      createdAt: new Date().toISOString()
    });

    dbConfig.memoryDb.stores.push({
      id: 'store-1',
      vendorId: 'vendor-1',
      name: 'Super Tech World',
      description: 'Your one stop shop for modern electronics, gadgets and smart devices.',
      address: 'Tech Market Street, Block B, Bangalore',
      category: 'Electronics',
      contactNumber: '8888888888',
      status: 'active',
      createdAt: new Date().toISOString()
    });

    dbConfig.memoryDb.products.push({
      id: 'prod-1',
      storeId: 'store-1',
      vendorId: 'vendor-1',
      name: 'Smart Noise-Cancelling Headphones',
      description: 'Premium quality headphones with active noise cancellation and 30-hour battery life.',
      category: 'Electronics',
      price: 2499,
      stockQuantity: 15,
      productImage: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60',
      returnEligible: true,
      createdAt: new Date().toISOString()
    }, {
      id: 'prod-2',
      storeId: 'store-1',
      vendorId: 'vendor-1',
      name: 'Wireless Ergonomic Keyboard',
      description: 'Ultra-thin sleek wireless keyboard designed for extreme typing comfort.',
      category: 'Electronics',
      price: 1299,
      stockQuantity: 25,
      productImage: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60',
      returnEligible: false,
      createdAt: new Date().toISOString()
    });
  }

  // Pre-seed a default customer: customer@samaaroh.com / 'customer123'
  // bcrypt hash for 'customer123': $2a$10$wNnQ6e00YyA2m9s.k8n8hufN.0wK83V1Gj123tX7zYyZ5zWfPZ5
  const customerExists = dbConfig.memoryDb.users.some(u => u.email === 'customer@samaaroh.com');
  if (!customerExists) {
    dbConfig.memoryDb.users.push({
      id: 'cust-1',
      name: 'Regular Customer',
      email: 'customer@samaaroh.com',
      password: '$2a$10$wNnQ6e00YyA2m9s.k8n8hufN.0wK83V1Gj123tX7zYyZ5zWfPZ5',
      role: 'customer',
      phone: '7777777777',
      address: 'Prestige Apartments, Block 4, Mumbai',
      createdAt: new Date().toISOString()
    });
  }
};

// Seed MongoDB collections directly (using low-level driver to prevent circular imports)
const seedMongoDB = async () => {
  try {
    const usersCol = mongoose.connection.collection('users');
    const vendorsCol = mongoose.connection.collection('vendors');
    const storesCol = mongoose.connection.collection('stores');
    const productsCol = mongoose.connection.collection('products');
    const categoriesCol = mongoose.connection.collection('categories');

    // 1. Seed global categories list
    const categoriesCount = await categoriesCol.countDocuments();
    if (categoriesCount === 0) {
      await categoriesCol.insertMany([
        { name: 'Groceries' },
        { name: 'Electronics' },
        { name: 'Clothing & Fashion' },
        { name: 'Books & Stationery' },
        { name: 'Home & Kitchen' }
      ]);
      console.log('Seeded global categories list in MongoDB successfully.');
    }

    // 2. Seed Admin
    const adminExists = await usersCol.findOne({ email: 'admin@samaaroh.com' });
    if (!adminExists) {
      await usersCol.insertOne({
        name: 'Platform Admin',
        email: 'admin@samaaroh.com',
        // password is 'admin123'
        password: '$2a$10$eImi/yv649.p4yWpT6067exN19Xh0m.3CgqYv2K50xYVl6T1T6Dpq',
        role: 'admin',
        phone: '9999999999',
        address: 'Admin Headquarters, Delhi',
        createdAt: new Date()
      });
      console.log('Seeded default Admin account in MongoDB.');
    } else if (adminExists.role !== 'admin') {
      // Force admin role to clear out customer-registered states
      await usersCol.updateOne({ _id: adminExists._id }, { $set: { role: 'admin' } });
      console.log('Asserted and updated role to "admin" for existing admin@samaaroh.com account.');
    }

    // 3. Seed Customer
    const customerExists = await usersCol.findOne({ email: 'customer@samaaroh.com' });
    if (!customerExists) {
      await usersCol.insertOne({
        name: 'Regular Customer',
        email: 'customer@samaaroh.com',
        password: '$2a$10$wNnQ6e00YyA2m9s.k8n8hufN.0wK83V1Gj123tX7zYyZ5zWfPZ5', // customer123
        role: 'customer',
        phone: '7777777777',
        address: 'Prestige Apartments, Block 4, Mumbai',
        createdAt: new Date()
      });
      console.log('Seeded default Customer in MongoDB.');
    }

    // 4. Seed Vendor
    const vendorExists = await vendorsCol.findOne({ email: 'vendor@samaaroh.com' });
    let vendorId;
    if (!vendorExists) {
      const vendorResult = await vendorsCol.insertOne({
        name: 'Reliable Electronics Store Owner',
        email: 'vendor@samaaroh.com',
        password: '$2a$10$P2N5zIqVfP2gJ2m1N/1h.uzY8.68fLq75XfS95Y51H.9p6JzUvPZ6', // vendor123
        role: 'vendor',
        status: 'approved',
        phone: '8888888888',
        address: 'Tech Market, Bangalore',
        createdAt: new Date()
      });
      vendorId = vendorResult.insertedId;
      console.log('Seeded default Vendor account in MongoDB.');
    } else {
      vendorId = vendorExists._id;
    }

    // 5. Seed Store
    const storeExists = await storesCol.findOne({ vendorId: vendorId });
    let storeId;
    if (!storeExists && vendorId) {
      const storeResult = await storesCol.insertOne({
        vendorId: vendorId,
        name: 'Super Tech World',
        description: 'Your one stop shop for modern electronics, gadgets and smart devices.',
        address: 'Tech Market Street, Block B, Bangalore',
        category: 'Electronics',
        contactNumber: '8888888888',
        status: 'active',
        createdAt: new Date()
      });
      storeId = storeResult.insertedId;
      console.log('Seeded default Store in MongoDB.');
    } else if (storeExists) {
      storeId = storeExists._id;
    }

    // 6. Seed Products
    if (storeId && vendorId) {
      const productsCount = await productsCol.countDocuments({ storeId: storeId });
      if (productsCount === 0) {
        await productsCol.insertMany([
          {
            storeId: storeId,
            vendorId: vendorId,
            name: 'Smart Noise-Cancelling Headphones',
            description: 'Premium quality headphones with active noise cancellation and 30-hour battery life.',
            category: 'Electronics',
            price: 2499,
            stockQuantity: 15,
            productImage: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60',
            returnEligible: true,
            createdAt: new Date()
          },
          {
            storeId: storeId,
            vendorId: vendorId,
            name: 'Wireless Ergonomic Keyboard',
            description: 'Ultra-thin sleek wireless keyboard designed for extreme typing comfort.',
            category: 'Electronics',
            price: 1299,
            stockQuantity: 25,
            productImage: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60',
            returnEligible: false,
            createdAt: new Date()
          }
        ]);
        console.log('Seeded default Store Products in MongoDB successfully.');
      }
    }
  } catch (error) {
    console.error('Error during MongoDB seeding process:', error);
  }
};

// Load data from JSON fallback
export const loadFallbackDb = () => {
  try {
    if (!fs.existsSync(FALLBACK_DB_DIR)) {
      fs.mkdirSync(FALLBACK_DB_DIR, { recursive: true });
    }
    if (fs.existsSync(FALLBACK_DB_PATH)) {
      const rawData = fs.readFileSync(FALLBACK_DB_PATH, 'utf8');
      const parsedData = JSON.parse(rawData);
      dbConfig.memoryDb = { ...dbConfig.memoryDb, ...parsedData };
      console.log('Successfully loaded fallback database from JSON file.');
    } else {
      console.log('Fallback DB JSON file not found. Creating a new one with pre-seeded data.');
    }
    seedDefaultData();
    saveFallbackDb();
  } catch (err) {
    console.error('Error loading fallback DB, using in-memory fallback:', err);
    seedDefaultData();
  }
  dbConfig.isLoaded = true;
};

// Save data to JSON fallback
export const saveFallbackDb = () => {
  try {
    if (!fs.existsSync(FALLBACK_DB_DIR)) {
      fs.mkdirSync(FALLBACK_DB_DIR, { recursive: true });
    }
    fs.writeFileSync(FALLBACK_DB_PATH, JSON.stringify(dbConfig.memoryDb, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to save fallback DB to JSON:', err);
  }
};

// Connect DB helper
export const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI;
  if (!mongoURI) {
    console.warn('MONGODB_URI is empty. Activating JSON/In-Memory database fallback...');
    loadFallbackDb();
    return false;
  }

  try {
    // Set a connection timeout of 2.5 seconds so it doesn't hang the app startup
    mongoose.set('strictQuery', false);
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 2500
    });
    dbConfig.useMongo = true;
    console.log('Connected to MongoDB successfully.');
    // Seed default credentials into MongoDB collections directly
    await seedMongoDB();
    return true;
  } catch (error) {
    console.error('MongoDB connection failed. Error details:', error.message);
    console.warn('Activating transparent JSON/In-Memory database fallback...');
    loadFallbackDb();
    return false;
  }
};

// Wrapper repositories for Database actions (abstracts Mongoose vs JSON fallback)
export const getRepo = (collectionName) => {
  const save = () => {
    if (!dbConfig.useMongo) {
      saveFallbackDb();
    }
  };

  const getList = () => {
    return dbConfig.memoryDb[collectionName] || [];
  };

  return {
    find: async (query = {}) => {
      let items = getList();
      // Simple filter implementation
      return items.filter(item => {
        for (let key in query) {
          if (query[key] !== undefined && item[key] !== query[key]) {
            return false;
          }
        }
        return true;
      });
    },
    findOne: async (query = {}) => {
      let items = getList();
      return items.find(item => {
        for (let key in query) {
          if (query[key] !== undefined && item[key] !== query[key]) {
            return false;
          }
        }
        return true;
      }) || null;
    },
    findById: async (id) => {
      let items = getList();
      return items.find(item => item.id === id || (item._id && item._id.toString() === id)) || null;
    },
    create: async (data) => {
      let items = getList();
      const newItem = {
        id: Math.random().toString(36).substring(2, 9),
        createdAt: new Date().toISOString(),
        ...data
      };
      items.push(newItem);
      save();
      return newItem;
    },
    findByIdAndUpdate: async (id, updateData) => {
      let items = getList();
      const index = items.findIndex(item => item.id === id || (item._id && item._id.toString() === id));
      if (index !== -1) {
        items[index] = { ...items[index], ...updateData };
        save();
        return items[index];
      }
      return null;
    },
    findByIdAndDelete: async (id) => {
      let items = getList();
      const index = items.findIndex(item => item.id === id || (item._id && item._id.toString() === id));
      if (index !== -1) {
        const deleted = items.splice(index, 1)[0];
        save();
        return deleted;
      }
      return null;
    },
    deleteMany: async (query = {}) => {
      let items = getList();
      let count = 0;
      dbConfig.memoryDb[collectionName] = items.filter(item => {
        let match = true;
        for (let key in query) {
          if (item[key] !== query[key]) {
            match = false;
          }
        }
        if (match) count++;
        return !match;
      });
      save();
      return { deletedCount: count };
    }
  };
};
