import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useForm } from 'react-hook-form';
import { showToast } from '../components/common/Toast';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { HelpCircle, Plus, Edit2, Trash2, ChevronLeft, Layers, UploadCloud, X } from 'lucide-react';

const QuestionManager = () => {
  const { quizId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [bulkText, setBulkText] = useState('');

  // Local state for options & correct checks
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctAnswers, setCorrectAnswers] = useState([false, false, false, false]);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm();

  const fetchQuestionsData = async () => {
    try {
      // Fetch quiz details
      const quizRes = await api.get(`/quizzes/${quizId}`);
      setQuiz(quizRes.data.data.quiz);

      // Fetch questions list (returns correctAnswers index keys since user is admin)
      const qRes = await api.get(`/quizzes/${quizId}/questions`);
      setQuestions(qRes.data.data.questions);
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestionsData();
  }, [quizId]);

  const openAddModal = () => {
    setEditingQuestion(null);
    setOptions(['', '', '', '']);
    setCorrectAnswers([false, false, false, false]);
    reset({ text: '', explanation: '' });
    setModalOpen(true);
  };

  const openEditModal = (q) => {
    setEditingQuestion(q);
    reset({
      text: q.text,
      explanation: q.explanation || '',
    });
    setOptions([...q.options]);
    
    // Convert indices list to boolean array
    const checks = [false, false, false, false];
    q.correctAnswers.forEach((idx) => {
      if (idx >= 0 && idx < 4) checks[idx] = true;
    });
    setCorrectAnswers(checks);
    
    setModalOpen(true);
  };

  const handleOptionChange = (idx, value) => {
    setOptions((prev) => {
      const updated = [...prev];
      updated[idx] = value;
      return updated;
    });
  };

  const handleCorrectCheckChange = (idx) => {
    setCorrectAnswers((prev) => {
      const updated = [...prev];
      updated[idx] = !updated[idx];
      return updated;
    });
  };

  const onSubmit = async (data) => {
    // Collect non-empty options
    const filteredOptions = options.map((o) => o.trim()).filter((o) => o.length > 0);
    if (filteredOptions.length < 2) {
      showToast('A question must have at least 2 non-empty options', 'error');
      return;
    }

    // Collect correct answers indices matching the filtered options index
    const correctIndices = [];
    correctAnswers.forEach((isChecked, idx) => {
      if (isChecked && options[idx].trim().length > 0) {
        // Find what index the option occupies in the filtered array
        const filteredIndex = filteredOptions.indexOf(options[idx].trim());
        if (filteredIndex !== -1) {
          correctIndices.push(filteredIndex);
        }
      }
    });

    if (correctIndices.length === 0) {
      showToast('Please check at least one correct option', 'error');
      return;
    }

    const payload = {
      text: data.text,
      options: filteredOptions,
      correctAnswers: correctIndices,
      explanation: data.explanation,
      quiz: quizId,
    };

    setSubmitLoading(true);
    try {
      if (editingQuestion) {
        const res = await api.put(`/questions/${editingQuestion._id}`, payload);
        showToast('Question updated successfully', 'success');
        setQuestions((prev) =>
          prev.map((item) => (item._id === editingQuestion._id ? { ...item, ...res.data.data.question } : item))
        );
      } else {
        const res = await api.post('/questions', payload);
        showToast('Question added successfully', 'success');
        setQuestions((prev) => [...prev, res.data.data.question]);
      }
      setModalOpen(false);
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;

    try {
      await api.delete(`/questions/${id}`);
      showToast('Question deleted successfully', 'success');
      setQuestions((prev) => prev.filter((q) => q._id !== id));
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleBulkUpload = async () => {
    try {
      let parsed;
      try {
        parsed = JSON.parse(bulkText);
      } catch (err) {
        throw new Error('Invalid JSON format. Please check syntax.');
      }

      if (!Array.isArray(parsed)) {
        throw new Error('JSON structure must be an array of question objects.');
      }

      // Check structure
      parsed.forEach((q, idx) => {
        if (!q.text || !Array.isArray(q.options) || !Array.isArray(q.correctAnswers)) {
          throw new Error(`Item at index ${idx} is missing text, options, or correctAnswers.`);
        }
      });

      setSubmitLoading(true);
      const res = await api.post(`/questions/bulk/${quizId}`, { questions: parsed });
      showToast(`Successfully uploaded ${res.data.results} questions!`, 'success');
      
      setBulkModalOpen(false);
      setBulkText('');
      fetchQuestionsData(); // Refresh list
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading questions data...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Navigation */}
      <Link
        to="/admin/quizzes"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Quizzes
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-dark-850 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-premium">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-primary-50 text-primary-600 dark:bg-primary-955/15 dark:text-primary-400 text-xs font-semibold rounded-lg">
            <Layers className="h-3 w-3" />
            Quiz: {quiz?.title}
          </span>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-150 mt-2">
            Questions Manager
          </h1>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setBulkModalOpen(true)} className="flex items-center gap-1.5">
            <UploadCloud className="h-4 w-4" />
            Bulk Upload
          </Button>
          <Button onClick={openAddModal} className="flex items-center gap-1.5 shadow-md">
            <Plus className="h-4 w-4" />
            Add Question
          </Button>
        </div>
      </div>

      {/* Questions list */}
      <div className="space-y-6">
        {questions.map((q, index) => (
          <div
            key={q._id}
            className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-premium space-y-4"
          >
            <div className="flex justify-between items-start gap-4">
              <h3 className="font-bold text-slate-850 dark:text-slate-200 flex gap-2">
                <span>{index + 1}.</span>
                <span>{q.text}</span>
              </h3>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => openEditModal(q)}>
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteQuestion(q._id)}
                  className="text-rose-500 hover:bg-rose-50 hover:border-rose-350 dark:hover:bg-rose-955/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {/* Options list */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q.options.map((option, optIdx) => {
                const isCorrect = q.correctAnswers?.includes(optIdx);
                return (
                  <div
                    key={optIdx}
                    className={`p-3 rounded-xl border text-sm font-semibold flex justify-between items-center ${
                      isCorrect
                        ? 'border-emerald-250 bg-emerald-50/40 text-emerald-850 dark:border-emerald-900/40 dark:bg-emerald-955/10 dark:text-emerald-350'
                        : 'border-slate-100 dark:border-slate-800 text-slate-550'
                    }`}
                  >
                    <span>{option}</span>
                    {isCorrect && (
                      <span className="text-[9px] bg-emerald-500 text-white font-bold px-2 py-0.5 rounded tracking-wide uppercase">
                        Correct Option
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Explanation box */}
            {q.explanation && (
              <div className="bg-slate-50 dark:bg-dark-900/40 p-4 rounded-xl text-xs text-slate-600 dark:text-slate-400">
                <strong>Explanation:</strong> {q.explanation}
              </div>
            )}
          </div>
        ))}

        {questions.length === 0 && (
          <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 p-12 rounded-2xl text-center shadow-premium">
            <HelpCircle className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-550 dark:text-slate-450 font-medium">
              No questions found for this quiz. Create one or use bulk upload.
            </p>
          </div>
        )}
      </div>

      {/* Single Question Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/20 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-6 overflow-y-auto max-h-[90vh]">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-xl font-bold text-slate-850 dark:text-slate-200">
              {editingQuestion ? 'Update Question' : 'Add Question'}
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                id="q-text"
                label="Question Text"
                error={errors.text}
                placeholder="Enter question content..."
                {...register('text', { required: 'Question content is required' })}
              />

              {/* Options definitions */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Options and Correctness Flags
                </label>
                {options.map((option, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={correctAnswers[idx]}
                      onChange={() => handleCorrectCheckChange(idx)}
                      className="h-4.5 w-4.5 text-primary-600 border-slate-300 focus:ring-primary-500 rounded"
                      title="Is Correct"
                    />
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-850 focus:outline-none focus:ring-2 focus:ring-primary-400 dark:border-slate-700 dark:bg-dark-850 dark:text-slate-150 text-sm"
                    />
                  </div>
                ))}
              </div>

              <Input
                id="q-explanation"
                label="AI Explanation/Hint"
                error={errors.explanation}
                placeholder="Explain why the selected option is correct..."
                {...register('explanation')}
              />

              <div className="flex justify-end gap-3 pt-3">
                <Button variant="secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" loading={submitLoading}>
                  {editingQuestion ? 'Save Question' : 'Add Question'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {bulkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/20 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-6">
            <button
              onClick={() => setBulkModalOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-xl font-bold text-slate-850 dark:text-slate-200">
              Bulk Upload Questions (JSON)
            </h2>

            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                Paste a valid JSON array matching this format:
              </p>
              <pre className="p-3 bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-slate-800 rounded-xl text-[10px] text-slate-600 dark:text-slate-400 overflow-x-auto max-h-40">
{`[
  {
    "text": "What is 2 + 2?",
    "options": ["3", "4", "5", "6"],
    "correctAnswers": [1],
    "explanation": "2 + 2 equals 4"
  }
]`}
              </pre>

              <textarea
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder="Paste JSON here..."
                rows="8"
                className="w-full px-4 py-3 rounded-xl border border-slate-250 bg-white text-slate-900 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-slate-700 dark:bg-dark-850 dark:text-slate-100"
              ></textarea>

              <div className="flex justify-end gap-3 pt-3">
                <Button variant="secondary" onClick={() => setBulkModalOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleBulkUpload} loading={submitLoading} variant="primary">
                  Upload Questions
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionManager;
