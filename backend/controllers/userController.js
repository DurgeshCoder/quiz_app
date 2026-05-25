const User = require('../models/User');
const { ApiError } = require('../middlewares/errorMiddleware');

// Update profile details (Name/Email)
const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) {
      return next(new ApiError(404, 'User not found'));
    }

    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return next(new ApiError(409, 'Email is already in use by another account'));
      }
      user.email = email;
    }

    if (name) user.name = name;

    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: req.user.role.name,
          avatar: user.avatar,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Update profile avatar image
const updateAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new ApiError(400, 'Please upload a file'));
    }

    const userId = req.user._id;
    // Store relative path
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    const user = await User.findByIdAndUpdate(
      userId,
      { avatar: avatarUrl },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      status: 'success',
      message: 'Avatar uploaded successfully',
      data: {
        avatar: user.avatar,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Update password
const updatePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user._id;

    // Password must be fetched explicitly since select: false
    const user = await User.findById(userId).select('+password');
    if (!user) {
      return next(new ApiError(404, 'User not found'));
    }

    // Verify current password
    const isMatch = await user.comparePassword(oldPassword);
    if (!isMatch) {
      return next(new ApiError(401, 'Invalid old password'));
    }

    // Hash and save new password (handled by User schema pre-save hook)
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Password updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: Get all users with roles
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().populate('role');
    res.status(200).json({
      status: 'success',
      results: users.length,
      data: {
        users,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: Update user status
const updateUserStatus = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { status } = req.body;

    if (!['active', 'inactive', 'suspended'].includes(status)) {
      return next(new ApiError(400, 'Invalid status value'));
    }

    // Prevent changing your own status
    if (userId === req.user._id.toString()) {
      return next(new ApiError(400, 'You cannot change your own account status'));
    }

    const user = await User.findByIdAndUpdate(userId, { status }, { new: true, runValidators: true });
    if (!user) {
      return next(new ApiError(404, 'User not found'));
    }

    res.status(200).json({
      status: 'success',
      message: `User status changed to ${status}`,
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  updateProfile,
  updateAvatar,
  updatePassword,
  getAllUsers,
  updateUserStatus,
};
