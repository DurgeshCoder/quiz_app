const rateLimit = require('express-rate-limit');
const { ApiError } = require('./errorMiddleware');

const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000; // default 15 minutes
const maxRequests = parseInt(process.env.RATE_LIMIT_MAX) || 100; // default 100 requests

// General API rate limiter
const globalLimiter = rateLimit({
  windowMs,
  max: maxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
    next(new ApiError(429, 'Too many requests from this IP, please try again later.'));
  },
});

// Stricter rate limiter for authentication routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 auth requests per window
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
    next(new ApiError(429, 'Too many login or registration attempts. Please try again after 15 minutes.'));
  },
});

// Rate limiter for OpenAI API integration
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 AI generations per 15 mins
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
    next(new ApiError(429, 'Too many AI generation requests. Please try again after 15 minutes.'));
  },
});

module.exports = {
  globalLimiter,
  authLimiter,
  aiLimiter,
};
