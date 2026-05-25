const ADMIN_GRID_CLASS = 'grid grid-cols-1 md:grid-cols-3 gap-6';

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { showToast } from '../components/common/Toast';
import Button from '../components/common/Button';
import { Shield, Users, HelpCircle, Trophy, Ban, CheckCircle } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title as ChartTitle,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ChartTitle, Tooltip, Legend);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [mostAttempted, setMostAttempted] = useState([]);
  const [mostDifficult, setMostDifficult] = useState([]);
  const [weeklyTrend, setWeeklyTrend] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});

  const fetchAdminData = async () => {
    try {
      const statsRes = await api.get('/admin/stats');
      const { stats: sData, mostAttempted: ma, mostDifficult: md, weeklyTrend: wt } = statsRes.data.data;
      setStats(sData);
      setMostAttempted(ma);
      setMostDifficult(md);
      setWeeklyTrend(wt);

      // Fetch user list for moderation
      const usersRes = await api.get('/users');
      setUsersList(usersRes.data.data.users);
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleToggleUserStatus = async (userId, currentStatus) => {
    setActionLoading((prev) => ({ ...prev, [userId]: true }));
    const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      await api.patch(`/users/${userId}/status`, { status: nextStatus });
      showToast(`User status modified successfully to ${nextStatus}`, 'success');
      setUsersList((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, status: nextStatus } : u))
      );
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setActionLoading((prev) => ({ ...prev, [userId]: false }));
    }
  };

  if (loading) {
    return <SkeletonLoader type="dashboard" />;
  }

  // Setup Weekly attempts line chart
  const weeklyLabels = weeklyTrend.map((t) => t.date);
  const weeklyValues = weeklyTrend.map((t) => t.attempts);

  const trendChartData = {
    labels: weeklyLabels.length > 0 ? weeklyLabels : ['No Data'],
    datasets: [
      {
        label: 'Daily Completed Quizzes',
        data: weeklyValues.length > 0 ? weeklyValues : [0],
        borderColor: 'rgb(168, 85, 247)', // Purple secondary-500
        backgroundColor: 'rgba(168, 85, 247, 0.1)',
        tension: 0.3,
        fill: true,
      },
    ],
  };

  const statCards = [
    { title: 'Total Registered Users', value: stats?.totalUsers || 0, icon: Users, color: 'text-blue-500 bg-blue-50 dark:bg-blue-955/20' },
    { title: 'Total Active Quizzes', value: stats?.totalQuizzes || 0, icon: HelpCircle, color: 'text-purple-500 bg-purple-50 dark:bg-purple-955/20' },
    { title: 'Total Graded Attempts', value: stats?.totalAttempts || 0, icon: Trophy, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-955/20' },
  ];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Shield className="h-8 w-8 text-primary-500" />
          Admin Control Panel
        </h1>
        <p className="text-slate-500 mt-1 dark:text-slate-400">
          Review system metrics, quiz analytics, and moderate registered users.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {statCards.map((card, idx) => {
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

      {/* Analytics Charts & Lists */}
      <div className={ADMIN_GRID_CLASS}>
        {/* Line Chart Attempts Trend */}
        <div className="md:col-span-2 bg-white dark:bg-dark-850 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-premium">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4">
            Completed Quizzes (Last 7 Days)
          </h2>
          <div className="h-64 flex items-center justify-center">
            <Line data={trendChartData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>

        {/* Most Attempted / Difficult Lists */}
        <div className="bg-white dark:bg-dark-850 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-premium flex flex-col justify-between">
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-slate-850 dark:text-slate-250 uppercase tracking-wider">
              Difficulty Analytics
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {mostDifficult.map((quiz) => (
                <div key={quiz.quizId} className="py-3 flex justify-between items-center first:pt-0">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate max-w-[180px]">
                    {quiz.title}
                  </span>
                  <span className="text-xs font-bold text-rose-500 bg-rose-50 dark:bg-rose-955/20 px-2 py-0.5 rounded-lg">
                    Avg Score: {quiz.avgScore}%
                  </span>
                </div>
              ))}
              {mostDifficult.length === 0 && (
                <p className="text-xs text-slate-450 py-3">No attempt history available.</p>
              )}
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4 mt-4">
            <h2 className="text-sm font-bold text-slate-850 dark:text-slate-250 uppercase tracking-wider">
              Most Attempted Quizzes
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {mostAttempted.map((quiz) => (
                <div key={quiz.quizId} className="py-3 flex justify-between items-center first:pt-0">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate max-w-[180px]">
                    {quiz.title}
                  </span>
                  <span className="text-xs font-bold text-blue-500 bg-blue-50 dark:bg-blue-955/20 px-2 py-0.5 rounded-lg">
                    {quiz.attemptsCount} attempts
                  </span>
                </div>
              ))}
              {mostAttempted.length === 0 && (
                <p className="text-xs text-slate-450 py-3">No attempts history available.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* User Moderation List */}
      <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-premium p-6">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-6">
          Registered Users & Moderation
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
            <thead className="bg-slate-50 dark:bg-dark-900/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Name</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Email</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Role</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {usersList.map((usr) => (
                <tr key={usr._id} className="hover:bg-slate-50/50 dark:hover:bg-dark-800/30 transition-colors">
                  <td className="px-6 py-4.5 whitespace-nowrap text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {usr.name}
                  </td>
                  <td className="px-6 py-4.5 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                    {usr.email}
                  </td>
                  <td className="px-6 py-4.5 whitespace-nowrap text-xs uppercase tracking-wider font-bold text-slate-500">
                    {usr.role?.name || 'User'}
                  </td>
                  <td className="px-6 py-4.5 whitespace-nowrap text-sm">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      usr.status === 'active'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-955/20 dark:text-emerald-450'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-955/20 dark:text-rose-455'
                    }`}>
                      {usr.status}
                    </span>
                  </td>
                  <td className="px-6 py-4.5 whitespace-nowrap text-right text-sm">
                    {usr.role?.name !== 'admin' ? (
                      <Button
                        onClick={() => handleToggleUserStatus(usr._id, usr.status)}
                        loading={actionLoading[usr._id]}
                        variant={usr.status === 'active' ? 'danger' : 'success'}
                        size="sm"
                        className="inline-flex items-center gap-1"
                      >
                        {usr.status === 'active' ? (
                          <>
                            <Ban className="h-3.5 w-3.5" />
                            Suspend
                          </>
                        ) : (
                          <>
                            <CheckCircle className="h-3.5 w-3.5" />
                            Activate
                          </>
                        )}
                      </Button>
                    ) : (
                      <span className="text-xs text-slate-400">No Action</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
