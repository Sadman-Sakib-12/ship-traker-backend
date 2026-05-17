import crypto from 'crypto';
import prisma from '../config/db';
import { OrderStatus } from '@prisma/client';

export class OrderService {
  static async createOrder(
    userId: string,
    pickupAddress: string,
    deliveryAddress: string,
    packageType: string,
    weight: number,
    estimatedDeliveryDate: string,
    packageImage: string | null
  ) {
    return await prisma.order.create({
      data: {
        user_id: userId,
        pickupAddress,
        deliveryAddress,
        packageType,
        weight,
        packageImage,
        estimatedDeliveryDate: new Date(estimatedDeliveryDate),
      },
    });
  }

  static async getOrdersByUser(userId: string) {
    return await prisma.order.findMany({
      where: { user_id: userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async cancelOrder(orderId: number, userId: string) {
    const order = await prisma.order.findUnique({ where: { id: orderId } });

    if (!order) {
      throw new Error('Order not found');
    }

    if (order.user_id !== userId) {
      throw new Error('Unauthorized');
    }

    if (order.status !== 'PENDING' && order.status !== 'CONFIRMED') {
      throw new Error('Cannot cancel order after it has been shipped');
    }

    await prisma.order.delete({ where: { id: orderId } });
    return true;
  }

  static async getAllOrders(page: number, limit: number, status?: string, searchId?: string) {
    const skip = (page - 1) * limit;
    let query: any = {};

    if (status) {
      query.status = status as OrderStatus;
    }

    if (searchId) {
      query.id = isNaN(Number(searchId)) ? undefined : Number(searchId);
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: query,
        include: {
          user: {
            select: { name: true, email: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.order.count({ where: query }),
    ]);

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async updateOrderStatus(orderId: number, status: OrderStatus) {
    const order = await prisma.order.findUnique({ where: { id: orderId } });

    if (!order) {
      throw new Error('Order not found');
    }

    return await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });
  }
}
