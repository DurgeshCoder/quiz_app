const TABLE_CONTAINER_CLASS = 'bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-premium overflow-hidden';

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useForm } from 'react-hook-form';
import { showToast } from '../components/common/Toast';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { Layers, Plus, Edit2, Trash2, X } from 'lucide-react';

const CategoryManager = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm();

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data.data.categories);
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openAddModal = () => {
    setEditingCategory(null);
    reset({ name: '', description: '', image: '' });
    setModalOpen(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setValue('name', category.name);
    setValue('description', category.description || '');
    setValue('image', category.image || '');
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    setSubmitLoading(true);
    try {
      if (editingCategory) {
        // Update category
        const response = await api.put(`/categories/${editingCategory._id}`, data);
        showToast('Category updated successfully', 'success');
        setCategories((prev) =>
          prev.map((c) => (c._id === editingCategory._id ? { ...c, ...response.data.data.category } : c))
        );
      } else {
        // Create category
        const response = await api.post('/categories', data);
        showToast('Category created successfully', 'success');
        setCategories((prev) => [...prev, { ...response.data.data.category, quizCount: 0 }]);
      }
      setModalOpen(false);
      reset();
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;

    try {
      await api.delete(`/categories/${categoryId}`);
      showToast('Category deleted successfully', 'success');
      setCategories((prev) => prev.filter((c) => c._id !== categoryId));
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
            <Layers className="h-8 w-8 text-primary-500" />
            Manage Categories
          </h1>
          <p className="text-slate-500 mt-1 dark:text-slate-400">
            Define categories, edit descriptions, and examine quiz association counts.
          </p>
        </div>
        <Button onClick={openAddModal} className="flex items-center gap-1.5 shadow-md">
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </div>

      {/* Table grid listing */}
      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading categories...</div>
      ) : categories.length > 0 ? (
        <div className={TABLE_CONTAINER_CLASS}>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
              <thead className="bg-slate-50 dark:bg-dark-900/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Name</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Slug</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Description</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Active Quizzes</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-slate-50/50 dark:hover:bg-dark-800/30 transition-colors">
                    <td className="px-6 py-4.5 whitespace-nowrap text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {cat.name}
                    </td>
                    <td className="px-6 py-4.5 whitespace-nowrap text-sm text-slate-500">
                      {cat.slug}
                    </td>
                    <td className="px-6 py-4.5 text-sm text-slate-600 dark:text-slate-400 max-w-[200px] truncate">
                      {cat.description || 'No description'}
                    </td>
                    <td className="px-6 py-4.5 whitespace-nowrap text-sm text-slate-700 dark:text-slate-350">
                      {cat.quizCount} quizzes
                    </td>
                    <td className="px-6 py-4.5 whitespace-nowrap text-right text-sm space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditModal(cat)}
                        className="inline-flex items-center gap-1 hover:border-primary-400 hover:text-primary-500"
                      >
                        <Edit2 className="h-3 w-3" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteCategory(cat._id)}
                        className="inline-flex items-center gap-1 text-rose-500 hover:bg-rose-50 hover:border-rose-300 dark:hover:bg-rose-955/20"
                      >
                        <Trash2 className="h-3 w-3" />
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
          <p className="text-slate-550 dark:text-slate-450 font-medium">No categories created yet.</p>
        </div>
      )}

      {/* Category Creation / Update Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/20 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-6">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-dark-800"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-xl font-bold text-slate-850 dark:text-slate-200">
              {editingCategory ? 'Update Category' : 'Add Category'}
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                id="cat-name"
                label="Category Name"
                error={errors.name}
                placeholder="e.g. JavaScript"
                {...register('name', { required: 'Category name is required' })}
              />

              <Input
                id="cat-desc"
                label="Description"
                error={errors.description}
                placeholder="Brief summary..."
                {...register('description')}
              />

              <Input
                id="cat-image"
                label="Image/Icon URL"
                error={errors.image}
                placeholder="https://..."
                {...register('image')}
              />

              <div className="flex justify-end gap-3 pt-3">
                <Button variant="secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" loading={submitLoading}>
                  {editingCategory ? 'Save Changes' : 'Create Category'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryManager;
