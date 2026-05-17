"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderService = void 0;
const db_1 = __importDefault(require("../config/db"));
class OrderService {
    static async createOrder(userId, pickupAddress, deliveryAddress, packageType, weight, estimatedDeliveryDate, packageImage) {
        return await db_1.default.order.create({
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
    static async getOrdersByUser(userId) {
        return await db_1.default.order.findMany({
            where: { user_id: userId },
            orderBy: { createdAt: 'desc' },
        });
    }
    static async cancelOrder(orderId, userId) {
        const order = await db_1.default.order.findUnique({ where: { id: orderId } });
        if (!order) {
            throw new Error('Order not found');
        }
        if (order.user_id !== userId) {
            throw new Error('Unauthorized');
        }
        if (order.status !== 'PENDING' && order.status !== 'CONFIRMED') {
            throw new Error('Cannot cancel order after it has been shipped');
        }
        await db_1.default.order.delete({ where: { id: orderId } });
        return true;
    }
    static async getAllOrders(page, limit, status, searchId) {
        const skip = (page - 1) * limit;
        let query = {};
        if (status) {
            query.status = status;
        }
        if (searchId) {
            query.id = isNaN(Number(searchId)) ? undefined : Number(searchId);
        }
        const [orders, total] = await Promise.all([
            db_1.default.order.findMany({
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
            db_1.default.order.count({ where: query }),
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
    static async updateOrderStatus(orderId, status) {
        const order = await db_1.default.order.findUnique({ where: { id: orderId } });
        if (!order) {
            throw new Error('Order not found');
        }
        return await db_1.default.order.update({
            where: { id: orderId },
            data: { status },
        });
    }
}
exports.OrderService = OrderService;
