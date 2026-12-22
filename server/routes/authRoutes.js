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

router.post('/forgot-password',rateLimiter({ maxRequests: 5, windowSeconds: 300, keyPrefix: 'otp_limit' }),
  sendForgotPasswordOtp
);

router.post('/reset-password', resetPasswordWithOtp);

export default router;
