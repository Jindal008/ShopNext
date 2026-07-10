const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./model/User');
const Product = require('./model/Product');
const Order = require('./model/Order');

dotenv.config();
connectDB();

const users = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: bcrypt.hashSync('Admin@123', 10),
    role: 'admin',
    verified: true,
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: bcrypt.hashSync('User@1234', 10),
    role: 'user',
    verified: true,
  },
];

const products = [
  {
    name: 'Wireless Bluetooth Headphones',
    description: 'Comfortable over-ear headphones with noise cancellation and long battery life.',
    price: 1999,
    imageUrl: 'https://example.com/images/headphones.jpg',
    category: 'Electronics',
    stock: 25,
  },
  {
    name: 'Smart Fitness Watch',
    description: 'Track heart rate, sleep, and workouts with an easy-to-use smartwatch.',
    price: 2999,
    imageUrl: 'https://example.com/images/fitness-watch.jpg',
    category: 'Wearables',
    stock: 18,
  },
  {
    name: 'Classic Leather Wallet',
    description: 'Premium leather wallet with multiple card slots and a slim design.',
    price: 799,
    imageUrl: 'https://example.com/images/wallet.jpg',
    category: 'Accessories',
    stock: 40,
  },
  {
    name: 'Portable Power Bank',
    description: '10000mAh compact power bank for charging phones and small devices on the go.',
    price: 1299,
    imageUrl: 'https://example.com/images/power-bank.jpg',
    category: 'Electronics',
    stock: 32,
  },
  {
    name: 'Running Shoes',
    description: 'Lightweight running shoes with cushioned support and breathable mesh.',
    price: 2499,
    imageUrl: 'https://example.com/images/running-shoes.jpg',
    category: 'Footwear',
    stock: 20,
  },
];

const orders = [
  {
    userId: null,
    items: [],
    totalPrice: 0,
    address: {
      fullName: 'John Doe',
      street: '123 Main Street',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400001',
      country: 'India',
    },
    paymentId: 'PAYMENT123456',
    status: 'delivered',
  },
];

const importData = async () => {
  try {
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    const createdUsers = await User.insertMany(users);
    const createdProducts = await Product.insertMany(products);

    orders[0].userId = createdUsers[1]._id;
    orders[0].items = [
      {
        productId: createdProducts[0]._id,
        quantity: 2,
        price: createdProducts[0].price,
      },
      {
        productId: createdProducts[2]._id,
        quantity: 1,
        price: createdProducts[2].price,
      },
    ];
    orders[0].totalPrice =
      orders[0].items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    await Order.insertMany(orders);

    console.log('Dummy data imported successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error importing data:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  importData();
}

module.exports = importData;
