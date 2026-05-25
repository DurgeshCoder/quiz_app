const PROFILE_CONTAINER_CLASS = 'max-w-3xl mx-auto space-y-8';

import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { showToast } from '../components/common/Toast';
import { User, Key, Camera, Loader } from 'lucide-react';

const Profile = () => {
  const { user, updateProfileState } = useAuth();
  const [activeTab, setActiveTab] = useState('general');
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const fileInputRef = useRef(null);

  // Forms
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors },
  } = useForm();

  // General Updates
  const onProfileUpdate = async (data) => {
    setProfileLoading(true);
    try {
      const response = await api.put('/users/profile', data);
      updateProfileState(response.data.data.user);
      showToast('Profile details updated successfully', 'success');
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setProfileLoading(false);
    }
  };

  // Password Updates
  const onPasswordUpdate = async (data) => {
    if (data.newPassword !== data.confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }

    setPasswordLoading(true);
    try {
      await api.put('/users/password', {
        oldPassword: data.oldPassword,
        newPassword: data.newPassword,
      });
      showToast('Password updated successfully', 'success');
      resetPasswordForm();
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setPasswordLoading(false);
    }
  };

  // Avatar Image Upload
  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate size limit (2MB)
    if (file.size > 2 * 1024 * 1024) {
      showToast('File size must not exceed 2MB', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('avatar', file);

    setAvatarLoading(true);
    try {
      const response = await api.put('/users/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      updateProfileState({ avatar: response.data.data.avatar });
      showToast('Profile image updated successfully', 'success');
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setAvatarLoading(false);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current.click();
  };

  const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1')
    .replace('/api/v1', '')
    .replace(/\/+$/, '');
  const avatarUrl = user?.avatar?.startsWith('http')
    ? user.avatar
    : user?.avatar
    ? `${API_BASE}/${user.avatar.replace(/^\/+/, '')}`
    : null;

  return (
    <div className={PROFILE_CONTAINER_CLASS}>
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          Account Settings
        </h1>
        <p className="text-slate-500 mt-1 dark:text-slate-400">
          Manage your personal details, profile picture, and security credentials.
        </p>
      </div>

      {/* Profile Header Card */}
      <div className="bg-white dark:bg-dark-850 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-premium flex flex-col sm:flex-row items-center gap-6">
        <div className="relative group">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={user?.name}
              className="h-24 w-24 rounded-2xl object-cover border-2 border-slate-100 dark:border-slate-700 shadow-md"
            />
          ) : (
            <div className="h-24 w-24 rounded-2xl bg-gradient-to-tr from-primary-500 to-secondary-500 text-white font-extrabold text-3xl flex items-center justify-center shadow-md">
              {user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase()}
            </div>
          )}
          <button
            onClick={triggerFileSelect}
            disabled={avatarLoading}
            className="absolute -bottom-1 -right-1 p-2 rounded-xl bg-primary-500 hover:bg-primary-600 text-white shadow-md transition-all active:scale-90"
            title="Change Avatar"
          >
            {avatarLoading ? (
              <Loader className="h-4 w-4 animate-spin" />
            ) : (
              <Camera className="h-4 w-4" />
            )}
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleAvatarChange}
            accept="image/*"
            className="hidden"
          />
        </div>
        <div className="text-center sm:text-left">
          <h2 className="text-xl font-bold text-slate-850 dark:text-slate-200">
            {user?.name}
          </h2>
          <p className="text-sm text-slate-550 dark:text-slate-450 mt-1">
            {user?.email}
          </p>
          <span className="inline-block mt-3 px-3 py-1 bg-slate-100 dark:bg-dark-750 text-slate-650 dark:text-slate-350 text-xs font-semibold rounded-lg uppercase tracking-wider">
            {user?.role} Account
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
        <button
          onClick={() => setActiveTab('general')}
          className={`flex items-center gap-2 pb-4 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'general'
              ? 'border-primary-500 text-primary-500'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <User className="h-4 w-4" />
          Edit Profile
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-2 pb-4 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'security'
              ? 'border-primary-500 text-primary-500'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Key className="h-4 w-4" />
          Security Options
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === 'general' ? (
        <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-premium">
          <form onSubmit={handleProfileSubmit(onProfileUpdate)} className="space-y-5">
            <h3 className="text-lg font-bold text-slate-850 dark:text-slate-200 mb-2">
              Profile details
            </h3>
            <Input
              id="name-input"
              label="Full Name"
              error={profileErrors.name}
              placeholder="Enter full name"
              {...registerProfile('name', { required: 'Name is required' })}
            />
            <Input
              id="email-input"
              label="Email Address"
              type="email"
              error={profileErrors.email}
              placeholder="Enter email address"
              {...registerProfile('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address',
                },
              })}
            />
            <div className="flex justify-end pt-3">
              <Button type="submit" loading={profileLoading}>
                Save Profile
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-premium">
          <form onSubmit={handlePasswordSubmit(onPasswordUpdate)} className="space-y-5">
            <h3 className="text-lg font-bold text-slate-850 dark:text-slate-200 mb-2">
              Update Password
            </h3>
            <Input
              id="old-password"
              label="Current Password"
              type="password"
              error={passwordErrors.oldPassword}
              placeholder="••••••••"
              {...registerPassword('oldPassword', { required: 'Current password is required' })}
            />
            <Input
              id="new-password"
              label="New Password"
              type="password"
              error={passwordErrors.newPassword}
              placeholder="••••••••"
              {...registerPassword('newPassword', {
                required: 'New password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' },
              })}
            />
            <Input
              id="confirm-password"
              label="Confirm New Password"
              type="password"
              error={passwordErrors.confirmPassword}
              placeholder="••••••••"
              {...registerPassword('confirmPassword', { required: 'Please confirm password' })}
            />
            <div className="flex justify-end pt-3">
              <Button type="submit" loading={passwordLoading}>
                Change Password
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Profile;
