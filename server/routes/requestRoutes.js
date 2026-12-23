import express from 'express';
import {
  createBloodRequest,
  trackBloodRequest,
  handleDonorEmailResponse,
} from '../controllers/requestController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { rateLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

router.post( '/',protect, rateLimiter({ maxRequests: 3, windowSeconds: 600, keyPrefix: 'req_limit' }),createBloodRequest);

router.get('/:id', protect, trackBloodRequest);

router.get('/:id/respond', handleDonorEmailResponse);

export default router;
