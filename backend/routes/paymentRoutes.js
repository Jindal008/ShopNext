const express = require('express');
const { createOrder, processPayment } = require('../controllers/paymentController.js');
const router = express.Router();

router.post('/order', createOrder);
router.post('/payment', processPayment);

module.exports = router;