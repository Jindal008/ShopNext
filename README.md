# ShopNext 🛒

ShopNext is a full-stack e-commerce web application built with the MERN stack (MongoDB, Express.js, React, Node.js). It provides a complete online shopping experience — from browsing products to checkout — along with an admin-friendly backend for managing the store.

## ✨ Features

- 🛍️ Browse and search products by category
- 🔍 Product details page with images, price, and description
- 🛒 Add to cart / remove from cart / update quantity
- 👤 User authentication (signup, login, logout)
- 📦 Order placement and order history
- 💳 Checkout flow
- 🔐 Protected routes for logged-in users
- 📱 Responsive design for mobile and desktop

## 🧰 Tech Stack

**Frontend**
- React.js
- React Router
- Context API / Redux (state management)
- CSS / Tailwind CSS

**Backend**
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication

## 📂 Project Structure

```
ShopNext/
├── client/          # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── App.js
│   └── package.json
├── server/          # Express backend
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   └── server.js
├── .env.example
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local instance or MongoDB Atlas)
- npm or yarn

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/Jindal008/ShopNext.git
   cd ShopNext
   ```

2. Install backend dependencies
   ```bash
   cd server
   npm install
   ```

3. Install frontend dependencies
   ```bash
   cd ../client
   npm install
   ```

4. Set up environment variables

   Create a `.env` file in the `server` folder with:
   ```
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   ```

5. Run the backend server
   ```bash
   cd server
   npm start
   ```

6. Run the frontend
   ```bash
   cd client
   npm start
   ```

7. Open [http://localhost:3000](http://localhost:3000) in your browser 🎉

## 🔑 Environment Variables

| Variable      | Description                        |
|---------------|-------------------------------------|
| `PORT`        | Port for the backend server         |
| `MONGO_URI`   | MongoDB connection string           |
| `JWT_SECRET`  | Secret key for signing JWT tokens   |

## 🖼️ Screenshots

_Add screenshots of your homepage, product page, and cart here to showcase the UI._

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a new branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m 'Add some feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

## 📬 Contact

Created by [Jindal008](https://github.com/Jindal008) — feel free to reach out with questions or suggestions!
