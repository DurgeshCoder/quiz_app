const DETAIL_CONTAINER_CLASS = 'max-w-2xl mx-auto bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 p-8 rounded-3xl shadow-premium space-y-6';

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import Button from '../components/common/Button';
import { showToast } from '../components/common/Toast';
import { Clock, HelpCircle, AlertTriangle, Layers, Calendar, ChevronLeft, Bookmark } from 'lucide-react';

const QuizDetail = () => {
  const { id } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startLoading, setStartLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuizDetails = async () => {
      try {
        const response = await api.get(`/quizzes/${id}`);
        setQuiz(response.data.data.quiz);
      } catch (error) {
        showToast(error.message, 'error');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchQuizDetails();
  }, [id, navigate]);

  const handleStartQuiz = async () => {
    setStartLoading(true);
    try {
      const response = await api.post('/attempts', { quizId: id });
      const { _id: attemptId } = response.data.data.attempt;
      showToast('Quiz started! Good luck!', 'success');
      navigate(`/quiz/attempt/${attemptId}`);
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setStartLoading(false);
    }
  };

  const handleToggleBookmark = async () => {
    try {
      if (quiz.isBookmarked) {
        await api.delete(`/bookmarks/${quiz._id}`);
        showToast('Bookmark removed', 'success');
      } else {
        await api.post(`/bookmarks/${quiz._id}`);
        showToast('Quiz bookmarked successfully', 'success');
      }
      setQuiz((prev) => ({ ...prev, isBookmarked: !prev.isBookmarked }));
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading quiz details...</div>;
  }

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
        <ChevronLeft className="h-4 w-4" />
        Back to Explorer
      </Link>

      <div className={DETAIL_CONTAINER_CLASS}>
        <div className="flex justify-between items-start gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary-50 text-primary-600 dark:bg-primary-955/15 dark:text-primary-400 text-xs font-semibold rounded-lg">
              <Layers className="h-3.5 w-3.5" />
              {quiz.category?.name || 'General'}
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {quiz.title}
            </h1>
          </div>

          <button
            onClick={handleToggleBookmark}
            className={`p-2.5 rounded-xl border transition-colors ${
              quiz.isBookmarked
                ? 'border-amber-100 bg-amber-50 text-amber-500 dark:bg-amber-955/10 dark:border-amber-900/30'
                : 'border-slate-150 hover:bg-slate-50 text-slate-400 dark:border-slate-800 dark:hover:bg-dark-800'
            }`}
            title="Toggle Bookmark"
          >
            <Bookmark className={`h-5 w-5 ${quiz.isBookmarked ? 'fill-amber-500' : ''}`} />
          </button>
        </div>

        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
          {quiz.description}
        </p>

        {/* Quiz Info Grid */}
        <div className="grid grid-cols-2 gap-4 border-t border-b border-slate-100 dark:border-slate-850 py-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-dark-800 text-slate-500 dark:text-slate-400">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Duration</p>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-250">{quiz.timer} Minutes</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-dark-800 text-slate-500 dark:text-slate-400">
              <HelpCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Questions</p>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-250">{quiz.questionsCount} MCQs</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-dark-800 text-slate-500 dark:text-slate-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Difficulty</p>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-250 capitalize">{quiz.difficulty}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-dark-800 text-slate-500 dark:text-slate-400">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Published</p>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-250">
                {new Date(quiz.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="space-y-3 bg-slate-50 dark:bg-dark-900/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
          <h3 className="font-bold text-slate-850 dark:text-slate-200">Attempt Instructions:</h3>
          <ul className="list-disc list-inside text-xs text-slate-550 dark:text-slate-450 space-y-2">
            <li>Ensure you have a stable network connection before starting.</li>
            <li>The timer begins immediately once you start the attempt.</li>
            <li>You can progressively review and update answers before submitting.</li>
            <li>If the timer expires, your quiz will submit automatically.</li>
          </ul>
        </div>

        <div className="pt-3">
          <Button
            onClick={handleStartQuiz}
            loading={startLoading}
            variant="primary"
            className="w-full py-3.5 text-sm font-bold shadow-lg"
          >
            Start Quiz Session
          </Button>
        </div>
      </div>
    </div>
  );
};

export default QuizDetail;
