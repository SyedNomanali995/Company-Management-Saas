const express = require('express');
const { registerUser, loginUser, logoutUser, forgotPassword, resetPassword, verifyEmail, sendOtp, verifyOtp } = require('../controllers/authController');
const { validateRegister, validateLogin, validateEmail, validateResetPassword, validateSendOtp, validateVerifyOtp } = require('../validators/authValidators');
const { otpRateLimiter } = require('../middlewares/rateLimitMiddleware');

const router = express.Router();

router.post('/register', validateRegister, registerUser);
router.get('/verify-email', verifyEmail);
router.post('/login', validateLogin, loginUser);
router.post('/logout', logoutUser);
router.post('/forgot-password', validateEmail, forgotPassword);
router.post('/reset-password', validateResetPassword, resetPassword);

// OTP endpoints
router.post('/send-otp', validateSendOtp, otpRateLimiter, sendOtp);
router.post('/verify-otp', validateVerifyOtp, verifyOtp);

module.exports = router;
