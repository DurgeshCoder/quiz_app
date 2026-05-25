import React from 'react';

const SkeletonLoader = ({ type = 'card', count = 3 }) => {
  const renderCards = () => {
    return Array(count)
      .fill(0)
      .map((_, idx) => (
        <div
          key={idx}
          className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 space-y-4 animate-pulse shadow-premium"
        >
          <div className="h-40 bg-slate-200 dark:bg-slate-700 rounded-xl w-full"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
          <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
          <div className="flex justify-between items-center pt-2">
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
            <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded-lg w-1/4"></div>
          </div>
        </div>
      ));
  };

  const renderTable = () => {
    return (
      <div className="w-full bg-white dark:bg-dark-850 rounded-2xl border border-slate-100 dark:border-slate-800 p-6 animate-pulse">
        <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-6"></div>
        <div className="space-y-4">
          {Array(count)
            .fill(0)
            .map((_, idx) => (
              <div key={idx} className="flex space-x-4 py-3 border-b border-slate-100 dark:border-slate-800">
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/6"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/6"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/6"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/6"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/6"></div>
              </div>
            ))}
        </div>
      </div>
    );
  };

  const renderDashboard = () => {
    return (
      <div className="w-full space-y-8 animate-pulse">
        {/* Metric rows */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {Array(4)
            .fill(0)
            .map((_, idx) => (
              <div key={idx} className="bg-white dark:bg-dark-850 p-6 rounded-2xl shadow-premium border border-slate-100 dark:border-slate-800">
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
              </div>
            ))}
        </div>
        {/* Graphic charts place holders */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white dark:bg-dark-850 p-6 rounded-2xl h-80 border border-slate-100 dark:border-slate-800"></div>
          <div className="bg-white dark:bg-dark-850 p-6 rounded-2xl h-80 border border-slate-100 dark:border-slate-800"></div>
        </div>
      </div>
    );
  };

  switch (type) {
    case 'table':
      return renderTable();
    case 'dashboard':
      return renderDashboard();
    case 'card':
    default:
      return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{renderCards()}</div>;
  }
};

export default SkeletonLoader;
