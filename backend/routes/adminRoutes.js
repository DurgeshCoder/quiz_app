const express = require('express');
const router = express.Router();

const adminController = require('../controllers/adminController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

// Lock all routes behind login + admin role
router.use(protect);
router.use(restrictTo('admin'));

/**
 * @swagger
 * /admin/stats:
 *   get:
 *     summary: Fetch platform-wide counts, top quizzes, and attempt trends (Admin only)
 *     tags: [Admin Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/stats', adminController.getAdminDashboardStats);

module.exports = router;
