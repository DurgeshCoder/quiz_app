const INPUT_CONTAINER_CLASS = 'w-full';

import React from 'react';

const Input = React.forwardRef(
  ({ label, error, type = 'text', className = '', id, ...props }, ref) => {
    const errorStateClass = error
      ? 'border-rose-500 focus:ring-rose-400 focus:border-rose-500'
      : 'border-slate-200 focus:ring-primary-400 focus:border-primary-500 dark:border-slate-700';

    return (
      <div className={INPUT_CONTAINER_CLASS}>
        {label && (
          <label
            htmlFor={id}
            className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 dark:text-slate-400"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          type={type}
          className={`w-full px-4 py-3 rounded-xl border bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-0 transition-all duration-200 dark:bg-dark-850 dark:text-slate-100 dark:placeholder-slate-500 ${errorStateClass} ${className}`}
          {...props}
        />
        {error && (
          <span className="text-xs text-rose-500 mt-1.5 block font-medium">
            {typeof error === 'string' ? error : error.message}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
