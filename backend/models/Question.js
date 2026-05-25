const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: [true, 'Question must belong to a quiz'],
      index: true,
    },
    text: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
    },
    options: {
      type: [String],
      required: [true, 'Question options are required'],
      validate: {
        validator: function (val) {
          return val && val.length >= 2;
        },
        message: 'A question must have at least 2 options',
      },
    },
    correctAnswers: {
      type: [Number], // Array of indices (0, 1, 2, 3) pointing to correct options
      required: [true, 'Correct answer index is required'],
      validate: {
        validator: function (val) {
          return val && val.length >= 1;
        },
        message: 'A question must have at least 1 correct answer',
      },
    },
    explanation: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// After saving or deleting a question, let's update the quiz questionsCount
const updateQuizQuestionsCount = async function (quizId) {
  const Quiz = mongoose.model('Quiz');
  const count = await mongoose.model('Question').countDocuments({ quiz: quizId });
  await Quiz.findByIdAndUpdate(quizId, { questionsCount: count });
};

questionSchema.post('save', async function () {
  await updateQuizQuestionsCount(this.quiz);
});

questionSchema.post('findOneAndDelete', async function (doc) {
  if (doc) {
    await updateQuizQuestionsCount(doc.quiz);
  }
});

module.exports = mongoose.model('Question', questionSchema);
