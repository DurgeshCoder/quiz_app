const { z } = require('zod');

// Helper to validate MongoDB ObjectId
const objectIdRegex = /^[0-9a-fA-F]{24}$/;
const objectIdSchema = z.string().regex(objectIdRegex, { message: 'Invalid MongoDB ObjectId' });

// Auth Schemas
const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(50, 'Name cannot exceed 50 characters'),
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(50, 'Name cannot exceed 50 characters').optional(),
  email: z.string().trim().email('Invalid email address').optional(),
});

const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, 'Old password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

// Category Schemas
const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name must be at least 2 characters').max(50, 'Category name cannot exceed 50 characters'),
  description: z.string().max(200, 'Description cannot exceed 200 characters').optional(),
  image: z.string().optional(),
});

// Quiz Schemas
const quizSchema = z.object({
  title: z.string().trim().min(3, 'Quiz title must be at least 3 characters').max(100, 'Title cannot exceed 100 characters'),
  description: z.string().trim().min(10, 'Quiz description must be at least 10 characters').max(500, 'Description cannot exceed 500 characters'),
  category: objectIdSchema,
  difficulty: z.enum(['easy', 'medium', 'hard']),
  timer: z.number().int().min(1, 'Timer must be at least 1 minute'),
  tags: z.array(z.string().trim()).optional(),
  isPublished: z.boolean().optional(),
});

// Question Schemas
const questionSchema = z.object({
  quiz: objectIdSchema,
  text: z.string().trim().min(3, 'Question text must be at least 3 characters'),
  options: z.array(z.string().trim()).min(2, 'A question must have at least 2 options'),
  correctAnswers: z.array(z.number().int().nonnegative()).min(1, 'At least 1 correct answer index is required'),
  explanation: z.string().optional(),
});

// Bulk Upload Schemas
const bulkQuestionsSchema = z.object({
  questions: z.array(
    z.object({
      text: z.string().trim().min(3, 'Question text must be at least 3 characters'),
      options: z.array(z.string().trim()).min(2, 'A question must have at least 2 options'),
      correctAnswers: z.array(z.number().int().nonnegative()).min(1, 'At least 1 correct answer index is required'),
      explanation: z.string().optional(),
    })
  ).min(1, 'At least one question is required for bulk upload'),
});

// Quiz Attempt progressive save / submit schema
const attemptAnswerSchema = z.object({
  questionId: objectIdSchema,
  selectedAnswers: z.array(z.number().int().nonnegative()),
});

const submitAttemptSchema = z.object({
  answers: z.array(attemptAnswerSchema),
  timeTaken: z.number().int().nonnegative('Time taken must be a positive integer'),
});

// AI Quiz Generation Schema
const aiQuizGenerateSchema = z.object({
  topic: z.string().trim().min(2, 'Topic is required and must be at least 2 characters'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  numQuestions: z.number().int().min(1, 'Must generate at least 1 question').max(20, 'Maximum 20 questions can be generated at a time'),
  categoryId: objectIdSchema,
});

module.exports = {
  objectIdSchema,
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
  categorySchema,
  quizSchema,
  questionSchema,
  bulkQuestionsSchema,
  attemptAnswerSchema,
  submitAttemptSchema,
  aiQuizGenerateSchema,
};
