import redis from '../config/redis.js';

// Limits how many times a user/IP can call sensitive routes (like OTP)
export const rateLimiter = ({ maxRequests = 5, windowSeconds = 300, keyPrefix = 'rl' }) => {
  return async (req, res, next) => {
    try {
      const identifier = req.body.email || req.body.mobile || req.ip;
      const redisKey = `${keyPrefix}:${identifier}`;

      const currentCount = await redis.incr(redisKey);

      if (currentCount === 1) {
        await redis.expire(redisKey, windowSeconds);
      }

      if (currentCount > maxRequests) {
        return res.status(429).json({
          success: false,
          message: `Too many attempts. Please try again after ${Math.ceil(windowSeconds / 60)} minutes.`,
        });
      }

      next();
    } catch (error) {
      // If Redis briefly hiccups, don't block the user
      next();
    }
  };
};
