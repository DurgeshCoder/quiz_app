import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  BookOpen,
  ArrowRight,
  Sparkles,
  Trophy,
  Zap,
  LayoutDashboard,
  CheckCircle,
  HelpCircle,
  Moon,
  Sun,
  GraduationCap,
  Play,
  Users,
  Star,
  Check,
  X,
  Lightbulb,
} from 'lucide-react';
import Button from '../components/common/Button';

const Landing = () => {
  const { isAuthenticated } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  // Interactive Live Demo states
  const [selectedOption, setSelectedOption] = useState(null);
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  const demoQuestion = {
    text: "Which of the following is a key advantage of Node.js non-blocking I/O operations?",
    options: [
      "It executes queries in parallel CPU processes",
      "It prevents thread context switching overhead on single-threaded loops",
      "It guarantees synchronous database transactional orders",
      "It automatically compiles JavaScript code to assembly language"
    ],
    correctIdx: 1,
    explanation: "Node.js uses a single-threaded Event Loop that delegates blocking tasks to a background system pool. This avoids the heavy memory and context-switching overhead of spawning separate threads for each network connection, allowing it to handle thousands of concurrent queries efficiently."
  };

  const handleDemoSelect = (idx) => {
    if (demoSubmitted) return;
    setSelectedOption(idx);
  };

  const handleDemoReset = () => {
    setSelectedOption(null);
    setDemoSubmitted(false);
  };

  const features = [
    {
      title: 'OpenAI Quiz Builder',
      badge: 'Advanced',
      description: 'Input any subject and let our OpenAI integration automatically compile MCQs, correct index maps, and detailed explanations in seconds.',
      icon: Sparkles,
      color: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-955/20',
      border: 'hover:border-purple-200 dark:hover:border-purple-900/30',
    },
    {
      title: 'Countdown Timers',
      badge: 'Interactive',
      description: 'Simulate high-stakes school tests. Active sessions track elapsed seconds and trigger automatic graded submissions upon expiration.',
      icon: Zap,
      color: 'text-amber-650 dark:text-amber-450 bg-amber-50 dark:bg-amber-955/20',
      border: 'hover:border-amber-200 dark:hover:border-amber-900/30',
    },
    {
      title: 'Competitive Rankings',
      badge: 'Gamification',
      description: 'Compete globally or within individual quiz boards. Rankings sort completion grades and speeds to output real-time trophy standings.',
      icon: Trophy,
      color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-955/20',
      border: 'hover:border-emerald-200 dark:hover:border-emerald-900/30',
    },
    {
      title: 'User Analytics Charts',
      badge: 'Visuals',
      description: 'Unlock insights into your learning curve. Group historical average grades by categories and view progress trends via interactive charts.',
      icon: LayoutDashboard,
      color: 'text-blue-650 dark:text-blue-450 bg-blue-50 dark:bg-blue-955/20',
      border: 'hover:border-blue-200 dark:hover:border-blue-900/30',
    },
  ];

  const testimonials = [
    {
      quote: "Quizify has revolutionized our student test reviews. The AI generation builds highly comprehensive tech quizzes in seconds.",
      author: "Dr. Sarah Miller",
      role: "Computer Science Professor",
      avatarBg: "bg-rose-500",
      initials: "SM"
    },
    {
      quote: "The interactive timer and detailed explanation cards give me a genuine exam feel. My JavaScript score improved by 35%!",
      author: "Marcus Chen",
      role: "Graduate Student",
      avatarBg: "bg-blue-500",
      initials: "MC"
    },
    {
      quote: "Managing category lists and reviewing user suspension grids is completely seamless. The admin dashboard provides absolute control.",
      author: "Elena Rostova",
      role: "Platform Operations Manager",
      avatarBg: "bg-emerald-500",
      initials: "ER"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-dark-950 dark:text-slate-100 transition-colors duration-300">
      
      {/* 1. Glass Header Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-100 dark:border-slate-800 bg-white/75 dark:bg-dark-950/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-primary-500 to-secondary-500 text-white flex items-center justify-center shadow-md">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text text-transparent">
              Quizify
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="rounded-xl p-2.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-dark-900 transition-all active:scale-95"
              title="Toggle Theme"
            >
              {isDark ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5" />}
            </button>

            {isAuthenticated ? (
              <Link to="/explore">
                <Button size="sm" variant="primary" className="shadow-md">
                  Go to Explorer
                </Button>
              </Link>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200">
                  Sign In
                </Link>
                <Link to="/register">
                  <Button size="sm" variant="primary" className="shadow-md">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative max-w-7xl mx-auto px-6 pt-16 pb-24 flex flex-col items-center text-center space-y-8 overflow-hidden">
        {/* Glow Spheres */}
        <div className="absolute top-10 left-10 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-secondary-500/10 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDuration: '4s' }}></div>

        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-primary-50 text-primary-600 dark:bg-primary-955/15 dark:text-primary-400 text-xs font-bold rounded-full tracking-wider uppercase animate-bounce">
          <Sparkles className="h-4 w-4" />
          The Modern Tech Quiz Academy
        </span>

        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-4xl leading-tight">
          Challenge Your Mind. <br />
          <span className="bg-gradient-to-r from-primary-500 via-purple-500 to-secondary-500 bg-clip-text text-transparent">
            Validate Your Skills.
          </span>
        </h1>

        <p className="text-slate-550 dark:text-slate-400 text-base md:text-lg max-w-2xl leading-relaxed">
          Create AI-powered tests, evaluate coding languages, race ticking timers, and monitor analytics. Designed for students, professors, and tech professionals.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          {isAuthenticated ? (
            <Link to="/explore">
              <Button size="lg" className="flex items-center gap-2 shadow-lg px-8 py-4">
                Enter Quiz Arena
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/register">
                <Button size="lg" className="flex items-center gap-2 shadow-lg px-8 py-4">
                  Register For Free
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <a href="#demo">
                <Button size="lg" variant="outline" className="flex items-center gap-1.5">
                  <Play className="h-4 w-4 fill-current" />
                  Try Live Demo
                </Button>
              </a>
            </>
          )}
        </div>

        {/* Small stats banner */}
        <div className="flex justify-center gap-8 md:gap-16 pt-8 flex-wrap">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary-500" />
            <span className="text-sm font-bold"><strong className="text-lg">10k+</strong> Learners</span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-secondary-500" />
            <span className="text-sm font-bold"><strong className="text-lg">500+</strong> AI Quizzes</span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="h-5 w-5 text-amber-500 fill-amber-500/20" />
            <span className="text-sm font-bold"><strong className="text-lg">4.9/5</strong> User Rating</span>
          </div>
        </div>
      </section>

      {/* 3. Live Interactive Demo Section */}
      <section id="demo" className="bg-white dark:bg-dark-900 border-t border-b border-slate-100 dark:border-slate-850/80 py-20">
        <div className="max-w-4xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold text-primary-500 uppercase tracking-widest">Interactive Sandbox</span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Try a Live Quiz Question</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto">
              Click an option to test your knowledge and see our instant AI answer explanation block in action.
            </p>
          </div>

          {/* Interactive Question Card */}
          <div className="bg-slate-50 dark:bg-dark-950 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
            <div className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-500 text-white font-bold text-sm">
                ?
              </span>
              <h3 className="text-lg font-bold text-slate-850 dark:text-slate-200 leading-snug">
                {demoQuestion.text}
              </h3>
            </div>

            {/* Options List */}
            <div className="grid grid-cols-1 gap-3">
              {demoQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === demoQuestion.correctIdx;
                
                let optionStyle = 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-350 hover:bg-slate-100/50 dark:hover:bg-dark-900';
                if (demoSubmitted) {
                  if (isCorrect) {
                    optionStyle = 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-350';
                  } else if (isSelected) {
                    optionStyle = 'border-rose-500 bg-rose-500/10 text-rose-800 dark:text-rose-350';
                  } else {
                    optionStyle = 'opacity-60 border-slate-100 dark:border-slate-850 text-slate-400';
                  }
                } else if (isSelected) {
                  optionStyle = 'border-primary-500 bg-primary-500/5 text-primary-800 dark:text-primary-350';
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleDemoSelect(idx)}
                    disabled={demoSubmitted}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl border text-left text-sm font-semibold transition-all focus:outline-none ${optionStyle}`}
                  >
                    <span>{opt}</span>
                    {demoSubmitted && isCorrect && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                    {demoSubmitted && isSelected && !isCorrect && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-white">
                        <X className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Actions & Explanations */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-2 border-t border-slate-200/50 dark:border-slate-800">
              <span className="text-xs text-slate-500">
                {!demoSubmitted ? "Select an option to unlock submitting" : "Graded Attempt Results"}
              </span>
              <div className="flex gap-3">
                {demoSubmitted ? (
                  <Button variant="outline" size="sm" onClick={handleDemoReset}>
                    Try Again
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={selectedOption === null}
                    onClick={() => setDemoSubmitted(true)}
                  >
                    Submit Answer
                  </Button>
                )}
              </div>
            </div>

            {/* Collapsible AI Explanation */}
            {demoSubmitted && (
              <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl animate-slide-in space-y-2">
                <h4 className="text-xs font-bold text-amber-500 flex items-center gap-1.5 uppercase tracking-wider">
                  <Lightbulb className="h-4 w-4" />
                  AI Logic Explanation
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {demoQuestion.explanation}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Feature Grid (Bento Style) */}
      <section className="max-w-7xl mx-auto px-6 py-24 space-y-16">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold text-primary-500 uppercase tracking-widest">High-End Performance</span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Built for Next-Gen Educational Standards</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto">
            Experience premium workflows engineered to optimize learning retention and mock exam preparations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className={`bg-white dark:bg-dark-900 border border-slate-100 dark:border-slate-800 p-6.5 rounded-3xl shadow-premium flex flex-col justify-between hover:shadow-premium-hover transition-all duration-300 border-l-4 border-l-slate-200 dark:border-l-slate-800 ${feature.border}`}
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className={`p-3 rounded-2xl shrink-0 ${feature.color}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-dark-800 text-slate-500">
                      {feature.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-850 dark:text-slate-200">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-550 dark:text-slate-405 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. User Testimonials Grid */}
      <section className="bg-slate-100 dark:bg-dark-900/50 border-t border-b border-slate-200/50 dark:border-slate-850/80 py-24">
        <div className="max-w-7xl mx-auto px-6 space-y-16">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold text-primary-500 uppercase tracking-widest font-semibold">User Endorsements</span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Approved by CS Departments & Students</h2>
            <p className="text-slate-500 dark:text-slate-450 text-sm max-w-md mx-auto">
              See how our structural testing environment helps developers, scholars, and professors thrive.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((test, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-dark-950 border border-slate-200/60 dark:border-slate-850/80 p-6 rounded-3xl shadow-md flex flex-col justify-between hover:shadow-lg transition-all duration-300"
              >
                <div className="space-y-4">
                  {/* Rating */}
                  <div className="flex gap-1">
                    {Array(5).fill(0).map((_, i) => (
                      <Star key={i} className="h-4.5 w-4.5 text-amber-450 fill-amber-500/20" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 italic leading-relaxed">
                    "{test.quote}"
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-6 mt-6 border-t border-slate-100 dark:border-slate-850">
                  <div className={`h-10 w-10 rounded-xl ${test.avatarBg} text-white font-bold flex items-center justify-center text-sm shadow-sm`}>
                    {test.initials}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-850 dark:text-slate-200">
                      {test.author}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {test.role}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Action Invitation banner */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="bg-gradient-to-tr from-primary-650 via-primary-500 to-secondary-500 rounded-3xl p-10 md:p-16 text-center text-white space-y-6 shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-xl mx-auto space-y-4">
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Unlock Your Potential Today
            </h2>
            <p className="text-white/80 text-sm leading-relaxed">
              Join thousands of students and developers. Challenge yourself on tech subjects, track your progress curves, and claim your place on global rankings.
            </p>
            <div className="pt-6">
              {isAuthenticated ? (
                <Link to="/explore">
                  <Button size="lg" className="bg-white text-primary-600 hover:bg-slate-100 hover:text-primary-700 shadow-md font-bold px-8">
                    Enter Active Sandbox
                  </Button>
                </Link>
              ) : (
                <Link to="/register">
                  <Button size="lg" className="bg-white text-primary-600 hover:bg-slate-100 hover:text-primary-700 shadow-md font-bold px-8">
                    Sign Up For Free
                  </Button>
                </Link>
              )}
            </div>
          </div>
          {/* Decorative spheres */}
          <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -right-16 -top-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-dark-950/60 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-primary-500 text-white flex items-center justify-center text-xs shadow-sm font-bold">
              Q
            </div>
            <span className="font-extrabold text-sm text-slate-700 dark:text-slate-350 tracking-tight">
              Quizify Inc.
            </span>
          </div>
          <p>&copy; 2026 Quizify. Designed for high-fidelity educational evaluation.</p>
          <div className="flex gap-4">
            <a href="#features" className="hover:underline">
              Features
            </a>
            <a href="#terms" className="hover:underline">
              Terms of Use
            </a>
            <a href="#privacy" className="hover:underline">
              Privacy Policy
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
