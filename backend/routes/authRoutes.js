
const express = require("express");
const router = express.Router();

const {
    loginDoctor,
    getProfile,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword
} = require("../controllers/authController");

const loginLimiter = require("../middleware/loginLimiter");
const protect = require("../middleware/authMiddleware");

// Public routes
router.post("/login", loginLimiter, loginDoctor);
router.post("/forgot-password", loginLimiter, forgotPassword);
router.post("/reset-password", resetPassword);

// Protected routes
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);

module.exports = router;
