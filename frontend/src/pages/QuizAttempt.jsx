import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Button from '../components/common/Button';
import { showToast } from '../components/common/Toast';
import { Clock, HelpCircle, ChevronLeft, ChevronRight, Check } from 'lucide-react';

const QuizAttempt = () => {
  const { attemptId } = useParams();
  const [attempt, setAttempt] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  
  // Selected answers: Map of questionId -> Array of selected option indices
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef(null);
  const navigate = useNavigate();

  // Load Attempt Session & Questions
  useEffect(() => {
    const initQuizAttempt = async () => {
      try {
        // Fetch attempt details
        const attemptRes = await api.get(`/attempts/${attemptId}`);
        const attemptData = attemptRes.data.data.attempt;
        
        if (attemptData.isCompleted) {
          showToast('This attempt session has already been completed.', 'warning');
          navigate(`/quiz/result/${attemptId}`);
          return;
        }

        setAttempt(attemptData);

        // Fetch questions (strips correctAnswers for security)
        const questionsRes = await api.get(`/quizzes/${attemptData.quiz._id}/questions`);
        setQuestions(questionsRes.data.data.questions);

        // Pre-populate any progressive answers saved in DB
        const savedAnswers = {};
        attemptData.answers.forEach((ans) => {
          savedAnswers[ans.question._id || ans.question] = ans.selectedAnswers;
        });
        setSelectedAnswers(savedAnswers);

        // Calculate initial remaining timer time
        const startTime = new Date(attemptData.startedAt).getTime();
        const durationMs = attemptData.quiz.timer * 60 * 1000;
        const endTime = startTime + durationMs;
        const remainingSeconds = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
        
        setTimeLeft(remainingSeconds);
      } catch (error) {
        showToast(error.message, 'error');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    initQuizAttempt();
  }, [attemptId, navigate]);

  // Handle Active Timer countdown
  useEffect(() => {
    if (timeLeft === null || submitting) return;

    if (timeLeft <= 0) {
      showToast('Time expired! Submitting your answers automatically.', 'warning');
      handleSubmitAttempt();
      return;
    }

    timerRef.current = setTimeout(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timerRef.current);
  }, [timeLeft, submitting]);

  // Option toggles (supports MCQ with multiple correct answers)
  const handleSelectOption = (questionId, optionIndex) => {
    setSelectedAnswers((prev) => {
      const currentSelected = prev[questionId] || [];
      let updatedSelected;

      if (currentSelected.includes(optionIndex)) {
        updatedSelected = currentSelected.filter((idx) => idx !== optionIndex);
      } else {
        // For simplicity, we toggle options. (To support single choice, we could clear previous.
        // But to accommodate multi-correct, we keep arrays. To make it user-friendly, let's keep array-based multi selections!)
        updatedSelected = [...currentSelected, optionIndex];
      }

      return {
        ...prev,
        [questionId]: updatedSelected,
      };
    });
  };

  // Progressive Save of answers to DB
  const saveAnswersProgressively = async () => {
    try {
      const formattedAnswers = Object.entries(selectedAnswers).map(([qId, selections]) => ({
        questionId: qId,
        selectedAnswers: selections,
      }));
      await api.put(`/attempts/${attemptId}/save`, { answers: formattedAnswers });
    } catch (err) {
      console.warn('Progressive save failed', err.message);
    }
  };

  const handleNext = () => {
    saveAnswersProgressively();
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    saveAnswersProgressively();
    if (currentIdx > 0) {
      setCurrentIdx((prev) => prev - 1);
    }
  };

  const handleSubmitAttempt = async () => {
    if (submitting) return;
    setSubmitting(true);

    try {
      const formattedAnswers = Object.entries(selectedAnswers).map(([qId, selections]) => ({
        questionId: qId,
        selectedAnswers: selections,
      }));

      // Calculate timeSpent
      const timeSpent = attempt.quiz.timer * 60 - timeLeft;

      await api.post(`/attempts/${attemptId}/submit`, {
        answers: formattedAnswers,
        timeTaken: Math.max(5, timeSpent),
      });

      showToast('Quiz submitted successfully!', 'success');
      navigate(`/quiz/result/${attemptId}`, { replace: true });
    } catch (error) {
      showToast(error.message, 'error');
      setSubmitting(false);
    }
  };

  if (loading || timeLeft === null) {
    return <div className="text-center py-12 text-slate-500">Loading quiz attempt...</div>;
  }

  const currentQuestion = questions[currentIdx];
  const selectedOptions = selectedAnswers[currentQuestion?._id] || [];

  const formatTimerString = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Timer & Progress Header */}
      <div className="flex justify-between items-center bg-white dark:bg-dark-850 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-premium sticky top-16 z-35">
        <div>
          <span className="text-xs font-bold text-slate-450 uppercase tracking-widest block">
            Progress
          </span>
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Question {currentIdx + 1} of {questions.length}
          </span>
        </div>

        {/* Circular/Text Timer */}
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold border transition-colors ${
          timeLeft < 60
            ? 'border-rose-100 bg-rose-50 text-rose-600 dark:bg-rose-955/10 dark:border-rose-900/30'
            : 'border-slate-100 bg-slate-50 text-slate-700 dark:bg-dark-900/40 dark:border-slate-800 dark:text-slate-300'
        }`}>
          <Clock className={`h-5 w-5 ${timeLeft < 60 ? 'animate-pulse' : ''}`} />
          <span>{formatTimerString(timeLeft)}</span>
        </div>
      </div>

      {/* Progress Bar indicator */}
      <div className="w-full h-2 bg-slate-100 dark:bg-dark-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 transition-all duration-300"
          style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
        ></div>
      </div>

      {/* Question Card */}
      {currentQuestion && (
        <div className="bg-white dark:bg-dark-850 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-premium space-y-6">
          <div className="flex items-start gap-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-950/20 text-xs font-bold text-primary-600 mt-0.5 dark:text-primary-400">
              Q
            </span>
            <h2 className="text-lg font-bold text-slate-850 dark:text-slate-200">
              {currentQuestion.text}
            </h2>
          </div>

          {/* Options List */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOptions.includes(idx);
              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(currentQuestion._id, idx)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border text-left font-medium transition-all focus:outline-none ${
                    isSelected
                      ? 'border-primary-500 bg-primary-50/50 text-primary-850 dark:border-primary-600 dark:bg-primary-955/15 dark:text-primary-300'
                      : 'border-slate-200 hover:border-slate-350 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-dark-800 dark:text-slate-250'
                  }`}
                >
                  <span>{option}</span>
                  {isSelected && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-500 text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Navigation Footer */}
      <div className="flex justify-between items-center">
        <Button
          variant="secondary"
          onClick={handlePrev}
          disabled={currentIdx === 0}
          className="flex items-center gap-1"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>

        {currentIdx === questions.length - 1 ? (
          <Button
            variant="success"
            onClick={handleSubmitAttempt}
            loading={submitting}
            className="flex items-center gap-1 px-6 shadow-md"
          >
            Submit Quiz
          </Button>
        ) : (
          <Button
            variant="primary"
            onClick={handleNext}
            className="flex items-center gap-1"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
};

export default QuizAttempt;
