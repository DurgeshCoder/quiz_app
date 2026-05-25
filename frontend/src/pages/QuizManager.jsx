const MANAGER_TABLE_CLASS = 'bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-premium overflow-hidden';

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useForm } from 'react-hook-form';
import { showToast } from '../components/common/Toast';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { Settings, Plus, Edit2, Trash2, HelpCircle, Eye, EyeOff, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const QuizManager = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm();

  const fetchInitialData = async () => {
    try {
      // Fetch categories for selector dropdown
      const catsRes = await api.get('/categories');
      setCategories(catsRes.data.data.categories);

      // Fetch all quizzes (admin scope returns all published + unpublished)
      const quizzesRes = await api.get('/quizzes?limit=100');
      setQuizzes(quizzesRes.data.data.quizzes);
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const openAddModal = () => {
    setEditingQuiz(null);
    reset({
      title: '',
      description: '',
      category: categories[0]?._id || '',
      difficulty: 'medium',
      timer: 15,
      tags: '',
      isPublished: false,
    });
    setModalOpen(true);
  };

  const openEditModal = (quiz) => {
    setEditingQuiz(quiz);
    setValue('title', quiz.title);
    setValue('description', quiz.description);
    setValue('category', quiz.category?._id || quiz.category || '');
    setValue('difficulty', quiz.difficulty);
    setValue('timer', quiz.timer);
    setValue('tags', quiz.tags?.join(', ') || '');
    setValue('isPublished', quiz.isPublished);
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    setSubmitLoading(true);
    // Parse tags string into array
    const parsedTags = data.tags
      ? data.tags.split(',').map((t) => t.trim()).filter((t) => t.length > 0)
      : [];

    const payload = {
      ...data,
      timer: parseInt(data.timer),
      tags: parsedTags,
    };

    try {
      if (editingQuiz) {
        const res = await api.put(`/quizzes/${editingQuiz._id}`, payload);
        showToast('Quiz updated successfully', 'success');
        setQuizzes((prev) =>
          prev.map((q) => (q._id === editingQuiz._id ? { ...q, ...res.data.data.quiz } : q))
        );
      } else {
        const res = await api.post('/quizzes', payload);
        showToast('Quiz created successfully', 'success');
        // Re-fetch quizzes to get creator population details correctly
        fetchInitialData();
      }
      setModalOpen(false);
      reset();
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleTogglePublish = async (quizId, currentPublishState) => {
    try {
      const res = await api.put(`/quizzes/${quizId}`, { isPublished: !currentPublishState });
      showToast(
        `Quiz ${!currentPublishState ? 'published' : 'unpublished'} successfully`,
        'success'
      );
      setQuizzes((prev) =>
        prev.map((q) => (q._id === quizId ? { ...q, isPublished: res.data.data.quiz.isPublished } : q))
      );
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (
      !window.confirm(
        'Warning! Deleting this quiz will permanently remove all associated questions, attempts history, and leaderboards. Continue?'
      )
    )
      return;

    try {
      await api.delete(`/quizzes/${quizId}`);
      showToast('Quiz and all associated records deleted successfully', 'success');
      setQuizzes((prev) => prev.filter((q) => q._id !== quizId));
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Settings className="h-8 w-8 text-primary-500" />
            Manage Quizzes
          </h1>
          <p className="text-slate-500 mt-1 dark:text-slate-400">
            Create quizzes, tune difficulties, set timers, control publish state, and add questions.
          </p>
        </div>
        <Button onClick={openAddModal} className="flex items-center gap-1.5 shadow-md">
          <Plus className="h-4 w-4" />
          Create Quiz
        </Button>
      </div>

      {/* Table grid listing */}
      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading quizzes...</div>
      ) : quizzes.length > 0 ? (
        <div className={MANAGER_TABLE_CLASS}>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
              <thead className="bg-slate-50 dark:bg-dark-900/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Title</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Category</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Timer / Level</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Questions count</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {quizzes.map((quiz) => (
                  <tr key={quiz._id} className="hover:bg-slate-50/50 dark:hover:bg-dark-800/30 transition-colors">
                    <td className="px-6 py-4.5 whitespace-nowrap">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{quiz.title}</div>
                      <div className="text-xs text-slate-400 mt-0.5 truncate max-w-[150px]">{quiz.description}</div>
                    </td>
                    <td className="px-6 py-4.5 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                      {quiz.category?.name || 'General'}
                    </td>
                    <td className="px-6 py-4.5 whitespace-nowrap text-sm">
                      <div className="text-slate-700 dark:text-slate-300">{quiz.timer} mins</div>
                      <div className="text-xs capitalize font-medium text-slate-450">{quiz.difficulty}</div>
                    </td>
                    <td className="px-6 py-4.5 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                      {quiz.questionsCount} items
                    </td>
                    <td className="px-6 py-4.5 whitespace-nowrap text-sm">
                      <button
                        onClick={() => handleTogglePublish(quiz._id, quiz.isPublished)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-lg ${
                          quiz.isPublished
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-955/15 dark:text-emerald-400'
                            : 'bg-slate-100 text-slate-500 dark:bg-dark-750 dark:text-slate-450'
                        }`}
                        title="Toggle Publish State"
                      >
                        {quiz.isPublished ? (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            Published
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            Draft
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4.5 whitespace-nowrap text-right text-sm space-x-2">
                      <Link to={`/admin/quizzes/${quiz._id}/questions`}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="inline-flex items-center gap-1 hover:border-primary-400 hover:text-primary-500"
                        >
                          <HelpCircle className="h-3.5 w-3.5" />
                          Questions
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditModal(quiz)}
                        className="inline-flex items-center gap-1 hover:border-primary-400 hover:text-primary-500"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteQuiz(quiz._id)}
                        className="inline-flex items-center gap-1 text-rose-500 hover:bg-rose-50 hover:border-rose-300 dark:hover:bg-rose-955/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 p-12 rounded-2xl text-center shadow-premium">
          <p className="text-slate-550 dark:text-slate-450 font-medium">No quizzes created yet.</p>
        </div>
      )}

      {/* Quiz Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/20 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-6 overflow-y-auto max-h-[90vh]">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-dark-800"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-xl font-bold text-slate-850 dark:text-slate-200">
              {editingQuiz ? 'Update Quiz Details' : 'Create Quiz'}
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                id="quiz-title"
                label="Quiz Title"
                error={errors.title}
                placeholder="e.g. Node.js Streams masterclass"
                {...register('title', { required: 'Quiz title is required' })}
              />

              <Input
                id="quiz-desc"
                label="Description"
                error={errors.description}
                placeholder="Engaging summary of what this quiz evaluates..."
                {...register('description', { required: 'Description is required' })}
              />

              <div className="grid grid-cols-2 gap-4">
                {/* Category Selection */}
                <div className="w-full">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 dark:text-slate-400">
                    Category
                  </label>
                  <select
                    {...register('category', { required: 'Category is required' })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-250 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-slate-700 dark:bg-dark-850 dark:text-slate-200"
                  >
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Difficulty Selection */}
                <div className="w-full">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 dark:text-slate-400">
                    Difficulty
                  </label>
                  <select
                    {...register('difficulty')}
                    className="w-full px-4 py-3 rounded-xl border border-slate-250 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-slate-700 dark:bg-dark-850 dark:text-slate-200"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  id="quiz-timer"
                  label="Timer (Minutes)"
                  type="number"
                  error={errors.timer}
                  placeholder="15"
                  {...register('timer', {
                    required: 'Timer is required',
                    min: { value: 1, message: 'Must be at least 1 minute' },
                  })}
                />

                <Input
                  id="quiz-tags"
                  label="Tags (Comma separated)"
                  error={errors.tags}
                  placeholder="javascript, async, nodejs"
                  {...register('tags')}
                />
              </div>

              {/* Publish option check */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isPublished"
                  {...register('isPublished')}
                  className="h-4.5 w-4.5 text-primary-600 border-slate-350 focus:ring-primary-500 rounded"
                />
                <label htmlFor="isPublished" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Publish immediately (Visible to users)
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <Button variant="secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" loading={submitLoading}>
                  {editingQuiz ? 'Save Details' : 'Create Quiz'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizManager;
