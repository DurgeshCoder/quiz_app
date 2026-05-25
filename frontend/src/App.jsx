import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import { ToastContainer } from './components/common/Toast';

// Lazy loading pages for optimized chunks loading
const Landing = lazy(() => import('./pages/Landing'));
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Bookmarks = lazy(() => import('./pages/Bookmarks'));
const History = lazy(() => import('./pages/History'));
const Leaderboard = lazy(() => import('./pages/Leaderboard'));
const Profile = lazy(() => import('./pages/Profile'));
const QuizDetail = lazy(() => import('./pages/QuizDetail'));
const QuizAttempt = lazy(() => import('./pages/QuizAttempt'));
const QuizResult = lazy(() => import('./pages/QuizResult'));

// Admin pages
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const CategoryManager = lazy(() => import('./pages/CategoryManager'));
const QuizManager = lazy(() => import('./pages/QuizManager'));
const QuestionManager = lazy(() => import('./pages/QuestionManager'));
const AdminAIQuiz = lazy(() => import('./pages/AdminAIQuiz'));

function App() {
  return (
    <>
      <Suspense
        fallback={
          <div className="min-h-screen bg-slate-50 dark:bg-dark-900 flex items-center justify-center font-bold text-slate-400">
            Initializing Quizify...
          </div>
        }
      >
        <Routes>
          {/* Public Landing Page */}
          <Route path="/" element={<Landing />} />

          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Secured User Routes inside App Layout */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="explore" element={<Home />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="bookmarks" element={<Bookmarks />} />
            <Route path="history" element={<History />} />
            <Route path="leaderboard" element={<Leaderboard />} />
            <Route path="profile" element={<Profile />} />
            <Route path="quiz/:id" element={<QuizDetail />} />
            <Route path="quiz/attempt/:attemptId" element={<QuizAttempt />} />
            <Route path="quiz/result/:attemptId" element={<QuizResult />} />

            {/* Locked Admin Routes */}
            <Route
              path="admin"
              element={
                <ProtectedRoute adminOnly>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="admin/categories"
              element={
                <ProtectedRoute adminOnly>
                  <CategoryManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="admin/quizzes"
              element={
                <ProtectedRoute adminOnly>
                  <QuizManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="admin/quizzes/:quizId/questions"
              element={
                <ProtectedRoute adminOnly>
                  <QuestionManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="admin/ai-quiz"
              element={
                <ProtectedRoute adminOnly>
                  <AdminAIQuiz />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </Suspense>

      {/* Global Alerts system container overlay */}
      <ToastContainer />
    </>
  );
}

export default App;
