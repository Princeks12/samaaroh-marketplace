import express from 'express';
import {
  getVendorStore,
  createVendorStore,
  editVendorStore,
  getVendorProducts,
  addProduct,
  editProduct,
  deleteProduct,
  getVendorOrders,
  updateVendorOrderStatus
} from '../controllers/vendorController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateProduct, validateStore } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('vendor'));

router.route('/store')
  .get(getVendorStore)
  .post(validateStore, createVendorStore)
  .put(validateStore, editVendorStore);

router.route('/products')
  .get(getVendorProducts)
  .post(validateProduct, addProduct);

router.route('/products/:id')
  .put(validateProduct, editProduct)
  .delete(deleteProduct);

router.get('/orders', getVendorOrders);
router.put('/orders/:id', updateVendorOrderStatus);

export default router;
