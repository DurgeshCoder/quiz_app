import React, { useState, useEffect } from 'react';
import api from '../services/api';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { showToast } from '../components/common/Toast';
import Button from '../components/common/Button';
import { Search, Filter, Bookmark, Clock, BookOpen, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';

const Home = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Debounced search handling
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1); // reset to page 1 on new search
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch Categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories');
        setCategories(response.data.data.categories);
      } catch (error) {
        console.error('Failed to load categories', error.message);
      }
    };
    fetchCategories();
  }, []);

  // Fetch Quizzes on filter adjustments
  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 9,
        search: debouncedSearch,
        category: selectedCategory,
        difficulty: selectedDifficulty,
      };

      const response = await api.get('/quizzes', { params });
      setQuizzes(response.data.data.quizzes);
      setTotalPages(response.data.pagination.totalPages);
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizzes();
  }, [currentPage, debouncedSearch, selectedCategory, selectedDifficulty]);

  const handleToggleBookmark = async (quizId, isCurrentlyBookmarked) => {
    try {
      if (isCurrentlyBookmarked) {
        await api.delete(`/bookmarks/${quizId}`);
        showToast('Bookmark removed', 'success');
      } else {
        await api.post(`/bookmarks/${quizId}`);
        showToast('Quiz bookmarked successfully', 'success');
      }
      // Re-fetch quizzes to update state or map locally
      setQuizzes((prev) =>
        prev.map((q) => (q._id === quizId ? { ...q, isBookmarked: !isCurrentlyBookmarked } : q))
      );
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-primary-650 via-primary-500 to-secondary-500 p-8 md:p-12 text-white shadow-lg">
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-lg text-xs font-semibold uppercase tracking-wider">
            Quizify Arena
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
            Expand Your Mind.
          </h1>
          <p className="text-white/80 text-sm md:text-base font-medium">
            Browse multiple categories, challenge your knowledge parameters, and claim your spot on the leaderboards.
          </p>
        </div>
        {/* Animated background shape */}
        <div className="absolute right-0 bottom-0 w-80 h-80 bg-white/10 rounded-full blur-3xl transform translate-x-20 translate-y-20"></div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-dark-850 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-premium flex flex-col md:flex-row items-center gap-4">
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search quizzes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-400 dark:border-slate-700 dark:bg-dark-850 dark:text-slate-100"
          />
        </div>

        {/* Category select */}
        <div className="relative w-full md:w-48">
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-850 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-slate-700 dark:bg-dark-850 dark:text-slate-250"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Difficulty select */}
        <div className="relative w-full md:w-48">
          <select
            value={selectedDifficulty}
            onChange={(e) => {
              setSelectedDifficulty(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-850 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-slate-700 dark:bg-dark-850 dark:text-slate-250"
          >
            <option value="">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </div>

      {/* Quizzes list */}
      {loading ? (
        <SkeletonLoader type="card" count={6} />
      ) : quizzes.length > 0 ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map((quiz) => (
              <div
                key={quiz._id}
                className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-premium flex flex-col justify-between hover:shadow-premium-hover transition-all duration-300 transform hover:-translate-y-0.5 group"
              >
                <div>
                  <div className="flex justify-between items-start gap-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-primary-50 text-primary-600 dark:bg-primary-950/20 dark:text-primary-400 text-xs font-semibold rounded-lg">
                      <Layers className="h-3 w-3" />
                      {quiz.category?.name || 'General'}
                    </span>
                    <button
                      onClick={() => handleToggleBookmark(quiz._id, quiz.isBookmarked)}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        quiz.isBookmarked
                          ? 'border-amber-100 bg-amber-50 text-amber-500 dark:bg-amber-955/10 dark:border-amber-900/30'
                          : 'border-slate-100 hover:bg-slate-50 text-slate-400 dark:border-slate-800 dark:hover:bg-dark-800'
                      }`}
                      title="Bookmark Quiz"
                    >
                      <Bookmark className={`h-4.5 w-4.5 ${quiz.isBookmarked ? 'fill-amber-500' : ''}`} />
                    </button>
                  </div>

                  <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-4 group-hover:text-primary-500 transition-colors">
                    {quiz.title}
                  </h2>
                  <p className="text-sm text-slate-550 dark:text-slate-450 mt-2 line-clamp-2">
                    {quiz.description}
                  </p>

                  <div className="flex gap-4 text-xs text-slate-500 mt-4 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {quiz.timer} mins
                    </span>
                    <span>•</span>
                    <span className="capitalize font-medium">{quiz.difficulty}</span>
                    <span>•</span>
                    <span>{quiz.questionsCount} Questions</span>
                  </div>
                </div>

                <div className="pt-5 mt-5 border-t border-slate-100 dark:border-slate-800">
                  <Link to={`/quiz/${quiz._id}`} className="w-full">
                    <Button variant="primary" className="w-full">
                      Start Quiz
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 pt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 p-12 rounded-2xl text-center shadow-premium">
          <BookOpen className="h-12 w-12 text-slate-400 mx-auto mb-4" />
          <p className="text-slate-550 dark:text-slate-450 font-medium">
            No quizzes found matching your criteria. Try adjusting your search parameters.
          </p>
        </div>
      )}
    </div>
  );
};

export default Home;
