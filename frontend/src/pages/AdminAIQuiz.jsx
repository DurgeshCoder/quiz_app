const BUILDER_CONTAINER_CLASS = 'max-w-xl mx-auto bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 p-8 rounded-3xl shadow-premium space-y-6';

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { showToast } from '../components/common/Toast';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { Sparkles, BrainCircuit, MessageSquare, AlertTriangle } from 'lucide-react';

const AdminAIQuiz = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      difficulty: 'medium',
      numQuestions: 5,
    },
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories');
        const cats = response.data.data.categories;
        setCategories(cats);
        if (cats.length > 0) {
          setValue('categoryId', cats[0]._id);
        }
      } catch (error) {
        showToast(error.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, [setValue]);

  const onGenerateQuiz = async (data) => {
    setGenerating(true);
    showToast('Triggering AI generation. This might take 10-15 seconds...', 'info');
    
    try {
      await api.post('/ai/generate', {
        topic: data.topic,
        difficulty: data.difficulty,
        numQuestions: parseInt(data.numQuestions),
        categoryId: data.categoryId,
      });

      showToast('AI Quiz successfully generated and auto-saved to Database!', 'success');
      navigate('/admin/quizzes');
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading configurations...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <span className="inline-flex p-3 rounded-full bg-gradient-to-tr from-primary-500 to-secondary-500 text-white shadow-md">
          <Sparkles className="h-6 w-6 animate-pulse" />
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          AI Quiz Builder
        </h1>
        <p className="text-slate-500 dark:text-slate-450 text-sm">
          Specify a topic and parameters. Our LLM pipeline will construct title summaries, MCQ options, correct targets, and explanations.
        </p>
      </div>

      <div className={BUILDER_CONTAINER_CLASS}>
        <form onSubmit={handleSubmit(onGenerateQuiz)} className="space-y-5">
          <Input
            id="ai-topic"
            label="Topic / Subject"
            error={errors.topic}
            placeholder="e.g. JavaScript Closures, Docker Networking, WWII History"
            {...register('topic', { required: 'Topic is required' })}
          />

          <div className="grid grid-cols-2 gap-4">
            {/* Category selection */}
            <div className="w-full">
              <label className="block text-xs font-semibold text-slate-505 uppercase tracking-wider mb-2 dark:text-slate-400">
                Target Category
              </label>
              <select
                {...register('categoryId', { required: 'Category is required' })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-slate-700 dark:bg-dark-850 dark:text-slate-200"
              >
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty selection */}
            <div className="w-full">
              <label className="block text-xs font-semibold text-slate-505 uppercase tracking-wider mb-2 dark:text-slate-400">
                AI Difficulty Level
              </label>
              <select
                {...register('difficulty')}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-slate-700 dark:bg-dark-850 dark:text-slate-200"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <Input
            id="ai-num"
            label="Number of Questions (1 - 20)"
            type="number"
            error={errors.numQuestions}
            placeholder="5"
            {...register('numQuestions', {
              required: 'Questions count is required',
              min: { value: 1, message: 'Must generate at least 1 question' },
              max: { value: 20, message: 'Max 20 questions generated at once' },
            })}
          />

          {/* Sandbox alert */}
          <div className="flex gap-3 bg-amber-50 dark:bg-amber-955/15 p-4 border border-amber-100 dark:border-amber-900/30 rounded-2xl">
            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
            <p className="text-xs text-amber-900 dark:text-amber-450 leading-relaxed font-medium">
              Note: If the system runs without a valid OpenAI API key, it will automatically fall back to generating highly structured sandbox mock quizzes so you can safely test the pipeline.
            </p>
          </div>

          <div className="pt-3">
            <Button
              type="submit"
              loading={generating}
              variant="primary"
              className="w-full py-3.5 text-sm font-bold shadow-lg flex items-center justify-center gap-2"
            >
              <BrainCircuit className="h-5 w-5" />
              Generate with AI
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminAIQuiz;
