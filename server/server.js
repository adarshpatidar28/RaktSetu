import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import redis from './config/redis.js';
import User from './models/User.js';
import BloodRequest from './models/BloodRequest.js';
import PastDonor from './models/PastDonor.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

connectDB();

app.get('/api/health', async (req, res) => {
  try {
    await redis.set('raktsetu_status', 'Cloud Redis is working!', 'EX', 60);
    const cachedMessage = await redis.get('raktsetu_status');

    res.status(200).json({
      success: true,
      message: 'RaktSetu Backend is Live!',
      redisTest: cachedMessage,
      modelsLoaded: [User.modelName, BloodRequest.modelName, PastDonor.modelName],
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
