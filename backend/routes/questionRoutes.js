const express = require('express');
const router = express.Router();

const questionController = require('../controllers/questionController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validationMiddleware');
const { questionSchema, bulkQuestionsSchema } = require('../utils/validationSchemas');

// Require login & admin privileges for all question routes
router.use(protect);
router.use(restrictTo('admin'));

/**
 * @swagger
 * /questions:
 *   post:
 *     summary: Add a new question to a quiz (Admin only)
 *     tags: [Questions Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quiz
 *               - text
 *               - options
 *               - correctAnswers
 *             properties:
 *               quiz:
 *                 type: string
 *               text:
 *                 type: string
 *               options:
 *                 type: array
 *                 items:
 *                   type: string
 *               correctAnswers:
 *                 type: array
 *                 items:
 *                   type: integer
 *               explanation:
 *                 type: string
 *     responses:
 *       201:
 *         description: Created
 */
router.post('/', validate(questionSchema), questionController.createQuestion);

/**
 * @swagger
 * /questions/{id}:
 *   put:
 *     summary: Update an existing question (Admin only)
 *     tags: [Questions Admin]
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
 *               text:
 *                 type: string
 *               options:
 *                 type: array
 *                 items:
 *                   type: string
 *               correctAnswers:
 *                 type: array
 *                 items:
 *                   type: integer
 *               explanation:
 *                 type: string
 *     responses:
 *       200:
 *         description: Updated
 */
router.put('/:id', questionController.updateQuestion);

/**
 * @swagger
 * /questions/{id}:
 *   delete:
 *     summary: Delete a question (Admin only)
 *     tags: [Questions Admin]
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
router.delete('/:id', questionController.deleteQuestion);

/**
 * @swagger
 * /questions/bulk/{quizId}:
 *   post:
 *     summary: Upload questions in bulk to a quiz (Admin only)
 *     tags: [Questions Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: quizId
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
 *               - questions
 *             properties:
 *               questions:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - text
 *                     - options
 *                     - correctAnswers
 *                   properties:
 *                     text:
 *                       type: string
 *                     options:
 *                       type: array
 *                       items:
 *                         type: string
 *                     correctAnswers:
 *                       type: array
 *                       items:
 *                         type: integer
 *                     explanation:
 *                       type: string
 *     responses:
 *       201:
 *         description: Bulk created
 */
router.post('/bulk/:quizId', validate(bulkQuestionsSchema), questionController.bulkUploadQuestions);

module.exports = router;
