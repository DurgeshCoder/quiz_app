const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Role = require('../models/Role');
const { ApiError } = require('./errorMiddleware');

const protect = async (req, res, next) => {
  try {
    let token;

    // Check for authorization header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new ApiError(401, 'Not authorized, token missing. Please log in.'));
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return next(new ApiError(401, 'Not authorized, token invalid or expired.'));
    }

    // Find user and check if active
    const user = await User.findById(decoded.id).populate('role');
    if (!user) {
      return next(new ApiError(401, 'The user belonging to this token no longer exists.'));
    }

    if (user.status !== 'active') {
      return next(new ApiError(403, `User account is ${user.status}. Please contact support.`));
    }

    // Attach user object to request
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

// Middleware to restrict access based on roles
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return next(new ApiError(403, 'You do not have permission to perform this action.'));
    }

    const userRoleName = req.user.role.name;
    if (!roles.includes(userRoleName)) {
      return next(new ApiError(403, 'You do not have permission to perform this action.'));
    }

    next();
  };
};

module.exports = {
  protect,
  restrictTo,
};
