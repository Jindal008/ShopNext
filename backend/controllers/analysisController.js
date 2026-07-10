const Order = require('../model/Order.js');
const Product = require('../model/Product.js');
const User = require('../model/User.js');

const getAdminStatistics = async (req, res) => {
    try {
        const TotalOrders = await Order.countDocuments({});
        const TotalProducts = await Product.countDocuments({});
        const TotalUsers = await User.countDocuments({});

        const orders = await Order.find({});
        const TotalRevenue = orders.reduce(
            (acc, order) => acc + (Number(order.totalPrice) || 0),
            0
        );

        res.status(200).json({
            TotalOrders,
            TotalProducts,
            TotalUsers,
            TotalRevenueData: {
                TotalRevenue
            }
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getAdminStatistics };