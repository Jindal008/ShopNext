const Order = require('../model/Order.js');
const Product = require('../model/Product.js');
const sendEmail = require('../utils/sendEmail.js'); 
const crypto = require('crypto');

// Create a new order
const createOrder = async (req, res) => {
    try {
        const { items, totalPrice, address, paymentId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        if (!items || items.length === 0 || !totalPrice || !address || !paymentId) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        // If online payment (not cash on delivery), verify the payment signature
        if (paymentId !== 'cash-on-delivery') {
            if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
                return res.status(400).json({ message: 'Payment verification credentials missing.' });
            }

            const signature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
                .update(razorpay_order_id + "|" + razorpay_payment_id)
                .digest('hex');

            if (signature !== razorpay_signature) {
                return res.status(400).json({ message: 'Payment verification failed. Order not created.' });
            }
        }

        const order = new Order({
            userId: req.user._id,
            items,
            totalPrice,
            address,
            paymentId: paymentId === 'cash-on-delivery' ? 'cash-on-delivery' : razorpay_payment_id
        });
        
        const savedOrder = await order.save();

        // Reduce stock for each purchased item
        for (const item of items) {
            await Product.findByIdAndUpdate(item.productId, {
                $inc: { stock: -item.quantity }
            });
        }

        const message = `${req.user.name}, Your order has been created successfully. Order ID: ${savedOrder._id}`;
        await sendEmail(req.user.email, 'Order Created', message);
        res.status(201).json(savedOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find({})
            .populate('userId', 'name email role verified')
            .populate('items.productId', 'name imageUrl category');
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user._id })
            .populate('userId', 'id name')
            .populate('items.productId', 'name imageUrl category');
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        await order.deleteOne();
        res.status(200).json({ message: 'Order deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        
        const previousStatus = order.status;
        order.status = status;
        const updatedOrder = await order.save();

        // Adjust stock if transitioning to or from 'cancelled'
        if (previousStatus !== 'cancelled' && status === 'cancelled') {
            // Restore stock (add back)
            for (const item of order.items) {
                await Product.findByIdAndUpdate(item.productId, {
                    $inc: { stock: item.quantity }
                });
            }
        } else if (previousStatus === 'cancelled' && status !== 'cancelled') {
            // Deduct stock again
            for (const item of order.items) {
                await Product.findByIdAndUpdate(item.productId, {
                    $inc: { stock: -item.quantity }
                });
            }
        }

        res.status(200).json(updatedOrder);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createOrder,
    getAllOrders,
    updateOrderStatus,
    deleteOrder,
    getMyOrders
};