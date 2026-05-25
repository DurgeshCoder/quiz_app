const express = require('express');
const router = express.Router();

const attemptController = require('../controllers/attemptController');
const { protect } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validationMiddleware');
const { submitAttemptSchema } = require('../utils/validationSchemas');

// Require login for all quiz attempt routes
router.use(protect);

/**
 * @swagger
 * /attempts/dashboard:
 *   get:
 *     summary: Fetch current user dashboard analytics (attempts count, scores, stats)
 *     tags: [Attempts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/dashboard', attemptController.getUserDashboardStats);

/**
 * @swagger
 * /attempts/history:
 *   get:
 *     summary: Retrieve history of all completed quiz attempts for the logged-in user
 *     tags: [Attempts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/history', attemptController.getUserHistory);

/**
 * @swagger
 * /attempts:
 *   post:
 *     summary: Initialize a new quiz attempt session
 *     tags: [Attempts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quizId
 *             properties:
 *               quizId:
 *                 type: string
 *     responses:
 *       21:
 *         description: Attempt session created
 */
router.post('/', attemptController.startAttempt);

/**
 * @swagger
 * /attempts/{id}/save:
 *   put:
 *     summary: Progressively save user answers during an active attempt
 *     tags: [Attempts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *               - answers
 *             properties:
 *               answers:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - questionId
 *                     - selectedAnswers
 *                   properties:
 *                     questionId:
 *                       type: string
 *                     selectedAnswers:
 *                       type: array
 *                       items:
 *                         type: integer
 *     responses:
 *       200:
 *         description: Saved successfully
 */
router.put('/:id/save', attemptController.saveProgressiveAnswers);

/**
 * @swagger
 * /attempts/{id}/submit:
 *   post:
 *     summary: Submit a quiz attempt for scoring and leaderboard inclusion
 *     tags: [Attempts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *               - answers
 *               - timeTaken
 *             properties:
 *               answers:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - questionId
 *                     - selectedAnswers
 *                   properties:
 *                     questionId:
 *                       type: string
 *                     selectedAnswers:
 *                       type: array
 *                       items:
 *                         type: integer
 *               timeTaken:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Submitted and scored
 */
router.post('/:id/submit', validate(submitAttemptSchema), attemptController.submitAttempt);

/**
 * @swagger
 * /attempts/{id}:
 *   get:
 *     summary: Retrieve score, answers and explanations for a completed attempt session
 *     tags: [Attempts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/:id', attemptController.getAttemptResult);

module.exports = router;
