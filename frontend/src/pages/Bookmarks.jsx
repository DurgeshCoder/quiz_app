const BOOKMARKS_GRID_CLASS = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6';

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { showToast } from '../components/common/Toast';
import { Bookmark, Clock, ArrowRight, Layers, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../components/common/Button';

const Bookmarks = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookmarks = async () => {
    try {
      const response = await api.get('/bookmarks');
      setQuizzes(response.data.data.quizzes);
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const handleRemoveBookmark = async (quizId, e) => {
    e.preventDefault(); // prevent triggering parent card clicks
    try {
      await api.delete(`/bookmarks/${quizId}`);
      setQuizzes((prev) => prev.filter((q) => q._id !== quizId));
      showToast('Bookmark removed', 'success');
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  if (loading) {
    return <SkeletonLoader type="card" />;
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Bookmark className="h-8 w-8 text-primary-500 fill-primary-500" />
          Bookmarked Quizzes
        </h1>
        <p className="text-slate-500 mt-1 dark:text-slate-400">
          Access all the quizzes you've bookmarked for study sessions.
        </p>
      </div>

      {quizzes.length > 0 ? (
        <div className={BOOKMARKS_GRID_CLASS}>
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
                    onClick={(e) => handleRemoveBookmark(quiz._id, e)}
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-955/20 transition-colors"
                    title="Remove Bookmark"
                  >
                    <Trash2 className="h-4.5 w-4.5" />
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

              <div className="pt-5 mt-5 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <Link to={`/quiz/${quiz._id}`} className="w-full">
                  <Button variant="outline" className="w-full justify-between group-hover:border-primary-400 group-hover:text-primary-500">
                    Attempt Quiz
                    <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 p-12 rounded-2xl text-center shadow-premium">
          <p className="text-slate-550 dark:text-slate-450 font-medium">
            You haven't bookmarked any quizzes yet.
          </p>
          <Link to="/" className="inline-block mt-4 text-sm font-semibold text-primary-500 hover:underline">
            Browse Quizzes &rarr;
          </Link>
        </div>
      )}
    </div>
  );
};

export default Bookmarks;
