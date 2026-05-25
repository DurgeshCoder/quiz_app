const { OpenAI } = require('openai');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const Category = require('../models/Category');
const logger = require('../config/logger');
const { ApiError } = require('../middlewares/errorMiddleware');

// Initialize OpenAI client
const apiKey = process.env.OPENAI_API_KEY;
const openai = new OpenAI({
  apiKey: apiKey === 'mock_key_for_now' ? 'dummy' : apiKey,
});

/**
 * Generate quiz questions using OpenAI LLM and store to DB
 * @param {string} topic - The topic of the quiz
 * @param {string} difficulty - easy | medium | hard
 * @param {number} numQuestions - number of questions to generate
 * @param {string} categoryId - Category DB ObjectId
 * @param {string} creatorId - Creator Admin DB ObjectId
 */
const generateQuiz = async (topic, difficulty, numQuestions, categoryId, creatorId) => {
  // Verify category exists
  const category = await Category.findById(categoryId);
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  let quizData = null;

  // Check if we should use mock fallback
  if (!apiKey || apiKey === 'mock_key_for_now' || apiKey.startsWith('your_')) {
    logger.warn('Using Mock AI Quiz Generator (no valid OpenAI key provided)');
    quizData = generateMockQuiz(topic, difficulty, numQuestions);
  } else {
    // Attempt actual OpenAI API call with retry mechanism
    let retries = 3;
    while (retries > 0 && !quizData) {
      try {
        const response = await openai.chat.completions.create({
          model: 'gpt-4o-mini', // Cost-effective and structured JSON capable
          messages: [
            {
              role: 'system',
              content: `You are an expert quiz creator. Generate a complete multiple choice quiz about the user's topic in JSON format.
The JSON output MUST follow this exact schema:
{
  "title": "A catchy, short title for the quiz",
  "description": "An engaging, descriptive summary of what the quiz covers",
  "questions": [
    {
      "text": "The question text, clear and concise",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswers": [0], // Array of index integers (0-based) pointing to correct options (e.g. 0 matches "Option A")
      "explanation": "Brief explanation of why the correct option is right"
    }
  ]
}
Ensure exactly ${numQuestions} questions are generated. Ensure difficulty is tuned to: ${difficulty}. Output must be VALID JSON and nothing else.`,
            },
            {
              role: 'user',
              content: `Topic: ${topic}
Difficulty: ${difficulty}
Questions count: ${numQuestions}`,
            },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.7,
          max_tokens: 2500,
        });

        const rawContent = response.choices[0].message.content;
        quizData = JSON.parse(rawContent);

        // Validate parsed structures
        if (!quizData.title || !quizData.description || !Array.isArray(quizData.questions)) {
          throw new Error('AI response structure invalid');
        }
      } catch (err) {
        retries--;
        logger.error(`OpenAI generation attempt failed: ${err.message}. Retries remaining: ${retries}`);
        if (retries === 0) {
          throw new ApiError(502, `Failed to generate quiz from OpenAI API after multiple attempts: ${err.message}`);
        }
      }
    }
  }

  // Auto-Save generated quiz to MongoDB
  const quiz = await Quiz.create({
    title: quizData.title,
    description: quizData.description,
    category: categoryId,
    difficulty: difficulty,
    timer: Math.max(5, numQuestions * 1.5), // Allocate 1.5 mins per question
    tags: [topic.toLowerCase(), 'ai-generated'],
    isPublished: true, // Auto publish generated quizzes
    createdBy: creatorId,
    questionsCount: quizData.questions.length,
  });

  // Save questions
  const questionsToInsert = quizData.questions.map((q) => ({
    quiz: quiz._id,
    text: q.text,
    options: q.options,
    correctAnswers: q.correctAnswers,
    explanation: q.explanation || 'No explanation provided.',
  }));

  const savedQuestions = await Question.insertMany(questionsToInsert);

  return {
    quiz,
    questions: savedQuestions,
  };
};

/**
 * Generate highly detailed mock quizzes for development sandbox when API key is missing
 */
function generateMockQuiz(topic, difficulty, numQuestions) {
  const questions = [];
  for (let i = 1; i <= numQuestions; i++) {
    questions.push({
      text: `Mock AI Question ${i}: What is the core characteristic of ${topic} when running under ${difficulty} parameters?`,
      options: [
        `Option A: Primary feature which satisfies developer needs`,
        `Option B: Secondary feature which adds stability`,
        `Option C: Tertiary execution parameter`,
        `Option D: None of the above`,
      ],
      correctAnswers: [0], // first index correct
      explanation: `Option A represents the primary design choice for ${topic} in typical ${difficulty} architectures.`,
    });
  }

  return {
    title: `Exploring ${topic} (${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)})`,
    description: `An AI-generated exploration covering ${topic}. Great for testing your foundational capabilities!`,
    questions,
  };
}

module.exports = {
  generateQuiz,
};
