const NO_ACTIVITY_CLASS = 'text-center py-10';

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { showToast } from '../components/common/Toast';
import { Award, Zap, Clock, ClipboardList, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [performance, setPerformance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get('/attempts/dashboard');
        const { stats: statsData, recentActivity, categoryPerformance } = response.data.data;
        setStats(statsData);
        setRecent(recentActivity);
        setPerformance(categoryPerformance);
      } catch (error) {
        showToast(error.message, 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <SkeletonLoader type="dashboard" />;
  }

  // Set up chart data
  const chartLabels = performance.map((p) => p.category);
  const chartScores = performance.map((p) => p.averageScore);
  const chartCounts = performance.map((p) => p.attemptsCount);

  const barChartData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Average Score (%)',
        data: chartScores,
        backgroundColor: 'rgba(59, 130, 246, 0.75)', // primary-500
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1,
        borderRadius: 8,
      },
    ],
  };

  const doughnutChartData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Attempts by Category',
        data: chartCounts,
        backgroundColor: [
          'rgba(59, 130, 246, 0.75)',
          'rgba(168, 85, 247, 0.75)',
          'rgba(16, 185, 129, 0.75)',
          'rgba(245, 158, 11, 0.75)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const cards = [
    {
      title: 'Quizzes Attempted',
      value: stats?.totalAttempts || 0,
      icon: ClipboardList,
      color: 'bg-blue-500/10 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400',
    },
    {
      title: 'Highest Score',
      value: `${stats?.highestScore || 0}%`,
      icon: Award,
      color: 'bg-purple-500/10 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400',
    },
    {
      title: 'Average Score',
      value: `${stats?.averageScore || 0}%`,
      icon: Zap,
      color: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400',
    },
    {
      title: 'Average Time Taken',
      value: `${Math.round((stats?.averageTimeTaken || 0) / 60)}m`,
      icon: Clock,
      color: 'bg-amber-500/10 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          User Analytics
        </h1>
        <p className="text-slate-500 mt-1 dark:text-slate-400">
          Review your quiz metrics and average performance metrics.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white dark:bg-dark-850 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-premium flex items-center gap-4 transition-all duration-300 hover:shadow-premium-hover hover:-translate-y-0.5"
            >
              <div className={`p-3 rounded-xl ${card.color}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">
                  {card.title}
                </p>
                <p className="text-2xl font-bold text-slate-800 dark:text-slate-200 mt-1">
                  {card.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Charts */}
      {performance.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-dark-850 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-premium">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4">
              Category Average Scores
            </h2>
            <div className="h-72 flex items-center justify-center">
              <Bar
                data={barChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: { y: { min: 0, max: 100 } },
                }}
              />
            </div>
          </div>
          <div className="bg-white dark:bg-dark-850 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-premium">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4">
              Distribution by Category
            </h2>
            <div className="h-72 flex items-center justify-center">
              <Doughnut data={doughnutChartData} options={{ responsive: true, maintainAspectRatio: false }} />
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 p-8 rounded-2xl text-center shadow-premium">
          <p className="text-slate-550 dark:text-slate-450 font-medium">
            Take a quiz to unlock your personal analytics dashboard!
          </p>
          <Link to="/" className="inline-block mt-4 text-sm font-semibold text-primary-500 hover:underline">
            Browse Quizzes &rarr;
          </Link>
        </div>
      )}

      {/* Recent Activity */}
      <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-premium p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">
            Recent Activity
          </h2>
          {recent.length > 0 && (
            <Link
              to="/history"
              className="text-sm font-semibold text-primary-500 hover:text-primary-600 transition-colors"
            >
              View All History
            </Link>
          )}
        </div>

        {recent.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recent.map((attempt) => (
              <div key={attempt._id} className="flex justify-between items-center py-4 first:pt-0 last:pb-0">
                <div>
                  <h3 className="font-semibold text-slate-850 dark:text-slate-250">
                    {attempt.quiz?.title || 'Deleted Quiz'}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 dark:text-slate-400">
                    <span>Score: {attempt.score}%</span>
                    <span>•</span>
                    <span>Time: {Math.round(attempt.timeTaken / 60)}m {attempt.timeTaken % 60}s</span>
                    <span>•</span>
                    <span>{new Date(attempt.completedAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <Link
                  to={`/quiz/result/${attempt._id}`}
                  className="flex items-center gap-1.5 text-sm font-medium text-primary-500 hover:text-primary-600 dark:text-primary-400"
                >
                  Details
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className={NO_ACTIVITY_CLASS}>
            <p className="text-slate-500 dark:text-slate-450">
              No recent attempts found. Start learning today!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
