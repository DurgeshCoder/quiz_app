const Question = require('../models/Question');
const Quiz = require('../models/Quiz');
const { ApiError } = require('../middlewares/errorMiddleware');

const createQuestion = async (req, res, next) => {
  try {
    const { quiz, text, options, correctAnswers, explanation } = req.body;

    // Check if quiz exists
    const quizExists = await Quiz.findById(quiz);
    if (!quizExists) {
      return next(new ApiError(404, 'Quiz not found'));
    }

    // Validate correctAnswers indices
    const invalidIndex = correctAnswers.some(
      (idx) => idx < 0 || idx >= options.length
    );
    if (invalidIndex) {
      return next(new ApiError(400, 'Correct answer index must correspond to options indices'));
    }

    const question = await Question.create({
      quiz,
      text,
      options,
      correctAnswers,
      explanation,
    });

    res.status(201).json({
      status: 'success',
      data: {
        question,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { text, options, correctAnswers, explanation } = req.body;

    const question = await Question.findById(id);
    if (!question) {
      return next(new ApiError(404, 'Question not found'));
    }

    if (text) question.text = text;
    if (options) question.options = options;
    if (correctAnswers) {
      const opts = options || question.options;
      const invalidIndex = correctAnswers.some((idx) => idx < 0 || idx >= opts.length);
      if (invalidIndex) {
        return next(new ApiError(400, 'Correct answer index must correspond to options indices'));
      }
      question.correctAnswers = correctAnswers;
    }
    if (explanation !== undefined) question.explanation = explanation;

    await question.save();

    res.status(200).json({
      status: 'success',
      data: {
        question,
      },
    });
  } catch (error) {
    next(error);
  }
};

const deleteQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const question = await Question.findById(id);

    if (!question) {
      return next(new ApiError(404, 'Question not found'));
    }

    // Using findByIdAndDelete so that the findOneAndDelete post hook fires
    await Question.findByIdAndDelete(id);

    res.status(200).json({
      status: 'success',
      message: 'Question deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

const bulkUploadQuestions = async (req, res, next) => {
  try {
    const { quizId } = req.params;
    const { questions } = req.body;

    // Check if quiz exists
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return next(new ApiError(404, 'Quiz not found'));
    }

    // Validate and attach quizId to each question
    const questionsToInsert = questions.map((q) => {
      const invalidIndex = q.correctAnswers.some(
        (idx) => idx < 0 || idx >= q.options.length
      );
      if (invalidIndex) {
        throw new ApiError(400, `Question "${q.text}" has invalid correct answer indices`);
      }
      return {
        ...q,
        quiz: quizId,
      };
    });

    // Bulk insert questions
    const createdQuestions = await Question.insertMany(questionsToInsert);

    // Update questionsCount in Quiz (since insertMany bypasses mongoose save hook)
    const count = await Question.countDocuments({ quiz: quizId });
    quiz.questionsCount = count;
    await quiz.save();

    res.status(201).json({
      status: 'success',
      results: createdQuestions.length,
      data: {
        questions: createdQuestions,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createQuestion,
  updateQuestion,
  deleteQuestion,
  bulkUploadQuestions,
};
