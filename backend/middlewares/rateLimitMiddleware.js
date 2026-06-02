const rateLimit = require('express-rate-limit');

// Try to configure a Redis-backed store if REDIS_URL is provided.
// Fallback to in-memory store if packages or REDIS_URL are missing.
let createRedisStore = null;
try {
    // rate-limit-redis exports a function; ioredis provides client
    const RedisStore = require('rate-limit-redis');
    const IORedis = require('ioredis');
    createRedisStore = (opts) => new RedisStore({ client: new IORedis(process.env.REDIS_URL), ...opts });
} catch (err) {
    // Not fatal — we'll use default in-memory store
    createRedisStore = null;
}

const createOtpRateLimiter = () => {
    const opts = {
        windowMs: 60 * 60 * 1000, // 1 hour window
        max: parseInt(process.env.OTP_RATE_LIMIT_MAX_PER_IP || '20', 10), // default 20 per IP per hour
        standardHeaders: true,
        legacyHeaders: false,
        message: 'Too many OTP requests from this IP, please try again later',
    };

    if (createRedisStore) {
        return rateLimit({ ...opts, store: createRedisStore({}) });
    }

    return rateLimit(opts);
};

module.exports = {
    otpRateLimiter: createOtpRateLimiter(),
};
