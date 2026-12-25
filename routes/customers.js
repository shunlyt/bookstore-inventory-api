const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const orderController = require('../controllers/orderController');

router.get('/', customerController.getCustomers);
router.get('/:id/orders', orderController.getCustomerOrders);
router.post('/:id/orders', orderController.placeOrder);
router.delete('/:id/orders/:orderId', orderController.cancelOrder);

module.exports = router;