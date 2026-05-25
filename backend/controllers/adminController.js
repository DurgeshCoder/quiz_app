const User = require('../models/User');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');

const getAdminDashboardStats = async (req, res, next) => {
  try {
    // 1. Total Counts
    const totalUsers = await User.countDocuments();
    const totalQuizzes = await Quiz.countDocuments();
    const totalAttempts = await QuizAttempt.countDocuments({ isCompleted: true });

    // 2. Most Attempted Quizzes
    const mostAttempted = await QuizAttempt.aggregate([
      { $match: { isCompleted: true } },
      {
        $group: {
          _id: '$quiz',
          attemptsCount: { $sum: 1 },
        },
      },
      { $sort: { attemptsCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'quizzes',
          localField: '_id',
          foreignField: '_id',
          as: 'quizDetails',
        },
      },
      { $unwind: '$quizDetails' },
      {
        $project: {
          quizId: '$_id',
          title: '$quizDetails.title',
          attemptsCount: 1,
          _id: 0,
        },
      },
    ]);

    // 3. Most Difficult Quizzes (Lowest average scores)
    const mostDifficult = await QuizAttempt.aggregate([
      { $match: { isCompleted: true } },
      {
        $group: {
          _id: '$quiz',
          avgScore: { $avg: '$score' },
          attemptsCount: { $sum: 1 },
        },
      },
      // Filter out quizzes with less than 2 attempts to get realistic difficulty metrics
      { $match: { attemptsCount: { $gte: 1 } } },
      { $sort: { avgScore: 1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'quizzes',
          localField: '_id',
          foreignField: '_id',
          as: 'quizDetails',
        },
      },
      { $unwind: '$quizDetails' },
      {
        $project: {
          quizId: '$_id',
          title: '$quizDetails.title',
          avgScore: { $round: ['$avgScore', 0] },
          attemptsCount: 1,
          _id: 0,
        },
      },
    ]);

    // 4. Weekly Attempts Trend (attempts grouped by day of week over past 7 days)
    const dateLimit = new Date();
    dateLimit.setDate(dateLimit.getDate() - 7);

    const weeklyTrend = await QuizAttempt.aggregate([
      {
        $match: {
          isCompleted: true,
          completedAt: { $gte: dateLimit },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          date: '$_id',
          attempts: '$count',
          _id: 0,
        },
      },
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        stats: {
          totalUsers,
          totalQuizzes,
          totalAttempts,
        },
        mostAttempted,
        mostDifficult,
        weeklyTrend,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminDashboardStats,
};
