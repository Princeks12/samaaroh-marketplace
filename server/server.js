import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import vendorRoutes from './routes/vendorRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' })); // support large base64 uploads for images
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check / Welcome route
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to Samaaroh Technologies Local Marketplace Platform API - Phase 1',
    status: 'Operational'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/vendor', vendorRoutes);
app.use('/api/admin', adminRoutes);

// 404 Route handler
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

const PORT = process.env.PORT || 5000;

// Connect to Database and start server
const startServer = async () => {
  const isMongoConnected = await connectDB();
  
  if (isMongoConnected) {
    console.log('Server is running with MongoDB as the database.');
  } else {
    console.warn('Server is running in Fallback Mode using local JSON Database.');
  }

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}...`);
    console.log(`API URL: http://localhost:${PORT}`);
  });
};

startServer();
