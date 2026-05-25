const express = require('express');
const router = express.Router();

const aiController = require('../controllers/aiController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validationMiddleware');
const { aiQuizGenerateSchema } = require('../utils/validationSchemas');
const { aiLimiter } = require('../middlewares/rateLimiter');

// Require login & admin permissions for AI routes
router.use(protect);
router.use(restrictTo('admin'));

/**
 * @swagger
 * /ai/generate:
 *   post:
 *     summary: Generate a complete quiz automatically using OpenAI LLM (Admin only)
 *     tags: [AI Generation Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - topic
 *               - difficulty
 *               - numQuestions
 *               - categoryId
 *             properties:
 *               topic:
 *                 type: string
 *                 example: JavaScript Closures
 *               difficulty:
 *                 type: string
 *                 enum: [easy, medium, hard]
 *                 example: medium
 *               numQuestions:
 *                 type: integer
 *                 example: 5
 *               categoryId:
 *                 type: string
 *                 example: 60b8a1c8f1a23b5c6d8e9f01
 *     responses:
 *       201:
 *         description: Quiz generated and saved
 */
router.post('/generate', aiLimiter, validate(aiQuizGenerateSchema), aiController.generateQuiz);

module.exports = router;
