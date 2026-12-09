import express from 'express';
import multer from 'multer';
import {
  getPastDonors,
  addPastDonor,
  deletePastDonor,
  markDonorCooldown,
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Store image temporarily in RAM before streaming to Cloudinary
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter(req, file, cb) {
    const allowed = /jpeg|jpg|png|webp/;
    const isMimeValid = allowed.test(file.mimetype);
    if (isMimeValid) {
      return cb(null, true);
    }
    cb(new Error('Only image files (JPG, PNG, WEBP) are allowed!'));
  },
});

router.get('/past-donors', getPastDonors);
router.post('/past-donors', protect, adminOnly, upload.single('image'), addPastDonor);
router.delete('/past-donors/:id', protect, adminOnly, deletePastDonor);
router.post('/mark-donated', protect, adminOnly, markDonorCooldown);

export default router;

