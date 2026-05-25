const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Role = require('../models/Role');
const { ApiError } = require('../middlewares/errorMiddleware');

// Helper to generate access and refresh tokens
const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRATION || '15m',
  });

  const refreshToken = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRATION || '7d',
  });

  return { accessToken, refreshToken };
};

// Helper to get or create role dynamically
const getOrCreateRole = async (roleName) => {
  let role = await Role.findOne({ name: roleName });
  if (!role) {
    role = await Role.create({
      name: roleName,
      description: `${roleName.charAt(0).toUpperCase() + roleName.slice(1)} role`,
    });
  }
  return role;
};

const register = async (userData) => {
  const { name, email, password } = userData;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'Email is already registered');
  }

  // Get or create standard 'user' role
  // For the first user ever registered in the DB, let's make them an 'admin' for easy testing!
  const totalUsers = await User.countDocuments();
  const roleName = totalUsers === 0 ? 'admin' : 'user';
  const role = await getOrCreateRole(roleName);

  // Create new user
  const user = await User.create({
    name,
    email,
    password,
    role: role._id,
  });

  const tokens = generateTokens(user._id);

  // Save refresh token to user
  user.refreshToken = tokens.refreshToken;
  await user.save();

  // Populate role for response
  const populatedUser = await User.findById(user._id).populate('role');

  return {
    user: {
      id: populatedUser._id,
      name: populatedUser.name,
      email: populatedUser.email,
      role: populatedUser.role.name,
      avatar: populatedUser.avatar,
    },
    ...tokens,
  };
};

const login = async (credentials) => {
  const { email, password } = credentials;

  // Find user and include password and role
  const user = await User.findOne({ email }).select('+password').populate('role');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.status !== 'active') {
    throw new ApiError(403, `Account status is ${user.status}. Please contact support.`);
  }

  // Check password
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const tokens = generateTokens(user._id);

  // Update refresh token
  user.refreshToken = tokens.refreshToken;
  await user.save();

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role.name,
      avatar: user.avatar,
    },
    ...tokens,
  };
};

const logout = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  // Clear refresh token
  user.refreshToken = undefined;
  await user.save();
};

const refresh = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(401, 'Refresh token is required');
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const user = await User.findById(decoded.id).select('+refreshToken').populate('role');
  if (!user || user.refreshToken !== refreshToken) {
    throw new ApiError(401, 'Token refresh failed. Please log in again.');
  }

  if (user.status !== 'active') {
    throw new ApiError(403, `Account status is ${user.status}. Please contact support.`);
  }

  const tokens = generateTokens(user._id);

  // Update refresh token
  user.refreshToken = tokens.refreshToken;
  await user.save();

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role.name,
      avatar: user.avatar,
    },
    ...tokens,
  };
};

module.exports = {
  register,
  login,
  logout,
  refresh,
  getOrCreateRole,
};
