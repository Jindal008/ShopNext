const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db.js');
const express = require('express');
const path = require('path');
dotenv.config();

const app = express();

app.use(cors(
    {
        origin: ['http://localhost:3000', 'http://127.0.0.1:3000', process.env.FRONTEND_URI],
        credentials: true
    }
));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
connectDB();


app.use("/api/auth", require("./routes/authRoutes.js"));
app.use("/api/products", require("./routes/productRoutes.js"));
app.use("/api/orders", require("./routes/orderRoutes.js"));
app.use("/api/payments", require("./routes/paymentRoutes.js"));
app.use("/api/analysis", require("./routes/analysisRoutes.js"));

if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../frontend/build')));

    app.get('*splat', (req, res) => {
        res.sendFile(path.resolve(__dirname, '../frontend/build/index.html'));
    });
} else {
    app.get('/', (req, res) => {
        res.send("Backend is running.!")
    });
}

const port = process.env.PORT || 5000;
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
}); 
