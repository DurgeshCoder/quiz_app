const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const QuizAttempt = require('../models/QuizAttempt');
const Bookmark = require('../models/Bookmark');
const { ApiError } = require('../middlewares/errorMiddleware');

const createQuiz = async (req, res, next) => {
  try {
    const quizData = {
      ...req.body,
      createdBy: req.user._id,
    };

    const quiz = await Quiz.create(quizData);

    res.status(201).json({
      status: 'success',
      data: {
        quiz,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getQuizzes = async (req, res, next) => {
  try {
    // Build query object
    const queryObj = {};

    // For regular users, only show published quizzes
    const isAdmin = req.user && req.user.role && req.user.role.name === 'admin';
    if (!isAdmin) {
      queryObj.isPublished = true;
    } else if (req.query.isPublished !== undefined) {
      queryObj.isPublished = req.query.isPublished === 'true';
    }

    // Search filter
    if (req.query.search) {
      queryObj.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    // Category filter
    if (req.query.category) {
      queryObj.category = req.query.category;
    }

    // Difficulty filter
    if (req.query.difficulty) {
      queryObj.difficulty = req.query.difficulty;
    }

    // Tags filter
    if (req.query.tags) {
      const tagsArray = req.query.tags.split(',');
      queryObj.tags = { $all: tagsArray };
    }

    // Execute query with pagination & sorting
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    let sort = '-createdAt'; // default sort
    if (req.query.sort) {
      sort = req.query.sort.split(',').join(' ');
    }

    const quizzes = await Quiz.find(queryObj)
      .populate('category', 'name')
      .populate('createdBy', 'name')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const totalQuizzes = await Quiz.countDocuments(queryObj);

    // If user is logged in, attach bookmark information
    let bookmarks = [];
    if (req.user) {
      const userBookmarks = await Bookmark.find({ user: req.user._id });
      bookmarks = userBookmarks.map((b) => b.quiz.toString());
    }

    const quizzesWithBookmarks = quizzes.map((quiz) => {
      const quizObj = quiz.toObject();
      quizObj.isBookmarked = bookmarks.includes(quiz._id.toString());
      return quizObj;
    });

    res.status(200).json({
      status: 'success',
      results: quizzesWithBookmarks.length,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(totalQuizzes / limit),
        totalResults: totalQuizzes,
      },
      data: {
        quizzes: quizzesWithBookmarks,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('category', 'name')
      .populate('createdBy', 'name');

    if (!quiz) {
      return next(new ApiError(404, 'Quiz not found'));
    }

    // If quiz is not published and user is not admin, deny access
    const isAdmin = req.user && req.user.role && req.user.role.name === 'admin';
    if (!quiz.isPublished && !isAdmin) {
      return next(new ApiError(403, 'You do not have permission to view this unpublished quiz'));
    }

    // Check bookmark
    let isBookmarked = false;
    if (req.user) {
      const bookmark = await Bookmark.findOne({ user: req.user._id, quiz: quiz._id });
      isBookmarked = !!bookmark;
    }

    const quizObj = quiz.toObject();
    quizObj.isBookmarked = isBookmarked;

    res.status(200).json({
      status: 'success',
      data: {
        quiz: quizObj,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Retrieve quiz questions
// If user is not admin, STRIP the correct answers so they can't cheat!
const getQuizQuestions = async (req, res, next) => {
  try {
    const { id } = req.params;
    const quiz = await Quiz.findById(id);
    if (!quiz) {
      return next(new ApiError(404, 'Quiz not found'));
    }

    const isAdmin = req.user && req.user.role && req.user.role.name === 'admin';
    if (!quiz.isPublished && !isAdmin) {
      return next(new ApiError(403, 'Quiz is not available'));
    }

    // Fetch questions
    let questions;
    if (isAdmin) {
      // Admins get everything
      questions = await Question.find({ quiz: id });
    } else {
      // Regular users get questions without correctAnswers
      questions = await Question.find({ quiz: id }).select('-correctAnswers');
    }

    res.status(200).json({
      status: 'success',
      results: questions.length,
      data: {
        questions,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateQuiz = async (req, res, next) => {
  try {
    const { id } = req.params;
    const quiz = await Quiz.findById(id);

    if (!quiz) {
      return next(new ApiError(404, 'Quiz not found'));
    }

    // Update fields
    const allowedUpdates = ['title', 'description', 'thumbnail', 'category', 'difficulty', 'timer', 'tags', 'isPublished'];
    allowedUpdates.forEach((update) => {
      if (req.body[update] !== undefined) {
        quiz[update] = req.body[update];
      }
    });

    await quiz.save();

    const updatedQuiz = await Quiz.findById(id).populate('category', 'name').populate('createdBy', 'name');

    res.status(200).json({
      status: 'success',
      data: {
        quiz: updatedQuiz,
      },
    });
  } catch (error) {
    next(error);
  }
};

const deleteQuiz = async (req, res, next) => {
  try {
    const { id } = req.params;
    const quiz = await Quiz.findById(id);

    if (!quiz) {
      return next(new ApiError(404, 'Quiz not found'));
    }

    // Cascade delete: delete all associated questions, attempts, and bookmarks
    await Question.deleteMany({ quiz: id });
    await QuizAttempt.deleteMany({ quiz: id });
    await Bookmark.deleteMany({ quiz: id });

    await Quiz.findByIdAndDelete(id);

    res.status(200).json({
      status: 'success',
      message: 'Quiz and all associated questions/attempts/bookmarks deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createQuiz,
  getQuizzes,
  getQuizById,
  getQuizQuestions,
  updateQuiz,
  deleteQuiz,
};
