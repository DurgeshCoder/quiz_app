const express = require('express');
const router = express.Router();

const leaderboardController = require('../controllers/leaderboardController');
const { protect } = require('../middlewares/authMiddleware');

// Require login to access leaderboard
router.use(protect);

/**
 * @swagger
 * /leaderboard/global:
 *   get:
 *     summary: Retrieve global users leaderboard (aggregate scores across all quizzes)
 *     tags: [Leaderboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/global', leaderboardController.getGlobalLeaderboard);

/**
 * @swagger
 * /leaderboard/{quizId}:
 *   get:
 *     summary: Retrieve rankings and current user rank for a specific quiz
 *     tags: [Leaderboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: quizId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/:quizId', leaderboardController.getQuizLeaderboard);

module.exports = router;
