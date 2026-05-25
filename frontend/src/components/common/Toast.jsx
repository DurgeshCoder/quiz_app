import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

// Global toast trigger helper
export const showToast = (message, type = 'success', duration = 4000) => {
  const event = new CustomEvent('show-toast', {
    detail: { message, type, duration, id: Date.now() },
  });
  window.dispatchEvent(event);
};

export const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handleToast = (e) => {
      const newToast = e.detail;
      setToasts((prev) => [...prev, newToast]);

      // Auto remove
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
      }, newToast.duration);
    };

    window.addEventListener('show-toast', handleToast);
    return () => {
      window.removeEventListener('show-toast', handleToast);
    };
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-emerald-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-rose-500" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-amber-500" />;
      case 'info':
      default:
        return <Info className="h-5 w-5 text-sky-500" />;
    }
  };

  const getTypeStyles = (type) => {
    switch (type) {
      case 'success':
        return 'border-emerald-100 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-100';
      case 'error':
        return 'border-rose-100 bg-rose-50 text-rose-900 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-100';
      case 'warning':
        return 'border-amber-100 bg-amber-50 text-amber-900 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-100';
      case 'info':
      default:
        return 'border-sky-100 bg-sky-50 text-sky-900 dark:bg-sky-950/20 dark:border-sky-900/30 dark:text-sky-100';
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-3 max-w-sm w-full">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-start gap-3 p-4 rounded-xl border shadow-lg transition-all duration-300 animate-slide-in ${getTypeStyles(
            toast.type
          )}`}
        >
          <span>{getIcon(toast.type)}</span>
          <p className="text-sm font-medium flex-1 pr-2">{toast.message}</p>
          <button
            onClick={() => removeToast(toast.id)}
            className="hover:opacity-75 transition-opacity"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
