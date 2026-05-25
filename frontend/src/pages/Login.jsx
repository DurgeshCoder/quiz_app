const LOGIN_CONTAINER_CLASS = 'min-h-[80vh] flex items-center justify-center p-4';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { showToast } from '../components/common/Toast';
import { LogIn, BookOpen } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  // Find redirect route after login
  const from = location.state?.from?.pathname || '/';

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await login(data.email, data.password);
      showToast('Logged in successfully! Welcome back.', 'success');
      navigate(from, { replace: true });
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={LOGIN_CONTAINER_CLASS}>
      <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-3xl max-w-md w-full p-8 shadow-premium space-y-6">
        {/* Brand Signpost */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500 text-white shadow-md">
            <BookOpen className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            Welcome Back
          </h2>
          <p className="text-slate-500 dark:text-slate-450 text-xs">
            Sign in to start attempting quizzes and track leaderboard ranks.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            id="login-email"
            label="Email Address"
            type="email"
            error={errors.email}
            placeholder="name@domain.com"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address',
              },
            })}
          />

          <Input
            id="login-pwd"
            label="Password"
            type="password"
            error={errors.password}
            placeholder="••••••••"
            {...register('password', { required: 'Password is required' })}
          />

          <Button
            type="submit"
            loading={loading}
            variant="primary"
            className="w-full py-3 text-sm font-bold shadow-md flex items-center justify-center gap-1.5"
          >
            <LogIn className="h-4 w-4" />
            Sign In
          </Button>
        </form>

        <div className="text-center border-t border-slate-100 dark:border-slate-800 pt-4">
          <p className="text-xs text-slate-550 dark:text-slate-450">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="text-primary-500 hover:text-primary-600 font-bold hover:underline transition-colors"
            >
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
