import { Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { AuthRequest } from '../middlewares/auth';
import { OrderService } from '../services/orderService';
import { OrderStatus } from '@prisma/client';

export const createOrder = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  const { pickupAddress, deliveryAddress, packageType, weight, estimatedDeliveryDate } = req.body;
  const packageImage = req.file ? req.file.path : null;

  try {
    const order = await OrderService.createOrder(
      req.user?.id as string,
      pickupAddress,
      deliveryAddress,
      packageType,
      Number(weight),
      estimatedDeliveryDate,
      packageImage
    );
    res.status(201).json(order);
  } catch (err: any) {
    next(err);
  }
};

export const getMyOrders = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const orders = await OrderService.getOrdersByUser(req.user?.id as string);
    res.json(orders);
  } catch (err: any) {
    next(err);
  }
};

export const cancelOrder = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await OrderService.cancelOrder(Number(req.params.id), req.user?.id as string);
    res.json({ message: 'Order canceled successfully' });
  } catch (err: any) {
    if (err.message === 'Order not found') {
      res.status(404).json({ message: err.message });
      return;
    }
    if (err.message === 'Unauthorized') {
      res.status(401).json({ message: 'User not authorized to cancel this order' });
      return;
    }
    if (err.message === 'Cannot cancel order after it has been shipped') {
      res.status(400).json({ message: err.message });
      return;
    }
    next(err);
  }
};

// Admin Controllers
export const getAllOrders = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const searchId = req.query.search as string;

    const data = await OrderService.getAllOrders(page, limit, status, searchId);
    res.json(data);
  } catch (err: any) {
    next(err);
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  const { status } = req.body;
  if (!['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'].includes(status)) {
     res.status(400).json({ message: 'Invalid status' });
     return;
  }

  try {
    const updatedOrder = await OrderService.updateOrderStatus(Number(req.params.id), status as OrderStatus);
    res.json(updatedOrder);
  } catch (err: any) {
    if (err.message === 'Order not found') {
      res.status(404).json({ message: err.message });
      return;
    }
    next(err);
  }
};
