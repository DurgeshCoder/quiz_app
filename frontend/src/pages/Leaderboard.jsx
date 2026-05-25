const RANK_TABLE_HEADER_CLASS = 'px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest';

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { showToast } from '../components/common/Toast';
import { Trophy, Medal, Clock, Award, CheckCircle } from 'lucide-react';

const Leaderboard = () => {
  const [activeTab, setActiveTab] = useState('global');
  const [globalRankings, setGlobalRankings] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuizId, setSelectedQuizId] = useState('');
  const [quizRankings, setQuizRankings] = useState([]);
  const [userRank, setUserRank] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch Global Rankings & Quiz List
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        // Fetch global board
        const globalRes = await api.get('/leaderboard/global');
        setGlobalRankings(globalRes.data.data.leaderboard);

        // Fetch published quizzes list for selection
        const quizzesRes = await api.get('/quizzes?limit=100');
        const quizzesList = quizzesRes.data.data.quizzes;
        setQuizzes(quizzesList);

        if (quizzesList.length > 0) {
          setSelectedQuizId(quizzesList[0]._id);
        }
      } catch (error) {
        showToast(error.message, 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // Fetch specific quiz leaderboard when selected quiz changes
  useEffect(() => {
    if (activeTab === 'quiz' && selectedQuizId) {
      const fetchQuizLeaderboard = async () => {
        try {
          setLoading(true);
          const res = await api.get(`/leaderboard/${selectedQuizId}`);
          setQuizRankings(res.data.data.leaderboard);
          setUserRank(res.data.data.currentUserRank);
        } catch (error) {
          showToast(error.message, 'error');
        } finally {
          setLoading(false);
        }
      };

      fetchQuizLeaderboard();
    }
  }, [activeTab, selectedQuizId]);

  const getRankBadge = (rank) => {
    switch (rank) {
      case 1:
        return <Medal className="h-6 w-6 text-amber-500 fill-amber-500/20" />;
      case 2:
        return <Medal className="h-6 w-6 text-slate-400 fill-slate-400/20" />;
      case 3:
        return <Medal className="h-6 w-6 text-amber-700 fill-amber-700/20" />;
      default:
        return <span className="font-bold text-slate-400 dark:text-slate-650">#{rank}</span>;
    }
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1')
    .replace('/api/v1', '')
    .replace(/\/+$/, '');

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Trophy className="h-8 w-8 text-amber-500" />
          Leaderboards
        </h1>
        <p className="text-slate-500 mt-1 dark:text-slate-400">
          Compete with other users and inspect best attempts.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
        <button
          onClick={() => setActiveTab('global')}
          className={`flex items-center gap-2 pb-4 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'global'
              ? 'border-primary-500 text-primary-500'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          Global Standings
        </button>
        <button
          onClick={() => setActiveTab('quiz')}
          className={`flex items-center gap-2 pb-4 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'quiz'
              ? 'border-primary-500 text-primary-500'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          Quiz Leaderboards
        </button>
      </div>

      {/* Quiz Selector Dropdown (only for Quiz rankings) */}
      {activeTab === 'quiz' && (
        <div className="flex flex-col sm:flex-row items-center gap-4 bg-white dark:bg-dark-850 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-premium w-full">
          <label className="text-sm font-semibold text-slate-550 dark:text-slate-450 whitespace-nowrap">
            Select a Quiz:
          </label>
          <select
            value={selectedQuizId}
            onChange={(e) => setSelectedQuizId(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-250 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-slate-700 dark:bg-dark-850 dark:text-slate-200"
          >
            {quizzes.map((quiz) => (
              <option key={quiz._id} value={quiz._id}>
                {quiz.title} ({quiz.difficulty})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Rankings List */}
      <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-premium overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading standings...</div>
        ) : activeTab === 'global' ? (
          // Global Rankings Table
          globalRankings.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-dark-900/50">
                  <tr>
                    <th className={RANK_TABLE_HEADER_CLASS}>Rank</th>
                    <th className={RANK_TABLE_HEADER_CLASS}>Participant</th>
                    <th className={RANK_TABLE_HEADER_CLASS}>Quizzes Solved</th>
                    <th className={RANK_TABLE_HEADER_CLASS}>Accumulated Score</th>
                    <th className={RANK_TABLE_HEADER_CLASS}>Total Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {globalRankings.map((userBoard) => (
                    <tr key={userBoard.userId} className="hover:bg-slate-50/50 dark:hover:bg-dark-800/30 transition-colors">
                      <td className="px-6 py-5 whitespace-nowrap">
                        {getRankBadge(userBoard.rank)}
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap flex items-center gap-3">
                        {userBoard.avatar ? (
                          <img
                            src={userBoard.avatar.startsWith('http') ? userBoard.avatar : `${API_BASE}/${userBoard.avatar.replace(/^\/+/, '')}`}
                            alt={userBoard.name}
                            className="h-9 w-9 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 font-bold dark:bg-dark-750 dark:text-slate-350">
                            {getInitials(userBoard.name)}
                          </div>
                        )}
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {userBoard.name}
                        </span>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                        {userBoard.quizzesSolved} quizzes
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-sm font-bold text-slate-750 dark:text-slate-300">
                        {userBoard.totalScore} pts
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-500 dark:text-slate-450">
                        {Math.round(userBoard.totalTime / 60)} mins
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-500">No standings calculated yet.</div>
          )
        ) : (
          // Quiz Specific Rankings Table
          <div className="space-y-4">
            {/* Show Current User Status if available */}
            {userRank && (
              <div className="mx-6 mt-6 p-4 rounded-xl border border-primary-200 bg-primary-50/50 dark:border-primary-900/30 dark:bg-primary-955/15 flex items-center justify-between">
                <span className="text-sm font-semibold text-primary-850 dark:text-primary-350 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-primary-500" />
                  Your Best Record
                </span>
                <div className="flex gap-6 text-sm">
                  <span>Rank: <strong className="text-primary-600 font-bold">#{userRank.rank}</strong></span>
                  <span>Score: <strong>{userRank.score}%</strong></span>
                  <span>Duration: <strong>{Math.round(userRank.timeTaken / 60)}m {userRank.timeTaken % 60}s</strong></span>
                </div>
              </div>
            )}

            {quizRankings.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                  <thead className="bg-slate-50 dark:bg-dark-900/50">
                    <tr>
                      <th className={RANK_TABLE_HEADER_CLASS}>Rank</th>
                      <th className={RANK_TABLE_HEADER_CLASS}>Participant</th>
                      <th className={RANK_TABLE_HEADER_CLASS}>Score</th>
                      <th className={RANK_TABLE_HEADER_CLASS}>Time Spent</th>
                      <th className={RANK_TABLE_HEADER_CLASS}>Completed Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {quizRankings.map((userBoard) => (
                      <tr key={userBoard.userId} className="hover:bg-slate-50/50 dark:hover:bg-dark-800/30 transition-colors">
                        <td className="px-6 py-5 whitespace-nowrap">
                          {getRankBadge(userBoard.rank)}
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap flex items-center gap-3">
                          {userBoard.avatar ? (
                            <img
                              src={userBoard.avatar.startsWith('http') ? userBoard.avatar : `${API_BASE}/${userBoard.avatar.replace(/^\/+/, '')}`}
                              alt={userBoard.name}
                              className="h-9 w-9 rounded-xl object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 font-bold dark:bg-dark-750 dark:text-slate-350">
                              {getInitials(userBoard.name)}
                            </div>
                          )}
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {userBoard.name}
                          </span>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap text-sm font-bold text-slate-750 dark:text-slate-300">
                          {userBoard.score}%
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-500 dark:text-slate-450">
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4 text-slate-450" />
                            {Math.floor(userBoard.timeTaken / 60)}m {userBoard.timeTaken % 60}s
                          </span>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap text-xs text-slate-500">
                          {new Date(userBoard.completedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-12 text-center text-slate-500">No attempts registered for this quiz yet. Be the first!</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
