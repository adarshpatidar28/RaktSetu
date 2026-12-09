import express from 'express';
import {
  registerUser,
  loginUser,
  sendForgotPasswordOtp,
  resetPasswordWithOtp,
} from '../controllers/authController.js';
import { rateLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);

// Rate-limited to max 5 OTP requests per 5 minutes via Redis
router.post(
  '/forgot-password',
  rateLimiter({ maxRequests: 5, windowSeconds: 300, keyPrefix: 'otp_limit' }),
  sendForgotPasswordOtp
);

router.post('/reset-password', resetPasswordWithOtp);

export default router;
