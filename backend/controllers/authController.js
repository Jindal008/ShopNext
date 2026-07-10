const User = require('../model/User.js');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail.js');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
}

const registerUser = async (req, res) => {
    const { name, email, password } = req.body;
    try {

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const otpgenerated = Math.floor(100000 + Math.random() * 900000);

        const message = `Welcome to ${name}! Our team is thrilled to have you on board.
Your OTP for registration is: ${otpgenerated}
Please keep this OTP safe and do not share it with anyone.
Thank you for joining us!`;

        await sendEmail(email, 'Welcome to Our Platform - OTP for Registration', message);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            otp: otpgenerated,
            otpExpiration: Date.now() + 10 * 60 * 1000,
            verified: false,
        });

        res.status(201).json({
            message: "Account created. Please verify your OTP to activate your account.",
            user_id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            verified: user.verified,
        });

    } catch (error) {
        res.status(500).json({
            message: "Error registering user",
            error: error.message,
        });
    }
};

const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        if (!user.verified) {
            return res.status(403).json({ message: "Please verify your email using OTP before logging in." });
        }

        if (await bcrypt.compare(password, user.password)) {
            return res.json({
                user_id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
                verified: user.verified
            });
        }

        res.status(400).json({ message: "Invalid email or password" });
    } catch (error) {
        res.status(500).json({ message: "Error logging in user" });
    }
};

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        // Exclude password field from the response
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: "Error fetching users" });
    }
};

const verifyOtp = async (req, res) => {
    const { email, otp } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "User not found" });
        }

        if (String(user.otp) !== String(otp)) {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        if (Date.now() > user.otpExpiration) {
            return res.status(400).json({ message: "OTP has expired" });
        }

        user.verified = true;
        user.otp = null;
        user.otpExpiration = null;
        await user.save();

        res.json({
            message: "OTP verified successfully",
            token: generateToken(user._id),
            user_id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            verified: user.verified
        });
    } catch (error) {
        res.status(500).json({ message: "Error verifying OTP" });
    }
};

const resendotp = async (req, res) => {
    const { email } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "User not found" });
        }

        const newOtp = Math.floor(100000 + Math.random() * 900000);
        user.otp = newOtp;
        user.otpExpiration = Date.now() + 10 * 60 * 1000;
        await user.save();

        const message = `Your new OTP is: ${newOtp}\nPlease use it to verify your account.\nIt will expire in 10 minutes.`;
        await sendEmail(email, 'ShopNext - New OTP', message);

        res.json({
            message: "OTP resent successfully",
            otpExpiration: user.otpExpiration
        });
    } catch (error) {
        res.status(500).json({ message: "Error resending OTP" });
    }
};

const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json({
            user_id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            verified: user.verified
        });
    } catch (error) {
        res.status(500).json({ message: "Error fetching user profile", error: error.message });
    }
};

const updateUser = async (req, res) => {
    try {
        const { role, verified } = req.body;
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        if (role !== undefined) user.role = role;
        if (verified !== undefined) user.verified = verified;
        
        await user.save();
        res.json({
            message: "User updated successfully",
            user: {
                user_id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                verified: user.verified
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Error updating user", error: error.message });
    }
};

const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        // Prevent deleting oneself
        if (String(user._id) === String(req.user._id)) {
            return res.status(400).json({ message: "You cannot delete your own admin account" });
        }
        
        await user.deleteOne();
        res.json({ message: "User deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting user", error: error.message });
    }
};

module.exports = { registerUser, loginUser, getAllUsers, verifyOtp, resendotp, getUserProfile, updateUser, deleteUser };

