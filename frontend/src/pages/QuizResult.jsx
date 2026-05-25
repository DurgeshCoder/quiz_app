import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import Button from '../components/common/Button';
import { showToast } from '../components/common/Toast';
import { Award, Clock, HelpCircle, Check, X, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';

const QuizResult = () => {
  const { attemptId } = useParams();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openExplanations, setOpenExplanations] = useState({});

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const response = await api.get(`/attempts/${attemptId}`);
        setAttempt(response.data.data.attempt);
      } catch (error) {
        showToast(error.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [attemptId]);

  const toggleExplanation = (questionId) => {
    setOpenExplanations((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const getScoreMessage = (score) => {
    if (score >= 90) return 'Outstanding! You are a master at this topic.';
    if (score >= 70) return 'Great job! You have a solid understanding here.';
    if (score >= 50) return 'Passed! But there is room for improvement.';
    return 'Keep learning! Review the explanations below and try again.';
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Calculating your quiz results...</div>;
  }

  if (!attempt) {
    return <div className="text-center py-12 text-slate-500">Attempt result not found</div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Score Summary Card */}
      <div className="bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 shadow-premium text-center space-y-6">
        <span className="inline-block p-4 rounded-full bg-gradient-to-tr from-primary-500 to-secondary-500 text-white shadow-md">
          <Award className="h-10 w-10 animate-bounce" />
        </span>
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            Quiz Completed!
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            {attempt.quiz?.title}
          </p>
        </div>

        {/* Score Ring / Card */}
        <div className="bg-slate-50 dark:bg-dark-900/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 inline-block px-12">
          <p className="text-4xl font-extrabold text-primary-500">{attempt.score}%</p>
          <p className="text-xs text-slate-400 uppercase tracking-wider font-bold mt-1">Your Grade</p>
        </div>

        <p className="text-slate-600 dark:text-slate-350 max-w-md mx-auto font-medium">
          {getScoreMessage(attempt.score)}
        </p>

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto border-t border-slate-100 dark:border-slate-800 pt-6">
          <div className="text-center">
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Correct Answers</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-1">
              {attempt.correctAnswersCount} / {attempt.totalQuestions}
            </p>
          </div>
          <div className="text-center">
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Time Spent</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-1 flex items-center justify-center gap-1">
              <Clock className="h-4 w-4 text-slate-400" />
              {formatTime(attempt.timeTaken)}
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
          <Link to={`/leaderboard/${attempt.quiz?._id}`}>
            <Button variant="outline" className="w-full">
              View Leaderboard
            </Button>
          </Link>
          <Link to="/">
            <Button variant="primary" className="w-full shadow-md">
              Take Another Quiz
            </Button>
          </Link>
        </div>
      </div>

      {/* Detailed Review Section */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-primary-500" />
          Review Questions
        </h2>

        {attempt.answers.map((ans, idx) => {
          const q = ans.question;
          const isCorrect = ans.isCorrect;
          const selected = ans.selectedAnswers || [];
          const correct = q.correctAnswers || [];
          const isOpen = openExplanations[q._id];

          return (
            <div
              key={q._id}
              className={`bg-white dark:bg-dark-850 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-premium space-y-4 transition-all ${
                isCorrect
                  ? 'border-l-4 border-l-emerald-500'
                  : 'border-l-4 border-l-rose-500'
              }`}
            >
              <div className="flex justify-between items-start gap-4">
                <h3 className="font-bold text-slate-850 dark:text-slate-200 flex gap-2">
                  <span>{idx + 1}.</span>
                  <span>{q.text}</span>
                </h3>
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-lg ${
                  isCorrect
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-955/15 dark:text-emerald-400'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-955/15 dark:text-rose-450'
                }`}>
                  {isCorrect ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Correct
                    </>
                  ) : (
                    <>
                      <X className="h-3.5 w-3.5" />
                      Incorrect
                    </>
                  )}
                </span>
              </div>

              {/* Options list */}
              <div className="grid grid-cols-1 gap-2.5">
                {q.options.map((option, optIdx) => {
                  const isSelectedByUser = selected.includes(optIdx);
                  const isActuallyCorrect = correct.includes(optIdx);
                  
                  let optionStyle = 'border-slate-100 dark:border-slate-800 dark:text-slate-350';
                  if (isActuallyCorrect) {
                    optionStyle = 'border-emerald-250 bg-emerald-50/30 text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-955/10 dark:text-emerald-300';
                  } else if (isSelectedByUser && !isActuallyCorrect) {
                    optionStyle = 'border-rose-250 bg-rose-50/30 text-rose-800 dark:border-rose-900/40 dark:bg-rose-955/10 dark:text-rose-300';
                  }

                  return (
                    <div
                      key={optIdx}
                      className={`flex justify-between items-center p-3 rounded-xl border text-sm font-medium ${optionStyle}`}
                    >
                      <span>{option}</span>
                      <div className="flex items-center gap-2">
                        {isActuallyCorrect && (
                          <span className="text-[10px] bg-emerald-500 text-white font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                            Correct Answer
                          </span>
                        )}
                        {isSelectedByUser && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                            isCorrect ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                          }`}>
                            Your Choice
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Collapsible Answer Explanation (AI Assisted) */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                <button
                  onClick={() => toggleExplanation(q._id)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                >
                  <AlertCircle className="h-4 w-4 text-primary-500" />
                  Answer Explanation
                  {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>

                {isOpen && (
                  <div className="mt-3 p-4 bg-slate-50 dark:bg-dark-900/40 border border-slate-100 dark:border-slate-800 rounded-xl text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <strong>AI Explanation:</strong> {q.explanation || 'No explanation provided for this question.'}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default QuizResult;
