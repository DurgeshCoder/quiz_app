const Leaderboard = require('../models/Leaderboard');
const Quiz = require('../models/Quiz');
const { ApiError } = require('../middlewares/errorMiddleware');

const getQuizLeaderboard = async (req, res, next) => {
  try {
    const { quizId } = req.params;

    // Check if quiz exists
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return next(new ApiError(404, 'Quiz not found'));
    }

    // Get top 50 scores for the quiz
    const rankings = await Leaderboard.find({ quiz: quizId })
      .populate('user', 'name avatar')
      .sort({ score: -1, timeTaken: 1 })
      .limit(50);

    // Map rankings to include rank number
    const ranks = rankings.map((r, index) => ({
      rank: index + 1,
      userId: r.user._id,
      name: r.user.name,
      avatar: r.user.avatar,
      score: r.score,
      timeTaken: r.timeTaken,
      completedAt: r.updatedAt,
    }));

    // Find current user's specific rank
    let userRank = null;
    if (req.user) {
      // Find all records to locate user's exact ranking
      const allRankings = await Leaderboard.find({ quiz: quizId }).sort({ score: -1, timeTaken: 1 });
      const userIndex = allRankings.findIndex(
        (r) => r.user.toString() === req.user._id.toString()
      );

      if (userIndex !== -1) {
        userRank = {
          rank: userIndex + 1,
          score: allRankings[userIndex].score,
          timeTaken: allRankings[userIndex].timeTaken,
        };
      }
    }

    res.status(200).json({
      status: 'success',
      data: {
        quiz: {
          id: quiz._id,
          title: quiz.title,
        },
        leaderboard: ranks,
        currentUserRank: userRank,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getGlobalLeaderboard = async (req, res, next) => {
  try {
    // A nice addition: global ranking based on aggregate scores or sum of scores across all quizzes!
    // Let's aggregate total score and total time taken grouped by user
    const rankings = await Leaderboard.aggregate([
      {
        $group: {
          _id: '$user',
          totalScore: { $sum: '$score' },
          totalTime: { $sum: '$timeTaken' },
          quizzesSolved: { $sum: 1 },
        },
      },
      { $sort: { totalScore: -1, quizzesSolved: -1, totalTime: 1 } },
      { $limit: 20 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userDetails',
        },
      },
      { $unwind: '$userDetails' },
      {
        $project: {
          userId: '$_id',
          name: '$userDetails.name',
          avatar: '$userDetails.avatar',
          totalScore: 1,
          totalTime: 1,
          quizzesSolved: 1,
          _id: 0,
        },
      },
    ]);

    const mappedRankings = rankings.map((r, index) => ({
      rank: index + 1,
      ...r,
    }));

    res.status(200).json({
      status: 'success',
      data: {
        leaderboard: mappedRankings,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getQuizLeaderboard,
  getGlobalLeaderboard,
};
