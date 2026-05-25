const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const QuizAttempt = require('../models/QuizAttempt');
const Leaderboard = require('../models/Leaderboard');
const { ApiError } = require('../middlewares/errorMiddleware');

const startAttempt = async (userId, quizId) => {
  // Check if quiz exists and is published
  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found');
  }
  if (!quiz.isPublished) {
    throw new ApiError(403, 'Quiz is not available for attempts');
  }

  // Create new attempt
  const attempt = await QuizAttempt.create({
    user: userId,
    quiz: quizId,
    startedAt: new Date(),
    isCompleted: false,
    answers: [],
  });

  return attempt;
};

const saveProgressiveAnswers = async (userId, attemptId, answers) => {
  const attempt = await QuizAttempt.findOne({ _id: attemptId, user: userId });
  if (!attempt) {
    throw new ApiError(404, 'Quiz attempt not found');
  }
  if (attempt.isCompleted) {
    throw new ApiError(400, 'Cannot save answers on a completed attempt');
  }

  // format progressive answers
  const formattedAnswers = answers.map((ans) => ({
    question: ans.questionId,
    selectedAnswers: ans.selectedAnswers,
  }));

  attempt.answers = formattedAnswers;
  await attempt.save();

  return attempt;
};

const submitAttempt = async (userId, attemptId, submissionData) => {
  const { answers, timeTaken } = submissionData;

  const attempt = await QuizAttempt.findOne({ _id: attemptId, user: userId }).populate('quiz');
  if (!attempt) {
    throw new ApiError(404, 'Quiz attempt not found');
  }
  if (attempt.isCompleted) {
    throw new ApiError(400, 'Attempt has already been submitted');
  }

  // Fetch all questions for this quiz to grade
  const questions = await Question.find({ quiz: attempt.quiz._id });
  if (questions.length === 0) {
    throw new ApiError(400, 'Quiz does not have any questions');
  }

  // Map submission answers by questionId for fast lookup
  const submissionMap = new Map();
  answers.forEach((ans) => {
    submissionMap.set(ans.questionId.toString(), ans.selectedAnswers);
  });

  let correctAnswersCount = 0;
  const gradedAnswers = [];

  questions.forEach((question) => {
    const qIdStr = question._id.toString();
    const selected = submissionMap.get(qIdStr) || [];
    
    // Sort both arrays to check equivalence
    const sortedSelected = [...selected].sort((a, b) => a - b);
    const sortedCorrect = [...question.correctAnswers].sort((a, b) => a - b);
    
    const isCorrect = 
      sortedSelected.length === sortedCorrect.length && 
      sortedSelected.every((val, index) => val === sortedCorrect[index]);

    if (isCorrect) {
      correctAnswersCount++;
    }

    gradedAnswers.push({
      question: question._id,
      selectedAnswers: selected,
      isCorrect,
    });
  });

  // Calculate score (percentage)
  const score = Math.round((correctAnswersCount / questions.length) * 100);

  // Update attempt status
  attempt.answers = gradedAnswers;
  attempt.score = score;
  attempt.totalQuestions = questions.length;
  attempt.correctAnswersCount = correctAnswersCount;
  attempt.timeTaken = timeTaken;
  attempt.isCompleted = true;
  attempt.completedAt = new Date();

  await attempt.save();

  // Update Leaderboard: Check if user has a higher record for this quiz
  const existingRecord = await Leaderboard.findOne({ quiz: attempt.quiz._id, user: userId });
  if (!existingRecord) {
    await Leaderboard.create({
      quiz: attempt.quiz._id,
      user: userId,
      score: score,
      timeTaken: timeTaken,
      attempt: attempt._id,
    });
  } else {
    // If score is strictly higher, or if score is equal but time taken is lower, update!
    if (
      score > existingRecord.score ||
      (score === existingRecord.score && timeTaken < existingRecord.timeTaken)
    ) {
      existingRecord.score = score;
      existingRecord.timeTaken = timeTaken;
      existingRecord.attempt = attempt._id;
      await existingRecord.save();
    }
  }

  // Populate attempt details for response (including correctAnswers and explanation)
  const populatedAttempt = await QuizAttempt.findById(attempt._id)
    .populate({
      path: 'answers.question',
      select: 'text options correctAnswers explanation',
    })
    .populate('quiz', 'title category timer');

  return populatedAttempt;
};

const getAttemptResult = async (userId, attemptId) => {
  const attempt = await QuizAttempt.findOne({ _id: attemptId, user: userId })
    .populate({
      path: 'answers.question',
      select: 'text options correctAnswers explanation',
    })
    .populate('quiz', 'title category timer');

  if (!attempt) {
    throw new ApiError(404, 'Quiz attempt not found');
  }

  return attempt;
};

module.exports = {
  startAttempt,
  saveProgressiveAnswers,
  submitAttempt,
  getAttemptResult,
};
