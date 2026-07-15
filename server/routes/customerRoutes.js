import express from 'express';
import {
  getActiveStores,
  getProducts,
  getProductById,
  getCart,
  addToCart,
  removeFromCart,
  clearCart,
  checkout,
  getOrderHistory
} from '../controllers/customerController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/stores', getActiveStores);
router.get('/products', getProducts);
router.get('/products/:id', getProductById);

router.route('/cart')
  .get(authorize('customer'), getCart)
  .post(authorize('customer'), addToCart);

router.delete('/cart/:productId', authorize('customer'), removeFromCart);
router.post('/cart/clear', authorize('customer'), clearCart);
router.post('/checkout', authorize('customer'), checkout);
router.get('/orders', authorize('customer'), getOrderHistory);

export default router;
