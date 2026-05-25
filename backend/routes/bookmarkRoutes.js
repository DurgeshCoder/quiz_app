const express = require('express');
const router = express.Router();

const bookmarkController = require('../controllers/bookmarkController');
const { protect } = require('../middlewares/authMiddleware');

// All bookmark routes require authentication
router.use(protect);

/**
 * @swagger
 * /bookmarks:
 *   get:
 *     summary: View bookmarked quizzes
 *     tags: [Bookmarks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/', bookmarkController.getBookmarkedQuizzes);

/**
 * @swagger
 * /bookmarks/{quizId}:
 *   post:
 *     summary: Bookmark a quiz
 *     tags: [Bookmarks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: quizId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Bookmarked
 */
router.post('/:quizId', bookmarkController.addBookmark);

/**
 * @swagger
 * /bookmarks/{quizId}:
 *   delete:
 *     summary: Remove bookmark from a quiz
 *     tags: [Bookmarks]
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
 *         description: Bookmark removed
 */
router.delete('/:quizId', bookmarkController.removeBookmark);

module.exports = router;
