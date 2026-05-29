import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HelpCircle, 
  Sparkles, 
  ArrowLeft, 
  ArrowRight, 
  Clock, 
  Trophy, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  Lightbulb,
  FileText,
  Bookmark
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';

const QuizGenerator = () => {
  const navigate = useNavigate();
  const { activeDocumentId, activeDocument, getQuiz, darkMode, addStudySession, logActivity } = useStudy();

  // Quiz States: 'setup', 'loading', 'active', 'finished'
  const [quizState, setQuizState] = useState('setup');
  const [difficulty, setDifficulty] = useState('medium'); // 'easy', 'medium', 'hard'
  const [questionType, setQuestionType] = useState('mcq'); // 'mcq', 'short'
  
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { qId: optionIndex }
  const [shortAnswers, setShortAnswers] = useState({}); // { qId: studentTypedString }
  const [showExplanation, setShowExplanation] = useState(false);
  const [error, setError] = useState('');

  // Timer States
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef(null);

  // Circular progress calculations for score
  const [score, setScore] = useState(0);

  // Initialize and load quiz
  const handleStartQuiz = async () => {
    setQuizState('loading');
    setError('');
    
    try {
      const data = await getQuiz(activeDocumentId, difficulty, questionType);
      setQuestions(data.questions || []);
      setSelectedAnswers({});
      setShortAnswers({});
      setCurrentIdx(0);
      setShowExplanation(false);
      
      // Set timer (e.g. 60 seconds per question for MCQ, 120 per question for Short Answer)
      const secPerQ = questionType === 'mcq' ? 60 : 120;
      setTimeLeft(data.questions.length * secPerQ);
      
      setQuizState('active');
    } catch (err) {
      setError('Could not generate quiz from notes. Verify note structure.');
      setQuizState('setup');
      console.error(err);
    }
  };

  // Timer loop
  useEffect(() => {
    if (quizState === 'active' && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleFinishQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [quizState, timeLeft]);

  const handleFinishQuiz = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Calculate Score for MCQ
    let calculatedScore = 0;
    if (questionType === 'mcq') {
      questions.forEach((q) => {
        if (selectedAnswers[q.id] === q.correctAnswer) {
          calculatedScore += 1;
        }
      });
      setScore(calculatedScore);
    }

    setQuizState('finished');
    
    // Log Activity & Add study hours
    const percent = Math.round((calculatedScore / questions.length) * 100);
    addStudySession(0.3, percent); // Add 20 minutes studied, log high score
    logActivity('Completed quiz', `${activeDocument?.name} (${difficulty.toUpperCase()})`, 'quiz', `Score: ${calculatedScore}/${questions.length}`);
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setShowExplanation(false);
    } else {
      handleFinishQuiz();
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(prev => prev - 1);
      setShowExplanation(false);
    }
  };

  const selectOption = (optIdx) => {
    if (showExplanation) return; // Prevent double select
    setSelectedAnswers(prev => ({
      ...prev,
      [questions[currentIdx].id]: optIdx
    }));
  };

  const handleShortTextChange = (e) => {
    setShortAnswers(prev => ({
      ...prev,
      [questions[currentIdx].id]: e.target.value
    }));
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // --- RENDERS ---

  if (!activeDocumentId) {
    return (
      <div className="max-w-md mx-auto py-16 text-center flex flex-col items-center justify-center p-4">
        <div className="p-4 bg-primary/10 rounded-full text-primary mb-6 animate-pulse-subtle">
          <HelpCircle className="h-10 w-10" />
        </div>
        <h3 className="font-black text-xl font-display mb-2">No Active Note Selected</h3>
        <p className={`text-xs mb-8 leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-550'}`}>
          Select an active study note to synthesize customized questions, checklists, and testing timers.
        </p>
        <button
          onClick={() => navigate('/upload')}
          className="w-full py-3 bg-gradient-to-r from-primary to-secondary text-white rounded-2xl text-xs font-bold shadow-premium hover:opacity-90 flex items-center justify-center gap-1.5 hover:scale-102 transition-transform"
        >
          Go Upload Notes
          <ArrowRight size={14} />
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 text-left">
      <AnimatePresence mode="wait">
        
        {/* SETUP SCREEN */}
        {quizState === 'setup' && (
          <motion.div
            key="setup"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">Interactive Quizzer</h2>
                <span className="p-1 rounded bg-primary/10 text-primary"><Sparkles size={14} /></span>
              </div>
              <p className="text-[11px] font-semibold text-slate-455 mt-1 flex items-center gap-1">
                <FileText size={10} className="text-primary" />
                Context: <span className="text-primary dark:text-primary-light font-bold truncate max-w-[200px]">{activeDocument?.name}</span>
              </p>
            </div>

            <div className={`p-6 sm:p-8 rounded-3xl border ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
            }`}>
              <h3 className="font-bold text-base font-display mb-6">Quiz Settings</h3>
              
              <div className="space-y-6">
                {/* 1. Difficulty */}
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-455">Difficulty Level</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['easy', 'medium', 'hard'].map((diff) => (
                      <button
                        key={diff}
                        onClick={() => setDifficulty(diff)}
                        className={`py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all border ${
                          difficulty === diff
                            ? 'bg-primary/10 border-primary text-primary dark:text-primary-light font-extrabold'
                            : 'bg-transparent border-slate-200/10 hover:bg-slate-150/10 dark:hover:bg-slate-850/30 text-slate-500'
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Format */}
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-455">Question Format</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setQuestionType('mcq')}
                      className={`py-4 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all ${
                        questionType === 'mcq'
                          ? 'bg-secondary/10 border-secondary text-secondary font-extrabold shadow-sm'
                          : 'bg-transparent border-slate-200/10 hover:bg-slate-150/10 dark:hover:bg-slate-850/30 text-slate-550'
                      }`}
                    >
                      <HelpCircle size={18} />
                      Multiple Choice (MCQ)
                    </button>
                    
                    <button
                      onClick={() => setQuestionType('short')}
                      className={`py-4 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all ${
                        questionType === 'short'
                          ? 'bg-secondary/10 border-secondary text-secondary font-extrabold shadow-sm'
                          : 'bg-transparent border-slate-200/10 hover:bg-slate-150/10 dark:hover:bg-slate-850/30 text-slate-550'
                      }`}
                    >
                      <Bookmark size={18} />
                      Short Answer Essays
                    </button>
                  </div>
                </div>

                {error && <p className="text-xs text-red-500 font-bold">{error}</p>}

                {/* Submit button */}
                <button
                  onClick={handleStartQuiz}
                  className="w-full py-4 bg-gradient-to-r from-primary to-secondary text-white rounded-2xl text-sm font-extrabold shadow-premium hover:opacity-90 transition-opacity"
                >
                  Generate AI Quiz
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* LOADING SCREEN */}
        {quizState === 'loading' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="py-24 text-center flex flex-col items-center justify-center space-y-4"
          >
            <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
            <h3 className="font-extrabold text-base font-display">Generating practice questions...</h3>
            <p className="text-[10px] text-slate-500">Google Gemini API analyzing content text structure</p>
          </motion.div>
        )}

        {/* ACTIVE QUIZ SCREEN */}
        {quizState === 'active' && currentQuestion && (
          <motion.div
            key="active"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* HUD Status Header */}
            <div className="flex justify-between items-center bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/60 p-4 rounded-2xl">
              <div className="text-xs font-bold text-slate-550 dark:text-slate-400">
                Question <span className="text-primary font-mono">{currentIdx + 1}</span> of <span className="font-mono">{questions.length}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-secondary font-mono">
                <Clock size={14} className="animate-pulse" />
                {formatTimer(timeLeft)}
              </div>
            </div>

            {/* Overall Progress slide gauge */}
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-primary to-secondary h-full rounded-full transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
              />
            </div>

            {/* Question Text Box */}
            <div className={`p-6 sm:p-8 rounded-3xl border ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
            }`}>
              <h3 className="text-base sm:text-lg font-bold leading-relaxed mb-6">
                {currentQuestion.question}
              </h3>

              {/* MCQ OPTION GRID */}
              {questionType === 'mcq' ? (
                <div className="space-y-3.5">
                  {currentQuestion.options.map((option, idx) => {
                    const isSelected = selectedAnswers[currentQuestion.id] === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => selectOption(idx)}
                        className={`w-full p-4 rounded-2xl border text-left text-xs sm:text-sm font-semibold transition-all flex items-center justify-between select-none ${
                          isSelected
                            ? 'bg-primary/10 border-primary text-primary dark:text-primary-light font-bold scale-[0.99] shadow-inner'
                            : 'bg-transparent border-slate-200/10 hover:bg-slate-150/10 dark:hover:bg-slate-850/35 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <span>{option}</span>
                        <div className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center ${
                          isSelected ? 'border-primary bg-primary text-white' : 'border-slate-350 dark:border-slate-700'
                        }`}>
                          {isSelected && <span className="h-2 w-2 bg-white rounded-full" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                /* SHORT ANSWER ESSAY TEXTAREA */
                <div className="space-y-4">
                  <textarea
                    rows={4}
                    value={shortAnswers[currentQuestion.id] || ''}
                    onChange={handleShortTextChange}
                    placeholder="Type your structured answer or core concepts here. The AI will cross-examine your recall against notes definitions..."
                    className="w-full p-4 rounded-2xl border bg-transparent text-xs sm:text-sm font-semibold outline-none focus:border-primary border-slate-200/10 placeholder-slate-500 resize-none leading-relaxed transition-all"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowExplanation(!showExplanation)}
                      className="px-4 py-2 border border-secondary/20 bg-secondary/5 text-secondary hover:bg-secondary/10 transition-colors text-xs font-bold rounded-xl flex items-center gap-1"
                    >
                      <Lightbulb size={12} />
                      {showExplanation ? 'Hide Study Clue' : 'Show Answer Key'}
                    </button>
                  </div>
                  
                  {/* Essay Key Explanations display */}
                  <AnimatePresence>
                    {showExplanation && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-4 rounded-2xl bg-secondary/5 border border-secondary/15 text-xs space-y-2 leading-relaxed"
                      >
                        <p className="font-bold text-secondary flex items-center gap-1">
                          <Sparkles size={11} /> Model Reference Key:
                        </p>
                        <p className="font-medium text-slate-350">{currentQuestion.sampleAnswer}</p>
                        <p className="text-[10px] text-slate-455 border-t border-slate-200/5 pt-2 mt-2">{currentQuestion.explanation}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Navigation buttons */}
            <div className="flex justify-between items-center gap-4">
              <button
                onClick={handlePrev}
                disabled={currentIdx === 0}
                className={`flex items-center gap-1.5 px-4 py-2.5 border rounded-2xl text-xs font-bold transition-all hover:scale-102 active:scale-98 disabled:opacity-40 disabled:pointer-events-none ${
                  darkMode 
                    ? 'bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-850' 
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm'
                }`}
              >
                <ArrowLeft size={14} />
                Back
              </button>

              <button
                onClick={handleNext}
                disabled={questionType === 'mcq' && selectedAnswers[currentQuestion.id] === undefined}
                className="flex items-center gap-1.5 px-6 py-2.5 bg-gradient-to-r from-primary to-secondary text-white rounded-2xl text-xs font-bold shadow-premium hover:opacity-90 transition-all hover:scale-102 active:scale-98 disabled:opacity-40"
              >
                {currentIdx === questions.length - 1 ? 'Finish Quiz' : 'Next'}
                <ArrowRight size={14} />
              </button>
            </div>
          </motion.div>
        )}

        {/* FINISHED SCOREBOARD SCREEN */}
        {quizState === 'finished' && (
          <motion.div
            key="finished"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-8"
          >
            {/* Scorecard Widget Box */}
            <div className={`p-6 sm:p-10 rounded-3xl border text-center flex flex-col items-center justify-center ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
            }`}>
              <div className="p-4 bg-primary/10 text-primary rounded-full mb-6 animate-bounce">
                <Trophy className="h-10 w-10 text-secondary" />
              </div>
              <h3 className="font-black text-2xl font-display mb-1.5">Quiz Completed!</h3>
              <p className={`text-xs mb-8 ${darkMode ? 'text-slate-400' : 'text-slate-550'}`}>
                {difficulty.toUpperCase()} • {questionType === 'mcq' ? 'MCQ Test Options' : 'Conceptual Essay Review'}
              </p>

              {/* Radial scoreboard metrics (Only for MCQ) */}
              {questionType === 'mcq' && (
                <div className="relative h-32 w-32 flex items-center justify-center mb-8 select-none">
                  {/* SVG circular track */}
                  <svg className="absolute w-full h-full transform -rotate-90">
                    <circle cx="64" cy="64" r="50" fill="transparent" stroke={darkMode ? '#1E293B' : '#E2E8F0'} strokeWidth="10" />
                    <motion.circle 
                      cx="64" cy="64" r="50" fill="transparent" stroke="url(#primaryGrad)" strokeWidth="10" 
                      strokeDasharray={2 * Math.PI * 50}
                      initial={{ strokeDashoffset: 2 * Math.PI * 50 }}
                      animate={{ strokeDashoffset: (2 * Math.PI * 50) * (1 - score / questions.length) }}
                      transition={{ duration: 1.2, ease: 'easeOut' }}
                    />
                    <defs>
                      <linearGradient id="primaryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#6366F1" />
                        <stop offset="100%" stopColor="#8B5CF6" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="flex flex-col items-center">
                    <span className="text-3xl font-black">{score} / {questions.length}</span>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold font-mono">Correct</span>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
                <button
                  onClick={() => setQuizState('setup')}
                  className={`flex-1 py-3 rounded-2xl border text-xs font-bold transition-all hover:scale-102 flex items-center justify-center gap-1.5 ${
                    darkMode
                      ? 'bg-slate-900 border-slate-805 hover:bg-slate-850 text-slate-250'
                      : 'bg-white border-slate-205 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <RotateCcw size={13} />
                  Quiz Again
                </button>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="flex-1 py-3 bg-gradient-to-r from-primary to-secondary text-white rounded-2xl text-xs font-bold shadow-premium hover:opacity-90 hover:scale-102 transition-transform"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>

            {/* Answer Key Review (Only for MCQ) */}
            {questionType === 'mcq' && (
              <div className="space-y-4">
                <h4 className="font-extrabold text-base font-display">Correction Key Grid</h4>
                <div className="space-y-4">
                  {questions.map((q, idx) => {
                    const isCorrect = selectedAnswers[q.id] === q.correctAnswer;
                    return (
                      <div 
                        key={q.id}
                        className={`p-5 rounded-2xl border flex gap-4 text-left ${
                          isCorrect
                            ? 'bg-emerald-500/5 border-emerald-500/20'
                            : 'bg-red-500/5 border-red-500/20'
                        }`}
                      >
                        <div className="mt-0.5">
                          {isCorrect 
                            ? <CheckCircle2 size={16} className="text-emerald-500" />
                            : <XCircle size={16} className="text-red-500" />}
                        </div>
                        <div className="space-y-2 leading-relaxed text-xs">
                          <p className="font-bold text-slate-800 dark:text-slate-200">
                            Q{idx + 1}: {q.question}
                          </p>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-455">
                            <p>Your pick: <span className={`font-semibold ${isCorrect ? 'text-emerald-500' : 'text-red-500'}`}>{q.options[selectedAnswers[q.id]]}</span></p>
                            {!isCorrect && <p>Correct: <span className="text-emerald-500 font-semibold">{q.options[q.correctAnswer]}</span></p>}
                          </div>
                          
                          <div className="p-3 bg-slate-100 dark:bg-slate-850/60 rounded-xl text-[10px] text-slate-500 dark:text-slate-400 mt-2 flex gap-2">
                            <Lightbulb size={12} className="text-yellow-500 flex-shrink-0" />
                            <span>{q.explanation}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};

export default QuizGenerator;
