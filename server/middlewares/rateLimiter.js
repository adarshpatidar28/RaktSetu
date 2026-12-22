import redis from '../config/redis.js';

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
          message: `Too many attempts. Please try after some time `,
        });
      }
      next();
    } catch (error) {
      next();
    }
  };
};
