import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  console.error('❌ Missing REDIS_URL in .env file');
  process.exit(1);
}

const redis = new Redis(redisUrl, {
  tls: redisUrl.startsWith('rediss://') ? { rejectUnauthorized: false } : undefined,
  maxRetriesPerRequest: 3,
  connectTimeout: 10000,
  commandTimeout: 5000,
  keepAlive: 10000, // Keeps the network connection warm so Upstash drops it less often
  retryStrategy(times) {
    // Exponential backoff: waits 200ms, 400ms, 800ms... up to 2 seconds max
    return Math.min(times * 200, 2000);
  },
});

let isFirstConnect = true;

redis.on('connect', () => {
  if (isFirstConnect) {
    console.log('✅ Cloud Redis Connected Successfully');
    isFirstConnect = false;
  }
});

redis.on('error', (err) => {
  // Ignore harmless idle resets from Upstash cloud proxy
  if (!err.message.includes('ECONNRESET')) {
    console.error('❌ Redis Error:', err.message);
  }
});

export default redis;



