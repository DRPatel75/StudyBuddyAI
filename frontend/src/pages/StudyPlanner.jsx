import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  Sparkles, 
  Loader2, 
  CheckCircle, 
  Clock, 
  Bookmark, 
  FileText, 
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Award
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';

const StudyPlanner = () => {
  const navigate = useNavigate();
  const { activeDocumentId, activeDocument, getStudyPlan, darkMode, logActivity } = useStudy();

  // Planner States: 'setup', 'loading', 'active'
  const [plannerState, setPlannerState] = useState('setup');
  
  // Inputs
  const [subject, setSubject] = useState('');
  const [examDate, setExamDate] = useState('');
  const [dailyHours, setDailyHours] = useState(2);
  const [planData, setPlanData] = useState(null);
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Completion Checklist
  const [checkedTasks, setCheckedTasks] = useState({}); // { taskIndex: boolean }
  const [completionPercentage, setCompletionPercentage] = useState(0);

  // Set default subject if active document changes
  useEffect(() => {
    if (activeDocument) {
      // Extract subject name from note title
      const cleanName = activeDocument.name.split('.')[0].replace(' Basics', '').replace(' Demo', '');
      setSubject(cleanName);
      
      // Set default exam date to 14 days from now
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 14);
      setExamDate(futureDate.toISOString().split('T')[0]);
    }
  }, [activeDocument]);

  const handleGeneratePlan = async () => {
    if (!subject.trim()) {
      setError('Please input a subject name.');
      return;
    }
    if (!examDate) {
      setError('Please input a target exam date.');
      return;
    }

    setPlannerState('loading');
    setError('');

    try {
      const data = await getStudyPlan(activeDocumentId, subject, examDate, dailyHours);
      setPlanData(data);
      setCheckedTasks({});
      setCompletionPercentage(0);
      setPlannerState('active');
      logActivity('Generated study plan', `${subject} (${dailyHours} hrs/day)`, 'planner');
    } catch (err) {
      console.error(err);
      setError('Could not generate plan from notes. Try again.');
      setPlannerState('setup');
    }
  };

  const handleTaskToggle = (idx) => {
    const updated = {
      ...checkedTasks,
      [idx]: !checkedTasks[idx]
    };
    setCheckedTasks(updated);

    // Calculate percentage
    if (planData) {
      const totalTasks = planData.dailySchedule.length;
      const checkedCount = Object.values(updated).filter(Boolean).length;
      const percent = Math.round((checkedCount / totalTasks) * 100);
      setCompletionPercentage(percent);
    }
  };

  // --- RENDERS ---

  if (!activeDocumentId) {
    return (
      <div className="max-w-md mx-auto py-16 text-center flex flex-col items-center justify-center p-4">
        <div className="p-4 bg-primary/10 rounded-full text-primary mb-6 animate-pulse-subtle">
          <Calendar className="h-10 w-10" />
        </div>
        <h3 className="font-black text-xl font-display mb-2">No Active Note Selected</h3>
        <p className={`text-xs mb-8 leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-550'}`}>
          Select an active study note to feed details into our custom AI calendar scheduler.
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

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 text-left">
      <AnimatePresence mode="wait">
        
        {/* SETUP SCREEN */}
        {plannerState === 'setup' && (
          <motion.div
            key="setup"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">AI Custom Study Planner</h2>
                <span className="p-1 rounded bg-orange-500/10 text-orange-500"><Sparkles size={14} /></span>
              </div>
              <p className="text-[11px] font-semibold text-slate-455 mt-1 flex items-center gap-1">
                <FileText size={10} className="text-primary" />
                Active Note context: <span className="text-primary dark:text-primary-light font-bold truncate max-w-[200px]">{activeDocument?.name}</span>
              </p>
            </div>

            <div className={`p-6 sm:p-8 rounded-3xl border ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
            }`}>
              <h3 className="font-bold text-base font-display mb-6">Schedule Architect Inputs</h3>

              <div className="space-y-5">
                {/* 1. Subject Name */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-455">Subject Name</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Quantum Electrodynamics"
                    className="w-full p-3.5 rounded-2xl border bg-transparent text-xs sm:text-sm font-semibold outline-none focus:border-primary border-slate-200/10 placeholder-slate-500 transition-all"
                  />
                </div>

                {/* 2. Grid Date + Hours */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-455">Target Exam Date</label>
                    <input
                      type="date"
                      value={examDate}
                      onChange={(e) => setExamDate(e.target.value)}
                      className="w-full p-3.5 rounded-2xl border bg-transparent text-xs sm:text-sm font-semibold outline-none focus:border-primary border-slate-200/10 text-slate-400 dark:text-slate-350 transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-455">Daily Study Commitment</label>
                    <div className="flex items-center gap-4 py-2">
                      <input
                        type="range"
                        min="1"
                        max="8"
                        value={dailyHours}
                        onChange={(e) => setDailyHours(parseInt(e.target.value))}
                        className="flex-1 accent-primary h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                      />
                      <span className="font-mono text-sm font-bold text-primary dark:text-primary-light bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-xl w-14 text-center">
                        {dailyHours}h
                      </span>
                    </div>
                  </div>
                </div>

                {error && <p className="text-xs text-red-500 font-bold">{error}</p>}

                <button
                  onClick={handleGeneratePlan}
                  className="w-full py-4 bg-gradient-to-r from-primary to-secondary text-white rounded-2xl text-sm font-extrabold shadow-premium hover:opacity-90 transition-opacity"
                >
                  Construct AI Schedule
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* LOADING STATE */}
        {plannerState === 'loading' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="py-24 text-center flex flex-col items-center justify-center space-y-4"
          >
            <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
            <h3 className="font-extrabold text-base font-display">Assembling custom calendars...</h3>
            <p className="text-[10px] text-slate-500 font-semibold">Gemini AI parsing weekly milestones and checklists</p>
          </motion.div>
        )}

        {/* ACTIVE STUDY PLAN */}
        {plannerState === 'active' && planData && (
          <motion.div
            key="active"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            
            {/* Header with stats */}
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-slate-100 dark:bg-slate-900 border border-slate-205/30 p-5 rounded-3xl">
              <div>
                <h2 className="text-xl sm:text-2xl font-black font-display text-primary dark:text-primary-light">
                  {planData.subject} Preparation Plan
                </h2>
                <div className="flex items-center gap-3 text-[11px] text-slate-455 font-bold mt-1 uppercase tracking-wider">
                  <span className="flex items-center gap-1"><Clock size={12} /> {planData.dailyCommitment}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-orange-500"><TrendingUp size={12} /> {planData.daysRemaining} Days Left</span>
                </div>
              </div>

              {/* Reset button */}
              <button
                onClick={() => setPlannerState('setup')}
                className={`px-4 py-2 border rounded-xl text-xs font-bold transition-all hover:scale-102 active:scale-98 ${
                  darkMode 
                    ? 'bg-slate-950 border-slate-850 hover:bg-slate-850 text-slate-200' 
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700 shadow-sm'
                }`}
              >
                Reset Planner
              </button>
            </div>

            {/* Circular Progress Gauge Panel */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Radial Completion Meter */}
              <div className={`p-6 rounded-3xl border text-center flex flex-col items-center justify-center ${
                darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-xs'
              }`}>
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-6">Completion Progress</h3>
                
                <div className="relative h-28 w-28 flex items-center justify-center select-none mb-4">
                  <svg className="absolute w-full h-full transform -rotate-90">
                    <circle cx="56" cy="56" r="44" fill="transparent" stroke={darkMode ? '#1E293B' : '#E2E8F0'} strokeWidth="8" />
                    <circle 
                      cx="56" cy="56" r="44" fill="transparent" stroke="#06B6D4" strokeWidth="8" 
                      strokeDasharray={2 * Math.PI * 44}
                      strokeDashoffset={(2 * Math.PI * 44) * (1 - completionPercentage / 100)}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <span className="text-2xl font-black font-mono text-accent">{completionPercentage}%</span>
                </div>
                <p className="text-[10px] text-slate-455 font-bold uppercase tracking-wider">Plan Checklists Completed</p>
              </div>

              {/* Milestones Panel */}
              <div className={`p-6 rounded-3xl border md:col-span-2 ${
                darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-xs'
              }`}>
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-4">Revision Milestones</h3>
                <div className="space-y-3">
                  {planData.milestones.map((m, idx) => (
                    <div 
                      key={idx}
                      className="flex justify-between items-center p-3 rounded-2xl bg-slate-100/40 dark:bg-slate-950/40 border border-slate-200/5 text-xs"
                    >
                      <span className="font-bold text-slate-250 dark:text-slate-350 flex items-center gap-1.5">
                        <Bookmark size={13} className="text-accent" />
                        {m.title}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                        m.status === 'Completed' || completionPercentage >= 50
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : 'bg-orange-500/10 text-orange-500'
                      }`}>
                        {completionPercentage >= 50 ? 'Completed' : m.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Daily Calendar Checklist */}
            <div className={`p-6 rounded-3xl border ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
            }`}>
              <h3 className="font-bold text-sm font-display mb-6">Interactive Study Calendar</h3>

              <div className="space-y-3">
                {planData.dailySchedule.map((item, idx) => {
                  const isChecked = !!checkedTasks[idx];
                  return (
                    <div 
                      key={idx}
                      onClick={() => handleTaskToggle(idx)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between select-none ${
                        isChecked 
                          ? 'bg-emerald-500/5 border-emerald-500/30 text-slate-400 line-through'
                          : 'border-slate-200/10 hover:bg-slate-150/20 dark:hover:bg-slate-850/20 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`h-5 w-5 rounded-md border flex items-center justify-center transition-all ${
                          isChecked ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-350 dark:border-slate-700'
                        }`}>
                          {isChecked && <span className="text-[10px]">✓</span>}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold truncate">
                            {item.day}: <span className="font-medium text-slate-350">{item.task}</span>
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold font-mono text-slate-500 uppercase tracking-widest bg-slate-100 dark:bg-slate-850 border border-slate-200/5 px-2 py-1 rounded-lg">
                        {item.time}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Weekly Milestones Check */}
            <div className={`p-6 rounded-3xl border ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
            }`}>
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-6">Strategic Phase Maps</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {planData.weeklyMilestones.map((week, idx) => (
                  <div 
                    key={idx}
                    className="p-4 rounded-2xl border border-slate-200/10 bg-slate-100/20 dark:bg-slate-950/30 flex flex-col justify-between text-left h-fit"
                  >
                    <div>
                      <h4 className="font-black text-xs text-primary mb-2 uppercase tracking-wide">
                        {week.week}
                      </h4>
                      <p className={`text-xs leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-655'}`}>
                        {week.topic}
                      </p>
                    </div>
                    
                    <div className="border-t border-slate-200/5 pt-3 mt-3 flex justify-between items-center text-[10px] font-semibold text-slate-455 select-none">
                      <span className="flex items-center gap-1 text-accent">
                        <Award size={12} /> Milestone Phase {idx + 1}
                      </span>
                      <span>Estimated {dailyHours * 5} hrs</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};

export default StudyPlanner;
