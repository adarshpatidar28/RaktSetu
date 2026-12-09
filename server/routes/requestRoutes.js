import express from 'express';
import {
  createBloodRequest,
  trackBloodRequest,
  handleDonorEmailResponse,
} from '../controllers/requestController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { rateLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

// Protected + Redis Rate-Limited (max 3 blood requests per 10 mins per user)
router.post(
  '/',
  protect,
  rateLimiter({ maxRequests: 3, windowSeconds: 600, keyPrefix: 'req_limit' }),
  createBloodRequest
);

// Track a request by ID
router.get('/:id', protect, trackBloodRequest);

// Public GET route so clicking the button inside an email works directly in the browser!
router.get('/:id/respond', handleDonorEmailResponse);

export default router;
