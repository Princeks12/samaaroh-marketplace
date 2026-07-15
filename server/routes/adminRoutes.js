import express from 'express';
import {
  getAdminStats,
  getVendors,
  approveVendor,
  getStores,
  toggleStore,
  getAdminProducts,
  deleteInappropriateProduct,
  getAdminOrders,
  getAdminOrderById
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getAdminStats);
router.get('/vendors', getVendors);
router.put('/vendors/:id/approve', approveVendor);

router.get('/stores', getStores);
router.put('/stores/:id/toggle', toggleStore);

router.get('/products', getAdminProducts);
router.delete('/products/:id', deleteInappropriateProduct);

router.get('/orders', getAdminOrders);
router.get('/orders/:id', getAdminOrderById);

export default router;
