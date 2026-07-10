const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware.js');
const { admin } = require('../middleware/adminMiddleware.js');

const { createOrder, getAllOrders, updateOrderStatus, deleteOrder, getMyOrders } = require('../controllers/orderController.js');

router.route("/").post(protect, createOrder).get(protect, admin, getAllOrders);
router.route("/:id/status").put(protect, updateOrderStatus)
router.route("/:id").delete(protect, admin, deleteOrder);
router.route("/myorders").get(protect, getMyOrders);

module.exports = router;