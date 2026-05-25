import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Home,
  LayoutDashboard,
  Trophy,
  Bookmark,
  History,
  Shield,
  Sparkles,
  Layers,
  Settings,
  X,
  BookOpen,
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { isAdmin } = useAuth();

  const navLinks = [
    { to: '/explore', label: 'Explore Quizzes', icon: BookOpen },
    { to: '/dashboard', label: 'My Dashboard', icon: LayoutDashboard },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { to: '/bookmarks', label: 'Bookmarked', icon: Bookmark },
    { to: '/history', label: 'Quiz History', icon: History },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Admin Metrics', icon: Shield },
    { to: '/admin/ai-quiz', label: 'AI Quiz Builder', icon: Sparkles },
    { to: '/admin/categories', label: 'Categories', icon: Layers },
    { to: '/admin/quizzes', label: 'Manage Quizzes', icon: Settings },
  ];

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-primary-500 text-white shadow-md shadow-primary-500/10'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-dark-850 dark:hover:text-slate-200'
    }`;

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-950/20 backdrop-blur-sm md:hidden"
        ></div>
      )}

      <aside
        className={`fixed bottom-0 top-0 left-0 z-40 w-64 border-r border-slate-100 bg-white p-5 pt-20 transition-transform duration-300 dark:border-slate-800 dark:bg-dark-900 md:translate-x-0 md:pt-6 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Close trigger for mobile */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-dark-850 md:hidden"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Sidebar Brand for desktop */}
        <div className="hidden mb-8 md:flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-primary-500" />
          <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text text-transparent">
            Quizify
          </span>
        </div>

        <div className="flex flex-col gap-6 h-[calc(100%-4rem)] justify-between overflow-y-auto">
          {/* Main User Links */}
          <nav className="flex flex-col gap-1.5">
            <span className="px-4 text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-widest mb-2">
              Menu
            </span>
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink key={link.to} to={link.to} onClick={onClose} className={linkClass}>
                  <Icon className="h-4 w-4" />
                  {link.label}
                </NavLink>
              );
            })}

            {/* Admin Links */}
            {isAdmin && (
              <div className="mt-6 flex flex-col gap-1.5">
                <span className="px-4 text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-widest mb-2">
                  Admin Panel
                </span>
                {adminLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <NavLink key={link.to} to={link.to} onClick={onClose} className={linkClass}>
                      <Icon className="h-4 w-4" />
                      {link.label}
                    </NavLink>
                  );
                })}
              </div>
            )}
          </nav>

          {/* Footer details */}
          <div className="px-4 py-3 bg-slate-50 rounded-2xl dark:bg-dark-850 border border-slate-100 dark:border-slate-800">
            <p className="text-[10px] text-slate-550 dark:text-slate-450 font-medium">
              &copy; 2026 Quizify Inc.
            </p>
            <p className="text-[9px] text-slate-450 mt-0.5">
              Production Release v1.0.0
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
