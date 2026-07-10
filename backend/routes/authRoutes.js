const express = require('express');
const routes = express.Router();
const { registerUser, loginUser, getAllUsers, verifyOtp, resendotp, getUserProfile, updateUser, deleteUser } = require('../controllers/authController.js');
const { protect } = require('../middleware/authMiddleware.js');
const { admin } = require('../middleware/adminMiddleware.js');

routes.post("/register", registerUser);
routes.post("/verify-otp", verifyOtp);
routes.post("/resend-otp", resendotp);
routes.post("/login", loginUser);
routes.get("/users", protect, admin, getAllUsers);
routes.get("/profile", protect, getUserProfile);
routes.put("/users/:id", protect, admin, updateUser);
routes.delete("/users/:id", protect, admin, deleteUser);

module.exports = routes;

