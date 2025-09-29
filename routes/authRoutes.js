const express = require('express');
const { sendOtp, resetPassword } = require('../controllers/forgotPasswordController');
const { registerUser, loginUser } = require("../controllers/authController"); // ✅ fixed
const router = express.Router();

// ✅ Correct routes
router.post('/auth/signup', registerUser);
router.post('/auth/login', loginUser);

router.post('/auth/forgot-password', sendOtp);
router.post('/auth/reset-password', resetPassword);

module.exports = router;
