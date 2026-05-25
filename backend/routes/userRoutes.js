const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validationMiddleware');
const { updateProfileSchema, changePasswordSchema } = require('../utils/validationSchemas');
const upload = require('../middlewares/uploadMiddleware');

// Protect all routes below this line
router.use(protect);

/**
 * @swagger
 * /users/profile:
 *   put:
 *     summary: Update profile details
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: John New
 *               email:
 *                 type: string
 *                 example: newjohn@example.com
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.put('/profile', validate(updateProfileSchema), userController.updateProfile);

/**
 * @swagger
 * /users/avatar:
 *   put:
 *     summary: Upload profile avatar
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Avatar uploaded
 */
router.put('/avatar', upload.single('avatar'), userController.updateAvatar);

/**
 * @swagger
 * /users/password:
 *   put:
 *     summary: Change user password
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - oldPassword
 *               - newPassword
 *             properties:
 *               oldPassword:
 *                 type: string
 *               newPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password updated
 */
router.put('/password', validate(changePasswordSchema), userController.updatePassword);

// ADMIN routes
/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get all registered users (Admin only)
 *     tags: [Users Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/', restrictTo('admin'), userController.getAllUsers);

/**
 * @swagger
 * /users/{userId}/status:
 *   patch:
 *     summary: Moderate user status (Admin only)
 *     tags: [Users Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [active, inactive, suspended]
 *     responses:
 *       200:
 *         description: User status modified
 */
router.patch('/:userId/status', restrictTo('admin'), userController.updateUserStatus);

module.exports = router;
