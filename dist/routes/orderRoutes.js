"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const auth_1 = require("../middlewares/auth");
const orderController_1 = require("../controllers/orderController");
const upload_1 = require("../middlewares/upload");
const router = express_1.default.Router();
// Customer Routes
router.post('/', auth_1.authenticate, upload_1.upload.single('packageImage'), (0, express_validator_1.check)('pickupAddress', 'Pickup address is required').not().isEmpty(), (0, express_validator_1.check)('deliveryAddress', 'Delivery address is required').not().isEmpty(), (0, express_validator_1.check)('packageType', 'Package type is required').not().isEmpty(), (0, express_validator_1.check)('weight', 'Weight must be a number').isNumeric(), (0, express_validator_1.check)('estimatedDeliveryDate', 'Estimated delivery date is required').not().isEmpty(), orderController_1.createOrder);
router.get('/my-orders', auth_1.authenticate, orderController_1.getMyOrders);
router.delete('/:id/cancel', auth_1.authenticate, orderController_1.cancelOrder);
// Admin Routes
router.get('/', [auth_1.authenticate, auth_1.authorizeAdmin], orderController_1.getAllOrders);
router.patch('/:id/status', [auth_1.authenticate, auth_1.authorizeAdmin], orderController_1.updateOrderStatus);
exports.default = router;
