const REGISTER_CONTAINER_CLASS = 'min-h-[85vh] flex items-center justify-center p-4';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { showToast } from '../components/common/Toast';
import { UserPlus, BookOpen } from 'lucide-react';

const Register = () => {
  const { register: signup } = useAuth();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    if (data.password !== data.confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setLoading(true);
    try {
      await signup(data.name, data.email, data.password);
      showToast('Registration successful! Welcome to Quizify.', 'success');
      navigate('/');
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={REGISTER_CONTAINER_CLASS}>
      <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-3xl max-w-md w-full p-8 shadow-premium space-y-6">
        {/* Brand Signpost */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500 text-white shadow-md">
            <BookOpen className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            Create Account
          </h2>
          <p className="text-slate-500 dark:text-slate-450 text-xs">
            Join Quizify to explore tests and compete with friends.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            id="reg-name"
            label="Full Name"
            error={errors.name}
            placeholder="John Doe"
            {...register('name', { required: 'Name is required' })}
          />

          <Input
            id="reg-email"
            label="Email Address"
            type="email"
            error={errors.email}
            placeholder="john@example.com"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address',
              },
            })}
          />

          <Input
            id="reg-pwd"
            label="Password"
            type="password"
            error={errors.password}
            placeholder="••••••••"
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 6, message: 'Password must be at least 6 characters' },
            })}
          />

          <Input
            id="reg-confirm"
            label="Confirm Password"
            type="password"
            error={errors.confirmPassword}
            placeholder="••••••••"
            {...register('confirmPassword', { required: 'Please confirm password' })}
          />

          <Button
            type="submit"
            loading={loading}
            variant="primary"
            className="w-full py-3 text-sm font-bold shadow-md flex items-center justify-center gap-1.5"
          >
            <UserPlus className="h-4 w-4" />
            Sign Up
          </Button>
        </form>

        <div className="text-center border-t border-slate-100 dark:border-slate-800 pt-4">
          <p className="text-xs text-slate-550 dark:text-slate-450">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-primary-500 hover:text-primary-600 font-bold hover:underline transition-colors"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
