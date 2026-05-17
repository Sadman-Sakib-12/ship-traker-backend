import express from 'express';
import { check } from 'express-validator';
import { authenticate, authorizeAdmin } from '../middlewares/auth';
import {
  createOrder,
  getMyOrders,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/orderController';
import { upload } from '../middlewares/upload';

const router = express.Router();

// Customer Routes
router.post(
  '/',
  authenticate,
  upload.single('packageImage'),
  check('pickupAddress', 'Pickup address is required').not().isEmpty(),
  check('deliveryAddress', 'Delivery address is required').not().isEmpty(),
  check('packageType', 'Package type is required').not().isEmpty(),
  check('weight', 'Weight must be a number').isNumeric(),
  check('estimatedDeliveryDate', 'Estimated delivery date is required').not().isEmpty(),
  createOrder
);

router.get('/my-orders', authenticate, getMyOrders);
router.delete('/:id/cancel', authenticate, cancelOrder);

// Admin Routes
router.get('/', [authenticate, authorizeAdmin], getAllOrders);
router.patch('/:id/status', [authenticate, authorizeAdmin], updateOrderStatus);

export default router;
