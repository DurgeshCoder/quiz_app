const HISTORY_GRID_CLASS = 'min-w-full divide-y divide-slate-200 dark:divide-slate-800';

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { showToast } from '../components/common/Toast';
import { History as HistoryIcon, Clock, ChevronRight, Award, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../components/common/Button';

const History = () => {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('/attempts/history');
        setAttempts(response.data.data.attempts);
      } catch (error) {
        showToast(error.message, 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getScoreBadgeColor = (score) => {
    if (score >= 80) {
      return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400';
    }
    if (score >= 50) {
      return 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400';
    }
    return 'bg-rose-50 text-rose-700 dark:bg-rose-955/20 dark:text-rose-450';
  };

  if (loading) {
    return <SkeletonLoader type="table" />;
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <HistoryIcon className="h-8 w-8 text-primary-500" />
          Quiz History
        </h1>
        <p className="text-slate-500 mt-1 dark:text-slate-400">
          Review your performance scores, durations, and details from previous attempts.
        </p>
      </div>

      {attempts.length > 0 ? (
        <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-premium overflow-hidden">
          <div className="overflow-x-auto">
            <table className={HISTORY_GRID_CLASS}>
              <thead className="bg-slate-50 dark:bg-dark-900/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                    Quiz Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                    Submitted Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                    Time Spent
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                    Grade
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {attempts.map((attempt) => (
                  <tr key={attempt._id} className="hover:bg-slate-50/50 dark:hover:bg-dark-800/30 transition-colors">
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {attempt.quiz?.title || 'Deleted Quiz'}
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400">
                        <Layers className="h-3.5 w-3.5" />
                        {attempt.quiz?.category?.name || 'General'}
                      </span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                      {new Date(attempt.completedAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-555 dark:text-slate-450">
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4 text-slate-400" />
                        {formatTime(attempt.timeTaken)}
                      </span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-lg ${getScoreBadgeColor(attempt.score)}`}>
                        <Award className="h-3.5 w-3.5" />
                        {attempt.score}%
                      </span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-right text-sm">
                      <Link to={`/quiz/result/${attempt._id}`}>
                        <Button variant="outline" size="sm" className="inline-flex items-center gap-1 hover:border-primary-400 hover:text-primary-500">
                          Review
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 p-12 rounded-2xl text-center shadow-premium">
          <p className="text-slate-550 dark:text-slate-450 font-medium">
            You haven't completed any quizzes yet.
          </p>
          <Link to="/" className="inline-block mt-4 text-sm font-semibold text-primary-500 hover:underline">
            Take Your First Quiz &rarr;
          </Link>
        </div>
      )}
    </div>
  );
};

export default History;
