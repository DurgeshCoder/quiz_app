const express = require('express');
const router = express.Router();

const quizController = require('../controllers/quizController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validationMiddleware');
const { quizSchema } = require('../utils/validationSchemas');

// Require login for all quiz routes
router.use(protect);

/**
 * @swagger
 * /quizzes:
 *   get:
 *     summary: Get all quizzes with search, pagination, category and tags filters
 *     tags: [Quizzes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: difficulty
 *         schema:
 *           type: string
 *           enum: [easy, medium, hard]
 *       - in: query
 *         name: tags
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/', quizController.getQuizzes);

/**
 * @swagger
 * /quizzes/{id}:
 *   get:
 *     summary: Get details of a single quiz
 *     tags: [Quizzes]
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
router.get('/:id', quizController.getQuizById);

/**
 * @swagger
 * /quizzes/{id}/questions:
 *   get:
 *     summary: Fetch quiz questions (Strips correct answers for regular users)
 *     tags: [Quizzes]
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
router.get('/:id/questions', quizController.getQuizQuestions);

// Admin-only management routes
/**
 * @swagger
 * /quizzes:
 *   post:
 *     summary: Create a new quiz (Admin only)
 *     tags: [Quizzes Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - category
 *               - timer
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               difficulty:
 *                 type: string
 *                 enum: [easy, medium, hard]
 *               timer:
 *                 type: integer
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Created
 */
router.post('/', restrictTo('admin'), validate(quizSchema), quizController.createQuiz);

/**
 * @swagger
 * /quizzes/{id}:
 *   put:
 *     summary: Update quiz details (Admin only)
 *     tags: [Quizzes Admin]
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
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               difficulty:
 *                 type: string
 *               timer:
 *                 type: integer
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Updated
 */
router.put('/:id', restrictTo('admin'), validate(quizSchema), quizController.updateQuiz);

/**
 * @swagger
 * /quizzes/{id}:
 *   delete:
 *     summary: Delete quiz and associated questions (Admin only)
 *     tags: [Quizzes Admin]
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
 *         description: Deleted
 */
router.delete('/:id', restrictTo('admin'), quizController.deleteQuiz);

module.exports = router;
