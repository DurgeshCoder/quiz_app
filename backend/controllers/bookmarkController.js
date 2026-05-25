const Bookmark = require('../models/Bookmark');
const Quiz = require('../models/Quiz');
const { ApiError } = require('../middlewares/errorMiddleware');

const addBookmark = async (req, res, next) => {
  try {
    const { quizId } = req.params;
    const userId = req.user._id;

    // Check if quiz exists
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return next(new ApiError(404, 'Quiz not found'));
    }

    // Check if already bookmarked
    const existingBookmark = await Bookmark.findOne({ user: userId, quiz: quizId });
    if (existingBookmark) {
      return res.status(200).json({
        status: 'success',
        message: 'Quiz is already bookmarked',
      });
    }

    await Bookmark.create({ user: userId, quiz: quizId });

    res.status(201).json({
      status: 'success',
      message: 'Quiz bookmarked successfully',
    });
  } catch (error) {
    next(error);
  }
};

const removeBookmark = async (req, res, next) => {
  try {
    const { quizId } = req.params;
    const userId = req.user._id;

    const bookmark = await Bookmark.findOneAndDelete({ user: userId, quiz: quizId });
    if (!bookmark) {
      return next(new ApiError(404, 'Bookmark not found'));
    }

    res.status(200).json({
      status: 'success',
      message: 'Bookmark removed successfully',
    });
  } catch (error) {
    next(error);
  }
};

const getBookmarkedQuizzes = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const bookmarks = await Bookmark.find({ user: userId }).populate({
      path: 'quiz',
      populate: [
        { path: 'category', select: 'name' },
        { path: 'createdBy', select: 'name' },
      ],
    });

    // Filter out bookmarks where the quiz might have been deleted in the meantime
    const activeBookmarks = bookmarks.filter((b) => b.quiz !== null);
    const quizzes = activeBookmarks.map((b) => {
      const quizObj = b.quiz.toObject();
      quizObj.isBookmarked = true;
      return quizObj;
    });

    res.status(200).json({
      status: 'success',
      results: quizzes.length,
      data: {
        quizzes,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addBookmark,
  removeBookmark,
  getBookmarkedQuizzes,
};
