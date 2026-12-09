import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import redis from './config/redis.js';
import authRoutes from './routes/authRoutes.js';
import requestRoutes from './routes/requestRoutes.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

// Setup Socket.io for Real-Time Request Tracking
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Make io accessible inside controllers via req.app.get('io')
app.set('io', io);

io.on('connection', (socket) => {
  // Frontend joins a room named after the bloodRequestId to receive live updates
  socket.on('joinRequestRoom', (requestId) => {
    socket.join(requestId);
  });
});

app.use(cors());
app.use(express.json());

connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/requests', requestRoutes);

app.get('/api/health', async (req, res) => {
  try {
    await redis.set('raktsetu_status', 'Cloud Redis is working!', 'EX', 60);
    const cachedMessage = await redis.get('raktsetu_status');

    res.status(200).json({
      success: true,
      message: 'RaktSetu Backend + WebSockets Live!',
      redisTest: cachedMessage,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server + WebSockets running on http://localhost:${PORT}`);
});

