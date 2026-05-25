const attemptService = require('../services/attemptService');
const QuizAttempt = require('../models/QuizAttempt');
const mongoose = require('mongoose');

const startAttempt = async (req, res, next) => {
  try {
    const { quizId } = req.body;
    const attempt = await attemptService.startAttempt(req.user._id, quizId);
    res.status(201).json({
      status: 'success',
      data: {
        attempt,
      },
    });
  } catch (error) {
    next(error);
  }
};

const saveProgressiveAnswers = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { answers } = req.body;
    const attempt = await attemptService.saveProgressiveAnswers(req.user._id, id, answers);
    res.status(200).json({
      status: 'success',
      message: 'Answers saved progressively',
      data: {
        attemptId: attempt._id,
      },
    });
  } catch (error) {
    next(error);
  }
};

const submitAttempt = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await attemptService.submitAttempt(req.user._id, id, req.body);
    res.status(200).json({
      status: 'success',
      message: 'Quiz attempt graded and submitted successfully',
      data: {
        attempt: result,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getAttemptResult = async (req, res, next) => {
  try {
    const { id } = req.params;
    const attempt = await attemptService.getAttemptResult(req.user._id, id);
    res.status(200).json({
      status: 'success',
      data: {
        attempt,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getUserHistory = async (req, res, next) => {
  try {
    const attempts = await QuizAttempt.find({ user: req.user._id, isCompleted: true })
      .populate({
        path: 'quiz',
        populate: { path: 'category', select: 'name' },
      })
      .sort('-completedAt');

    res.status(200).json({
      status: 'success',
      results: attempts.length,
      data: {
        attempts,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getUserDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Total quizzes attempted
    const totalAttempts = await QuizAttempt.countDocuments({ user: userId, isCompleted: true });

    // Highest score
    const highestScoreAttempt = await QuizAttempt.findOne({ user: userId, isCompleted: true })
      .sort('-score')
      .select('score');
    const highestScore = highestScoreAttempt ? highestScoreAttempt.score : 0;

    // Average score & average time taken
    const avgStats = await QuizAttempt.aggregate([
      { $match: { user: userId, isCompleted: true } },
      {
        $group: {
          _id: null,
          avgScore: { $avg: '$score' },
          avgTime: { $avg: '$timeTaken' },
        },
      },
    ]);

    const averageScore = avgStats.length > 0 ? Math.round(avgStats[0].avgScore) : 0;
    const averageTimeTaken = avgStats.length > 0 ? Math.round(avgStats[0].avgTime) : 0;

    // Recent activity (last 5 attempts)
    const recentActivity = await QuizAttempt.find({ user: userId, isCompleted: true })
      .populate('quiz', 'title category timer')
      .sort('-completedAt')
      .limit(5);

    // Performance analytics (attempts grouped by category)
    const categoryPerformance = await QuizAttempt.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          isCompleted: true,
        },
      },
      {
        $lookup: {
          from: 'quizzes',
          localField: 'quiz',
          foreignField: '_id',
          as: 'quizDetails',
        },
      },
      { $unwind: '$quizDetails' },
      {
        $lookup: {
          from: 'categories',
          localField: 'quizDetails.category',
          foreignField: '_id',
          as: 'categoryDetails',
        },
      },
      { $unwind: '$categoryDetails' },
      {
        $group: {
          _id: '$categoryDetails.name',
          attemptsCount: { $sum: 1 },
          averageScore: { $avg: '$score' },
        },
      },
      {
        $project: {
          category: '$_id',
          attemptsCount: 1,
          averageScore: { $round: ['$averageScore', 0] },
          _id: 0,
        },
      },
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        stats: {
          totalAttempts,
          highestScore,
          averageScore,
          averageTimeTaken,
        },
        recentActivity,
        categoryPerformance,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  startAttempt,
  saveProgressiveAnswers,
  submitAttempt,
  getAttemptResult,
  getUserHistory,
  getUserDashboardStats,
};
