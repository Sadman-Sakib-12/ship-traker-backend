"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateOrderStatus = exports.getAllOrders = exports.cancelOrder = exports.getMyOrders = exports.createOrder = void 0;
const express_validator_1 = require("express-validator");
const orderService_1 = require("../services/orderService");
const createOrder = async (req, res, next) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
    }
    const { pickupAddress, deliveryAddress, packageType, weight, estimatedDeliveryDate } = req.body;
    const packageImage = req.file ? `/uploads/${req.file.filename}` : null;
    try {
        const order = await orderService_1.OrderService.createOrder(req.user?.id, pickupAddress, deliveryAddress, packageType, Number(weight), estimatedDeliveryDate, packageImage);
        res.status(201).json(order);
    }
    catch (err) {
        next(err);
    }
};
exports.createOrder = createOrder;
const getMyOrders = async (req, res, next) => {
    try {
        const orders = await orderService_1.OrderService.getOrdersByUser(req.user?.id);
        res.json(orders);
    }
    catch (err) {
        next(err);
    }
};
exports.getMyOrders = getMyOrders;
const cancelOrder = async (req, res, next) => {
    try {
        await orderService_1.OrderService.cancelOrder(Number(req.params.id), req.user?.id);
        res.json({ message: 'Order canceled successfully' });
    }
    catch (err) {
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
exports.cancelOrder = cancelOrder;
// Admin Controllers
const getAllOrders = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const status = req.query.status;
        const searchId = req.query.search;
        const data = await orderService_1.OrderService.getAllOrders(page, limit, status, searchId);
        res.json(data);
    }
    catch (err) {
        next(err);
    }
};
exports.getAllOrders = getAllOrders;
const updateOrderStatus = async (req, res, next) => {
    const { status } = req.body;
    if (!['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'].includes(status)) {
        res.status(400).json({ message: 'Invalid status' });
        return;
    }
    try {
        const updatedOrder = await orderService_1.OrderService.updateOrderStatus(Number(req.params.id), status);
        res.json(updatedOrder);
    }
    catch (err) {
        if (err.message === 'Order not found') {
            res.status(404).json({ message: err.message });
            return;
        }
        next(err);
    }
};
exports.updateOrderStatus = updateOrderStatus;
